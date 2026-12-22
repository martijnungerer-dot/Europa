#!/usr/bin/env python3
"""Rekenmodel voor het VP-voorstel van Europa (eerste orde, geen volledige spelsimulatie).

Wat dit model WEL doet
- Per route (Econoom, Expansionist, Institutionalist, Diplomaat) een partij van 4 spelers en 5 generaties
  nabootsen op het niveau van VP-bronnen: missiebijdrage, Deep Space-claims, politiek (wetstemming),
  Publieke Werken, eventueel factiepunten, en de eindtelling van de sporen.
- Laten zien hoe het VP-voorstel zich verhoudt tot de doelen van Martijn: meerdere winnende tactieken
  en een spannende eindstand.

Wat dit model NIET doet
- Geen echte spelregels uitvoeren (acties, kaarten, gevechten). De Monte Carlo-simulator uit fase 6 van de
  roadmap vervangt dit model.
- De routeprofielen hieronder zijn AANNAMES, grotendeels afgeleid uit §15 (routebudgetten, streefprofielen).
  Ze zijn niet gevalideerd. Lees de uitkomsten daarom als verhoudingen en gevoeligheden, niet als balans.

Deep Space kent twee standen (VOORSTEL["ds_modus"]):
- "claims": het oude model (tot 20-12-2026): een claim geeft VP en het hemellichaam verdwijnt.
- "bezet": hemellichamen blijven liggen en worden bezet gehouden (besluit 20-12-2026, §11). Een inname geeft
  de kaart en de VP (één keer per speler per kaart), vasthouden geeft 2 geld (laag 2) of 4 geld (laag 3)
  per generatie. Posities kunnen worden afgepakt. Variant 0c is de stand na het besluit van 21-12-2026:
  ook bij bezetting opnieuw de VP, en 1 geld voor de pot per bezette generatie. Zie ontwerp/voorstel-hemellichamen-bezet-houden.md.

Gebruik: python3 vp-model.py [--tafels 20000] [--seed 1] [--alleen-deep-space]
Alleen de standaardbibliotheek is nodig.
"""
import argparse
import copy
import math
import random
import statistics

GENS = 5
ROUTES = ["Econoom", "Expansionist", "Institutionalist", "Diplomaat"]
TRACKS = ["G", "T", "D", "I"]
TRACK_MAX = {"G": 9, "T": 9, "D": 10, "I": 10}

# ---------------------------------------------------------------- aannames per route
# Spoorniveau aan het einde van generatie 5: (gemiddelde, standaardafwijking).
# Bron: streefprofielen in §15 (specialist G6 einde gen 3, T8 einde 3-4, D10 einde 4; generalist G3-4, T3-5, D2-4),
# doorgetrokken tot gen 5.
END_LEVELS = {
    "Econoom":          {"G": (8.0, 1.0), "T": (4.5, 1.0), "D": (3.5, 1.0), "I": (3.0, 1.0)},
    "Expansionist":     {"G": (4.0, 1.0), "T": (7.0, 1.0), "D": (7.5, 1.5), "I": (3.0, 1.0)},
    "Institutionalist": {"G": (3.5, 1.0), "T": (4.0, 1.0), "D": (3.0, 1.0), "I": (7.5, 1.2)},
    "Diplomaat":        {"G": (4.0, 1.0), "T": (4.0, 1.0), "D": (3.0, 1.0), "I": (8.5, 1.0)},
}

# Geld per generatie dat de route kan inzetten (§15: gen 1 = 22; gen 2-3 uit de historische routebudgetten;
# gen 4-5 doorgetrokken). Aanname: niet gevalideerd.
BUDGET = {
    "Econoom":          [22, 16, 22, 28, 32],
    "Expansionist":     [22, 13, 16, 22, 28],
    "Institutionalist": [22, 7, 8, 9, 10],
    "Diplomaat":        [22, 10, 12, 16, 18],
}
# Aandeel van het budget dat de route aan de missiekaart kan besteden.
MISSIE_AANDEEL = {"Econoom": 0.55, "Expansionist": 0.25, "Institutionalist": 0.9, "Diplomaat": 0.4}
# Kans dat de route in een generatie links bijdraagt (als het budget het toelaat).
MISSIE_KANS = {"Econoom": 0.8, "Expansionist": 0.3, "Institutionalist": 0.95, "Diplomaat": 0.6}
# Gewicht bij de volgorde van bijdragen (wie het eerst staat, pakt het eerste vakje).
MISSIE_VOLGORDE = {"Econoom": 2.0, "Expansionist": 1.0, "Institutionalist": 3.0, "Diplomaat": 1.5}

