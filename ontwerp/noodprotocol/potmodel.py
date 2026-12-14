"""Potmodel Noodprotocol — Europa (voorstel, geen besluit).

Alleen standaardbibliotheek. Draai met:  python3 ontwerp/noodprotocol/potmodel.py

ALLE GETALLEN ZIJN AANNAMES tot de Monte Carlo-simulatie uit digitaal/ROADMAP.md
(fase 6) ze vervangt. Dit script toetst alleen de ordegrootte van het tekort en
het gedrag van de voorgestelde Noodprotocolregels (voorstel.md).

Deel 1: deterministisch model (verwachtingswaarden) per generatie en speelstijl.
Deel 2: kleine Monte Carlo over de eventkaarten met de voorgestelde regels
        (uitval = onbetaald onderhoud, herstel = level + 2, collectief verlies
        = twee opeenvolgende Catastrofes).
"""

import random
import statistics

SPELERS = 4
GENERATIES = 5
FACTIEONDERHOUD = 5          # regels/12
ANKERS = [1, 1, 1]           # drie ankertegels L1
PLEKKEN = {1: SPELERS + 4, 2: SPELERS + 1, 3: SPELERS - 1, 4: SPELERS - 2}  # regels/09

# Eventkaart: 5 kaarten per generatie (regels/05). Waardeverdeling is een aanname
# met gemiddelde 2,85 (doel ±13-15 per generatie).
EVENTWAARDEN = [1, 2, 3, 4, 5]
EVENTKANSEN = [0.10, 0.30, 0.35, 0.15, 0.10]
EVENT_GEM = sum(w * k for w, k in zip(EVENTWAARDEN, EVENTKANSEN))  # 2.85

# Deckvarianten: A = vast deck; B = deck dat per generatie 15% zwaarder wordt
# ("meegroeiend", een mogelijke fysieke vertaling van regels/15).
DECKS = {"A vast": lambda g: 1.0, "B meegroeiend": lambda g: 1.0 + 0.15 * (g - 1)}

# Speelstijlen (hele tafel speelt zo). Per generatie: tegels gebouwd in stap 7
# (als lijst levels), vaste P-voorraad totaal, aantal claims in laag 2/3,
# vrijwillige potbijdragen (missie links/rechts in geld), afkoop,
# onderhoudsverlagingen (Publieke Werken -3, Onderhoudscorps -4).
STIJLEN = {
    "Veel investeren": {
        "bouw":     [[1, 1, 1, 1], [1, 2, 2, 2], [2, 2, 3, 3], [3, 4, 4], []],
        "populatie": [8, 9, 10, 11, 12],
        "claims":   [0, 1, 2, 3, 4],
        "missie":   [4, 4, 4, 4, 4],
        "afkoop":   [1, 1, 1, 1, 1],
        "verlaging": [0, 0, 4, 4, 4],
    },
    "Weinig investeren": {
        "bouw":     [[1, 1], [1, 1], [1, 2], [2], []],
        "populatie": [8, 8, 8, 8, 8],
        "claims":   [0, 0, 1, 1, 1],
        "missie":   [20, 20, 20, 20, 20],
        "afkoop":   [2, 2, 2, 2, 2],
        "verlaging": [3, 3, 3, 3, 3],
    },
    "Generalist": {
        "bouw":     [[1, 1, 1], [1, 2, 2], [1, 2, 3], [2, 3], []],
        "populatie": [8, 8, 9, 10, 10],
        "claims":   [0, 1, 1, 2, 2],
        "missie":   [12, 12, 12, 12, 12],
        "afkoop":   [1, 1, 1, 1, 1],
        "verlaging": [0, 3, 3, 3, 3],
    },
}
CLAIM_POT = 2      # potwaarde per claim laag 2/3, eenmalig (regels/11: startpunt 2)
RENDABEL = 1       # geld per rendabele tegel per generatie; max 20% van de tegels


def controleer_plekken():
    for naam, s in STIJLEN.items():
        telling = {1: len(ANKERS), 2: 0, 3: 0, 4: 0}
        for bouw in s["bouw"]:
            for lv in bouw:
                telling[lv] += 1
        for lv, n in telling.items():
            assert n <= PLEKKEN[lv], f"{naam}: te veel L{lv}-tegels ({n})"


def rendabel(tegels):
    return RENDABEL * int(0.2 * len(tegels))


# ---------------------------------------------------------------- deel 1
def deterministisch(naam, s, deck):
    tegels = list(ANKERS)
    pot = 0.0
    rijen = []
    for g in range(1, GENERATIES + 1):
        i = g - 1
        infra = sum(tegels)
        bruto = FACTIEONDERHOUD + s["populatie"][i] + infra
        verschuldigd = max(0, bruto - s["verlaging"][i])
        events = 5 * EVENT_GEM * DECKS[deck](g)
        structureel = events + CLAIM_POT * s["claims"][i] + rendabel(tegels)
        vrijwillig = s["missie"][i] + s["afkoop"][i]
        struct_tekort = bruto - structureel
        beschikbaar = pot + structureel + vrijwillig
        saldo = beschikbaar - verschuldigd
        rijen.append((g, FACTIEONDERHOUD, s["populatie"][i], infra, bruto,
                      s["verlaging"][i], events, structureel, struct_tekort,
                      vrijwillig, saldo))
        pot = max(0.0, saldo)
        tegels += s["bouw"][i]
    return rijen


