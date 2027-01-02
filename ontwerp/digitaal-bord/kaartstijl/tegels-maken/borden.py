"""Bouwt borden.html: de vijf familieborden (A5, 210 x 148 mm), het generatieschip (210 x 148 mm) en Publieke Werken (68 x 44 mm),
in de stijl van de infrastructuurtegels. Daarna maakt beelden-borden.js de losse beelden en zones-borden.json.

Gebruik: python3 borden.py <map art-scherp> <map voor het resultaat> <beeld van de Roboticsbay> && node beelden-borden.js <map voor het resultaat>
De indeling van het familiebord is die van familiebord-simpel-5 (besproken met Martijn, 23-12-2026). Bronnen: regels §2, §4, §9, §10, §11, §15 en data/.
"""
from gemeen import *
import csv,gemeen
R=HIER.parents[3]/'data'
def artp(p,m=2400):
    im=Image.open(p).convert('RGB'); im.thumbnail((m,m),Image.LANCZOS); o=io.BytesIO(); im.save(o,'JPEG',quality=90); return 'data:image/jpeg;base64,'+b64(o.getvalue())
png=lambda p:'data:image/png;base64,'+b64(Path(p).read_bytes())
A=ART; ROBO=Path(sys.argv[3])
# symbolen van de huizen, gelijk aan digitaal/bord/src/spel.ts
SY={'weegschaal':'<path d="M12 3v17M7 20h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z"/>','passer':'<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6L5 21M13 6l6 15M7.5 15h9"/>',
'komeet':'KOMEET','duif':'DUIF','zuil':'ZUIL'}
spel=(HIER.parents[3]/'digitaal/bord/src/spel.ts').read_text()
for n in SY: SY[n]=re.search(n+r": '(.*?)'",spel)[1]
# id: kleur, symbool, beeld, (x, y, schaal) van het beeld, kort eenmalig effect
H={'FB-01':('#c74b85','weegschaal','huis-orsini-2',(0,30,1),'Ruil met de pot zonder je ruilactie te gebruiken.'),
'FB-02':('#2b7cb3','passer','huis-halden',(0,45,1),'[2] korting op een tegel die je zelf bouwt.'),
'FB-03':('#d97228','komeet','huis-marek',(0,18,1),'+1 snelheid voor je {vloot} bij 1 gridactie.'),
'FB-04':('#7b52ab','zuil','huis-lindqvist',(0,20,1),'Win 1 gelijke stand bij een factie.'),
'FB-05':('#6b7a90','duif','huis-sarra',(0,42,1),'Vanaf generatie 3, in je beurt: laat opnieuw stemmen over 1 wet.')}
SPOOR=[('G','Geld','#b98a22',9,{1:'+1',2:'+2',3:'+4',4:'+6',5:'+9',6:'+12',7:'+14',8:'+16',9:'+18'}),
('T','Technologie','#1c86ae',9,{1:'L1',2:'{fiche}',3:'L2 {reach}2',5:'{upgrade}',6:'L3 {reach}3',8:'2× {upgrade}',9:'L4'}),
('D','Deep Space','#4b5bd0',10,{2:'{reach} {vloot}2',4:'{reach} {vloot}3',7:'{vloot}4',10:'{vloot}5'}),
('I','Invloed','#b8407f',10,{3:'{vloot}2',6:'{vloot}3',8:'{vloot}4',10:'{vloot}5'})]
VP=lambda n:f'<span class="vp"><b>{n}</b><small>VP</small></span>'
def spoor(k,naam,kl,top,wat):
    c=''
    for n in range(1,11):
        if n>top: c+='<div></div>'; continue
        v={4:1,6:2,8:3,top:4}.get(n); w=wat.get(n,''); lang=' lang' if w.count('{')>1 or len(re.sub(r'\{\w+\}','x',w))>4 else ''
        c+=f'<div class="st"><i class="hex" data-z="{k}:{n}"><u class="{lang}">{t(w)}</u></i><em>{n}</em>{VP(v) if v else ""}</div>'
    return f'<div class="spoor" style="--k:{kl}"><div class="sn"><img class="ze" alt="" src="{Z[k]}"><b>{naam}</b></div>{c}</div>'