# Verwacht aantal Deep Space-claims per generatie (Poisson-gemiddelde), laag 2 en laag 3.
CLAIMS_L2 = {
    "Econoom":          [0, 0.0, 0.3, 0.6, 0.8],
    "Expansionist":     [0, 0.4, 1.8, 2.5, 3.0],
    "Institutionalist": [0, 0.0, 0.2, 0.3, 0.4],
    "Diplomaat":        [0, 0.0, 0.2, 0.4, 0.6],
}
CLAIMS_L3 = {
    "Econoom":          [0, 0, 0.0, 0.0, 0.0],
    "Expansionist":     [0, 0, 0.2, 0.8, 1.2],
    "Institutionalist": [0, 0, 0.0, 0.0, 0.1],
    "Diplomaat":        [0, 0, 0.0, 0.0, 0.1],
}
# Hoeveel claims de tafel per generatie samen kan uitvoeren (hemellichamen moeten ontdekt zijn, vakken zijn schaars).
TAFEL_CAP_L2 = 4
TAFEL_CAP_L3 = 2

# ---- Deep Space in de stand "bezet" (besluit 20-12-2026). AANNAMES, niet gevalideerd.
# Aantal vloten dat de route per generatie wil inzetten om hemellichamen in laag 2/3 vast te houden.
# Afgeleid van de vlootladder (I + D, §11) en de eindniveaus hierboven; de rest van de vloten verkent,
# beschermt of staat in de Dokring.
POSITIES = {
    "Econoom":          [0, 0, 1, 1, 1],
    "Expansionist":     [0, 1, 2, 3, 3],
    "Institutionalist": [0, 0, 0, 1, 1],
    "Diplomaat":        [0, 0, 1, 1, 1],
}
# Vlootladder (§11): aantal vloten bij (I, D). Een positie kost een vloot, dus de capaciteit is hooguit dit getal.
VLOOTLADDER = [(10, 10, 5), (8, 7, 4), (6, 4, 3), (3, 2, 2)]
START = {"G": 0, "T": 1, "D": 1, "I": 0}


def vloten(i_niveau, d_niveau):
    for i_min, d_min, aantal in VLOOTLADDER:
        if i_niveau >= i_min and d_niveau >= d_min:
            return aantal
    return 1


def niveau_in_gen(eind, spoor, g):
    """Lineaire groei van het startniveau naar het eindniveau; g = 0 is generatie 1 (stand na die generatie)."""
    return START[spoor] + (eind[spoor] - START[spoor]) * (g + 1) / GENS


def reach(t_niveau, d_niveau):
    """Reach (§11): 2 bij T >= 3 en D >= 2, 3 bij T >= 6 en D >= 4."""
    if t_niveau >= 6 and d_niveau >= 4:
        return 3
    if t_niveau >= 3 and d_niveau >= 2:
        return 2
    return 1


# Vanaf welke generatie (0 = gen 1) de route laag 3 kan bereiken (Reach 3: T >= 6 en D >= 4).
REACH3_VANAF = {"Econoom": 9, "Expansionist": 2, "Institutionalist": 9, "Diplomaat": 9}
# Extra vloten per generatie die de route gebruikt om posities van anderen af te pakken (alleen in variant 5c).
STROOPTOCHTEN = {
    "Econoom":          [0, 0, 0, 0, 0],
    "Expansionist":     [0, 0, 1, 1, 2],
    "Institutionalist": [0, 0, 0, 0, 0],
    "Diplomaat":        [0, 0, 0, 0, 0],
}
# Kans dat een vrije vloot een positie van een ander aanvalt als er geen vrij hemellichaam is.
AANVAL_KANS = {"Econoom": 0.2, "Expansionist": 0.6, "Institutionalist": 0.1, "Diplomaat": 0.2}
# Kans dat een aanval slaagt: basis, plus of min voor een route die op schepen en techs speelt.
AANVAL_BASIS, MILITAIR_VOORDEEL = 0.5, 0.15
MILITAIR = {"Expansionist"}
# Nieuwe hemellichamen per generatie (Poisson): ontdekkingen uit voorstel-hemellichamen-decks.md §3
# maal het aandeel hemellichamen in het deck (laag 2: 14/20, laag 3: 6/12).
NIEUW_L2 = [0.2 * 0.7, 2.0 * 0.7, 3.5 * 0.7, 4.0 * 0.7, 4.0 * 0.7]
NIEUW_L3 = [0.0, 0.3 * 0.5, 1.0 * 0.5, 1.8 * 0.5, 2.3 * 0.5]
MAX_L2, MAX_L3 = 6, 9  # N + 2 en N + 5 bij 4 spelers
# Geldwaarde van de kaartopbrengst bij inname (zonder VP), uit data/hemellichamen.csv en §15.
GELD_L2_VP, GELD_L2_ZONDER, GELD_L3_VP, GELD_L3_ZONDER = 3.0, 7.5, 5.0, 13.0
BEZETTING = {2: 2, 3: 4}
POTWAARDE = 2

