"""Wat doet het met de pot als vanaf generatie 2 een wet de plaats van een eventkaart inneemt?
Bouwt voort op wetten-potkans.py; dezelfde aannames en grenzen. Bedragen: 2 geld per missievakje
(twee vakjes) en 2 per afkoop, besloten 28-12-2026. Aanname: elke generatie wint iemand de Kolonistenraad,
en elke variant wordt even vaak aangenomen. Een wet telt mee vanaf de generatie waarin erover gestemd wordt.
Gebruik: python3 wetten-tijdlijn.py <pad naar data/>"""
import importlib.util, os, random, sys
s = importlib.util.spec_from_file_location("pot", os.path.join(os.path.dirname(os.path.abspath(__file__)), "wetten-potkans.py"))
pot = importlib.util.module_from_spec(s); s.loader.exec_module(pot)
NU = [(5,0,0),(3,2,0),(1,3,1),(0,3,2),(0,1,4)]
NIEUW = [(5,0,0),(2,2,0),(0,3,1),(0,2,2),(0,0,4)]   # telkens een kaart uit de laagste fase minder
# Potwaarde bij de stemming: hoe meer een variant de pot daarna elke generatie kost, hoe meer hij nu geeft.
WAARDE = [(4,2,6),(3,3,6),(3,3,5),(4,4,4),(2,4,4),(4,3,6),(3,4,2),(4,4,4),(5,4,3),(3,3,4),(4,2,4)]

# Keuze van Martijn 29-12-2026: vier varianten zwaarder. Alleen Deregulering (onderhoud 4 hoger) raakt de pot.
# De andere drie gaan tussen families onderling of komen uit de bank.
ZWAAR = [tuple(e) for e in pot.LAGER]; ZWAAR[1] = (2, 1, -4)
WETTEN = pot.LAGER

def draai(trek, waarde, bouw, n=40000):
    """waarde: 0, een vast bedrag, of de tabel WAARDE."""
    r = random.Random(3); tel = [0]*5
    for _ in range(n):
        # Zelfde wetten en keuzes als in partij(): eerst de keuze maken, dan het bedrag via missiegeld bijtellen.
        for g, t in enumerate(partij(r, trek, waarde, bouw)): tel[g] += t
    return [100*t/n for t in tel]

def partij(r, trek, waarde, bouw):
    W, V = pot.W, pot.VLOTEN
    d = [r.sample(W[f], len(W[f])) for f in W]; rij = r.sample(range(11), 5); keus = [r.randrange(3) for _ in rij]
    p = 0; act = [1,1,1]; ond = []; uit = []
    for g in range(5):
        p += sum(d[i].pop() for i in range(3) for _ in range(trek[g][i])) + 4 + 2 + 2*pot.INN[g]
        if g and waarde: p += waarde if isinstance(waarde, int) else waarde[rij[g-1]][keus[g-1]]
        div = korting = bouwgeld = missiegeld = 0
        for w, k in list(zip(rij, keus))[:g]:
            e = WETTEN[w][k]
            if e == 'd': div = 4
            elif (w, k) == pot.PRODUCTIE: korting = e
            elif (w, k) == pot.AANBESTEDING: bouwgeld = e
            elif (w, k) == pot.PLICHT: missiegeld = e
            else: p += -V[g] if e == 'v' else e
        nodig = 5 + pot.P[g] + sum(act); t0 = nodig - p
        if t0 > 0:
            p = 0; rest = min(t0, sum(act))
            while rest > 0 and act:
                t = max([x for x in act if x <= rest], default=min(act)); act.remove(t); ond.append(t); rest -= t
        else:
            p -= nodig
            if p >= div: p -= div
            for t in sorted(ond):
                if p >= t+2: p -= t+2; ond.remove(t); act.append(t)
        for t in bouw[g]:
            if (act+ond).count(t) < pot.PLEK[t-1]: act.append(t)
        p += bouwgeld
        for _ in range(9):
            for t in (4,3,2,1):
                if t <= g+1 and p >= 4*t-korting and (act+ond).count(t) < pot.PLEK[t-1]: p -= 4*t-korting; act.append(t); break
            else: break
        p += missiegeld
        uit.append(t0 > 0)
    return uit

if __name__ == "__main__":
    gem = [sum(pot.W[f])/len(pot.W[f]) for f in pot.W]
    for nm, t in (("nu", NU), ("vier eventkaarten", NIEUW)):
        print(f"{nm:20} eventgeld per generatie", [round(sum(a*b for a, b in zip(x, gem)), 1) for x in t])
    alle = [v for w in WAARDE for v in w]; print("gemiddelde waarde van een wet", round(sum(alle)/33, 2))
    # Controle: 'nu' moet gelijk zijn aan wetten-potkans.py met LAGER, 4 en 2.
    r = random.Random(3); x = [pot.partij(r, pot.LAGER, 4, 2, pot.NORM) for _ in range(40000)]
    print("controle oud model  ", [round(100*sum(q[g] for q in x)/40000) for g in range(5)])
    for bn, b in (("rustig bouwen", pot.NORM), ("veel bouwen", pot.VEEL)):
        for nm, t, w in (("nu", NU, 0), ("wet geeft niets", NIEUW, 0), ("wet geeft vast 3", NIEUW, 3), ("wet geeft vast 4", NIEUW, 4), ("waarde per variant", NIEUW, WAARDE)):
            k = draai(t, w, b); print(f"{bn:14}|{nm:20}| gemiddeld {sum(k)/5:3.0f}% | per generatie", [round(v) for v in k])
    WETTEN = ZWAAR
    for bn, b in (("rustig bouwen", pot.NORM), ("veel bouwen", pot.VEEL)):
        k = draai(NIEUW, WAARDE, b); print(f"{bn:14}|zoals gekozen, zwaar  | gemiddeld {sum(k)/5:3.0f}% | per generatie", [round(v) for v in k])
