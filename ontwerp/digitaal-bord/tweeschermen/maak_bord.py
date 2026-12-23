#!/usr/bin/env python3
"""Maakt bord.html uit bron/bord.bron.html en de inhoud in data/.

Gebruik (in deze map):  python3 maak_bord.py
Na een wijziging van de opmaak eerst bron/tailwind.css vernieuwen, zie README.md.
"""
import base64
import csv
import json
import random
import re
from pathlib import Path

HIER = Path(__file__).resolve().parent
BORD = HIER.parent
DATA = BORD.parent.parent / "data"

SPELERS = 5
SPOOR = {
    "Magnaten": "G", "Ingenieurs": "T", "Wetenschappers": "T", "Kapiteins & Piraten": "D",
    "Commandanten": "D", "Politici": "I", "Diplomaten": "I", "Kolonisten": "P",
}
TOKEN = {"Tech": "T", "Deep Space": "D", "Invloed": "I"}

# Voorbeeldstand: wat er open ligt
# Symbool in de kopband, gelijk aan kaarten/maak_kaarten.py
KOPSYMBOOL = {"Magnaten": "geld", "Ingenieurs": "tandwiel", "Wetenschappers": "kolf", "Kapiteins & Piraten": "anker",
              "Commandanten": "zwaarden", "Politici": "tafel", "Diplomaten": "envelop", "Kolonisten": "huis"}
# De schuivende lijn, van plek 1 (nieuwste, alleen bekijken) tot plek 9 (valt er als eerste af)
MARKT = ["OK-systeemarchitect", "OK-pioniersfamilie", "OK-hoofd-onderhoud",
         "OK-laboratoriumhoofd-dietz", "OK-investeerder-solari", "OK-admiraal-thessaly",
         "OK-ambassadeur-van-ganymedes", "OK-cryo-transport-aurora", "OK-contractarbeiders"]
# Generatie 2: 3 kaarten Fase I en 2 kaarten Fase II (§14)
TIJDLIJN = ["EV1-01", "EV1-02", "EV1-03", "EV2-01", "EV2-11"]
MISSIE = "MI-het-buitenringkonvooi"
# Per spel een selectie: bij 5 spelers 9 plekken op L1 en 6 op L2 (§9). L3 en L4 hebben meer plekken dan tegels.
TEGELS = ["engineering-bay-l1", "scheepswerf-l1", "pompstation-l1", "interjovian-motion-systems-l1",
          "sensorpost-l1", "constructiewerf-l1", "diepteboorstation-l1", "extractieplatform-l1", "datacentrum-l1",
          "wapendepot-l2", "interjovian-motion-systems-l2", "schildfaciliteit-l2", "raffinaderij-l2",
          "inlichtingendienst-l2", "onderhoudscorps-l2",
          "interjovian-motion-systems-l3", "wapenarsenaal-l3", "hooggerechtshof-l3",
          "commandocentrum-l4", "het-conglomeraat-l4"]
GEBOUWD = {"engineering-bay-l1": ("Kolonie", "#2c6e7a"), "scheepswerf-l1": ("Kolonie", "#2c6e7a"),
           "pompstation-l1": ("Kolonie", "#2c6e7a"), "sensorpost-l1": ("Huis Halden", "#1d6a8c"),
           "interjovian-motion-systems-l1": ("Huis Marek", "#d97228")}
GRID = {  # kaart en vloten per vakje; None = nog niet ontdekt
    3: [("H3-01", ["Huis Marek"]), None, ("H3-02", []), None, ("H3-03", []), None, None, ("H3-04", []), None],
    2: [("H2-01", ["Huis Halden"]), ("H2-03", ["Huis Orsini"]), None, ("H2-04", []), ("H2-05", []), None],
    1: [("HD-01", ["Huis Halden"]), ("HD-02", []), ("HD-05", ["Huis Lindqvist"])],
}