# Politiek: open stemkracht = I-niveau; verborgen steun = losse invloed; legitimiteit +3 bij verbranden.
VERBORGEN_STEUN = {"Econoom": 1.0, "Expansionist": 1.0, "Institutionalist": 2.0, "Diplomaat": 3.0}
VERBRAND_KANS = {"Econoom": 0.0, "Expansionist": 0.0, "Institutionalist": 0.4, "Diplomaat": 0.2}
INITIATIEF_GEWICHT = {"Econoom": 1.0, "Expansionist": 1.0, "Institutionalist": 2.0, "Diplomaat": 3.0}

# Publieke Werken: kans per P dat die aan Publieke Werken wordt besteed.
PW_KANS = {"Econoom": 0.6, "Expansionist": 0.2, "Institutionalist": 0.8, "Diplomaat": 0.4}

# Factiebieden (alleen voor de variant met factiepunten): gewicht bij winnen van een factie.
FACTIE_GEWICHT = {"Econoom": 1.0, "Expansionist": 1.0, "Institutionalist": 1.3, "Diplomaat": 1.3}

# ---------------------------------------------------------------- het VP-voorstel (parameters)
VOORSTEL = {
    # Eindtelling sporen: VP per bereikt drempelniveau (cumulatief), plus een bedrag voor het maximum.
    "spoor_drempels": {4: 1, 6: 2, 8: 3},
    "spoor_max": 4,
    # Deep Space: VP op hemellichamen.
    "ds_l2_kans": 0.8, "ds_l2_vp": 1,
    "ds_l3_vp": 3, "ds_l3_kans_hoog": 1 / 3, "ds_l3_vp_hoog": 3,
    # Politiek: +1 VP voor spelers op de winnende variant, +1 VP voor de initiatiefnemer.
    "politiek": True, "stemronde_kans": 0.85, "stem_vp": 2, "initiatief_vp": 2,
    # Publieke Werken (bestaand, TESTBASELINE): 1 VP per besteed P.
    "pw": True,
    # Deep Space: "claims" (oud) of "bezet" (besluit 20-12-2026).
    "ds_modus": "claims",
    # Variant: 1 VP voor de 1e plaats op elke factie.
    "factie_vp": 0,
    # Missiekaart (bestaand): barometerbonus.
    "barometer": True,
    # Budgetfactor per route (voor gevoeligheidsanalyse).
    "budget_factor": {r: 1.0 for r in ROUTES},
}


def poisson(lam, rng):
    if lam <= 0:
        return 0
    limit, k, p = math.exp(-lam), 0, 1.0
    while True:
        p *= rng.random()
        if p <= limit:
            return k
        k += 1


def weighted_order(items, weights, rng):
    """Willekeurige volgorde, waarbij hoge gewichten eerder komen (Efraimidis-Spirakis)."""
    keyed = [(rng.random() ** (1.0 / w), it) for it, w in zip(items, weights)]
    keyed.sort(reverse=True)
    return [it for _, it in keyed]


def spoor_vp(level, track, voorstel):
    vp = 0
    for drempel, waarde in sorted(voorstel["spoor_drempels"].items()):
        if level >= drempel:
            vp = waarde
    if level >= TRACK_MAX[track]:
        vp = voorstel["spoor_max"]
    return vp


def nieuw_hemellichaam(laag, voorstel, rng):
    if laag == 2:
        heeft_vp = rng.random() < voorstel["ds_l2_kans"]
        return {"laag": 2, "vp": voorstel["ds_l2_vp"] if heeft_vp else 0,
                "geld": GELD_L2_VP if heeft_vp else GELD_L2_ZONDER, "houder": None, "gehad": set()}
    heeft_vp = rng.random() < 5 / 6
    vp = (voorstel["ds_l3_vp_hoog"] if rng.random() < voorstel["ds_l3_kans_hoog"] else voorstel["ds_l3_vp"]) if heeft_vp else 0
    return {"laag": 3, "vp": vp, "geld": GELD_L3_VP if heeft_vp else GELD_L3_ZONDER, "houder": None, "gehad": set()}


