"""Maakt ontwikkelingskaarten.html: alle ontwikkelingskaarten in de gekozen opmaak.

Gebruik: python3 ontwerp/digitaal-bord/kaarten/maak_kaarten.py

- Naam, prijs, voorwaarde, afkopen en factie komen uit data/ontwikkelingskaarten.csv.
- Wie bij verval bezoek krijgt en of dat iets kost of geeft, komt ook daaruit.
- Symbolen en korte teksten komen uit kaartweergave.json.
- Een portret verschijnt vanzelf als portretten/<kaart-ID>.jpg, .png of .webp bestaat.
"""
import base64
import csv
import html
import json
import re
from pathlib import Path

HIER = Path(__file__).resolve().parent
ICONEN = HIER.parent / "iconen"
DATA = HIER.parents[2] / "data" / "ontwikkelingskaarten.csv"

SPOREN = [
    ("Geld", "#f3e7bd", "#7d6110", {"Magnaten": "geld"}),
    ("Technologie", "#d6ebf4", "#1d6a8c", {"Ingenieurs": "tandwiel", "Wetenschappers": "kolf"}),
    ("Deep Space", "#dde1f4", "#34408a", {"Kapiteins & Piraten": "anker", "Commandanten": "helm"}),
    ("Invloed", "#f0dbe5", "#86365e", {"Politici": "tafel", "Diplomaten": "envelop"}),
    ("Populatie", "#dcedd8", "#3a6e34", {"Kolonisten": "huis"}),
]
FACTIES = {
    "FA-corporatie": ("diamant", "#c2ad62"),
    "FA-denktank": ("lamp", "#7fa9c9"),
    "FA-kolonistenraad": ("raad", "#8db38a"),
    "FA-prospecteerders": ("kompas", "#c98f6b"),
    "FA-technisch-gilde": ("sleutel", "#a99bc4"),
}
# Rond is iets dat je uitgeeft, een zeshoek is iets dat je ontwikkelt.
# De kleuren van de tekens staan in tekens.json; het speelbare bord (digitaal/bord) leest hetzelfde bestand.
_TEKENS = json.loads((Path(__file__).parent / "tekens.json").read_text(encoding="utf8"))
ROND = {naam: (t["kleur"], t["vlak"]) for naam, t in _TEKENS["rond"].items()}
ZESHOEK = {naam: (t["kleur"] + (f";color:{t['inkt']}" if "inkt" in t else ""), t["icoon"]) for naam, t in _TEKENS["zeshoek"].items()}
LEGENDA = [
    ("geld", "geld"), ("materiaal", "materiaal"), ("populatie", "populatie"), ("tijdelijk", "tijdelijke populatie"),
    ("vast", "vaste populatie"), ("invloed", "invloed"), ("legitimiteit", "legitimiteit"), ("G", "geldtoken"),
    ("T", "technologietoken"), ("D", "Deep Space-token"), ("I", "invloedtoken"), ("?", "token naar keuze"),
    ("schip", "schip"), ("vloot", "vloot"), ("aanval:3", "aanval 3"), ("verdediging:4", "verdediging 4"),
    ("reach", "Reach"), ("fiche", "technologiefiche"), ("upgrade", "upgrade"), ("engine", "enginekaart"), ("kaart", "kaart"),
    ("infrastructuur", "infrastructuur"), ("ruil", "ruilactie"), ("pot", "pot"), ("onderhoud", "potonderhoud"),
    ("barometer", "missiebarometer"), ("niet", "mag niet"), ("gridactie", "gridactie"), ("laag2kaart", "bovenste laag 2-kaart"), ("piraat", "piratenschip"),
    ("vooraan", "wie het verst staat op dit spoor"), ("achteraan", "wie het minst ver staat op dit spoor"),
    ("volgende", "de eerstvolgende keer"), ("koffer", "trekt bij je in"), ("oog", "bekijken of openleggen"),
    ("snelheid", "snelheid"), ("invloedskaart", "invloedskaart"), ("omdraaien", "tapsymbool: draai de kaart om"),
]
# Wanneer een effect werkt: naam van het moment -> (opmaakklasse, symbool, uitleg).
MOMENTEN = {
    "meteen": ("", None, "meteen of eenmalig"),
    "generatie": ("gen", "generatie", "deze generatie"),
    "blijvend": ("blijf", "blijvend", "blijvend"),
}
# Het getal staat in het vizier (aanval) of in het schild (verdediging).
GETALVORM = {
    "aanval": '<circle cx="18" cy="18" r="13.2"/><path d="M18 0v7M18 29v7M0 18h7M29 18h7"/>',
    "verdediging": '<path d="M18 1.5l14.5 5v11c0 8.5-6 14-14.5 17-8.5-3-14.5-8.5-14.5-17v-11z"/>',
}