def druk_deterministisch():
    kop = ("gen", "fact", "pop", "infra", "bruto", "verl", "events",
           "struct.ink", "struct.tekort", "vrijw.", "potsaldo")
    for deck in DECKS:
        print(f"\n=== Deel 1 — verwachtingswaarden, deck {deck} ===")
        for naam, s in STIJLEN.items():
            print(f"\n{naam}")
            print(" | ".join(f"{k:>8}" for k in kop))
            for r in deterministisch(naam, s, deck):
                print(" | ".join(f"{v:>8.1f}" if isinstance(v, float) else f"{v:>8}" for v in r))


# ---------------------------------------------------------------- deel 2
def niveau(tekort, infra_actief):
    """Voorstel: Spanning 1-3, Catastrofe als de pot geen enkele tegel betaalt."""
    if tekort <= 0:
        return 0
    if tekort >= infra_actief:
        return 3
    if tekort <= 3:
        return 1
    return 2


def wijs_uitval_aan(actief, tekort):
    """Aanwijsregel: steeds een tegel met level <= resterend tekort
    (hoogste zo'n level), anders de laagste. Benadert de keuze van spelers
    die zo weinig mogelijk willen verliezen."""
    uitgevallen = []
    rest = tekort
    actief = sorted(actief)
    while rest > 0 and actief:
        passend = [t for t in actief if t <= rest]
        keuze = max(passend) if passend else min(actief)
        actief.remove(keuze)
        uitgevallen.append(keuze)
        rest -= keuze
    return actief, uitgevallen


def simuleer(s, deck, rng, vrijwillig_factor=1.0):
    actief = list(ANKERS)
    uit = []
    pot = 0
    niveaus = []
    catastrofe_vorige = False
    verloren = False
    for g in range(1, GENERATIES + 1):
        i = g - 1
        events = sum(round(rng.choices(EVENTWAARDEN, EVENTKANSEN)[0] * DECKS[deck](g))
                     for _ in range(5))
        pot += events + CLAIM_POT * s["claims"][i] + rendabel(actief + uit)
        pot += round((s["missie"][i] + s["afkoop"][i]) * vrijwillig_factor)
        infra = sum(actief)                        # uitgevallen tegels kosten niets
        vast = FACTIEONDERHOUD + s["populatie"][i]
        verschuldigd = max(0, vast + infra - s["verlaging"][i])
        tekort = max(0, verschuldigd - pot)
        nv = niveau(tekort, infra)
        niveaus.append(nv)
        if tekort:
            pot = 0
            actief, gevallen = wijs_uitval_aan(actief, min(tekort, infra))
            uit += gevallen
        else:
            pot -= verschuldigd
            # herstel uit de pot: level + 2 per tegel, goedkoopste eerst
            for t in sorted(uit):
                if pot >= t + 2:
                    pot -= t + 2
                    uit.remove(t)
                    actief.append(t)
        if nv == 3 and catastrofe_vorige:
            verloren = True
        catastrofe_vorige = nv == 3
        actief += s["bouw"][i]
    return niveaus, verloren


def druk_montecarlo(n=4000, seed=1412):
    rng = random.Random(seed)
    for factor, label in [(1.0, "vrijwillige bijdragen zoals aangenomen"),
                          (0.5, "vrijwillige bijdragen gehalveerd"),
                          (0.0, "geen vrijwillige bijdragen")]:
        print(f"\n=== Deel 2 — Monte Carlo ({n} partijen), {label} ===")
        print(f"{'stijl':<18} {'deck':<14} {'P(NP)/gen':>9} {'Spanning':>9} "
              f"{'Crisis':>7} {'Catastr.':>9} {'verlies':>8}")
        for naam, s in STIJLEN.items():
            for deck in DECKS:
                tel = [0, 0, 0, 0]
                verlies = 0
                for _ in range(n):
                    nvs, verl = simuleer(s, deck, rng, factor)
                    for nv in nvs:
                        tel[nv] += 1
                    verlies += verl
                tot = n * GENERATIES
                print(f"{naam:<18} {deck:<14} {(tot - tel[0]) / tot:>9.0%} "
                      f"{tel[1] / tot:>9.0%} {tel[2] / tot:>7.0%} "
                      f"{tel[3] / tot:>9.0%} {verlies / n:>8.1%}")


if __name__ == "__main__":
    controleer_plekken()
    print(f"Aanname eventkaart: gemiddeld {EVENT_GEM:.2f} geld, 5 kaarten = "
          f"{5 * EVENT_GEM:.1f} per generatie (deck A).")
    druk_deterministisch()
    druk_montecarlo()
