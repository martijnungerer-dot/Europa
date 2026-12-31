#!/usr/bin/env python3
"""Waar komen spoorstappen vandaan? Nu, en na het voorstel in ontwerp/voorstel-spooropbouw-infrastructuur.md.

Eerste orde, geen spelsimulatie. 4 families (Econoom, Expansionist, Institutionalist, Diplomaat), 5 generaties.
NU is de stand van voor 31-12-2026; de keuzes van Martijn staan sindsdien in regels/ en data/.
Uit de regels en data/ van toen: tokens per bron, plekken per level, koopvoorwaarden, 2 tegels per familie per generatie.
AANNAMES, niet getest: hoe vaak iemand een kaart koopt of afkoopt (als in de simulaties van de ontwikkelingslijn:
0,38 per beurt, waarvan 30% afkopen), het bouwbudget, hoe vaak een factie een 2e en 3e plaats heeft,
en het aantal claims (vp-model.py). In beide standen gelijk, zodat alleen het voorstel verschil maakt.

Gebruik: python3 spooropbouw.py [aantal partijen]
"""
import random, sys
from collections import Counter

MAX = {"G": 9, "T": 9, "D": 10, "I": 10}
VOORKEUR = ["GTDI", "DTIG", "ITGD", "IGTD"]            # hoofdspoor eerst
CLAIM2 = [[0, 0, .3, .6, .8], [0, .4, 1.8, 2.5, 3], [0, 0, .2, .3, .4], [0, 0, .2, .4, .6]]
CLAIM3 = [[0] * 5, [0, 0, .2, .8, 1.2], [0, 0, 0, 0, .1], [0, 0, 0, 0, .1]]
BUDGET = [8, 10, 14, 18, 20]                            # geldwaarde voor bouwen per familie per generatie
PRIJS = {1: 4, 2: 8, 3: 12, 4: 16}
T_EIS = {1: 1, 2: 3, 3: 6, 4: 9}
PLEKKEN = {1: 5, 2: 5, 3: 3, 4: 2}                      # 4 spelers, zonder de drie ankertegels

# Voorstel: stappen per tegel (evenveel als het level; met de keuzes van Martijn van 29-12-2026), en de 11 personages met een spoorstap bij afkoop.
NIEUW = {'engineering-bay-l1': 'T',
 'interjovian-motion-systems-l1': 'D',
 'sensorpost-l1': 'T',
 'constructiewerf-l1': 'D',
 'extractieplatform-l1': 'G',
 'datacentrum-l1': 'T',
 'diplomatiek-kantoor-l1': 'I',
 'mediastation-l1': 'I',
 'scheepswerf-l1': 'D',
 'pompstation-l1': 'T',
 'diepteboorstation-l1': 'G',
 'wapendepot-l2': 'TD',
 'interjovian-motion-systems-l2': 'DD',
 'schildfaciliteit-l2': 'TT',
 'raffinaderij-l2': 'GD',
 'inlichtingendienst-l2': 'IT',
 'onderhoudscorps-l2': 'TG',
 'rekruteringscentrum-l2': 'II',
 'interjovian-motion-systems-l3': 'DDT',
 'wapenarsenaal-l3': 'TTD',
 'hooggerechtshof-l3': 'IIG',
 'academie-l3': 'TTT',
 'kelpkoepel-l3': 'GGG',
 'commandocentrum-l4': 'DDDI',
 'het-conglomeraat-l4': 'GGII',
 'getijdencentrale-l4': 'GGDI',
 'de-grote-sluis-l4': 'DDGG'}
# Extremer voorstel (Martijn: "extremen en onbalans" mogen); "?" is een stap naar keuze, dan één stap minder dan het level.
EXTREEM = {'rekruteringscentrum-l2': '?', 'interjovian-motion-systems-l3': 'DDD', 'hooggerechtshof-l3': 'III',
 'het-conglomeraat-l4': 'GGGI', 'getijdencentrale-l4': '???'}
KAARTEN_NIEUW = dict(enumerate([(5, 'T'), (8, 'G'), (5, 'D'), (8, 'I'), (5, 'I'), (8, 'I'), (9, 'T'), (5, 'G'), (8, 'D'), (3, 'T'), (5, 'D')]))