def lees(naam):
    with open(DATA / f"{naam}.csv", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def op_id(naam):
    return {r["id"]: r for r in lees(naam)}


def leeg(tekst):
    return "" if tekst.strip() in ("", "—") else tekst.strip()


FACTIES = op_id("facties")


def ontwikkelingskaart(r):
    effect, *rest = re.split(r"\s*VERVAL\s*", r["effect"], maxsplit=1)
    voet = rest[0] if rest else ""
    positief = voet.startswith("(positief)")
    tokens = leeg(r["tokens"])
    prijs = re.match(r"(\d+)(?: of (\d+) pop)?$", r["prijs"])
    return {
        "id": r["id"], "name": r["naam"], "spec": r["categorie"], "ico": KOPSYMBOOL[r["categorie"]], "track": SPOOR[r["categorie"]],
        "price": int(prijs[1]), "prijsP": int(prijs[2] or 0), "buyoutCost": int(re.match(r"\d+", r["afkoop"]).group()),
        "req": leeg(r["voorwaarde"]) or "geen voorwaarde",
        "reqTrack": r["voorwaarde"][0] if re.match(r"[GTDI] ≥", r["voorwaarde"]) else None,
        "faction": FACTIES[r["factie"]]["naam"] if r["factie"] else "",
        "effect": effect + (f" Tokens: {tokens}." if tokens else ""),
        "buyout": r["afkoop"], "footerType": "geschenk" if positief else "verval",
        "footerText": re.sub(r"^(\(positief\))?:?\s*", "", voet),
    }


def tegel(r):
    sleutel = r["id"].removeprefix("IN-")
    level = int(r["level"])
    prijs = re.match(r"(\d+) geld \+ (\d+) mat", r["aanschaf"])
    delen = [(kop, leeg(r[k])) for kop, k in [
        ("Upgrade", "upgrade"), ("Technologiefiche", "technologiefiche"), ("Enginekaart", "enginekaart"),
        ("Actie", "actie"), ("Voor de hele kolonie", "systeembreed_effect"), ("Voor jou", "persoonlijke_winst")]]
    if r["activeringsprijs"]:
        delen.insert(0, ("Activeren", f"{r['activeringsprijs']} en een hoofdactie"))
    eigenaar, kleur = GEBOUWD.get(sleutel, (None, None))
    tokens = leeg(r["ontw_token"])
    return {
        "id": r["id"], "level": f"L{level}", "name": r["naam"],
        # P-tegels hebben geen eigen prijs in data/; dan geldt de prijs van het level (§9)
        "costG": int(prijs[1]) if prijs else 2 * level, "costM": int(prijs[2]) if prijs else level,
        "req": leeg(r["koopvoorwaarde"]) or leeg(r["voorwaarde"]), "token": tokens or "—",
        "tokens": [TOKEN[t] for t in re.findall("Tech|Deep Space|Invloed", tokens)],
        "delen": [d for d in delen if d[1]], "built": bool(eigenaar), "owner": eigenaar, "ownerColor": kleur,
    }


def hemellichaam(r):
    alle = ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"]
    lanes = alle if r["hyperlanes_open"] == "Alle 8" else [x for x in r["hyperlanes_open"].split(", ") if x]
    return {
        "code": r["id"], "name": r["naam"], "safe": r["soort"] == "safe haven", "non": r["soort"] == "non-kaart",
        "yield": r["links"], "vp": int(r["vp"]), "pot": leeg(r["rechts"]) or "—", "lanes": lanes,
        "ruil": r["ruil"], "verval": r["verval"], "afkoop": r["afkoop"], "effect": r["effect"],
    }


def maak_data():
    toeval = random.Random(2)  # vaste volgorde, zodat elke bouw hetzelfde bestand geeft
    kaarten = op_id("ontwikkelingskaarten")
    stapel = [ontwikkelingskaart(r) for i, r in kaarten.items() if i not in MARKT]
    toeval.shuffle(stapel)

    hemel = op_id("hemellichamen")
    grid, gelegd = {}, set()
    for laag, cellen in GRID.items():
        rij = grid[f"layer{laag}"] = []
        for i, cel in enumerate(cellen):
            basis = {"id": f"l{laag}-{i}", "layer": laag, "explored": bool(cel), "rotated": False, "fleets": []}
            if cel:
                gelegd.add(cel[0])
                basis |= hemellichaam(hemel[cel[0]]) | {"fleets": cel[1]}
            else:
                basis["name"] = "leeg vakje"
            rij.append(basis)
    decks = {}
    for laag in (2, 3):
        decks[laag] = [hemellichaam(r) for r in hemel.values()
                       if r["deck"] == f"Laag {laag}" and r["soort"] != "wetkaart-extra" and r["id"] not in gelegd]
        toeval.shuffle(decks[laag])

    m = op_id("missiekaarten")[MISSIE]
    chassis = op_id("missiechassis")[m["chassis"]]
    vp = [int(x) for x in re.findall(r"\d+", chassis["vp_per_positie"].split("(")[0])]
    vp = (vp + [1] * SPELERS)[:SPELERS - 1]
    versnellers = []
    for k in ("versneller_1", "versneller_2"):
        naam, prijs, tekst = re.match(r"(.+?) — (\d+) geld: (.+)", m[k]).groups()
        token = "D" if re.fullmatch(r"\+1 Deep Space-ontwikkelingstoken", tekst) else None
        versnellers.append({"name": naam, "prijs": int(prijs), "desc": tekst, "token": token})

    events = op_id("eventkaarten")
    tegels = op_id("infrastructuur")
    kort = {"Huis Halden": "Eenmalig: -2 geld op infra", "Huis Orsini": "Eenmalig: ruil zonder ruilactie",
            "Huis Marek": "Eenmalig: +1 snelheid", "Huis Lindqvist": "Eenmalig: win een gelijke stand",
            "Huis Sarra": "Eenmalig: +1 stemkracht"}
    symbool = {"Huis Halden": "passer", "Huis Orsini": "weegschaal", "Huis Marek": "komeet",
               "Huis Lindqvist": "zuil", "Huis Sarra": "duif"}
    return {
        "families": {r["naam"]: {"role": r["richting"], "ability": r["eenmalig_effect"].replace("Eén keer per spel", "Eenmalig"), "symbool": symbool[r["naam"]], "kort": kort[r["naam"]]}
                     for r in lees("familieborden")},
        "facties": {r["naam"]: {"as": r["hoofdspoor"], "axes": f"{r['hoofdspoor']} · {r['nevensporen']}"}
                    for r in FACTIES.values()},
        "missie": {"name": m["naam"], "vp": vp, "max": 4 * sum(vp), "versnellers": versnellers},
        "events": [{"id": i, "deck": events[i]["deck"], "name": events[i]["naam"], "cost": int(events[i]["waarde"]),
                    "desc": events[i]["effect"] or "Geen extra effect."} for i in TIJDLIJN],
        "markt": [ontwikkelingskaart(kaarten[i]) for i in MARKT], "marktStapel": stapel,
        "infra": [tegel(tegels[f"IN-{t}"]) for t in TEGELS],
        "grid": grid, "deck2": decks[2], "deck3": decks[3],
    }


def iconen():
    uit = {p.stem: re.search(r"<svg[^>]*>(.*)</svg>", p.read_text("utf-8"), re.S)[1].strip()
           for p in sorted((BORD / "iconen").glob("*.svg"))}
    blad = (BORD / "designsysteem.html").read_text("utf-8")
    for naam in ("passer", "weegschaal", "komeet", "zuil", "duif"):
        uit[naam] = re.search(rf'<symbol id="{naam}"[^>]*>(.*?)</symbol>', blad, re.S)[1]
    return uit


def b64(pad):
    return base64.b64encode(pad.read_bytes()).decode()


def letters():
    regels = []
    for familie, bestand, gewichten in [
            ("Barlow", "barlow-latin-400-normal", "400"), ("Barlow", "barlow-latin-500-normal", "500"),
            ("Barlow", "barlow-latin-600-normal", "600"), ("Barlow", "barlow-latin-700-normal", "700"),
            ("Barlow Semi Condensed", "barlow-semi-condensed-latin-500-normal", "500"),
            ("Barlow Semi Condensed", "barlow-semi-condensed-latin-600-normal", "600"),
            ("Barlow Semi Condensed", "barlow-semi-condensed-latin-700-normal", "700"),
            ("Barlow Semi Condensed", "barlow-semi-condensed-latin-800-normal", "800")]:
        data = b64(BORD / "kaarten" / "letters" / f"{bestand}.woff2")
        regels.append(f"@font-face{{font-family:'{familie}';font-weight:{gewichten};"
                      f"src:url(data:font/woff2;base64,{data}) format('woff2')}}")
    return "\n".join(regels)


def main():
    def js(x):
        return json.dumps(x, ensure_ascii=False).replace("</", "<\\/")

    portretten = {p.stem: f"data:image/jpeg;base64,{b64(p)}"
                  for p in sorted((BORD / "kaarten" / "portretten").glob("*.jpg"))}
    html = (HIER / "bron" / "bord.bron.html").read_text("utf-8")
    for merk, inhoud in [
            ("/*__LETTERS__*/", letters()), ("/*__TAILWIND__*/", (HIER / "bron" / "tailwind.css").read_text("utf-8")),
            ("/*__DATA__*/{}", js(maak_data())), ("/*__ICONEN__*/{}", js(iconen())),
            ("/*__PORTRETTEN__*/{}", js(portretten))]:
        assert html.count(merk) == 1, merk
        html = html.replace(merk, inhoud)
    (HIER / "bord.html").write_text(html, "utf-8")
    print(f"bord.html gemaakt ({len(html) // 1024} kB)")


if __name__ == "__main__":
    main()