HUIS={r['id']:r for r in csv.DictReader(open(R/'familieborden.csv',encoding='utf-8'))}
def huis(i,ander=False,staan=0):
    # ander: het bord van een tegenstander, met een plek voor de pionnetjes in plaats van de voorraad (Martijn, 2-1-2027); staan: zoveel pionnetjes erop, alleen als voorbeeld
    kl,sy,b,(x,y,g),e=H[i]; r=HUIS[i]
    mid=''.join(f'<div data-z="{n}"><img class="ze" alt="" src="{Z[n]}"></div>' for n in('geld','materiaal','populatie','invloed','legitimiteit'))
    if ander:
        mid='<div class="pion" data-z="populatie">'+''.join(f'<i class="{"vast" if n<3 else ""}" data-z="populatie:{n}">'+(f'<img alt="" src="{png(HIER/f"pionnen/{i}.png")}">' if n<=staan else '')+'</i>' for n in (1,2,3))+'</div>'
    naam=i+('-tegenstander' if ander else '')+('-voorbeeld' if staan else '')
    return f'''<div class="bord fb" id="{naam}" style="--h:{kl}"><div class="art" style="background-image:url({artp(A/f'huizen/{b}.jpg')});background-position:50% {y}%"></div>
<header><div class="links"><div class="huis"><i class="hz"><svg viewBox="0 0 24 24">{SY[sy]}</svg></i><div><h1>{r['naam']}</h1><p>{r['richting']}</p></div></div>
<div class="een" data-z="eenmalig"><div><b>1× per spel</b><span>{t(e)}</span></div><i></i></div></div><div class="mid">{mid}</div></header>
<div class="sporen">{''.join(spoor(*s) for s in SPOOR)}</div></div>'''
# generatieschip: staat waar het onderdeel op het schip zit; lijn loopt van de tegel naar het schip (in % van het schipbeeld)
GS={r['id']:r for r in csv.DictReader(open(R/'generatieschip.csv',encoding='utf-8'))}
BEELD={'GS-motor':50,'GS-boerderij':75,'GS-terraformingkamer':60,'GS-generatieraad':50,'GS-roboticsbay':50,'GS-laboratorium':50,'GS-scheeps-ai':35,'GS-brug':60}
def deel(i):
    r=GS[i]; p=ROBO if i=='GS-roboticsbay' else A/f"generatieschip/{i[3:]}.jpg"
    prijs=f"[{r['geld']}]" if int(r['geld']) else f"{r['populatie']} {{populatie}}"
    return f'''<div class="deel" data-z="{i}"><div class="art" style="background-image:url({artp(p,1100)});background-position:50% {BEELD[i]}%"></div>{VP(r['vp'])}<i class="plek" data-z="{i}:token"></i>
<div class="voet"><b>{r['naam']}</b><p><small>Eis</small>{t('{'+r['spoor']+'}')}<strong>{r['spoorniveau']}</strong><small>Kost</small>{t(prijs)}</p></div></div>'''
def schip():
    boven=['GS-motor','GS-boerderij','GS-terraformingkamer','GS-generatieraad']; onder=['GS-roboticsbay','GS-laboratorium','GS-scheeps-ai','GS-brug']
    lijn=[(29,61,27,69),(77,61,68,67),(129,61,105,66),(181,61,146,68),(29,101,66,86),(77,101,104,87),(129,101,146,87),(181,101,182,79)]
    return f'''<div class="bord gs" id="generatieschip"><div class="schip" style="background-image:url({artp(A/'generatieschip/schip.jpg')})"></div><svg class="lijnen" viewBox="0 0 210 148">{''.join(f'<path d="M{a} {b}L{c} {d}"/><circle cx="{c}" cy="{d}" r="1"/>' for a,b,c,d in lijn)}</svg>
<header><h1>Het generatieschip</h1><p>Hoofdactie: bouw 1 onderdeel. Hooguit 1 per spoor.</p></header><div class="rijdeel">{''.join(map(deel,boven))}</div><div class="rijdeel on">{''.join(map(deel,onder))}</div></div>'''
def pw():
    return f'''<div class="bord pw" id="publieke-werken"><div class="art" style="background-image:url({artp(A/'publieke-werken/publieke-werken-a.jpg')})"></div><h1>Publieke Werken</h1>
<div class="doe" data-z="actie"><div><b>Actie</b><p>{t('Krijg <1 VP> en 1 {materiaal}.')}</p><p>{t('Onderhoud van de pot: −[3] deze generatie.')}</p></div><img class="ze" alt="" src="{Z['populatie']}"></div></div>'''
(UIT/'borden.html').write_text('<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><title>Borden van Europa</title><style>'+L+(HIER/'borden.css').read_text()+'</style><body>'+''.join(map(huis,H))+''.join(huis(i,True) for i in H)+huis('FB-02',True,2)+schip()+pw()+'</body></html>')
