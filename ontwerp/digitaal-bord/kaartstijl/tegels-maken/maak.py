"""Bouwt pagina.html met de vijf factietegels (liggend, 88 x 63 mm) in de stijl van de infrastructuurtegels; daarna maakt beelden.js
de losse beelden en zones.json met de plaats van elk vak.

Gebruik: python3 maak.py <map met de art in 2K> <map voor het resultaat> && node beelden.js <map voor het resultaat>
De inhoud volgt regels/07-facties.md. Verandert daar een beloning, pas dan F hieronder aan.
"""
from gemeen import *
# Een vak: (sleutel zoals in de motor, kop, tekst). Een rij: lijst van ('vast'|'kies n', [vakken]).
AB=('ability',None,None)
GILDE=[('reparatie','Reparatie','Herstel 1 tegel en gebruik hem meteen.'),('versnelde-bouw','Versnelde Bouw','Bouw 1 tegel en gebruik hem meteen.'),
       ('gerichte-brownout','Gerichte Brownout','Sluit 1 tegel deze generatie.'),('herstructurering','Herstructurering','Verplaats 1 tegel 1 level omhoog of omlaag.')]
kort=lambda l:[(a,b,None) for a,b,_ in l]
DT=[('technological-prowess','Technological Prowess','Koop 1 personage van de lijn met een {T}-voorwaarde voor [0]. De voorwaarde geldt.'),
    ('deep-space-integratie','Deep&nbsp;Space Integratie','Je mag 1 {vloot} extra hebben tot de volgende statusfase (max.&nbsp;5).')]
VAKBOND=('vakbond','Vrienden in de Vakbond','3 {invloed} → 1 tijdelijke {populatie}')
F={
'FA-corporatie':('De Corporatie','factie-corporatie-2',(33,0,1.3),'Betaal invloed met geld wanneer je wilt: [3] = 1 {invloed}.',
  [[('vast',[AB,('direct',None,'[4] 2 {invloed}'),('indirect',None,'{G}')])],[('vast',[('actie','Corporatiekaart','Leg de bovenste Corporatiekaart in de tijdlijn.<1 VP>')])]],
  [('kies 1',[('direct',None,'[4] 2 {invloed}'),('indirect',None,'{G}'),('actie','Corporatiekaart',None),AB])],
  [('vast',[AB])]),
'FA-denktank':('De Denktank','factie-denktank',(18,0,1),'1× per generatie: koop een {upgrade}, {fiche} of {engine} die een ander al blokkeerde.',
  [[('vast',[AB,('direct',None,'{T} {I}'),('indirect',None,'1 {invloed} 1 {invloedskaart}')])],[('kies 1',DT)]],
  [('kies 1',[('direct',None,'{T} {I}'),('indirect',None,'1 {invloed} 1 {invloedskaart}'),*kort(DT),AB])],
  [('vast',[AB])]),
'FA-kolonistenraad':('De Kolonistenraad','factie-kolonistenraad',(27,0,1),'Volgende generatie: +1 tijdelijke {populatie}.',
  [[('vast',[AB])],[('vast',[('europa-verenigd','Europa Verenigd','<2 VP>Trek 3 wetten en kies er 1 voor de volgende tijdlijn. Bij die stemming heb je +1 stemkracht.')])]],
  [('kies 1',[('direct-en-indirect',None,'1 {invloed} {I}'),VAKBOND])],
  [('kies 1',[('invloed',None,'1 {invloed}'),VAKBOND])]),
'FA-prospecteerders':('De Prospecteerders','factie-prospecteerders',(19,0,1),'1× per generatie, bij een gridactie: 1 {vloot} krijgt +1 snelheid.',
  [[('vast',[AB,('direct',None,'[2] 2 {materiaal}'),('indirect',None,'{D} {T}')])],[('vast',[('verkenningsmissie-2','Verkenningsmissie 2','Bekijk de bovenste 2 kaarten van een laag binnen je Reach. Houd er 1 en speel hem bij een ontdekking. Claim je hem: +1 VP.')])]],
  [('vast',[AB]),('kies 1',[('deep-space',None,'{D}'),('verkenningsmissie-1','Verkenningsmissie 1',None)])],
  [('kies 1',[('geld',None,'{G}'),AB])]),
'FA-technisch-gilde':('Het Technisch Gilde','factie-technisch-gilde',(25,0,1),'Noodreparatie, 1× per generatie: herstel 1 tegel en gebruik hem meteen.',
  [[('vast',[AB,('direct',None,'{T} {I} 1 {invloedskaart}'),('pot',None,'Kies in de statusfase welke tegels de pot bouwt.')])],[('kies 3',GILDE)]],
  [('vast',[AB]),('kies 1',kort(GILDE))],
  [('kies 1',[('invloed',None,'1 {invloed}'),AB])]),
}
def vak(fid,plaats,v):
    s,kop,tekst=v; vp='met-vp' if tekst and '<' in tekst else ''
    if v is AB: kop,tekst='{%s} Ability'%fid,None
    return f'<div class="vak {"tekst" if kop and tekst else "naam" if kop and v[0]!="ability" else "los"} {vp}" data-z="{plaats}:{s}">'+(f'<b>{t(kop)}</b>' if kop else '')+(f'<p>{t(tekst)}</p>' if tekst else '')+'</div>'
def regel(fid,plaats,groepen):
    return '<div class="regel">'+''.join(f'<div class="groep {"vast" if w=="vast" else "kies"}">'+('' if w=='vast' else f'<small>{w.capitalize()}</small>')+'<em>of</em>'.join(vak(fid,plaats,v) for v in vs).replace('<em>of</em>','' if w in('vast','kies 3') else '<em>of</em>')+'</div>' for w,vs in groepen)+'</div>'
# Factiekleuren uit het designsysteem, gelijk aan digitaal/bord/src/spel.ts
KLEUR={'FA-corporatie':'#c4a455','FA-denktank':'#5c8db0','FA-kolonistenraad':'#6b9e6d','FA-prospecteerders':'#c47a4b','FA-technisch-gilde':'#8c70ad'}
VARIANT=sys.argv[3] if len(sys.argv)>3 else 'b'
def tegel(fid):
    naam,beeld,(y,x,g),ab,een,twee,drie=F[fid]
    rijen=[(1,een,''),(2,[twee],f'<span>{t("[3]")}+</span>'),(3,[drie],'')]
    return f'''<div class="ft {VARIANT}" id="{fid}" style="--fk:{KLEUR[fid]}"><div class="art" style="background-image:url({art(beeld)});--y:{y};--x:{x};--g:{g}"></div>
<header><b class="nm">{naam}</b></header><div class="bied" data-z="bied"></div><div class="plekken">{''.join(f'<i data-z="plek:{i}">{i}e</i>' for i in (1,2,3))}</div>
<div class="lijf"><div class="rij ab"><div class="kk"><img class="ze" alt="" src="{Z[fid]}"></div><div class="kr" data-z="uitleg"><p><b>Ability</b> {t(ab)}</p></div></div>
{''.join(f'<div class="rij p{n}"><div class="kk"><strong>{n}e</strong>{extra}</div><div class="kr" data-z="{n}">{"".join(regel(fid,n,g) for g in r)}</div></div>' for n,r,extra in rijen)}</div></div>'''
UIT.mkdir(parents=True,exist_ok=True)
(UIT/'pagina.html').write_text('<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><title>Factietegels van Europa</title><style>'+L+(HIER/'tegel.css').read_text()+'</style><body>'+''.join(map(tegel,F))+'</body></html>')
