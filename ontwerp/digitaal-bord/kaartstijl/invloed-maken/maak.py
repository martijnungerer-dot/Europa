"""Bouwt pagina.html met de 24 invloedskaarten uit data/ en de bordbeelden; daarna maakt beelden.js de losse kaarten.

Gebruik: python3 maak.py <map voor het resultaat> && node beelden.js <dezelfde map>
De korte kaartteksten staan in T. Verandert een effect in data/, pas dan ook de tekst hier aan.
"""
import csv,json,base64,re,sys,io
from pathlib import Path
from PIL import Image
HIER=Path(__file__).resolve().parent; R=HIER.parents[3]; UIT=Path(sys.argv[1]); B=str(HIER.parents[1])+'/'
b64=lambda b:base64.b64encode(b).decode()
def zegel(n):
    im=Image.open(B+f'kaartstijl/zegels/{n}.png').convert('RGBA'); im=im.crop(im.split()[3].point(lambda v:255 if v>150 else 0).getbbox()); im.thumbnail((150,150),Image.LANCZOS); o=io.BytesIO(); im.save(o,'WEBP',quality=90); return 'data:image/webp;base64,'+b64(o.getvalue())
ic=lambda n:re.sub(r' xmlns="[^"]+"','',open(B+f'iconen/{n}.svg').read().strip())
SV=lambda s:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{s}</svg>'
# soorten: naam, kleur van de naambalk, teken, foto. Kleuren: kaders van het 3D-bord, balken van wet- en missiekaarten, zegels van de sporen
S={
'factie':('Facties','#7b5bb0',SV('<circle cx="4.5" cy="12" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="19.500" cy="12" r="3"/>')),
'wet':('Wetten','#86285f',ic('raad')),
'personage':('Personages','#a8742a',SV('<rect x="4" y="2.500" width="16" height="19" rx="2"/><circle cx="12" cy="9" r="2.300"/><path d="M8 17v-1a4 4 0 0 1 8 0v1"/>')),
'tegel':('Infrastructuur','#2f7d5f',ic('infrastructuur')),
'tech':('Techniek','#1f6f99',ic('upgrade')),
'missie':('Missie','#1c5290',ic('barometer')),
'beurt':('Beurt','#55636f',ic('volgende')),
'vlucht':('Vloot bewegen','#34408a',ic('vloot')),
'gevecht':('Gevecht','#34408a',ic('vizier')),
'schip':('Schip erbij','#34408a',ic('schip')),
'ontdek':('Hemellichamen','#34408a',SV('<rect x="6.500" y="5" width="11" height="14" rx="1.500"/><path d="M12 1v1.500M12 21.500v1.500M2 12h1.500M20.500 12h1.500M3.500 3.500l1 1M19.500 19.500l1 1M20.500 3.500l-1 1M4.500 19.500l-1 1"/>')),
}
# id: soort, eis, moment, tekst.  [n]=munt  {x}=zegel of teken
T={
'dubbele-bijdrage':('missie','{G}≥ 6 / {c:Magnaat}|','Als je links bijdraagt aan de missie','Vul meteen ook het volgende linkervakje. Betaal beide.'),
'doorbraak':('tech','{T}≥ 6|','Als je {upgrade} of {engine} koopt','Betaal de helft van de prijs, naar boven afgerond.'),
'nog-een-keer':('tegel','{c:Ingenieur}|','Na je hoofdactie op een tegel','Gebruik je tegel van level 1, 2 of 3 meteen opnieuw. Betaal opnieuw.'),
'voldongen-feit':('factie','{c:Diplomaat}|','Resolutie, na de rangorde','Sta je bij 3 facties in de top 3? Win er 1 waar je 2e of 3e staat.'),
'extra-zitting':('beurt','{c:Politicus}≥ [6]|2{legitimiteit}','Je beurt','Doe een extra hoofdactie.'),
'asiel-onder-het-ijs':('personage','|1{populatie}','Als rood verval bij jou komt','Koop dat personage en sla zijn verval over. Zijn voorwaarde geldt.'),
'vriendenprijs':('tech','','Als je {upgrade}, {fiche} of {engine} koopt','Betaal [4] minder, met een minimum van [2].'),
'onder-vier-ogen':('personage','','Je beurt, biedfase','Reserveer 1 personage van de lijn. Koop je het deze generatie: [1] korting.'),
'motie-van-orde':('wet','','Wetstemming, na het onthullen','De variant waarop jij stemt, krijgt +2 stemkracht.'),
'achterkamertje':('factie','|2{invloed}','Resolutie, na het onthullen','Ga 1 plaats omhoog bij een factie waar je 2e of 3e staat. Wie daar stond, zakt 1 plaats.'),
'noodpomp':('tegel','','Noodprotocol, na het aanwijzen','Bescherm 1 aangewezen tegel gratis. Er komt geen andere voor in de plaats.'),
'noodherstel':('tegel','|[2]','Je beurt, biedfase','Herstel 1 ondergelopen tegel, van elk level. Het geld gaat naar de pot.'),
'onderonsje':('factie','','Resolutie, na het onthullen','Je wint deze generatie alle gelijke standen bij de facties.'),
'herstemming':('wet','|2{invloed}','Je beurt, biedfase','Wijs een geldende wet aan. De tafel stemt er aan het einde van deze ronde opnieuw over.'),
'ongeluk-in-de-luchtsluis':('personage','|[3]','Je beurt, biedfase','Leg 1 personage van de lijn af, zonder verval. Het geld gaat naar de pot.'),
'nietig-verklaard':('wet','{I}≥ 6 {c:Politicus}|2{legitimiteit}','Je beurt, biedfase','Haal een geldende wet weg.'),
'stoelendans':('personage','','Einde van een ronde, vóór het verval','Wissel de personages op plek 5 en 6.'),
'doorgestreepte-rekening':('personage','','Als je een personage afkoopt','Betaal [4] minder, met een minimum van [2].'),
'geleende-pas':('factie','','Als je de ability wilt gebruiken','Gebruik 1 keer de basis ability van een factie, ook als je daar niet in de top 3 staat. Niet de Kolonistenraad.'),
'publieke-garantie':('missie','','Als je bijdraagt aan de missie','Schuif de barometer 4 extra vooruit.'),
'afluisteren':('factie','','Je beurt, biedfase','Bekijk alle gesloten biedingen op 1 factie.'),
'bouwvergunning':('tegel','','Je beurt, biedfase','Koop direct 1 infrastructuurtegel, met de normale regels en kosten.'),
'het-laatste-woord':('beurt','','Beurtvolgorde, na het kiezen','Wissel met de familie links of rechts van jou.'),
'reserveschip':('schip','','Je beurt, biedfase','Zet gratis een {schip} 2-1 of 1-2 in een eigen {vloot} met plaats, in je basis, de Dokring of een Safe Haven. Of als nieuwe {vloot} in de Dokring.'),
'verdedigingsplatform':('schip','','Je beurt, biedfase','Leg gratis een verdedigingswerk 1-3 op een eigen {schip} zonder tech, in je basis, de Dokring of een Safe Haven.'),
'naverbrander':('vlucht','','Als je een {vloot} beweegt','Die {vloot} krijgt +1 snelheid voor deze beweging.'),
'smokkelroute':('vlucht','','Als je een {vloot} beweegt','Passeer 1 blokkade, of gebruik 1 verbinding die er niet is.'),
'afgesneden-vluchtroute':('gevecht','','Gevecht, begin van een ronde','De vijandelijke {vloot} kan zich deze gevechtsronde niet terugtrekken, ook niet als het moet.'),
'extra-vlucht':('vlucht','','Je beurt, biedfase','Beweeg direct 1 {vloot} met een extra gridactie.'),
'tweede-oogst':('ontdek','|','Je beurt','Heb je een {vloot} in laag 3? Krijg de VP van 1 hemellichaam dat je al sinds vorige generatie bezet houdt.'),
'slagorde':('gevecht','','Gevecht, begin van een ronde','Tel de aanval mee van hooguit 2 eigen {vloot} die via een hyperlane aan dit vak grenzen.'),
'koud-geschut':('gevecht','','Gevecht, begin van een ronde','Je {vloot} krijgt deze gevechtsronde {vizier+2}.'),
'noodsprong':('vlucht','','Als jouw {vloot} zich terugtrekt','Ga naar een kaart ernaast binnen je Reach, ook zonder hyperlane. Daar ligt geen {vloot} of verdedigingswerk van een ander.'),
'nieuwe-grens':('ontdek','','Je beurt, biedfase','Trek 2 kaarten van een laagdeck binnen je Reach. Leg 1 hemellichaam of Safe Haven daarvan op een leeg vakje in die laag.'),
'vuur-tijdens-de-terugtocht':('gevecht','','Als een vijand uit jouw gevecht vlucht','Zijn {vloot} krijgt eerst 1 schade. De eigenaar verdeelt.'),
}
E={r['id'][3:]:r for r in csv.DictReader(open(R/'data/invloedseffecten.csv'))}; K=list(csv.DictReader(open(R/'data/invloedskaarten.csv')))
assert set(E)==set(T),set(E)^set(T)
GRID={'vlucht','gevecht','schip','ontdek'}
D=dict(S={k:dict(n=v[0],g=k in GRID,i=v[2]) for k,v in S.items()},T={k:dict(s=v[0],e=v[1],m=v[2],t=v[3],n=E[k]['naam'],v=E[k]['effect'],vm=E[k]['spelmoment'],ve=E[k]['voorwaarde']) for k,v in T.items()},
K=[dict(id=r['id'],m=r['middel'].split(),b=r['bord'][3:],g=r['grid'][3:]) for r in K],Z={n:zegel(n) for n in['G','T','I','invloed','materiaal','populatie','legitimiteit']},I={n:ic(n) for n in['upgrade','engine','fiche','vloot','schip','vizier']},C={n:dict(i=ic(i),k=k) for n,i,k in[('Magnaat','diamant','#a87a1c'),('Ingenieur','tandwiel','#1f7aa6'),('Diplomaat','envelop','#8f2f7d'),('Politicus','tafel','#a82e48')]})
F=''.join(f"@font-face{{font-family:{f};font-weight:{w};src:url(data:font/woff2;base64,{b64(open(B+'kaarten/letters/'+p,'rb').read())})}}" for f,w,p in[('B',500,'barlow-semi-condensed-latin-500-normal.woff2'),('B',600,'barlow-semi-condensed-latin-600-normal.woff2'),('B',700,'barlow-semi-condensed-latin-700-normal.woff2')])
V=dict(a='#4a2209',b='#14284f',f='data:image/png;base64,'+b64((HIER/'achtergrond.png').read_bytes()))
t=(HIER/'sjabloon.html').read_text().replace('/*LETTERS*/',F).replace('/*DATA*/','const D='+json.dumps(D,ensure_ascii=False)+',V='+json.dumps(V)+';')
UIT.mkdir(parents=True,exist_ok=True); (UIT/'pagina.html').write_text(t); print(len(t)//1024,'kB')