def deep_space_bezet(routes, g, grid, voorstel, rng, publiek, per_bron, stats, eind):
    """Eén generatie Deep Space in de stand "bezet". grid is een lijst hemellichamen die blijven liggen."""
    n = len(routes)
    for laag, nieuw, maximum in ((2, NIEUW_L2, MAX_L2), (3, NIEUW_L3, MAX_L3)):
        for _ in range(poisson(nieuw[g], rng)):
            if sum(1 for h in grid if h["laag"] == laag) < maximum:
                grid.append(nieuw_hemellichaam(laag, voorstel, rng))
    # Vlootcapaciteit: elke positie kost een vloot. Posities boven de capaciteit worden losgelaten
    # (de minst waardevolle eerst).
    # De vlootladder begrenst het totaal: de vloten van de vorige generatie (stand bij aanvang).
    capaciteit, bereik_laag = {}, {}
    for i, r in enumerate(routes):
        if voorstel.get("vlootladder", True):
            # Drempels gelden zodra de sporen ze halen: stand aan het einde van deze generatie.
            bereik_laag[i] = reach(niveau_in_gen(eind[i], "T", g), niveau_in_gen(eind[i], "D", g))
        else:
            bereik_laag[i] = 3 if g >= REACH3_VANAF[r] else 2
        wens = round(POSITIES[r][g] * voorstel.get("posities_factor", 1.0)) \
            + (STROOPTOCHTEN[r][g] if voorstel.get("strooptochten") else 0)
        if voorstel.get("vlootladder", True):
            gv = g
            wens = min(wens, vloten(niveau_in_gen(eind[i], "I", gv), niveau_in_gen(eind[i], "D", gv)))
        capaciteit[i] = wens
    for i in range(n):
        eigen = sorted((h for h in grid if h["houder"] == i), key=lambda h: (h["laag"], h["vp"]))
        for h in eigen[:max(0, len(eigen) - capaciteit[i])]:
            h["houder"] = None
    vorige = {id(h): h["houder"] for h in grid}
    # Spelers zetten om de beurt één vloot in; militaire routes zijn wat vaker eerder.
    wil = {i: min(capaciteit[i], round(POSITIES[r][g] * voorstel.get("posities_factor", 1.0))) for i, r in enumerate(routes)}
    actief = True
    while actief:
        actief = False
        for i in weighted_order(list(range(n)), [2.0 if routes[i] in MILITAIR else 1.0 for i in range(n)], rng):
            if sum(1 for h in grid if h["houder"] == i) >= wil[i]:
                continue
            bereik = [h for h in grid if h["laag"] <= bereik_laag[i]]
            vrij = [h for h in bereik if h["houder"] is None]
            if vrij:
                doel = max(vrij, key=lambda h: (h["laag"], h["vp"], rng.random()))
                doel["houder"] = i
                actief = True
                continue
            wil[i] -= 1  # de vloot wordt hoe dan ook ingezet: aanvallen of iets anders doen
            actief = True
            vijand = [h for h in bereik if h["houder"] not in (None, i)]
            if not vijand or rng.random() >= AANVAL_KANS[routes[i]] * voorstel.get("aanval_factor", 1.0):
                continue
            doel = max(vijand, key=lambda h: (h["laag"], h["vp"], rng.random()))
            kans = AANVAL_BASIS + (MILITAIR_VOORDEEL if routes[i] in MILITAIR else 0) \
                - (MILITAIR_VOORDEEL if routes[doel["houder"]] in MILITAIR else 0)
            stats["aanvallen"] += 1
            if rng.random() < kans:
                doel["houder"] = i
                stats["afgepakt"] += 1
                wil[i] += 1
    # Variant: stroop­tochten op posities met VP die de aanvaller nog niet heeft gehad.
    if voorstel.get("strooptochten"):
        for i, r in enumerate(routes):
            for _ in range(STROOPTOCHTEN[r][g]):
                if sum(1 for h in grid if h["houder"] == i) >= capaciteit[i]:
                    break
                doelen = [h for h in grid if h["houder"] not in (None, i) and h["vp"] and i not in h["gehad"]
                          and h["laag"] <= bereik_laag[i]]
                if not doelen:
                    break
                doel = max(doelen, key=lambda h: (h["vp"], rng.random()))
                kans = AANVAL_BASIS + (MILITAIR_VOORDEEL if r in MILITAIR else 0) \
                    - (MILITAIR_VOORDEEL if routes[doel["houder"]] in MILITAIR else 0)
                stats["aanvallen"] += 1
                if rng.random() < kans:
                    doel["houder"] = i
                    stats["afgepakt"] += 1
    # Statusfase stap 4.
    for h in grid:
        i = h["houder"]
        if i is None:
            continue
        if vorige[id(h)] == i:
            per_bron[i]["ds_geld"] += BEZETTING[h["laag"]]
            stats["bezettingen"] += 1
            per_bron[i]["ds_pot"] += voorstel.get("pot_per_bezetting", 0)
            if voorstel.get("vp_per_generatie"):
                publiek[i] += h["vp"]
                per_bron[i]["deepspace"] += h["vp"]
            continue
        stats["innames"] += 1
        per_bron[i]["ds_geld"] += h["geld"]
        per_bron[i]["ds_pot"] += POTWAARDE
        if i not in h["gehad"]:
            h["gehad"].add(i)
            publiek[i] += h["vp"]
            per_bron[i]["deepspace"] += h["vp"]
    stats["l2_vol"][g] += 1 if sum(1 for h in grid if h["laag"] == 2) >= MAX_L2 else 0