def icoon(naam):
    naam = {"magnaat": "geld"}.get(naam, naam)  # Magnaten dragen het geldsymbool in de kopband
    svg = (ICONEN / f"{naam}.svg").read_text(encoding="utf8").strip()
    return svg.replace("<svg ", '<svg aria-hidden="true" ', 1)


def getalteken(soort, getal):
    maat, y = (21, 25.6) if len(getal) == 1 else (17, 24.1)
    return (f'<i class="getal"><svg role="img" aria-label="{soort} {getal}" viewBox="0 0 36 36">{GETALVORM[soort]}'
            f'<text x="18" y="{y}" font-size="{maat}">{getal}</text></svg></i>')


def symbool(naam):
    soort, _, getal = naam.partition(":")
    if soort in GETALVORM:
        return getalteken(soort, getal)
    if naam in ZESHOEK:
        kleur, ico = ZESHOEK[naam]
        return f'<i class="hex" style="background:{kleur}">{icoon(ico)}</i>'
    if naam in ROND:
        kleur, vlak = ROND[naam]
        return f'<i class="rond {naam}" style="color:{kleur};background:{vlak}">{icoon(naam)}</i>'
    return f'<i class="kaal">{icoon(naam)}</i>'


def munt(bedrag):
    return f'<i class="munt">{bedrag}</i>'


def munten(tekst):
    """Geld met een getal is een munt met dat getal erin: "2 {geld}" wordt [2]."""
    return re.sub(r"(\d+) ?\{geld\}", r"[\1]", tekst)


def zet_om(tekst):
    """Vervangt {naam} door een symbool en [8] door een munt; getal en leesteken blijven eraan vast."""
    def teken(m):
        ervoor, naam, bedrag, erna = m.groups()
        return f'<span class="nw">{ervoor}{symbool(naam) if naam else munt(bedrag)}{erna}</span>'
    return re.sub(r"((?:[+−]?\d+ |[+−])?)(?:\{([^}]+)\}|\[(\d+)\])([.,:]?)", teken, html.escape(munten(tekst), quote=False))


def rij(tekst):
    delen = []
    for deel in munten(tekst).split():
        if deel == "|":
            delen.append("<s></s>")
        elif re.match(r"[+−]?[{[]", deel):
            delen.append(zet_om(deel))
        elif re.fullmatch(r"L\d", deel):
            delen.append(f'<b class="level">{deel}</b>')
        else:
            klein = ' class="klein"' if deel.isalpha() else ""
            delen.append(f"<b{klein}>{html.escape(deel)}</b>")
    return '<div class="rij">' + "".join(delen) + "</div>"


def blok(w):
    alleen = "" if w.get("rij") else " zin"
    uit = rij(w["rij"]) if w.get("rij") else ""
    if w.get("regel"):
        uit += f'<p class="regel{alleen}">{zet_om(w["regel"])}</p>'
    return uit


def rand(w):
    """Klasse en merkje voor een vak dat ook andere families raakt."""
    return (" anderen", f'<span class="wieook">{icoon("anderen")}</span>') if w.get("anderen") else ("", "")