# Keuzes van Martijn (29-12-2026, keuzepagina): 21 personages met een spoorstap.
KAARTEN_KEUZE = dict(enumerate([(5, 'G'), (5, 'T'), (5, 'T'), (5, 'D'), (5, 'I'), (5, 'G'), (5, 'T'), (5, 'D'), (5, 'T'), (8, 'D'), (5, 'T'), (8, 'G'), (5, 'D'), (8, 'I'), (5, 'I'), (8, 'I'), (9, 'I'), (5, 'G'), (8, 'D'), (5, 'T'), (5, 'D')]))


# Per factie: spoor, stappen 1e plaats, (stappen 2e plaats, kans dat die gekozen wordt), stappen 3e plaats
_CORP, _RAAD = ("G", "GG", ("GG", .4), ""), ("I", "", ("I", .8), "")
_PROS, _GILDE = ("D", "DT", ("D", .6), "G"), ("I", "T", ("", 0), "")
FACTIES = {
    "nu": [_CORP, ("T", "TTI", ("TTI", .5), ""), _RAAD, _PROS, _GILDE],
    "denktank": [_CORP, ("T", "TI", ("TI", .5), ""), _RAAD, _PROS, _GILDE],
    "denktank en 2e plaats": [("G", "GG", ("G", .4), ""), ("T", "TI", ("T", .5), ""), _RAAD, _PROS, _GILDE],
    "denktank en corporatie": [("G", "G", ("G", .4), ""), ("T", "TI", ("TI", .5), ""), _RAAD, _PROS, _GILDE],
    "gilde en prospecteerders": [_CORP, ("T", "TTI", ("TTI", .5), ""), _RAAD, ("D", "D", ("D", .6), "G"), ("I", "", ("", 0), "")],
}


# De tegels van voor 31-12-2026: id, level, T-eis, D-eis, stappen. Vast, omdat data/ nu de nieuwe stappen heeft.
TEGELS_WAS = [
    ('engineering-bay-l1', 1, 1, 1, 'T'),
    ('interjovian-motion-systems-l1', 1, 1, 1, 'D'),
    ('sensorpost-l1', 1, 1, 1, 'T'),
    ('constructiewerf-l1', 1, 1, 0, 'D'),
    ('extractieplatform-l1', 1, 1, 0, 'D'),
    ('datacentrum-l1', 1, 1, 0, 'T'),
    ('diplomatiek-kantoor-l1', 1, 1, 0, 'I'),
    ('mediastation-l1', 1, 1, 0, 'I'),
    ('wapendepot-l2', 2, 3, 2, 'T'),
    ('interjovian-motion-systems-l2', 2, 3, 2, 'D'),
    ('schildfaciliteit-l2', 2, 3, 2, 'T'),
    ('raffinaderij-l2', 2, 3, 0, 'D'),
    ('inlichtingendienst-l2', 2, 3, 0, 'I'),
    ('interjovian-motion-systems-l3', 3, 6, 3, 'D'),
    ('wapenarsenaal-l3', 3, 6, 3, 'T'),
    ('hooggerechtshof-l3', 3, 6, 0, 'I'),
    ('commandocentrum-l4', 4, 9, 3, 'II'),
    ('het-conglomeraat-l4', 4, 9, 0, 'GG'),
    ('pompstation-l1', 1, 1, 0, ''),
    ('diepteboorstation-l1', 1, 1, 0, ''),
    ('scheepswerf-l1', 1, 1, 0, 'D'),
    ('onderhoudscorps-l2', 2, 3, 0, ''),
    ('rekruteringscentrum-l2', 2, 3, 0, ''),
    ('academie-l3', 3, 6, 0, 'G'),
    ('getijdencentrale-l4', 4, 9, 0, 'GI'),
    ('kelpkoepel-l3', 3, 5, 0, 'G'),
    ('de-grote-sluis-l4', 4, 7, 0, 'DG'),
]


def tegels_nu():
    return TEGELS_WAS