def speel_tafel(routes, voorstel, rng, stats=None):
    n = len(routes)
    grid = []
    if stats is None:
        stats = {"aanvallen": 0, "afgepakt": 0, "innames": 0, "bezettingen": 0, "l2_vol": [0] * GENS}
    bronnen = ["missie", "deepspace", "politiek", "publieke_werken", "factie", "spoor", "ds_geld", "ds_pot"]
    publiek = [0.0] * n                               # alles behalve de sporen (tijdens het spel zichtbaar)
    per_bron = [{b: 0.0 for b in bronnen} for _ in range(n)]
    publiek_na_gen = []                               # publieke VP na elke generatie

    # Eindniveaus van de sporen trekken (met een lineaire groei voor I tijdens het spel).
    eind = []
    for r in routes:
        niveaus = {}
        for t in TRACKS:
            gem, sd = END_LEVELS[r][t]
            if t == "I" and r == "Expansionist" and voorstel.get("eind_i_expansionist"):
                gem = voorstel["eind_i_expansionist"]
            niveaus[t] = max(0, min(TRACK_MAX[t], round(rng.gauss(gem, sd))))
        eind.append(niveaus)

    for g in range(GENS):
        # --- missie (collectief, links)
        kandidaten = []
        for i, r in enumerate(routes):
            budget = BUDGET[r][g] * voorstel["budget_factor"][r] * rng.uniform(0.8, 1.2) * MISSIE_AANDEEL[r]
            if rng.random() < MISSIE_KANS[r]:
                kandidaten.append((i, budget))
        volgorde = weighted_order(kandidaten, [MISSIE_VOLGORDE[routes[i]] for i, _ in kandidaten], rng)
        kosten, vp_slot = [12, 8, 4], [3, 2, 1]
        gevuld = []                                   # (speler, slot)
        links_betaald = 0
        for i, budget in volgorde:
            slot = len(gevuld)
            if slot >= 3:
                break
            if budget >= kosten[slot]:
                gevuld.append((i, slot))
                links_betaald += kosten[slot]
        rechts = sum(4 for i in range(n) if i not in [x for x, _ in gevuld] and rng.random() < 0.35)
        bonus = voorstel["barometer"] and (links_betaald + rechts) >= 24
        for i, slot in gevuld:
            vp = vp_slot[slot] + (1 if bonus else 0)
            publiek[i] += vp
            per_bron[i]["missie"] += vp

        # --- Deep Space
        if voorstel["ds_modus"] == "bezet":
            deep_space_bezet(routes, g, grid, voorstel, rng, publiek, per_bron, stats, eind)
        potentieel2 = [(i, poisson(CLAIMS_L2[r][g], rng)) for i, r in enumerate(routes)]
        potentieel3 = [(i, poisson(CLAIMS_L3[r][g], rng)) for i, r in enumerate(routes)]
        if voorstel.get("claims_vlootladder"):
            # Elke vloot claimt hooguit één hemellichaam per generatie (claim in stap 4), en alleen binnen Reach.
            gv = g
            for idx, (i, k3) in enumerate(potentieel3):
                cap = vloten(niveau_in_gen(eind[i], "I", gv), niveau_in_gen(eind[i], "D", gv))
                rl = reach(niveau_in_gen(eind[i], "T", gv), niveau_in_gen(eind[i], "D", gv))
                k3 = min(k3, cap) if rl >= 3 else 0
                if rl < 2:
                    cap = 0
                potentieel3[idx] = (i, k3)
                potentieel2[idx] = (i, min(potentieel2[idx][1], cap - k3))
        for laag, pot, cap in (((2, potentieel2, TAFEL_CAP_L2), (3, potentieel3, TAFEL_CAP_L3))
                               if voorstel["ds_modus"] == "claims" else ()):
            muntjes = [i for i, k in pot for _ in range(k)]
            rng.shuffle(muntjes)
            for i in muntjes[:cap]:
                if laag == 2:
                    vp = voorstel["ds_l2_vp"] if rng.random() < voorstel["ds_l2_kans"] else 0
                else:
                    vp = voorstel["ds_l3_vp_hoog"] if rng.random() < voorstel["ds_l3_kans_hoog"] else voorstel["ds_l3_vp"]
                publiek[i] += vp
                per_bron[i]["deepspace"] += vp
                per_bron[i]["ds_geld"] += (GELD_L2_VP if vp else GELD_L2_ZONDER) if laag == 2 else (GELD_L3_VP if vp else GELD_L3_ZONDER)
                per_bron[i]["ds_pot"] += POTWAARDE
                stats["innames"] += 1

        # --- politiek: stemronde over een wet
        if voorstel["politiek"] and rng.random() < voorstel["stemronde_kans"]:
            initiatief = rng.choices(range(n), weights=[INITIATIEF_GEWICHT[r] for r in routes])[0]
            kracht = [0.0, 0.0, 0.0]
            keuze = []
            for i, r in enumerate(routes):
                open_kracht = eind[i]["I"] * (g + 1) / GENS
                verborgen = max(0, round(rng.uniform(0.5, 1.5) * VERBORGEN_STEUN[r]))
                verbrand = 3 if rng.random() < VERBRAND_KANS[r] else 0
                v = rng.randrange(3)
                kracht[v] += open_kracht + verborgen + verbrand + (1 if i == initiatief else 0)
                keuze.append(v)
            top = max(kracht)
            winnaars = [v for v in range(3) if kracht[v] == top]
            winnend = rng.choice(winnaars)
            for i in range(n):
                if keuze[i] == winnend:
                    publiek[i] += voorstel["stem_vp"]
                    per_bron[i]["politiek"] += voorstel["stem_vp"]
            publiek[initiatief] += voorstel["initiatief_vp"]
            per_bron[initiatief]["politiek"] += voorstel["initiatief_vp"]

        # --- Publieke Werken
        if voorstel["pw"]:
            for i, r in enumerate(routes):
                p_voorraad = 2 + (1 if rng.random() < 0.3 else 0)
                vp = sum(1 for _ in range(p_voorraad) if rng.random() < PW_KANS[r])
                publiek[i] += vp
                per_bron[i]["publieke_werken"] += vp

        # --- variant: factiepunten
        if voorstel["factie_vp"]:
            for _ in range(5):
                w = rng.choices(range(n), weights=[FACTIE_GEWICHT[r] for r in routes])[0]
                publiek[w] += voorstel["factie_vp"]
                per_bron[w]["factie"] += voorstel["factie_vp"]

        publiek_na_gen.append(list(publiek))

    # --- eindtelling: variant waarin wie een hemellichaam bezet houdt de VP nog een keer krijgt.
    # Pas na de laatste publieke momentopname, net als de sporen.
    if voorstel["ds_modus"] == "bezet" and voorstel.get("eind_vp"):
        for h in grid:
            if h["houder"] is not None:
                publiek[h["houder"]] += h["vp"]
                per_bron[h["houder"]]["deepspace"] += h["vp"]

    # --- eindtelling sporen
    totaal = list(publiek)
    for i in range(n):
        s = sum(spoor_vp(eind[i][t], t, voorstel) for t in TRACKS)
        totaal[i] += s
        per_bron[i]["spoor"] += s
    return totaal, per_bron, publiek_na_gen


