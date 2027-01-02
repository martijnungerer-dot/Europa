"""Eén maat voor het huisfiche: 8 mm (Martijn, 2-1-2027). Alleen het Commandocentrum had kleinere rondjes (6,6 mm) bij zijn acties.
Gebruik: python3 fiche-8mm.py bron.png doel.png (920 px = 68 mm, dus 8 mm = 108 px)."""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert("RGBA"); W, H = im.size; X = 838
def rond(y, r):
    m = Image.new("L", (r * 8, r * 8)); ImageDraw.Draw(m).ellipse((0, 0, r * 8 - 1, r * 8 - 1), fill=255)
    s = im.crop((X - r, y - r, X + r, y + r)); s.putalpha(m.resize((2 * r, 2 * r), Image.LANCZOS)); return s
pion, munt19, munt16 = rond(170, 36), rond(246, 29), rond(519, 29)
# Oude rondjes weg: het gat vloeit dicht vanuit de achtergrond eromheen.
weg = Image.new("L", (W, H)); d = ImageDraw.Draw(weg)
for y, r in ((170, 48), (246, 34), (519, 48)): d.ellipse((X - r, y - r, X + r, y + r), fill=255)
a = np.array(im).astype(float); gat = np.array(weg) > 0; vak = (slice(105, 590), slice(770, 910)); b, g = a[vak], gat[vak]
b[g] = b[~g].mean(0)
for _ in range(4000):
    n = (np.roll(b, 1, 0) + np.roll(b, -1, 0) + np.roll(b, 1, 1) + np.roll(b, -1, 1)) / 4; b[g] = n[g]
a[vak] = b; im = Image.fromarray(a.clip(0, 255).astype("uint8"), "RGBA")
def ring(y, r=54, n=22, z=4):
    k = Image.new("RGBA", (2 * r * z, 2 * r * z)); dd = ImageDraw.Draw(k); s = 360 / n
    for i in range(n): dd.arc((0, 0, 2 * r * z - 1, 2 * r * z - 1), i * s, i * s + s * .6, fill="#e8c483", width=4 * z)
    im.alpha_composite(k.resize((2 * r, 2 * r), Image.LANCZOS), (X - r, y - r))
def zet(s, y): im.alpha_composite(s, (X - s.width // 2, y - s.height // 2))
ring(169); zet(pion.resize((88, 88), Image.LANCZOS), 169); zet(munt19, 254); ring(519); zet(munt16, 519)
im.save(sys.argv[2])
