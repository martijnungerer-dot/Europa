"""Bouwt borden.html: de vijf familieborden (A5, 210 x 148 mm), het generatieschip (210 x 148 mm) en Publieke Werken (68 x 44 mm),
in de stijl van de infrastructuurtegels. Daarna maakt beelden-borden.js de losse beelden en zones-borden.json.

Gebruik: python3 borden.py <map art-scherp> <map voor het resultaat> <beeld van de Roboticsbay>  [voorbeeld] && node beelden-borden.js <map voor het resultaat>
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
KS=HIER.parent
def beeld(p,m=420):
    im=Image.open(KS/p).convert('RGB'); im.thumbnail((m,m),Image.LANCZOS); o=io.BytesIO(); im.save(o,'JPEG',quality=88); return 'data:image/jpeg;base64,'+b64(o.getvalue())
# Voorbeeld van een bord halverwege een partij; zonder voorbeeld zijn alle plekken leeg.
VB={'geld':18,'materiaal':4,'invloed':3,'legitimiteit':1,'VP':12,'P':2,'incentives':2,'sporen':{'G':3,'T':4,'D':2,'I':5},
'personages':['OK-commodore-rhea','OK-chef-werktuigbouw','OK-astrofysica-chen','OK-bergingskapitein'],'engine':[('Upgrade','IN-engineering-bay-l1','Railgun-sloten'),('Enginekaart','IN-constructiewerf-l1','Efficiënte Aandrijving'),('Enginekaart','IN-datacentrum-l1','Predictive Analysis')],'fiches':['Dronehangar','Whisperdrive'],'hand':['IK-01','IK-04','IK-09','IK-14']}
# Ultieme Incentive: een eigen fiche. De vier kleuren van de sporen om een gouden +1: de uitvoerder kiest een spoor en gaat daar 1 stap vooruit.
ULT='<svg class="ult" viewBox="0 0 100 100"><defs><radialGradient id="ug" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#dda03c"/><stop offset="1" stop-color="#8a5612"/></radialGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>'+''.join(f'<path d="M50 50L{a}A48 48 0 0 1 {b}Z" fill="{k}"/>' for a,b,k in (('50 2','98 50','#1c86ae'),('98 50','50 98','#4b5bd0'),('50 98','2 50','#b8407f'),('2 50','50 2','#c8982a')))+'<path d="M50 2V98M2 50H98" stroke="#f6d58c" stroke-width="3"/><circle cx="50" cy="50" r="48" fill="url(#gl)"/><path d="M29 14H71L92 50L71 86H29L8 50Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="url(#ug)" stroke="#fff0b8" stroke-width="3"/><text x="49" y="62" text-anchor="middle" font-family="B" font-weight="700" font-size="35" fill="#331c02">+1</text></svg>'
def incentivefiche(i,wat):
    return f'<u class="hz" style="--h:{H[i][0]}">{ULT if wat=="ult" else f"<i class=mu>{wat}</i>"}</u>'
# Infrastructuurtegels zijn gemeengoed (§9) en komen nooit op een familiebord. Wat je er koopt wel: losse upgrade- en enginekaarten (§10).
TT={(r['id'],r['onderdeel']):r['tekst'] for r in csv.DictReader(open(R/'tegelteksten.csv',encoding='utf-8'))}
TECH={r['id']:r for r in csv.DictReader(open(R/'infrastructuur.csv',encoding='utf-8'))}
def techkaart(soort,tegel,naam):
    kolom={'Upgrade':'upgrade','Enginekaart':'enginekaart'}[soort]
    assert TECH[tegel][kolom].startswith(naam),(tegel,naam)
    return f'<div class="tk"><small>{soort}</small><b>{naam}</b>{IC["upgrade" if soort=="Upgrade" else "engine"]}<p>{t(TT[tegel,soort])}</p></div>'
def huis(i,eigen=True,vb=None):
    """eigen: je eigen bord, met rechts je voorraad en kaarten. Anders het bord van een tegenstander: zonder voorraad en hand.
    Op allebei staan de pionnetjes en de Incentives (Martijn, 2-1-2027)."""
    kl,sy,b,(x,y,g),e=H[i]; r=HUIS[i]; v=vb or {}
    zg=f'<svg viewBox="0 0 24 24">{SY[sy]}</svg>'
    pion=''.join(f'<i class="{"vast" if n<3 else ""}" data-z="populatie:{n}">'+(f'<img alt="" src="{png(HIER/f"pionnen/{i}.png")}">' if n<=v.get('P',0) else '')+'</i>' for n in (1,2,3))
    # Op het fiche staat wat de uitvoerder krijgt: 2, 3, 4 of 5 geld bij stap 1, 4, 7 en 10; bij de ultieme een stap op een spoor naar keuze (Martijn, 2-1-2027).
    i_stap=v.get('sporen',{}).get('I',1); munt=f'<i class="mu">{2+sum(i_stap>=d for d in (4,7,10))}</i>'; stap=ULT
    # Een Incentive is een huisfiche van 8 mm. Onder elke plek staat vanaf welke stap op het Invloedspoor je hem hebt (§14).
    inc=''.join(f'<div><i class="{"ult" if n==2 else ""}" data-z="incentive:{n}">'+(f'<u class="hz">{stap if n==2 else munt}</u>' if n<=v.get('incentives',0) else '')+f'</i><small><img class="ze" alt="" src="{Z["I"]}">{d}</small></div>' for n,d in ((1,1),(2,4),(3,7),(4,10)))
    sp=''.join(spoor(*q) for q in SPOOR)
    for k,n in v.get('sporen',{}).items():
        for m in range(1,n+1): sp=sp.replace(f'class="hex" data-z="{k}:{m}"',f'class="hex vol" data-z="{k}:{m}"')
    naam=i+('' if eigen else '-tegenstander')+('-voorbeeld' if vb else '')
    kop=f'<div class="huis"><i class="hz">{zg}</i><div><h1>{r["naam"]}</h1><p>{r["richting"]}</p></div></div>'
    een=f'<div class="een" data-z="eenmalig"><div><b>1× per spel</b><span>{t(e)}</span></div><i></i></div>'
    open_=f'<div class="open"><div class="pion" data-z="populatie">{pion}</div><div class="inc" data-z="incentives"><b>Incentives</b><div>{inc}</div></div></div>'
    art=f'<div class="art" style="background-image:url({artp(A/f"huizen/{b}.jpg")});background-position:50% {y}%"></div>'
    if eigen:
        # Volgorde van links naar rechts (Martijn, 2-1-2027, 20:50): huis met pionnetjes, middelen onder elkaar, sporen, invloedskaarten, personages, permanente kaarten.
        vak=lambda n,nl:f'<div data-z="{n}"><img class="ze" alt="" src="{Z[n]}"><span><b>{v.get(n,"")}</b><small>{nl}</small></span></div>'
        rij=lambda nm,kls,k,sub='',los='':f'<section class="{kls}" data-z="{kls}"><h2>{nm}<small>{sub}</small></h2><div>'+''.join(f'<img alt="" src="{beeld(p)}">' for p in k)+los+'</div></section>'
        fn=v.get('fiches',[]);fi=''.join(f'<p><i class="tf">{IC["fiche"] if n<len(fn) else ""}</i>{fn[n] if n<len(fn) else ""}</p>' for n in range(5))
        return f'''<div class="bord balk" id="{naam}" style="--h:{kl}"><div class="thuis">{art}{kop}<div class="pt" data-z="VP"><b>{v.get("VP","")}</b><small>VP</small></div>{open_}{een}</div>
<div class="mid">{"".join(vak(*q) for q in (("geld","Geld"),("materiaal","Materiaal"),("invloed","Invloed"),("legitimiteit","Legitimiteit")))}</div><div class="sporen">{sp}</div>
{rij("Invloedskaarten","hand",[f"invloed/{k}.jpg" for k in v.get("hand",[])],"max. 5")}{rij("Personages","personages",[f"heel/{k}.jpg" for k in v.get("personages",[])])}{rij("Upgrades en engine","engine",[],los="".join(techkaart(*k) for k in v.get("engine",[])))}<section class="tfs" data-z="fiches"><h2>Technologie</h2><div>{fi}</div></section></div>'''
    return f'''<div class="bord fb" id="{naam}" style="--h:{kl}">{art}
<header><div class="links">{kop}
{een}</div>{open_}</header>
<div class="sporen">{sp}</div></div>'''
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
(UIT/'borden.html').write_text('<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><title>Borden van Europa</title><style>'+L+(HIER/'borden.css').read_text()+'</style><body>'+('<div class="bord fiches" id="incentives">'+''.join(f'<div class="inc">{incentivefiche("FB-02",w)}<small>{n}</small></div>' for w,n in ((2,'stap 1'),(3,'stap 4'),(4,'stap 7'),(5,'stap 10'),('ult','ultieme')))+'</div>'+huis('FB-02',True,VB)+huis('FB-02',False,VB) if 'voorbeeld' in sys.argv else ''.join(huis(i,e) for e in (True,False) for i in H)+schip()+pw())+'</body></html>')