def uitslag(totaal):
    top = max(totaal)
    winnaars = [i for i, v in enumerate(totaal) if v == top]
    return winnaars


def draai(voorstel, tafels, seed):
    rng = random.Random(seed)
    wins = {r: 0.0 for r in ROUTES}
    som = {r: {} for r in ROUTES}
    totalen = {r: [] for r in ROUTES}
    winscores, marges = [], []
    leider_gen4_wint, leider_voor_eind_wint = 0, 0
    stats = {"aanvallen": 0, "afgepakt": 0, "innames": 0, "bezettingen": 0, "l2_vol": [0] * GENS}
    for _ in range(tafels):
        routes = ROUTES[:]
        rng.shuffle(routes)
        totaal, per_bron, na_gen = speel_tafel(routes, voorstel, rng, stats)
        winnaars = uitslag(totaal)
        for w in winnaars:
            wins[routes[w]] += 1.0 / len(winnaars)
        gesorteerd = sorted(totaal, reverse=True)
        winscores.append(gesorteerd[0])
        marges.append(gesorteerd[0] - gesorteerd[1])
        l4 = na_gen[3]
        leiders4 = [i for i, v in enumerate(l4) if v == max(l4)]
        l5 = na_gen[4]
        leiders5 = [i for i, v in enumerate(l5) if v == max(l5)]
        leider_gen4_wint += sum(1 for w in winnaars if w in leiders4) / len(winnaars) * (1 if set(winnaars) & set(leiders4) else 0)
        leider_voor_eind_wint += (1 if set(winnaars) & set(leiders5) else 0)
        for i, r in enumerate(routes):
            totalen[r].append(totaal[i])
            for b, v in per_bron[i].items():
                som[r][b] = som[r].get(b, 0.0) + v
    res = {
        "win": {r: wins[r] / tafels for r in ROUTES},
        "gem": {r: {b: v / tafels for b, v in som[r].items()} for r in ROUTES},
        "totaal": {r: statistics.mean(totalen[r]) for r in ROUTES},
        "sd": {r: statistics.pstdev(totalen[r]) for r in ROUTES},
        "winscore_gem": statistics.mean(winscores),
        "winscore_p10": sorted(winscores)[int(0.1 * tafels)],
        "winscore_p90": sorted(winscores)[int(0.9 * tafels)],
        "marge_gem": statistics.mean(marges),
        "marge_le2": sum(1 for m in marges if m <= 2) / tafels,
        "marge_le4": sum(1 for m in marges if m <= 4) / tafels,
        "leider_gen4": leider_gen4_wint / tafels,
        "leider_voor_eind": leider_voor_eind_wint / tafels,
        "ds": {k: (v / tafels if not isinstance(v, list) else [x / tafels for x in v]) for k, v in stats.items()},
    }
    return res


