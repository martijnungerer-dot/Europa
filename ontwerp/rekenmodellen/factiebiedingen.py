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


def g_gemiddeld(aantal, gens=range(1, 5)):
    """Gemiddelde waarde van G-tokens over de gegeven generaties."""
    gens = list(gens)
    return sum(g_tokens_waarde(g, TYPISCH_G[g], aantal) for g in gens) / len(gens)


# Generaties 1 t/m 4: na de statusfase volgt nog een biedfase, dus abilities en
# gewonnen Acties zijn bruikbaar. Generatie 5: het spel eindigt na de statusfase (§2);
# gebruiksrechten voor de volgende biedfase vervallen; middelen die in deze statusfase nog
# inzetbaar zijn (geld, materialen, losse invloed: stap 7a en 7c) en spoor-VP tellen wel.
CORP_KAART = (0 + 2 * MATERIAAL + INVLOED + 3) / 4 + 3.75 / 4  # eigen effect + 1/4 van de pot
EUROPA_VERENIGD = 2 * VP + 0.7 * 2 * VP  # +2 VP zeker, +2 VP met 70 % kans (aangenomen variant)


# Regels: "nieuw" = §7 na de besluiten van 20-12-2026 (A1, B3, C1); "oud" = daarvoor.
REGELS = "nieuw"


def facties(gen=None):
    """Onderdelen per factie. gen=None: gemiddelde van generatie 1 t/m 4; gen=5: laatste generatie.

    Een Actie die een hoofdactie kost, telt als meerwaarde boven een gewone hoofdactie.
    """
    laatste = gen == 5
    token = SPOOR_VP_PER_TOKEN if laatste else TOKEN  # in generatie 5 alleen nog spoor-VP
    g1 = g_tokens_waarde(5, TYPISCH_G[5], 1) if laatste else g_gemiddeld(1)
    g2 = g_tokens_waarde(5, TYPISCH_G[5], 2) if laatste else g_gemiddeld(2)
    bruikbaar = 0 if laatste else 1  # abilities en Acties voor de volgende biedfase
    nieuw = REGELS == "nieuw"
    # B3: VP-haak; in generatie 5 direct uitbetaald, anders bij gebruik (Prospecteerders: kans 70 %)
    vp_corp = VP if nieuw else 0
    vp_prosp = (VP if laatste else 0.7 * VP) if nieuw else 0
    return {
        "Corporatie": {
            "ability": 1 * bruikbaar,  # 3 geld = 1 invloed: koers gelijk aan §3, alleen flexibiliteit
            "direct": 4 * GELD + 2 * INVLOED,
            "indirect": g2,
            "actie": max(CORP_KAART - HOOFDACTIE, 0) * bruikbaar + vp_corp,
        },
        "Denktank": {
            "ability": 2 * bruikbaar,  # kopen op een geblokkeerde tegel: situationeel
            "direct": 3 * token,
            "indirect": INVLOED + INVLOEDSKAART * bruikbaar,
            "actie": 6 * bruikbaar,  # Technological Prowess bespaart ±6 op een kaart
        },
        "Kolonistenraad": {
            "ability": TIJDELIJKE_P * bruikbaar,
            "direct": INVLOED,  # ook in generatie 5 inzetbaar bij Europa Verenigd (stap 7c)
            "indirect": token,
            "actie": EUROPA_VERENIGD,  # in statusfase stap 7c, dus ook in generatie 5
        },
        "Prospecteerders": {
            "ability": 3 * bruikbaar,  # +1 snelheid op één gridactie per biedfase
            "direct": 2 * GELD + 2 * MATERIAAL,  # materialen ook in stap 7a nog bruikbaar
            "indirect": 2 * token,
            "actie": max(5 - HOOFDACTIE, 0) * bruikbaar + vp_prosp,  # Verkenningsmissie (2)
            "g_token": g1,
        },
        "Technisch Gilde": {
            "ability": 3 * bruikbaar,  # Noodreparatie
            "direct": token + INVLOEDSKAART * bruikbaar,
            "indirect": 0,
            "actie": (4 + 3 + (2 if nieuw else 0)) * bruikbaar,  # Reparatie (±4), Versnelde Bouw (±3); B3: + Herstructurering (±2)
        },
    }


