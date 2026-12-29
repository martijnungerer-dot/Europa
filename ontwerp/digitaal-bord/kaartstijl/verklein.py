#!/usr/bin/env python3
"""Maakt de verkleinde beelden in deze map uit de grote originelen.

Gebruik: python3 verklein.py <map met de originelen>
Die map heeft de indeling van de projectmap "kaarten": proefkaarten-flow/gekozen en art-huizen-facties-infrastructuur.
"""
import re
import sys
from pathlib import Path

from PIL import Image

HIER = Path(__file__).resolve().parent
BRON = Path(sys.argv[1])
ART = BRON / "art-huizen-facties-infrastructuur"
KORT = {"interjovian": "interjovian-motion-systems", "conglomeraat": "het-conglomeraat"}


def bewaar(beeld, breedte, doel):
    beeld = beeld.convert("RGB")
    beeld.thumbnail((breedte, breedte * 3), Image.LANCZOS)
    beeld.save(HIER / doel, "JPEG", quality=80, optimize=True, progressive=True)


# Alleen het portret, zonder de tekstvakken van de kaart.
for pad in sorted((BRON / "proefkaarten-flow/gekozen").glob("*.png")):
    if not pad.stem.startswith("overzicht"):
        beeld = Image.open(pad)
        b, h = beeld.size
        bewaar(beeld.crop((int(b * .035), int(h * .135), int(b * .965), int(h * .725))), 380, f"kaarten/OK-{pad.stem}.jpg")
# Een tweede versie (-2) komt later in het alfabet en gaat voor.
for pad in sorted(ART.glob("infra-*.jpg"), key=lambda p: p.stem):
    _, level, naam = pad.stem.split("-", 2)
    naam = re.sub(r"-2$", "", naam)
    bewaar(Image.open(pad), 460, f"infra/IN-{KORT.get(naam, naam)}-l{level}.jpg")
for pad in sorted(ART.glob("factie-*.jpg"), key=lambda p: p.stem):
    bewaar(Image.open(pad), 640, f"facties/{re.sub(r'^factie-(.*?)(-2)?$', r'FA-\1', pad.stem)}.jpg")
for pad in sorted(ART.glob("huis-*.jpg"), key=lambda p: p.stem):
    bewaar(Image.open(pad), 640, f"huizen/{re.sub(r'-2$', '', pad.stem)}.jpg")
