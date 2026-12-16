"""Rekenmodel: waarde van factiebeloningen tegenover de inzet.

Doel: per factie en per plaats de beloning uitdrukken in geldwaarde en die
vergelijken met de inzet (biedmunten van 1, 3 of 5 per hoofdactie, all-pay).

Bronnen: §3 (conversietabel), §6 (bieden), §7 (facties), §15 (prijsreferentie),
§2 (VP), §19 (Europa Verenigd), data/eventkaarten.csv (Corporatiekaarten),
ontwerp/voorstel-hemellichamen-decks.md (ontwikkelingstoken ≈ 4).

Alle waarden zijn schattingen en staan hieronder als parameter, zodat ze na de
playtest kunnen worden bijgesteld. Draaien: python3 factiebiedingen.py
"""

# --- Ankerwaarden (geldwaarde) -------------------------------------------
GELD = 1
MATERIAAL = 2          # §3
INVLOED = 3            # §3, losse invloed
VP = 9                 # §3 / §15
TOKEN_GEBRUIK = 4      # gebruikswaarde ontwikkelingstoken T/D/I (hemellichamen-voorstel: 2 tokens ≈ 8)
# Spoor-VP bij de eindtelling (§2): 1 VP per twee niveaus vanaf niveau 4, dus ±0,5 VP per
# token, maar alleen als de speler die niveaus haalt; aanname: in de helft van de gevallen.
SPOOR_VP_PER_TOKEN = 0.5 * 9 * 0.5
TOKEN = TOKEN_GEBRUIK + SPOOR_VP_PER_TOKEN
INVLOEDSKAART = 3      # aanname: ongeveer één losse invloed
TIJDELIJKE_P = 6       # aanname: P-referentie is 9, maar tijdelijk en vraagt een hoofdactie
HOOFDACTIE = 3         # aanname: wat een gewone hoofdactie gemiddeld oplevert

# --- Corporatie: Indirect (+2 G) hangt af van de generatie --------------
INKOMEN = [0, 1, 2, 4, 6, 9, 12, 14, 16, 18]  # §15


def g_tokens_waarde(generatie, g_niveau, aantal=2):
    """Extra inkomen over de resterende statusfases plus spoor-VP.

    De tokens komen in statusfase stap 2 en tellen direct (§4); het inkomen volgt in
    stap 5 van dezelfde statusfase. Daarom telt de huidige generatie mee (6 - generatie).
    Let op: §7 zegt bij de Corporatie "verhoogt het inkomen in de volgende statusfase";
    met die lezing valt één uitkering weg (5 - generatie).
    """
    nieuw = min(g_niveau + aantal, 9)
    delta = INKOMEN[nieuw] - INKOMEN[g_niveau]
    return delta * (6 - generatie) + aantal * SPOOR_VP_PER_TOKEN


# Typisch G-niveau van een gemiddelde speler aan het eind van generatie g.
TYPISCH_G = {1: 0, 2: 1, 3: 2, 4: 3, 5: 4}


def corporatie_indirect(gen=None):
    if gen is None:  # gemiddelde over generatie 1 t/m 5
        return sum(g_tokens_waarde(g, TYPISCH_G[g]) for g in range(1, 6)) / 5
    return g_tokens_waarde(gen, TYPISCH_G[gen])


# --- Onderdelen per factie (netto: een Actie die een hoofdactie kost, is
#     gewaardeerd als meerwaarde boven een gewone hoofdactie) -------------
CORP_KAART = (0 + 2 * MATERIAAL + INVLOED + 3) / 4 + 3.75 / 4  # eigen effect + 1/4 van de pot
FACTIES = {
    "Corporatie": {
        "ability": 1,  # 3 geld = 1 invloed: koers gelijk aan §3, alleen flexibiliteit
        "direct": 4 * GELD + 2 * INVLOED,
        "indirect": corporatie_indirect(),
        "actie": max(CORP_KAART - HOOFDACTIE, 0),
    },
    "Denktank": {
        "ability": 2,  # kopen op een geblokkeerde tegel: situationeel
        "direct": 3 * TOKEN,
        "indirect": INVLOED + INVLOEDSKAART,
        "actie": 6,  # Technological Prowess bespaart ±6 op een kaart (vervangt de koopactie)
    },
    "Kolonistenraad": {
        "ability": TIJDELIJKE_P,
        "direct": INVLOED,
        "indirect": TOKEN,
        # Europa Verenigd: +2 VP zeker, +2 VP als hij op de aangenomen variant stemt
        # (kiest de kaart, +1 stemkracht, beslist bij gelijkstand): kans 70 %.
        "actie": 2 * VP + 0.7 * 2 * VP,
    },
    "Prospecteerders": {
        "ability": 3,  # +1 snelheid op één gridactie per biedfase
        "direct": 2 * GELD + 2 * MATERIAAL,
        "indirect": 2 * TOKEN,
        "actie": max(5 - HOOFDACTIE, 0),  # Verkenningsmissie (2), kost een hoofdactie
    },
    "Technisch Gilde": {
        "ability": 3,  # Noodreparatie
        "direct": TOKEN + INVLOEDSKAART,
        "indirect": 0,
        "actie": 4 + 3,  # twee Gilde-acties: Reparatie (±4) en Versnelde Bouw (±3)
    },
}