FACTIES = facties()


def plaatsen(f, gen=None):
    d = facties(gen)[f]
    laatste = gen == 5
    token = SPOOR_VP_PER_TOKEN if laatste else TOKEN
    een = d["ability"] + d["direct"] + d["indirect"] + d["actie"]
    nieuw = REGELS == "nieuw"
    if f in ("Corporatie", "Denktank"):
        twee = max(d["direct"], d["indirect"], d["actie"], d["ability"])
        drie = d["ability"]
    elif f == "Kolonistenraad":
        vakbond = 0 if laatste else TIJDELIJKE_P - 3 * INVLOED  # 3 losse invloed voor 1 tijdelijke P
        if nieuw:  # A1: Direct en Indirect samen naar de 2e plaats
            een -= d["direct"] + d["indirect"]
            twee = max(d["direct"] + d["indirect"], vakbond)
        else:
            twee = max(token, vakbond)
        drie = max(INVLOED, vakbond)
    elif f == "Prospecteerders":
        vm1 = 0 if laatste else 1.5
        twee = d["ability"] + max(token, vm1)  # ability + D-token of Verkenningsmissie (1)
        drie = max(d["g_token"], d["ability"])  # G-token (via inkomen) of ability
    else:  # Technisch Gilde
        twee = (0 if laatste else 4) + d["ability"]  # één Gilde-actie + Noodreparatie
        drie = max(INVLOED, d["ability"])
    return een, twee, drie


def corporatie_indirect(gen):
    return g_tokens_waarde(gen, TYPISCH_G[gen])


def kosten(bod):
    """Geld plus het aantal hoofdacties dat het bod kost (munten 5, 3, 1)."""
    acties, rest = 0, bod
    for munt in (5, 3, 1):
        while rest >= munt:
            rest -= munt
            acties += 1
    return bod + acties * HOOFDACTIE


def main():
    global HOOFDACTIE, REGELS
    for regels in ("oud", "nieuw"):
        REGELS = regels
        print(f"\n===== Regels: {regels} =====\n")
        tabellen()
    print("\nGevoeligheid (regels nieuw):")
    for h in (0, 3, 5):
        HOOFDACTIE = h
        print(f"  hoofdactie {h}: " + ", ".join(f"{f} {plaatsen(f)[0]:.0f} (bod 10 → {plaatsen(f)[0] / kosten(10):.1f}×)" for f in FACTIES))
    HOOFDACTIE = 3


def tabellen():
    print(f"Aannames: hoofdactie {HOOFDACTIE}, token {TOKEN} (gebruik {TOKEN_GEBRUIK} + spoor-VP {SPOOR_VP_PER_TOKEN}), invloedskaart {INVLOEDSKAART}, VP {VP}\n")
    print("Generatie 1 t/m 4 (gemiddeld):\n")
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
        min2 = 3 if REGELS == "nieuw" else 1  # C1: de 2e plaats vraagt een totaalbod van minstens 3
        rang_cellen = f"2e (bod {min2}) {b / kosten(min2):.1f}×, 3e (bod 1) {c / kosten(1):.1f}×"
        breakeven = max([x for x in range(1, 26) if kosten(x) <= a], default=0)
        print(f"| {f} | " + " | ".join(cellen) + f" | {breakeven} |   (goedkoopste rang: {rang_cellen})")

    print("\nCorporatie, Indirect (+2 G) per generatie:", {g: corporatie_indirect(g) for g in range(1, 6)})

    print("\nGeneratie 5 (geen volgende biedfase; alleen statusfase-effecten en spoor-VP):\n")
    print("| Factie | 1e plaats | 2e plaats | 3e plaats | bod 5 |")
    print("|---|---|---|---|---|")
    for f in FACTIES:
        a, b, c = plaatsen(f, 5)
        print(f"| {f} | {a:.0f} | {b:.0f} | {c:.0f} | {a / kosten(5):.1f}× |")

if __name__ == "__main__":
    main()
