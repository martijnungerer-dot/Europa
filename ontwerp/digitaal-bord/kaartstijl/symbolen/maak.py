"""Voegt de vondsten van zoek.py samen tot ../symbolen.json: per kaartbeeld [symbool, x, y, breedte, hoogte] als deel van het beeld.

Wat op een vaste plek staat (de categorie, de prijs, de factie, de kop van een invloedskaart) komt uit data/, niet uit het zoeken.
Gebruik: python3 maak.py vondst.json [vondst2.json ...]; een latere vondst vervangt de eerdere van hetzelfde beeld.
"""
import csv,json,os,sys
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','');DATA=K+'../../../data/'
lees=lambda n:list(csv.DictReader(open(DATA+n+'.csv',encoding='utf-8-sig')))
v={}
for f in sys.argv[1:]: v.update(json.load(open(f)))
NAAM={'vizier':'aanval','schild':'haven','raad':'wet','tech':'T','deepspace':'D'}
uit={}
for f,l in sorted(v.items()):
    r=[]
    for k,x,y,b,h,s in l:
        naam=NAAM.get(k,k)
        if k=='vizier':
            if s<.71 and not(s<.605 and 'commodore-rhea' in f): continue
            if 'de-zwarte-kaper' in f and y<.7 and s<.73: continue
            if 'holm' in f: naam='fiche'
            if s<.61: naam='verdediging'
        if f.startswith('invloed/') and (y<.1 or y>.9 or s<.66): continue     # de kop en de voet komen hieronder
        if f.startswith('factietegels/') and k=='legitimiteit' and s<.85: continue   # de lamp van de Denktank
        if k=='geld' and 'protocolchef' in f and x<.9 and .2<y<.7: continue   # een lamp in het portret
        if k=='G' and s<.84 and f.startswith('hemel/'): naam='geld'            # de ronde munt
        r.append([naam,x,y,b,h])
    uit[f[:-4]]=r
for o in lees('ontwikkelingskaarten'):
    r=uit.get('heel/'+o['id'])
    if r is None: continue
    r[:]=[q for q in r if q[2]>.11]
    r+=[['categorie:'+o['categorie'],.085,.07,.06,.045],['geld',.835,.07,.07,.05]]
    if o['afkoop'][:1].isdigit() and not any(q[0]=='geld' and q[1]<.2 and q[2]>.86 for q in r): r.append(['geld',.07,.895,.09,.055])
    if o['voorwaarde'][:1] in 'GTDI': r.append([o['voorwaarde'][0],.68,.07,.07,.05])
    if o['factie'].startswith('FA-'): r.append(['factie:'+o['factie'],.855,.155,.085,.06])
SOORT={'nog-een-keer':'infrastructuur','noodpomp':'infrastructuur','noodherstel':'infrastructuur','bouwvergunning':'infrastructuur','dubbele-bijdrage':'moment:missie','publieke-garantie':'moment:missie','doorbraak':'upgrade','vriendenprijs':'upgrade','extra-zitting':'moment:beurt','het-laatste-woord':'moment:beurt','motie-van-orde':'wet','herstemming':'wet','nietig-verklaard':'wet'}
P={'asiel-onder-het-ijs','onder-vier-ogen','ongeluk-in-de-luchtsluis','stoelendans','doorgestreepte-rekening'}
GRID={'reserveschip':'schip','verdedigingsplatform':'schip','nieuwe-grens':'moment:ontdek','tweede-oogst':'moment:ontdek','naverbrander':'vloot','extra-vlucht':'vloot','smokkelroute':'vloot','noodsprong':'vloot'}
rechts=lambda naam,px,b=36: [naam,round((px-b/2)/400,3),.042,round(b/400,3),.05]
EIS={'dubbele-bijdrage':[('G',273),('categorie:Magnaten',356)],'doorbraak':[('T',322)],'nog-een-keer':[('categorie:Ingenieurs',356)],'voldongen-feit':[('categorie:Diplomaten',356)],
 'extra-zitting':[('categorie:Politici',248),('geld',298),('legitimiteit',355)],'asiel-onder-het-ijs':[('populatie',355)],'achterkamertje':[('invloed',355)],'noodherstel':[('geld',355)],'herstemming':[('invloed',355)],
 'ongeluk-in-de-luchtsluis':[('geld',355)],'nietig-verklaard':[('I',251),('categorie:Politici',308),('legitimiteit',357)]}
for o in lees('invloedskaarten'):
    r=uit.get('invloed/'+o['id'])
    if r is None: continue
    b=o['bord'][3:];g=o['grid'][3:]
    r.append([SOORT.get(b,'moment:personage' if b in P else 'moment:factie'),.07,.042,.085,.05])
    r.append([GRID.get(g,'aanval'),.07,.47,.085,.045])
    r+=[rechts(*e) for e in EIS.get(b,[])]
    r.append([{'invloed':'invloed','materiaal':'materiaal','geld':'geld'}[o['middel'].split()[1]],.53,.89,.15,.08])
Z=json.load(open(K+'factietegels/zones.json'))
for id,z in Z.items():
    r=uit['factietegels/'+id]
    for s,q in z.items():
        if s.endswith('ability'): r.append(['factie:'+id,q['x'],q['y'],.06,q['h']])
    r.append(['factie:'+id,.03,z['uitleg']['y'],.065,z['uitleg']['h']])
for f,r in uit.items():
    if f.startswith('tegels/'): r.append(['level',.89,.03,.085,.13])
json.dump({f:[[n,*[round(w,3) for w in p]] for n,*p in r] for f,r in uit.items()},open(K+'symbolen.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(uit),'beelden,',sum(map(len,uit.values())),'symbolen')
