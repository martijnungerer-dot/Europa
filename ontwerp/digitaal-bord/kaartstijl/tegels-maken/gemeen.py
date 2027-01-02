"""Zegels, tekens, letters en art voor maak.py (factietegels) en borden.py (familieborden, generatieschip, Publieke Werken)."""
import base64,io,re,sys
from pathlib import Path
from PIL import Image
HIER=Path(__file__).resolve().parent; B=HIER.parents[1]; ART=Path(sys.argv[1]); UIT=Path(sys.argv[2])
b64=lambda b:base64.b64encode(b).decode()
def zegel(p):
    im=Image.open(p).convert('RGBA'); im=im.crop(im.split()[3].point(lambda v:255 if v>150 else 0).getbbox()); im.thumbnail((190,190),Image.LANCZOS)
    o=io.BytesIO(); im.save(o,'WEBP',quality=92); return 'data:image/webp;base64,'+b64(o.getvalue())
def art(n):
    im=Image.open(ART/f'{n}.jpg').convert('RGB'); im.thumbnail((2000,2000),Image.LANCZOS); o=io.BytesIO(); im.save(o,'JPEG',quality=90); return 'data:image/jpeg;base64,'+b64(o.getvalue())
Z={n:zegel(B/f'kaartstijl/zegels/{n}.png') for n in ['G','T','D','I','geld','invloed','materiaal','populatie','legitimiteit']}
Z|={n:zegel(HIER/f'zegels/{n}.png') for n in ['FA-corporatie','FA-denktank','FA-kolonistenraad','FA-prospecteerders','FA-technisch-gilde']}
ic=lambda n:re.sub(r' xmlns="[^"]+"',' class="ic"',(B/f'iconen/{n}.svg').read_text().strip())
IC={n:ic(n) for n in ['invloedskaart','upgrade','engine','fiche','vloot','reach']}
def t(s):
    """[n] = munt, {x} = zegel of teken, <n VP> = ring met VP. Een getal blijft bij zijn teken."""
    s=re.sub(r'<(\d) VP>',r'<span class="vp"><b>\1</b><small>VP</small></span>',s)
    s=re.sub(r'\[(\d+)\]',r'<i class="mu">\1</i>',s)
    s=re.sub(r'\{([\w-]+)\}',lambda m:f'<img class="ze" alt="" src="{Z[m[1]]}">' if m[1] in Z else IC[m[1]],s)
    return re.sub(r'(?<![\w>])(\+?\d) ?(<img[^>]*>|<svg.*?</svg>)([.,:]?)',r'<span class="nw">\1\2\3</span>',s)
L=''.join(f"@font-face{{font-family:B;font-weight:{w};src:url(data:font/woff2;base64,{b64((B/f'kaarten/letters/barlow-semi-condensed-latin-{w}-normal.woff2').read_bytes())})}}" for w in(500,600,700))