def tabel(titel, res):
    print(f"\n=== {titel}")
    print(f"{'route':<18}{'win%':>6}{'totaal':>8}{'sd':>6}  " + "".join(f"{b[:8]:>9}" for b in ["missie", "deepspace", "politiek", "publieke_werken", "factie", "spoor"]))
    for r in ROUTES:
        g = res["gem"][r]
        print(f"{r:<18}{100*res['win'][r]:>6.1f}{res['totaal'][r]:>8.1f}{res['sd'][r]:>6.1f}  " + "".join(f"{g.get(b,0):>9.1f}" for b in ["missie", "deepspace", "politiek", "publieke_werken", "factie", "spoor"]))
    print(f"winnende score gem {res['winscore_gem']:.1f} (p10 {res['winscore_p10']:.0f}, p90 {res['winscore_p90']:.0f}); "
          f"marge 1e-2e gem {res['marge_gem']:.1f}; marge <=2: {100*res['marge_le2']:.0f}%; <=4: {100*res['marge_le4']:.0f}%")
    ds = res["ds"]
    print("Deep Space-geld per partij (kaart + bezetting): " + ", ".join(f"{r} {res['gem'][r]['ds_geld']:.1f}" for r in ROUTES)
          + f"; pot uit hemellichamen per partij {sum(res['gem'][r]['ds_pot'] for r in ROUTES):.1f}")
    print(f"innames per partij {ds['innames']:.1f}; bezettingen (generaties vastgehouden) {ds['bezettingen']:.1f}; aanvallen op posities {ds['aanvallen']:.1f}, waarvan geslaagd {ds['afgepakt']:.1f}; "
          f"laag 2 vol na gen 1-5: " + " / ".join(f"{100*x:.0f}%" for x in ds["l2_vol"]))
    print(f"publieke leider na gen 4 wint: {100*res['leider_gen4']:.0f}%; publieke leider vóór de eindtelling wint: {100*res['leider_voor_eind']:.0f}%")


