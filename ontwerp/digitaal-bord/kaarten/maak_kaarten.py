"""Maakt ontwikkelingskaarten.html: alle ontwikkelingskaarten in de gekozen opmaak.

Gebruik: python3 ontwerp/digitaal-bord/kaarten/maak_kaarten.py

- Naam, prijs, voorwaarde, afkopen en factie komen uit data/ontwikkelingskaarten.csv.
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
    ("Deep Space", "#dde1f4", "#34408a", {"Kapiteins & Piraten": "anker", "Commandanten": "zwaarden"}),
    ("Invloed", "#f0dbe5", "#86365e", {"Politici": "hamer", "Diplomaten": "envelop"}),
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
ROND = {
    "geld": ("#7f5609", "#f6e7c4"),
    "materiaal": ("#4d6478", "#e3eaf0"),
    "populatie": ("#14202c", "#ffffff"),
    "invloed": ("#86365e", "#f7e9f0"),
    "legitimiteit": ("#2f6f8a", "#e4f2f7"),
}
ZESHOEK = {
    "G": ("#7d6110", "geld"),
    "T": ("#1f6f99", "tech"),
    "D": ("#34408a", "deepspace"),
    "I": ("#86365e", "invloed"),
    "?": ("#44515e", "keuze"),
}
LEGENDA = [
    ("geld", "geld"), ("materiaal", "materiaal"), ("populatie", "populatie"), ("tijdelijk", "tijdelijke populatie"),
    ("vast", "vaste populatie"), ("invloed", "invloed"), ("legitimiteit", "legitimiteit"), ("G", "geldtoken"),
    ("T", "technologietoken"), ("D", "Deep Space-token"), ("I", "invloedtoken"), ("?", "token naar keuze"),
    ("generatie", "deze generatie"), ("schip", "schip"), ("vloot", "vloot"), ("zwaard", "aanval"), ("schild", "verdediging"),
    ("reach", "Reach"), ("fiche", "technologiefiche"), ("upgrade", "upgrade"), ("engine", "enginekaart"), ("kaart", "kaart"),
    ("infrastructuur", "infrastructuur"), ("ruil", "ruilactie"), ("pot", "pot"), ("onderhoud", "potonderhoud"),
    ("barometer", "missiebarometer"), ("niet", "mag niet"), ("verval", "verval: niet gekocht"), ("geschenk", "geschenk: niet gekocht"),
]
AFKOOP = {"geld": "geld", "materiaal": "materiaal", "invloed": "invloed", "tech-token": "T"}


def icoon(naam):
    svg = (ICONEN / f"{naam}.svg").read_text(encoding="utf8").strip()
    return svg.replace("<svg ", '<svg aria-hidden="true" ', 1)


def symbool(naam):
    if naam in ZESHOEK:
        kleur, ico = ZESHOEK[naam]
        return f'<i class="hex" style="background:{kleur}">{icoon(ico)}</i>'
    if naam in ROND:
        kleur, vlak = ROND[naam]
        return f'<i class="rond {naam}" style="color:{kleur};background:{vlak}">{icoon(naam)}</i>'
    return f'<i class="kaal">{icoon(naam)}</i>'


def munt(bedrag):
    return f'<i class="munt">{bedrag}</i>'


def zet_om(tekst):
    """Vervangt {naam} door een symbool en [8] door een munt."""
    uit = html.escape(tekst, quote=False)
    uit = re.sub(r"\{([^}]+)\}", lambda m: symbool(m[1]), uit)
    return re.sub(r"\[(\d+)\]", lambda m: munt(m[1]), uit)


def rij(tekst):
    delen = []
    for deel in tekst.split():
        if deel == "|":
            delen.append('<s></s>')
        elif deel[0] in "{[":
            delen.append(zet_om(deel))
        elif re.fullmatch(r"L\d", deel):
            delen.append(f'<b class="level">{deel}</b>')
        else:
            delen.append(f"<b>{html.escape(deel)}</b>")
    return '<div class="rij">' + "".join(delen) + "</div>"


def blok(w):
    alleen = "" if w.get("rij") else " zin"
    uit = rij(w["rij"]) if w.get("rij") else ""
    if w.get("regel"):
        uit += f'<p class="regel{alleen}">{zet_om(w["regel"])}</p>'
    return uit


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


def afkoop(tekst):
    kosten, aantal, wat = re.match(r"(\d+) → (\d+) ([\w-]+)", tekst).groups()
    return f'{munt(kosten)}<b>→ {aantal}</b>{symbool(AFKOOP[wat])}'


def portret(kaart_id, licht, donker):
    for soort in ("jpg", "png", "webp"):
        pad = HIER / "portretten" / f"{kaart_id}.{soort}"
        if pad.exists():
            mime = "jpeg" if soort == "jpg" else soort
            data = base64.b64encode(pad.read_bytes()).decode()
            return f'<img class="portret" alt="" src="data:image/{mime};base64,{data}">'
    return f'<div class="portret leeg" style="background:{licht};color:{donker}">portret volgt</div>'


def kaart(r, w, licht, donker, ico):
    lot = ""
    for soort in ("verval", "geschenk"):
        if soort in w:
            lot = f'<div class="lot {soort}">{symbool(soort)}<div>{blok(w[soort])}</div></div>'
    merk = ""
    if r["factie"]:
        f_ico, f_kleur = FACTIES[r["factie"]]
        merk = f'<i class="merk" style="background:{f_kleur}">{icoon(f_ico)}</i>'
    volledig = " ".join(x for x in (r["effect"], "" if r["tokens"] == "—" else f"Tokens: {r['tokens']}") if x)
    open_ = '<b class="open">tekst nog open</b> ' if w.get("open") else ""
    return f"""<figure id="{r['id']}">
<div class="kaart">{portret(r['id'], licht, donker)}
<header style="background:{licht};color:{donker};box-shadow:inset 0 -3px 0 {donker},0 1px 0 #b39a5c">{icoon(ico)}<h3>{html.escape(r['naam'])}</h3>{voorwaarde(r['voorwaarde'])}<span class="prijs">{prijs(r['prijs'])}</span></header>
{merk}<div class="panelen"><div class="effect">{blok(w)}</div><div class="onder"><div class="afkoop">{afkoop(r['afkoop'])}</div>{lot}</div></div></div>
<figcaption>{open_}{html.escape(volledig)}</figcaption></figure>"""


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
    legenda = "".join(f"<span>{symbool(n)}{t}</span>" for n, t in LEGENDA)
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