def plaatsen(f):
    d = FACTIES[f]
    een = d["ability"] + d["direct"] + d["indirect"] + d["actie"]
    if f == "Corporatie":
        twee = max(d["direct"], d["indirect"], d["actie"], d["ability"])
        drie = d["ability"]
    elif f == "Denktank":
        twee = max(d["direct"], d["indirect"], d["actie"], d["ability"])
        drie = d["ability"]
    elif f == "Kolonistenraad":
        vakbond = TIJDELIJKE_P - 3 * INVLOED  # 3 losse invloed voor 1 tijdelijke P
        twee = max(TOKEN, vakbond)
        drie = max(INVLOED, vakbond)
    elif f == "Prospecteerders":
        twee = d["ability"] + max(TOKEN, 1.5)  # ability + D-token of Verkenningsmissie (1)
        drie = max(TOKEN, d["ability"])  # G-token of ability
    else:  # Technisch Gilde
        twee = 4 + d["ability"]  # één Gilde-actie + Noodreparatie
        drie = max(INVLOED, d["ability"])
    return een, twee, drie


def kosten(bod):
    """Geld plus het aantal hoofdacties dat het bod kost (munten 5, 3, 1)."""
    acties, rest = 0, bod
    for munt in (5, 3, 1):
        while rest >= munt:
            rest -= munt
            acties += 1
    return bod + acties * HOOFDACTIE


def main():
    global HOOFDACTIE
    print(f"Aannames: hoofdactie {HOOFDACTIE}, token {TOKEN} (gebruik {TOKEN_GEBRUIK} + spoor-VP {SPOOR_VP_PER_TOKEN}), invloedskaart {INVLOEDSKAART}, VP {VP}\n")
    print("| Factie | 1e plaats | 2e plaats | 3e plaats | 1e − 2e |")
    print("|---|---|---|---|---|")
    for f in FACTIES:
        a, b, c = plaatsen(f)
        print(f"| {f} | {a:.0f} | {b:.0f} | {c:.0f} | {a - b:.0f} |")

    biedingen = [1, 3, 5, 8, 10, 13, 15]
    print("\nOpbrengst van de 1e plaats per ingezette geldwaarde (geld + hoofdacties):\n")
    print("| Factie | " + " | ".join(f"bod {b}" for b in biedingen) + " | break-even bod |")
    print("|---|" + "---|" * (len(biedingen) + 1))
    for f in FACTIES:
        a, b, c = plaatsen(f)
        cellen = [f"{a / kosten(x):.1f}" for x in biedingen]
        rang_cellen = f"2e {b / kosten(1):.1f}×, 3e {c / kosten(1):.1f}×"
        breakeven = max([x for x in range(1, 26) if kosten(x) <= a], default=0)
        print(f"| {f} | " + " | ".join(cellen) + f" | {breakeven} |   (bod 1 voor een rang: {rang_cellen})")

    print("\nCorporatie, Indirect (+2 G) per generatie:", {g: corporatie_indirect(g) for g in range(1, 6)})

    print("\nGevoeligheid 1e plaats voor de waarde van een hoofdactie:")
    for h in (0, 3, 5):
        HOOFDACTIE = h
        FACTIES["Corporatie"]["actie"] = max(CORP_KAART - h, 0)
        FACTIES["Prospecteerders"]["actie"] = max(5 - h, 0)
        print(f"  hoofdactie {h}: " + ", ".join(f"{f} {plaatsen(f)[0]:.0f} (bod 5 → {plaatsen(f)[0] / kosten(5):.1f}×)" for f in FACTIES))


if __name__ == "__main__":
    main()
