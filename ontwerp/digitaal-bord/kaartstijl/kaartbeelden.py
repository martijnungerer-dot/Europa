"""Zet de goedgekeurde kaartbeelden verkleind in deze map, zodat het bord precies die kaarten toont. Gebruik: kaartbeelden.py <map met projectbestanden> <deze map>"""
import sys
from pathlib import Path
from PIL import Image
bron, doel = Path(sys.argv[1]), Path(sys.argv[2])
SOORTEN = [
    ("spooropbouw/kaarten-definitief", "OK-*.png", "heel", 680, ""),
    ("spooropbouw/tegels-68x44/los", "IN-*.png", "tegels", 920, ""),
    ("eventkaarten/kaarten", "E*.jpg", "gebeurtenissen", 940, ""),
    ("eventkaarten/kaarten", "MI-*.jpg", "missies", 940, ""),
    ("wetten/kaarten", "WK-*.jpg", "wetten", 940, ""),
    ("art-wat-nog-mist/hemellichamen/nieuw-ontwerp", "b-*.png", "hemel", 920, "b-"),
]
# De missiebeelden heten zonder lidwoord; in data/ hoort het lidwoord bij het ID.
MISSIES = {f.stem: f.stem for f in (doel / "missies").glob("MI-*.jpg")}
def naam(stam):
    return next((m for m in MISSIES if m.replace("-het-", "-").replace("-de-", "-") == stam), stam)
for map_, patroon, naar, breed, weg in SOORTEN:
    (doel / naar).mkdir(exist_ok=True)
    som = n = 0
    for f in sorted((bron / map_).glob(patroon)):
        im = Image.open(f).convert("RGB")
        im = im.resize((breed, round(im.height * breed / im.width)), Image.LANCZOS) if im.width > breed else im
        uit = doel / naar / (naam(f.stem.removeprefix(weg)) + ".jpg")
        im.save(uit, quality=75, optimize=True, progressive=True)
        som += uit.stat().st_size; n += 1
    print(naar, n, im.size, round(som / 1e6, 1), "MB")
