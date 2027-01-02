"""Zet de beelden van borden.py klaar: png's in een map met scherpe beelden, kleine jpg's en zones in ../borden, kleine Incentivefiches in ../incentives.
Het 3D-bord is één bestand met een maximum, dus de jpg's blijven klein. Gebruik: python3 klaarzetten.py <map van borden.py> <map voor scherpe beelden>"""
import sys,shutil
from pathlib import Path
from PIL import Image
b,d=map(Path,sys.argv[1:3]); k=Path(__file__).resolve().parents[1]
for n in range(1,6):
    for f,w,q in ((f'FB-0{n}',2200,80),(f'FB-0{n}-tegenstander',1000,74)):
        shutil.copy(b/f'{f}.png',d); i=Image.open(b/f'{f}.png').convert('RGBA'); v=Image.new('RGBA',i.size,'#0d1a22'); v.alpha_composite(i)
        v=v.convert('RGB'); v.thumbnail((w,w),Image.LANCZOS); v.save(k/f'borden/{f}.jpg',quality=q,optimize=True,progressive=True)
for doel in (k/'borden',d): shutil.copy(b/'zones-borden.json',doel)
for f in (d/'incentives').glob('*.png'): Image.open(f).convert('RGBA').resize((96,96),Image.LANCZOS).quantize(128,method=Image.Quantize.FASTOCTREE).save(k/'incentives'/f.name,optimize=True)