def varianten():
    v = {}
    base = VOORSTEL
    v["0. Voorstel"] = base
    x = copy.deepcopy(base); x["claims_vlootladder"] = True
    v["0a. Oud (claimen en verdwijnen), met vlootladder en Reach als grens"] = x
    x = copy.deepcopy(base); x["claims_vlootladder"] = True; x["eind_i_expansionist"] = 6
    v["0a2. Als 0a, Expansionist investeert in I (eindniveau I 6)"] = x
    x = copy.deepcopy(base); x["ds_modus"] = "bezet"
    v["0b. Bezet houden (besluit 20-12-2026)"] = x
    x = copy.deepcopy(base); x["spoor_drempels"] = {}; x["spoor_max"] = 0
    v["1a. Zonder sporen-VP"] = x
    x = copy.deepcopy(base); x["ds_l2_vp"] = 0; x["ds_l3_vp"] = 0; x["ds_l3_vp_hoog"] = 0
    v["1b. Zonder Deep Space-VP"] = x
    x = copy.deepcopy(base); x["politiek"] = False
    v["1c. Zonder politiek-VP"] = x
    x = copy.deepcopy(base); x["pw"] = False
    v["1d. Zonder Publieke Werken"] = x
    x = copy.deepcopy(base); x["spoor_drempels"] = {4: 1, 6: 4, 8: 7}; x["spoor_max"] = 10
    v["2a. Sporen-VP x1,5"] = x
    x = copy.deepcopy(base); x["spoor_drempels"] = {4: 1, 6: 2, 8: 3}; x["spoor_max"] = 4
    v["2b. Sporen-VP x0,6"] = x
    x = copy.deepcopy(base); x["ds_l2_kans"] = 1.0; x["ds_l3_vp"] = 3; x["ds_l3_vp_hoog"] = 4
    v["2c. Deep Space-VP hoog (laag 2: 1, laag 3: 3 of 4)"] = x
    x = copy.deepcopy(base); x["ds_l2_kans"] = 0.3; x["ds_l3_vp"] = 1; x["ds_l3_vp_hoog"] = 2
    v["2d. Deep Space-VP laag (laag 2: 0,3; laag 3: 1 of 2)"] = x
    x = copy.deepcopy(base); x["stem_vp"] = 2; x["initiatief_vp"] = 2
    v["2e. Politiek-VP x2"] = x
    x = copy.deepcopy(base); x["factie_vp"] = 1
    v["3a. Variant: +1 VP voor de 1e plaats per factie"] = x
    x = copy.deepcopy(base); x["budget_factor"]["Institutionalist"] = 1.5
    v["3b. Institutionalist heeft 50% meer geld"] = x
    x = copy.deepcopy(base); x["barometer"] = False
    v["3c. Zonder barometerbonus"] = x
    # Gevoeligheid van het bezet houden.
    b = copy.deepcopy(base); b["ds_modus"] = "bezet"
    x = copy.deepcopy(b); x["posities_factor"] = 1.5
    v["4a. Bezet: routes houden 50% meer posities vast"] = x
    x = copy.deepcopy(b); x["aanval_factor"] = 0.0
    v["4b. Bezet: niemand valt aan"] = x
    x = copy.deepcopy(b); x["aanval_factor"] = 1.5
    v["4c. Bezet: 50% meer aanvallen"] = x
    # Gekozen door Martijn op 21-12-2026: 5b plus 1 geld voor de pot per bezette generatie.
    x = copy.deepcopy(b); x["vp_per_generatie"] = True; x["pot_per_bezetting"] = 1
    v["0c. Gekozen (21-12-2026): bezet + VP elke generatie + 1 potgeld per bezetting"] = x
    y = copy.deepcopy(x); y["vlootladder"] = False
    v["0d. Als 0c, zonder vlootladder en Reach als grens (zoals de doorrekening van 21-12, eerste versie)"] = y
    y = copy.deepcopy(x); y["eind_i_expansionist"] = 6
    v["0e. Als 0c, Expansionist investeert in I (eindniveau I 6 in plaats van 3)"] = y
    # Mogelijke reparaties voor de Expansionist.
    x = copy.deepcopy(b); x["eind_vp"] = True
    v["5a. Bezet + VP nog een keer voor wie bij het einde bezet houdt"] = x
    x = copy.deepcopy(b); x["vp_per_generatie"] = True
    v["5b. Bezet + VP elke generatie dat je het houdt"] = x
    x = copy.deepcopy(b); x["strooptochten"] = True
    v["5c. Bezet + Expansionist pakt actief VP-posities af"] = x
    x = copy.deepcopy(b); x["ds_l2_vp"] = 2; x["ds_l3_vp"] = 5; x["ds_l3_vp_hoog"] = 5
    v["5d. Bezet + VP op de kaarten omhoog (laag 2: 2, laag 3: 5)"] = x
    x = copy.deepcopy(b); x["eind_vp"] = True; x["strooptochten"] = True
    v["5e. Bezet + 5a en 5c samen"] = x
    return v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tafels", type=int, default=20000)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--alleen-deep-space", action="store_true", help="alleen de Deep Space-varianten")
    args = ap.parse_args()
    for titel, v in varianten().items():
        if args.alleen_deep_space and not titel.startswith(("0", "4", "5")):
            continue
        tabel(titel, draai(v, args.tafels, args.seed))


if __name__ == "__main__":
    main()