def speel(rng, nieuw, bank, p_kaart=.38, p_afkoop=.30, kiezen=False, facties="nu", verloop=None, extreem=False, keuze=False, bankactie=False):
    sp = [dict(G=0, T=1, D=1, I=0) for _ in range(4)]
    bron, verspild = Counter(), 0
    drempel = [[None] * 3 for _ in range(4)]            # generatie waarin T3, T6 en T9 is gehaald
    tijd = [0]

    def stap(i, spoor, van):
        nonlocal verspild
        if spoor == "?":
            vrij = [s for s in VOORKEUR[i] if sp[i][s] < MAX[s]]
            spoor = rng.choices(vrij, [4, 3, 2, 1][:len(vrij)])[0] if vrij else "G"
        if sp[i][spoor] >= MAX[spoor]:
            verspild += 1
            return
        sp[i][spoor] += 1
        bron[van] += 1
        for k, n in enumerate((3, 6, 9)):
            if spoor == "T" and sp[i]["T"] == n: drempel[i][k] = tijd[0] + 1

    alle = [t for t in tegels_nu() if t[0] not in ("engineering-bay-l1", "pompstation-l1", "scheepswerf-l1")]
    if nieuw: alle = [(n, l, t, d, (NIEUW | EXTREEM if extreem else NIEUW)[n]) for n, l, t, d, _ in alle]
    if bank: alle.append(("koloniebank-l1", 1, 1, 0, "G"))
    per = {l: rng.sample([t for t in alle if t[1] == l], PLEKKEN[l]) for l in PLEKKEN}
    markt = [t for l in per for t in per[l]]
    # stapel: elk personage (stap bij afkoop of None); kopen geeft 17 stappen verdeeld over 11 van de 56 kaarten
    stapel = [(KAARTEN_KEUZE if keuze else KAARTEN_NIEUW).get(k) for k in range(56)] if nieuw else [(5, "x")] * 56
    rng.shuffle(stapel)
    lijn, leg = [stapel.pop() for _ in range(9)], []

    def vul():
        if not stapel:
            stapel.extend(leg); leg.clear(); rng.shuffle(stapel)
        if stapel: lijn.insert(0, stapel.pop())

    for g in range(5):
        tijd[0] = g
        for _ in range(5):
            for i in range(4):
                if rng.random() < p_kaart and len(lijn) > 3:
                    plek = rng.randrange(3, len(lijn))
                    if rng.random() < p_afkoop:
                        if kiezen:                      # iedereen zoekt de goedkoopste kaart met een spoorstap
                            goed = [q for q in range(3, len(lijn)) if lijn[q] and lijn[q][0] <= 5]
                            plek = goed[0] if goed else plek
                        if lijn[plek]: stap(i, "?", "afkoop")
                        lijn.pop(plek)
                    else:
                        leg.append(lijn.pop(plek))
                        if rng.random() < 11 / 56:
                            for _ in range(rng.choice([1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3])): stap(i, "?", "personage kopen")
                    vul()
            if len(lijn) == 9: leg.append(lijn.pop())
            vul()
        # facties: 1e plaats 90%, 2e 50%, 3e 15%; wie wint hangt af van het spoor
        def plaatsen(spoor):
            v = rng.sample(range(4), 4)
            v.sort(key=lambda i: rng.random() ** (1 / (4 - VOORKEUR[i].index(spoor))), reverse=True)
            return [v[k] if rng.random() < kans else None for k, kans in enumerate((.9, .5, .15))]
        for spoor, een, twee, drie in FACTIES[facties]:
            a, b, c = plaatsen(spoor)
            if a is not None: [stap(a, s, "facties") for s in een]
            if b is not None and rng.random() < twee[1]: [stap(b, s, "facties") for s in twee[0]]
            if c is not None and rng.random() < .5: [stap(c, s, "facties") for s in drie]
        for i in range(4):
            for tabel, kans in ((CLAIM2, 6 / 14), (CLAIM3, 4 / 6)):
                n = int(tabel[i][g]) + (rng.random() < tabel[i][g] % 1)
                for _ in range(n):
                    if rng.random() < kans: stap(i, "?", "hemellichamen")
        for _ in range(2):                              # Dokringclaims van de hele tafel; helft geeft een token
            if rng.random() < .4: stap(rng.randrange(4), "?", "hemellichamen")
        if rng.random() < .6: stap(rng.randrange(4), "?", "missie en overig")
        if g and rng.random() < .3: [stap(i, "?", "missie en overig") for i in [rng.randrange(4)] * 2]   # Onderhoudscorps
        if g > 1 and rng.random() < .3: stap(rng.randrange(4), "?", "missie en overig")                  # ultieme Incentive
        if bankactie and bank and not any(t[0] == "koloniebank-l1" for t in markt) and any(t[0] == "koloniebank-l1" for l in per for t in per[l]):
            stap(rng.choices(range(4), [4 - VOORKEUR[i].index("G") for i in range(4)])[0], "G", "bankactie")   # één keer per generatie
        # bouwen: om de beurt een tegel, hooguit twee per familie, zolang er budget is
        geld, orde = [BUDGET[g]] * 4, rng.sample(range(4), 4)
        for _ in range(2):
            for i in orde:
                kan = [t for t in markt if sp[i]["T"] >= t[2] and sp[i]["D"] >= t[3] and PRIJS[t[1]] <= geld[i]]
                if not kan or rng.random() < .2: continue
                t = max(kan, key=lambda t: (sum(4 if s == "?" else 4 - VOORKEUR[i].index(s) for s in t[4]) / 2 + t[1] + rng.random() * 3))
                markt.remove(t); geld[i] -= PRIJS[t[1]]
                for s in t[4]: stap(i, s, "infrastructuur")
        if verloop is not None: verloop.append([dict(x) for x in sp])
    return bron, sp, verspild, drempel, 15 - len(markt)