def effectvak(klasse, ico, inhoud, anderen=("", "")):
    strook = f'<span class="tijd">{icoon(ico)}</span>' if ico else ""
    klassen = " ".join(x for x in ("effect", klasse, anderen[0].strip()) if x)
    return f'<div class="{klassen}">{anderen[1]}{strook}<div>{inhoud}</div></div>'


def effecten(w):
    uit = ""
    for vak in w.get("vakken", [w]):
        klasse, ico, _ = MOMENTEN[vak.get("moment", "meteen")]
        uit += effectvak(klasse, ico, blok(vak), rand(vak))
    return uit


def legenda_vakken():
    delen = [(effectvak(k, ico, ""), t) for k, ico, t in MOMENTEN.values()]
    delen.append((effectvak("", None, "", rand({"anderen": True})), "raakt ook andere families"))
    delen += [(f'<div class="effect {k}"><div></div></div>', t) for k, t in
              (("verval", "verval dat iets kost"), ("geschenk", "verval dat iets geeft"))]
    return "".join(f"<span>{vak}{t}</span>" for vak, t in delen)


def voorwaarde(tekst):
    if tekst in ("", "—"):
        return ""
    naam, grens = re.fullmatch(r"(\S+) ≥ (\d+)", tekst).groups()
    return f'<span class="vw">{symbool("legitimiteit" if naam == "Legitimiteit" else naam)}≥ {grens}</span>'


def prijs(tekst):
    m = re.fullmatch(r"(\d+)(?: of (\d+) pop)?", tekst)
    if not m:
        raise ValueError(f"Onbekende prijs: {tekst}")
    return munt(m[1]) + (f'<small>of {m[2]}</small>{symbool("populatie")}' if m[2] else "")


AFKOOPSOORT = {"materiaal": "materiaal", "materialen": "materiaal", "losse invloed": "invloed", "invloedskaart": "invloedskaart", "invloedskaarten": "invloedskaart"}


def afkoop(tekst, w):
    """De prijs in een munt en wat je krijgt. Zonder opbrengst staat er alleen de munt (Martijn, 29-12-2026)."""
    kosten, opbrengst = re.fullmatch(r"(\d+) → (.+)", tekst).groups()
    if opbrengst == "niets":
        return munt(kosten)
    if w:
        groot = w.get("rij", "")
        return f'<div class="rij">{munt(kosten)}<b>→</b>{zet_om(groot)}</div>' + (f'<p class="regel">{zet_om(w["regel"])}</p>' if w.get("regel") else "")
    m = re.fullmatch(r"(\d+) (?:([GTDI])-token|(.+))", opbrengst)
    if not m or not (m[2] or m[3] in AFKOOPSOORT):
        raise SystemExit(f"Onbekende opbrengst bij afkopen, zet 'afkopen' in kaartweergave.json: {tekst}")
    return f'{munt(kosten)}<b>→ {m[1]}</b>{symbool(m[2] or AFKOOPSOORT[m[3]])}'


def portret(kaart_id, licht, donker):
    for soort in ("jpg", "png", "webp"):
        pad = HIER / "portretten" / f"{kaart_id}.{soort}"
        if pad.exists():
            mime = "jpeg" if soort == "jpg" else soort
            data = base64.b64encode(pad.read_bytes()).decode()
            return f'<img class="portret" alt="" src="data:image/{mime};base64,{data}">'
    return f'<div class="portret leeg" style="background:{licht};color:{donker}">portret volgt</div>'


def zoekt(tekst):
    """Wie krijgt bezoek als het personage valt: het spoor en een pijl, of niets als de tekst het zegt."""
    if tekst == "minste beschikbare P":
        return symbool("populatie") + symbool("achteraan")
    m = re.match(r"([GTDI]) (vooraan|achteraan)", tekst)
    return symbool(m[1]) + symbool(m[2]) if m else ""