def meet(naam, n, **kw):
    rng, tot, eind, vs, geb = random.Random(7), Counter(), Counter(), 0, 0
    dr = [[] for _ in range(3)]
    vp, fam, kloof = 0, [0] * 4, 0
    for _ in range(n):
        b, sp, v, d, gb = speel(rng, **kw)
        tot += b; vs += v; geb += gb
        t4 = [sum(sp[i].values()) - 2 for i in range(4)]; kloof += max(t4) - min(t4); fam = [a + b for a, b in zip(fam, t4)]
        for i in range(4):
            for s in "GTDI":
                eind[s] += sp[i][s]
                x = sp[i][s]; vp += 4 if x >= MAX[s] else 3 if x >= 8 else 2 if x >= 6 else 1 if x >= 4 else 0
            for k in range(3): dr[k].append(d[i][k])
    som = sum(tot.values())
    print(f"\n{naam}: {som / n / 4:.1f} stappen per familie, {geb / n:.1f} van 15 tegels gebouwd, {vs / n / 4:.1f} stap verspild, {vp / n / 4:.1f} spoor-VP")
    for k in ("infrastructuur", "facties", "afkoop", "personage kopen", "hemellichamen", "missie en overig", "bankactie"):
        print(f"  {k:18} {tot[k] / n / 4:4.1f}  {tot[k] / som:4.0%}")
    print("  eindstand " + "  ".join(f"{s}{eind[s] / n / 4:.1f}" for s in "GTDI")
          + "   gehaald: " + ", ".join(f"T{t} {sum(x is not None for x in dr[k]) / len(dr[k]):.0%}" for k, t in enumerate((3, 6, 9))))
    print("  per familie " + "  ".join(f"{f} {x / n:.1f}" for f, x in zip(("Econoom", "Expansionist", "Institutionalist", "Diplomaat"), fam)) + f"   verschil hoogste en laagste {kloof / n:.1f}")


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 4000
    meet("NU", n, nieuw=False, bank=False)
    meet("VOORSTEL, afkoop willekeurig", n, nieuw=True, bank=False)
    meet("VOORSTEL, iedereen zoekt de spoorkaarten", n, nieuw=True, bank=False, kiezen=True)
    meet("VOORSTEL met Koloniebank", n, nieuw=True, bank=True, kiezen=True)
    for v in list(FACTIES)[1:]:
        meet(f"VOORSTEL met bank, facties: {v}", n, nieuw=True, bank=True, kiezen=True, facties=v)
    meet("VOORSTEL met bank, facties lager, extremere tegels", n, nieuw=True, bank=True, kiezen=True, facties="denktank en corporatie", extreem=True)
    K = dict(nieuw=True, bank=True, facties="denktank en corporatie", extreem=True, keuze=True, bankactie=True)
    meet("KEUZES VAN MARTIJN, afkoop willekeurig", n, **K)
    meet("KEUZES VAN MARTIJN, iedereen zoekt de spoorkaarten", n, kiezen=True, **K)
    meet("KEUZES VAN MARTIJN, veel afkopen en gericht", n, kiezen=True, p_kaart=.5, p_afkoop=.5, **K)
    meet("NU, veel afkopen (de helft van 0,5 per beurt)", n, nieuw=False, bank=False, p_kaart=.5, p_afkoop=.5)
    meet("VOORSTEL met facties lager, veel afkopen", n, nieuw=True, bank=True, kiezen=True, facties="denktank en 2e plaats", p_kaart=.5, p_afkoop=.5)