def vervalvak(r, w):
    soort = "geschenk" if r["verval_soort"] == "geeft" else "verval"
    extra, merkje = rand(w)
    doel = zoekt(r["zoekt"])
    wie = f'<div class="wie">{doel}<b>:</b></div>' if doel else ""
    return (f'<div class="lot {soort}{extra}">{merkje}{wie}<div>{blok(w)}</div></div>')


def kaart(r, w, licht, donker, ico):
    merk = ""
    if r["factie"]:
        f_ico, f_kleur = FACTIES[r["factie"]]
        merk = f'<i class="merk" style="background:{f_kleur}">{icoon(f_ico)}</i>'
    volledig = " ".join(x for x in (r["effect"], "" if r["tokens"] == "—" else f"Tokens: {r['tokens']}") if x)
    open_ = '<b class="open">tekst nog open</b> ' if w.get("open") else ""
    return f"""<figure id="{r['id']}">
<div class="kaart">{portret(r['id'], licht, donker)}
<header style="background:{licht};color:{donker};box-shadow:inset 0 -3px 0 {donker},0 1px 0 #b39a5c">{icoon(ico)}<h3>{html.escape(r['naam'])}</h3>{voorwaarde(r['voorwaarde'])}<span class="prijs">{prijs(r['prijs'])}</span></header>
{merk}<div class="panelen">{effecten(w)}<div class="onder"><div class="afkoop">{afkoop(r['afkoop'], w.get("afkopen"))}</div>{vervalvak(r, w["verval"])}</div></div></div>
<figcaption>{open_}{html.escape(volledig)}<br><b>Verval, {html.escape(r["bijnaam"])}</b> ({html.escape(r["zoekt"])}): {html.escape(r["verval"])}</figcaption></figure>"""


def letters():
    uit = []
    for familie, bestand, gewicht in (
        ("Barlow", "barlow", 400), ("Barlow", "barlow", 600),
        ("Barlow Semi Condensed", "barlow-semi-condensed", 600), ("Barlow Semi Condensed", "barlow-semi-condensed", 700),
    ):
        data = base64.b64encode((HIER / "letters" / f"{bestand}-latin-{gewicht}-normal.woff2").read_bytes()).decode()
        uit.append(f'@font-face{{font-family:"{familie}";font-weight:{gewicht};src:url(data:font/woff2;base64,{data})}}')
    return "".join(uit)


def main():
    with DATA.open(encoding="utf8", newline="") as f:
        rijen = list(csv.DictReader(f))
    weergave = json.loads((HIER / "kaartweergave.json").read_text(encoding="utf8"))
    weergave.pop("_uitleg")
    verschil = {r["id"] for r in rijen} ^ set(weergave)
    if verschil:
        raise SystemExit(f"Kaarten komen niet overeen met data/: {sorted(verschil)}")
    delen = []
    for spoor, licht, donker, categorieen in SPOREN:
        groep = [r for c in categorieen for r in rijen if r["categorie"] == c]
        kaarten = "".join(kaart(r, weergave[r["id"]], licht, donker, categorieen[r["categorie"]]) for r in groep)
        delen.append(f'<section><h2 style="color:{donker}">{spoor} <span>{len(groep)} kaarten</span></h2><div class="raster">{kaarten}</div></section>')
    legenda = legenda_vakken() + "".join(f"<span>{symbool(n)}{t}</span>" for n, t in LEGENDA)
    stijl = (HIER / "kaarten.css").read_text(encoding="utf8")
    pagina = f"""<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Europa: ontwikkelingskaarten</title><style>{letters()}{stijl}</style></head>
<body><h1>Ontwikkelingskaarten</h1><p class="intro">Alle {len(rijen)} kaarten met symbolen. Onder elke kaart staat de volledige tekst uit de kaartgegevens.</p><div class="legenda">{legenda}</div>{''.join(delen)}</body></html>
"""
    (HIER / "ontwikkelingskaarten.html").write_text(pagina, encoding="utf8")
    print(f"{len(rijen)} kaarten gemaakt")


if __name__ == "__main__":
    main()
