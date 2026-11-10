# Aanpassingen aan kaarten, tegels en wetten voor het vlootsysteem

**Status:** besloten door Martijn per groep (3 en 4-11-2026) en op 10-11-2026 verwerkt in `regels/` (Bijlage A, C en D, §7, §10, §19) en `data/`. Dit document is nu naslag; `regels/` en `data/` zijn leidend.
**Datum:** 2-11-2026
**Hoort bij:** `ontwerp/voorstel-beurtstructuur-en-vloten.md`

Martijn besloot op 2-11-2026 dat alle bestaande techs, schepen, kaarten en tegels blijven bestaan, maar worden aangepast aan het nieuwe systeem van vloten. Dit document geeft per onderdeel de huidige tekst, de voorgestelde tekst en de reden. ID's veranderen niet; namen alleen waar dat genoemd wordt.

---

## 0. Vertaalregels

Deze regels gelden overal waar hieronder niets anders staat.

| Nu | Wordt | Waarom |
| --- | --- | --- |
| "+X slagkracht vlootbreed" (upgrade) | **+X aanval voor elk van je vloten.** De vloot krijgt de bonus één keer, ongeacht of ze 1, 2 of 3 schepen heeft. | Besluit: upgrades gelden voor de vloot als geheel. |
| Verdedigingsbonus voor een vloot | **De vloot negeert X schade per gevechtsronde.** | Verdediging hoort bij een schip (het sneuvelt bij schade ≥ verdediging). Een vlootbonus op verdediging werkt daarom als schade die niet aankomt. Akkoord Martijn 2-11-2026. |
| "+X slagkracht" voor één gevecht (kaart) | **+X aanval in één gevechtsronde.** | De bonus valt op een duidelijk moment. Bedragen omlaag waar ze in het nieuwe systeem te groot zijn: één punt aanval is nu veel. |
| "hit" / "hits" | **schade** | Het hitsysteem vervalt. |
| "Wint gelijkspel" | Vervalt; zie per kaart | Er bestaat geen gelijkspel meer: beide kanten doen tegelijk schade. |
| Technologiefiche op een schip | **Maximaal 1 per schip, dus maximaal 3 per vloot.** Zie 0.1. | Besluit van Martijn. |
| "Plaats 1 schip uit je voorraad" | **Plaats een vloot van 1 schip.** Je moet ruimte hebben voor een extra vloot (I + D). | Schepen staan altijd in een vloot. |
| "Schepen −1 geld" (korting) | **1 geld korting per aankoop op de Scheepswerf** (één aankoop is tot 3 schepen). | Een schip kost nu 2 of 4 geld; 1 geld per schip zou de prijs halveren. |
| Movement / stappen | **Snelheid van de vloot** (basis 1). | Besluit: snelheid per vloot. |

### 0.1 Techs: één per schip (besloten 2-11-2026)

Martijn besloot: een tech hoort bij één schip, en elk schip draagt er hooguit één. Een vloot heeft dus hooguit 3 techs.

- **Een tech blijft eenmalig, zoals nu (§10).** Na gebruik gaat het fiche terug naar de algemene voorraad. Ongebruikt blijft het op het schip, ook bij terugkeer naar de basis.
- **Een schip met een ongebruikte tech kan geen tweede tech krijgen.**
- **De uitzondering "3 met upgrade" vervalt** (§10, kolom Schaarste en limieten: "Max 2 per schip (3 met upgrade)" wordt "Max 1 per schip"). Er bestaat geen tegel of kaart die een tweede of derde tech per schip toestaat; die regel vervalt overal.

Het voorstel om techs een vaste eigenschap van het schip te maken, is afgewezen: dat verandert de werking van het spel te veel.

### 0.2 Schepen op kaarten

Martijn besloot: sommige kapiteins nemen een schip mee, en de brute schepen **4-3 en 3-4 zijn alleen te krijgen via de ontwikkelingsrij**.

- Een kaart met een schip krijgt een nieuw veld **"Schip: X-Y"**, eventueel met een vaste tech.
- Het schip komt in een vloot naar keuze in de Dokring of, als de kaart dat zegt, elders op de grid (bijgewerkt na besluit 9-11-2026). De gewone grenzen blijven gelden: maximaal 3 schepen per vloot en het aantal vloten volgens I + D.
- Het schip blijft na de generatie bij de speler, zoals gekochte schepen. Het verdwijnt als het sneuvelt.
- **Aan je vlootlimiet** (besluit 9-11-2026, na review Gemini 2): kaarten die een schip als vloot op de grid zetten (Voss, Solveig, de Belegeraar), mogen dat ook als je al aan je vlootlimiet zit, net als het Diepteboorstation. Daarna geldt het protocol voor schepen boven de limiet (deel 0.2a).

**Waarde van een schip op een kaart** (zie deel 2.5 van het voorstelsdocument):

| Schip | Waarde (geldwaarde) | Onderbouwing |
| --- | --- | --- |
| 2-1 of 1-2 | 4 | Prijs op de Scheepswerf |
| 2-2 | 6 | Prijs op de Scheepswerf |
| 4-3 of 3-4 | ±10 | 7 punten aanval plus verdediging; een 2-2 kost 1,5 per punt. Een brute schip neemt maar één van de 3 plekken in, wat het extra waard maakt. |

Een kaart met een brute schip komt daardoor boven de huidige hoogste prijsband (8–10). **Besluit 2-11-2026:** een nieuwe band "zeer groot" van 11–13 geld, alleen voor kaarten met een brute schip.

---

### 0.2a Schepen boven de vlootlimiet gaan naar de Scheepswerf (besluit 4-11-2026)

Zit een speler boven zijn vlootlimiet (bijvoorbeeld als de extra vloot van de Denktank vervalt, of na het Diepteboorstation), dan gaan de schepen die niet in een toegestane vloot passen **naar de Scheepswerf**. Ze blijven van de speler. Ze komen pas weer op het bord als er plaats is in een vloot, of ruimte voor een nieuwe vloot.

**Herstel op de Scheepswerf (besluit 9-11-2026, na review Gemini 2):** een schip dat één beurt op de Scheepswerf ligt, is volledig hersteld.

**Terughalen (akkoord Martijn 4-11-2026):** een gridactie op de Scheepswerf, zoals kopen, maar gratis. Het telt mee voor de 3 schepen per gridactie.

### 0.3 Upgrades: geen maximum per speler (besluit 3-11-2026)

- **Het maximum van 3 upgrades per speler (4 via kaart) vervalt** (§10, kolom Schaarste en limieten). Upgrades zijn duur genoeg; de prijs en de beperkte voorraad (N − level, first-come) zijn de rem.
- **Dezelfde upgrade mag een speler niet twee keer kopen.** "Dezelfde" betekent: dezelfde upgrade op hetzelfde level.
- **Upgrades met hetzelfde effect op verschillende levels stapelen.** Wie Snelle Reactieprotocollen op L1, L2 en L3 koopt, of de Verstevigde Romp op L2 en L3, plant goed. Dit sluit aan op de bestaande stapelregel in §10.
- **Chef-Werktuigbouw** (Bijlage C): de zin "telt mee voor je maximum van 3" vervalt.

Ter indicatie wat alle stapels samen kosten: snelheid 4 (9 + 16 + 20 = 45 geld), +3 aanval (9 + 9 + 28 = 46 geld), 3 schade negeren in de eerste ronde (16 + 20 + 16 = 52 geld). Alles samen is ±143 geld, bij een inkomen van hooguit 18 per generatie. Een vloot die alles heeft, is dus een bewuste en dure eindspelkeuze.

## 1. Infrastructuurtegels (Bijlage A, `data/infrastructuur.csv`)

| ID | Onderdeel | Nu | Voorstel |
| --- | --- | --- | --- |
| IN-engineering-bay-l1 | Upgrade Railgun-sloten | +1 slagkracht vlootbreed | **+1 aanval** voor elk van je vloten **Akkoord Martijn 3-11-2026.** |
| IN-engineering-bay-l1 | Tech RCS Stuwers | Win gelijkspel als aanvaller | **Eenmalig: de vloot van dit schip doet direct een extra gridactie om te bewegen.** Besluit 3-11-2026 ("+1 snelheid bij één beweging" was te weinig). Het alternatief "na een gevecht mag de vloot direct 1 stap bewegen" staat in de Airtable-tabel Goede ideeën. |
| IN-interjovian-motion-systems-l1/l2/l3 | Upgrade Snelle Reactieprotocollen | Elke bewegingsactie +1 stap (vlootbreed) | **+1 snelheid voor elk van je vloten.** Stapelt over L1–L3: basis 1 + 3 = maximaal 4 (besluit). |
| IN-interjovian-motion-systems-l1/l2/l3 | Tech Phase Navigator L1/L2/L3 | Beweeg via 1/2/3 niet-bestaande hyperlaneverbindingen (eenmalig) | Ongewijzigd (eenmalig) |
| IN-sensorpost-l1 | Upgrade Gevechtscoördinatie AI | +1 gezamenlijke slagkracht bij 2+ eigen schepen | **+1 aanval voor elke vloot met 3 schepen.** Tel de schepen aan het begin van elke gevechtsronde. **Akkoord Martijn 3-11-2026;** te licht blijkt uit playtesting. |
| IN-sensorpost-l1 | Tech Decoy Suite | +2 slagkracht bij solo-verdediging | **Eenmalig: als dit schip als enige schip van zijn vloot verdedigt, +2 verdediging in dat gevecht** **Akkoord Martijn 3-11-2026.** |
| IN-constructiewerf-l1 | Engine Efficiënte Aandrijving | Schepen bouwen kost 1 geld minder (permanent) | **1 geld korting per aankoop op de Scheepswerf** (zie vertaalregels). Besluit 2-11-2026: wie maar één goedkoop schip koopt, betaalt dan de helft; dat is acceptabel en vooral vroeg in het spel gunstig. |
| IN-extractieplatform-l1 | Tech Mijnbouwlaser → **upgrade** | Tech: +1 materiaal op het hemellichaam van dit schip (4 geld) | **Upgrade (9 geld): elke claim van je vloten levert 1 materiaal extra.** Besluit 3-11-2026: van tech naar upgrade, omdat claimen met een vloot gebeurt en de techplek vrij blijft voor gevecht en beweging. |
| IN-extractieplatform-l1 | Engine Industriële Extractie | Eerste claim per generatie geeft +1 materiaal extra (8 geld) | **Elke claim van je vloten levert 2 geld extra; prijs 10 geld.** Besluit 3-11-2026: de upgrade geeft materialen, de engine geld. Geld is makkelijker te gebruiken, dus de engine is duurder dan de upgrade (10 tegen 9). |
| IN-wapendepot-l2 | Upgrade Verstevigde Romp | +1 slagkracht vlootbreed (stapelt met L1) | **Elk van je vloten negeert 1 schade per gevechtsronde.** Een romp beschermt; zo verschilt deze upgrade van Railgun-sloten (aanval). **Akkoord Martijn 3-11-2026.** |
| IN-wapendepot-l2 | Tech Whisperdrive | Wordt niet tegengehouden door blokkades (eenmalig) | **Eenmalig: de vloot van dit schip passeert een blokkade.** **Akkoord Martijn 3-11-2026.** |
| IN-schildfaciliteit-l2 | Upgrade Reactive Armor | Negeert eerste +2 vijandelijke bonusslagkracht (vlootbreed) | **Elke vloot negeert in de eerste ronde van een gevecht 1 schade.** **Besluit 3-11-2026: 1 schade in plaats van 2** (algemeen principe: werk met kleine getallen). |
| IN-schildfaciliteit-l2 | Tech Schildgenerator | Telt als 2 schepen bij gelijkspelverdediging | **Eenmalig: dit schip negeert alle schade in één gevechtsronde, maar doet die ronde zelf geen schade.** Besluit 3-11-2026: volledige negatie zonder nadeel past alleen bij de hoogste techs; hier staat er een prijs tegenover (schilden op, wapens uit). **Verduidelijking:** de regel zonder overkill blijft gelden. Het afgeschermde schip krijgt hooguit schade tot zijn verdediging (die het negeert); de rest gaat naar de andere schepen. Zo kan het schild niet de hele vloot beschermen. Het alternatief "beschermerschip" staat in de Airtable-tabel Goede ideeën. |
| IN-wapenarsenaal-l3 | Upgrade Verstevigde Romp (3e laag) | +1 slagkracht vlootbreed | **Elk van je vloten negeert 1 extra schade per gevechtsronde** (stapelt met Wapendepot: samen 2). Besluit 2-11-2026: dit mag sterk zijn; het is een dure L3-upgrade (20 geld), en een bijna onverslaanbare vloot in het eindspel mag wat kosten. |
| IN-wapenarsenaal-l3 | Tech Torpedobay | +3 slagkracht tijdens deze combat (eenmalig) | **Eenmalig: +2 aanval in één gevechtsronde** **Akkoord Martijn 3-11-2026.** |
| IN-commandocentrum-l4 | Upgrade Gevechtscoördinatie AI II | +2 gezamenlijke slagkracht bij 2+ eigen schepen | **Nog eens +1 aanval voor elke vloot met 3 schepen (stapelt met AI: samen +2).** Tel de schepen aan het begin van elke gevechtsronde. **Akkoord Martijn 3-11-2026.** Onderbouwing: een gewone vloot van 3 sneuvelt bij hooguit 6 schade, en drie 2-1's of 2-2's doen al 6. Aanvalsbonussen zijn daarom vooral het antwoord op verdediging. Aanval stapelt zo tot +3 (Railgun, AI, AI II), verdediging tot 3 in de eerste ronde (2× Romp, Reactive Armor): in evenwicht. |
| IN-commandocentrum-l4 | Tech EMP Burst | Annuleer alle technologiefiches van 1 vijandelijk schip (eenmalig) | **Eenmalig: de tech van 1 vijandelijk schip werkt dit gevecht niet** |
| IN-commandocentrum-l4 | Engine Strategisch Commando | Bij elke activatie mag 1 extra schip gratis mee | **Wint een vloot van jou als aanvaller een gevecht, dan mag die vloot direct een extra gridactie doen om te bewegen. Hooguit één keer per beurt.** Besluit 2-11-2026. Afgewogen tegen "één vloot mag 4 schepen bevatten" (één monstervloot) en "elke beurt een tweede gridactie" (verdubbelt de bewegingen, te sterk): dit beloont agressie, past bij een commando en het maximum van één per beurt voorkomt ketens. Alleen als aanvaller, zodat er geen extra zet midden in de beurt van een ander valt. |
| IN-het-conglomeraat-l4 | Tech Fabricator Unit → **upgrade** | Tech: eenmalig 2 geld bij een succesvolle claim (16 geld) | **Upgrade (28 geld): elke claim van je vloten in laag 3 levert de unieke actiebonus twee keer.** Besluit 3-11-2026. Voorraad bij level 4: 1, dus één speler heeft hem. |
| IN-het-conglomeraat-l4 | Engine Monopolie-positie | Schepen −1 geld, hemellichamen +1 opbrengst, afkopen −2 geld | Schepen: **1 geld korting per aankoop op de Scheepswerf**. Rest ongewijzigd. |
| IN-diepteboorstation-l1 | Persoonlijke winst | Plaats direct 1 schip uit je voorraad op dit hemellichaam | **Besluit 3-11-2026.** Activering: 1 P en een hoofdactie (P-tegel, first-come). (1) Kies een laagdeck tot en met jouw Reach, trek 2 kaarten en kies er 1; het hemellichaam komt op een leeg vakje naar keuze in die laag. Zijn beide kaarten non-kaarten, trek dan opnieuw 2. (2) Neem één schip uit een vloot in de basis; het staat als eigen vloot direct op dat hemellichaam, buiten de beweging om en niet blokkeerbaar. Dit mag ook als je al aan je vlootlimiet zit: het Diepteboorstation is een uitzondering die een vloot boven de limiet mag vormen. Zolang je erboven zit, mag je verder geen nieuwe vloot vormen (verduidelijkt na review Gemini, 4-11-2026; daarna geldt de regel voor schepen boven de vlootlimiet, deel 0.2a). Het schip mag later aansluiten bij een eigen vloot in hetzelfde vak als daar plaats is. |
| IN-scheepswerf-l1 | Actie | Schip kopen (activering) | **Gridactie: koop tot 3 schepen voor één vloot; de schepen komen in de Dokring** (besluit 9-11-2026) (2-1 en 1-2: 2 geld + 1 materiaal; 2-2: 4 geld + 1 materiaal). **Akkoord Martijn 3-11-2026.** |

**Tegels met een D-voorwaarde** (bijvoorbeeld "T ≥ 3 D ≥ 2"): de voorwaarden kunnen blijven. D is geen bron van Reach of vloten meer op zichzelf, maar blijft een spoor waar kaarten en tegels als voorwaarde naar kijken. De open audit uit Bijlage A over D≥3 op L3/L4 blijft staan.

---

## 2. Ontwikkelingskaarten (Bijlage C, `data/ontwikkelingskaarten.csv`)

**Besluit 4-11-2026: groep 2 akkoord,** inclusief de herzieningen in deel 2.5 (Wapensmid, Baas, Reyk, Thessaly) en de twee nieuwe kapiteins in 2.4 als voorstel voor Bijlage D.

### 2.1 Kapiteins & Piraten: kapiteins nemen een schip mee

| ID | Kaart | Nu | Voorstel | Prijs |
| --- | --- | --- | --- | --- |
| OK-kapitein-voss | Kapitein Voss | D ≥ 2. Leg een laag-2-hemellichaam over een bestaand systeem en plaats er 1 schip uit je voorraad op | Zelfde, maar **Voss brengt een 3-4 mee** en plaatst die als vloot op het nieuwe hemellichaam. Thema: hij legt een post aan en houdt die vast. Akkoord Martijn 2-11-2026. | 8 → **12** |
| OK-commodore-rhea | Commodore Rhea | Deze generatie wint jouw vloot gelijke standen ook als aanvaller | **Rhea brengt een 4-3 mee** (in de basis). Gelijkspel bestaat niet meer; de aanvalskracht zit nu in haar schip. Akkoord Martijn 2-11-2026. | 7 → **11** |
| OK-smokkelaarsloods | Smokkelaarsloods | Deze generatie passeren jouw schepen blokkades zonder te vechten | Ongewijzigd (geldt voor al je vloten) | 7 |
| OK-bergingskapitein | Bergingskapitein | Deze generatie: elk vernietigd schip (van elke speler) levert jou 1 materiaal | Ongewijzigd. Let op: in het nieuwe systeem sneuvelen meer schepen; na de test bekijken of 1 materiaal per 2 schepen beter is. | 5 → **6** |
| OK-de-zwarte-kaper | De Zwarte Kaper | 1× per biedfase krijgt één gevecht van jou +2 slagkracht. VERVAL: piratenschip (slagkracht 5) in laag 2 | Gekocht: **1× per biedfase +2 aanval in één gevechtsronde.** VERVAL: zelfde, maar het piratenschip is een **4-3**. | 7 |
| OK-verkenner-solveig | Verkenner Solveig | D ≥ 3. Trek 2 laag-3-kaarten, kies er 1, plaats hem en zet er 1 schip uit je voorraad op | Zelfde, maar **Solveig brengt een 2-2 met Stuwers mee** en plaatst die als vloot op het nieuwe hemellichaam. | 8 → **10** |

**Piratenschip (baseline):** slagkracht 5 wordt **4-3**. Het blokkeert zijn vak, verdedigt tegen elke aanvaller en verdwijnt aan het einde van de generatie. "Wint gelijkspel als verdediger" vervalt. Wie het verslaat, claimt het hemellichaam eronder direct (ongewijzigd).

### 2.2 Commandanten

| ID | Kaart | Nu | Voorstel |
| --- | --- | --- | --- |
| OK-kapitein-generaal-osei | Kapitein-Generaal Osei | Deze generatie +1 slagkracht vlootbreed | **Deze generatie +1 aanval voor elk van je vloten** |
| OK-squadron-leader-vray | Squadron Leader Vray | Deze generatie +2 slagkracht bij verdediging | **Deze generatie: als verdediger negeert je vloot 1 schade per ronde** |
| OK-wapeningenieur-baas | Wapeningenieur Baas | T ≥ 2. Plaats gratis 1 L2-technologiefiche op een schip | Ongewijzigd; alleen op een schip zonder tech. **Prijs 6 → 9** (besluit 4-11-2026): de kaart gaf meer dan ze kostte (een L2-tech is 8); prijs = geleverde waarde + kleine premie, zoals Bijlage C voorschrijft. |
| OK-admiraal-thessaly | Admiraal Thessaly | D ≥ 2. Deze generatie +2 gezamenlijke slagkracht bij 2+ eigen schepen | **Deze generatie +2 aanval voor elke vloot met 3 schepen.** Besluit 4-11-2026 (vervangt "+1 voor vloten met 2+ schepen"): Thessaly was duurder dan Osei maar zwakker. Nu is ze de sterkere, beperktere versie van Osei, zoals Gevechtscoördinatie zich verhoudt tot Railgun-sloten. |
| OK-kolonel-reyk | Kolonel Reyk | 1× deze generatie +6 slagkracht in één conflict. VERVAL: verlies 1 schip | **1× deze generatie +2 aanval in één gevechtsronde.** VERVAL ongewijzigd. Besluit 4-11-2026 (herziet +3): zo doet Reyk hetzelfde als de Torpedobay (12 geld) en de Zwarte Kaper, zonder een techplek te kosten; +3 was sterker én goedkoper dan de Torpedobay. |
| OK-veteraan-kade | Veteraan Kade | 1× deze generatie: je schepen worden bij een verloren conflict niet vernietigd en keren terug naar de basis | **1× deze generatie: zou een schip van jou sneuvelen, dan overleeft het met 1 schade minder dan zijn verdediging en keert de vloot terug naar de basis.** **Overige schade** (als er geen andere schepen zijn om de rest te krijgen) wordt door Kade opgevangen en verdwijnt. Besluit 4-11-2026, na review Gemini. |

### 2.3 Ingenieurs, Magnaten en Wetenschappers

| ID | Kaart | Nu | Voorstel |
| --- | --- | --- | --- |
| OK-werktuigkundige | Werktuigkundige | Plaats direct 1 L1-technologiefiche gratis op een schip, ook op de grid | Ongewijzigd; alleen op een schip zonder tech |
| OK-wapensmid | Wapensmid | Plaats direct 2 L1-technologiefiches gratis op je schepen, binnen de normale limieten | Ongewijzigd; de twee techs gaan op twee verschillende schepen zonder tech. **Prijs 7 → 9** (besluit 4-11-2026): twee L1-techs zijn samen 8 waard. |
| OK-prototype-navigator | Prototype-Navigator | T ≥ 3. Jouw Reach geldt deze generatie als +1 (maximum 3) | Ongewijzigd |
| OK-tycoon-vashti | Tycoon Vashti | Vashti Fabriek: koop 1 schip voor 3 geld + 1 materiaal; elke activering door een ander levert jou 1 geld | **Vashti Fabriek is een tweede Scheepswerf met het icoontje van de eigenaar.** Iedereen mag er als gridactie tot 3 schepen kopen, met 1 geld korting per aankoop. Koopt een andere speler er, dan krijgt de eigenaar 1 geld. Akkoord Martijn 4-11-2026. |
| OK-kwantumfysicus-aldric | Kwantumfysicus Aldric | 1 techtoken + 1 D-token | Ongewijzigd |

### 2.4 Nieuwe kapiteins met een brute schip (voorstel)

Martijn wil dat de brute schepen alleen via de ontwikkelingsrij komen. Voss (3-4) en Rhea (4-3) dragen ze nu al. Wil Martijn er meer in het deck, dan zijn dit twee kandidaten voor Bijlage D:

| Voorstel | Schip | Effect | Prijs |
| --- | --- | --- | --- |
| Kapitein — de Belegeraar | 4-3 met Torpedobay | Plaats de vloot direct in laag 2, buiten je beweging om | 13 |
| Kapitein — de Wachter | 3-4 met Schildgenerator (eenmalig: alle schade in één ronde negeren, die ronde geen schade doen) | Een hemellichaam waar de Wachter op staat, kan deze generatie niet worden ontdekt of overgelegd | 12 |

---

### 2.5 Prijscontrole kaarten tegen upgrades en techs (4-11-2026)

Principe van Martijn: upgrades (permanent, alle vloten) zijn duurder dan techs (eenmalig, één schip). Kaarten uit de rij vergelijken we met het onderdeel waar ze op lijken:

| Kaart | Lijkt op | Vergelijkbaar onderdeel en prijs |
| --- | --- | --- |
| Werktuigkundige (6), Wapensmid (9), Baas (9) | Geeft een tech | 1× L1-tech 4; 2× L1-tech 8; 1× L2-tech 8 |
| Chef-Werktuigbouw (9), Systeemarchitect (8 + 8) | Geeft een upgrade | L1-upgrade 9; L2-upgrade 16 |
| Osei (6), Vray (5), Thessaly (7), Smokkelaarsloods (7) | Upgrade voor één generatie | Railgun 9; Romp 16; Gevechtscoördinatie 9; Whisperdrive 8 |
| Reyk (7), Zwarte Kaper (7), Kade (7) | Eenmalig, zoals een tech | Torpedobay 12; Schildgenerator 8 |
| Voss (12), Rhea (11), Solveig (10) | Brengt een schip mee | Prijsband 11–13 voor brute schepen |

Een kaart uit de rij mag goedkoper zijn dan het vergelijkbare onderdeel, omdat je hem moet bemachtigen en hij meestal één generatie werkt. Hij mag niet tegelijk sterker én goedkoper zijn.

## 3. Facties (§7, `data/facties.csv`)

| ID | Onderdeel | Nu | Voorstel |
| --- | --- | --- | --- |
| FA-denktank | Actie Deep Space Integratie | Tot de volgende statusfase +1 Deep Space Capacity; nooit meer dan 5 schepen | **Tot de volgende statusfase mag je één vloot extra hebben (maximaal 5).** Vervalt de extra vloot, dan gaan de schepen die niet meer in een toegestane vloot passen naar de Scheepswerf (deel 0.2a). Akkoord Martijn 4-11-2026. |
| FA-prospecteerders | Ability | Eén bewegingsactie per biedfase +1 stap | **Eén gridactie per biedfase: de vloot krijgt +1 snelheid.** Met basissnelheid 1 is dit weer sterk. Akkoord Martijn 4-11-2026. |

---

## 4. Wetten (§19, `data/wetkaarten.csv`)

| ID | Positie | Nu | Voorstel |
| --- | --- | --- | --- |
| WK-06 | Links: Demilitarisering | Aanvallende spelersschepen −1 slagkracht per schip (min 0) | **Aanvallende vloten −1 aanval (min 0)** Akkoord Martijn 4-11-2026. |
| WK-06 | Midden: Inzetregels | Bij elk conflict betaalt de aanvaller 1 losse invloed of 3 geld aan de pot | Ongewijzigd |
| WK-06 | Rechts: Gemilitariseerde grens | Alle schepen +1 slagkracht; vlootcapaciteit +2, maximum 7; de pot betaalt 2 geld per schip | **+1 aanval voor elke vloot; elke familie mag één vloot extra hebben, maar nooit meer dan 5; de pot betaalt 1 geld per schip.** Akkoord Martijn 4-11-2026: "wapens of brood". Bij 4 spelers met ±8 schepen per speler betaalt de pot ±32 geld extra, tegen een normaal onderhoud van ±16 en eventinkomsten van 13–15: een tekort van ±33 per generatie, dus vrijwel zeker het Noodprotocol (niveau 2). Mogelijk net te veel, maar bewust zo testen. **Daarnaast, alleen zolang deze wet geldt (besluit 4-11-2026):** doodt de aanvaller in een ronde niets, dan trekt niet de aanvaller maar **de verdediger** terug (naar de direct lagere laag). Dit vervangt het oude "de verdediger verliest gelijkspel". |

---

## 5. Missiekaart en Bijlage D

| Waar | Nu | Voorstel |
| --- | --- | --- |
| §8, rechterkant (voorbeeld) | Een schip voor 6 in plaats van 8 geld | **Een aankoop op de Scheepswerf met 2 geld korting, direct uitgevoerd als onderdeel van de bijdrage:** je activeert de missiekaart met je hoofdactie, koopt meteen de schepen met korting en zet ze in de Dokring. In dit geval werkt de hoofdactie dus als een gridactie. Besluit 9-11-2026 (na review Gemini 2). |
| Bijlage D, Expeditieleider | Koop één schip tegen normale kosten; voer daarna een bewegingsactie uit met dat schip | **Koop tot 3 schepen voor één vloot en voer direct een extra gridactie uit met die vloot.** Akkoord Martijn 4-11-2026. |
| Bijlage D, Artilleriecommandant | Een overwinning kan extra hits of gerichte vernietiging veroorzaken | **Deze generatie: doodt jouw vloot in een gevechtsronde minstens één vijandelijk schip, dan doe je 1 extra schade, en jij kiest welk vijandelijk schip die krijgt.** Regelbrekend: normaal verdeelt de ontvanger. Akkoord Martijn 4-11-2026. |
| Bijlage D, Veldingenieur | Reparatie, hitverplaatsing of heractivering tijdens een cascade | **Deze generatie: na elke gevechtsronde mag je 1 schade van een schip in je vloot verwijderen, of verplaatsen naar een ander schip in dezelfde vloot.** Akkoord Martijn 4-11-2026. |
| Bijlage D, Vuur tijdens de terugtocht (invloedskaart) | Verdeel extra hits over terugtrekkende schepen | **Speel wanneer een vijandelijke vloot terugtrekt: die vloot krijgt eerst 1 schade** (de eigenaar verdeelt, zonder overkill). Akkoord Martijn 4-11-2026. |

---

## 6. Bijzondere schepen uit het voorstelsdocument (deel 3.3)

| Schip | Was | Voorstel |
| --- | --- | --- |
| Fantoom | 2-2 met Whisperdrive | **2-2 met een doorlopende Whisperdrive: zolang de Fantoom alleen in zijn vloot zit, passeert hij altijd blokkades.** Regelbrekend, alleen voor dit schip. Besluit 4-11-2026. |
| Kruiser | 3-1 | Ongewijzigd (kaart, ±6) |
| Bolwerk | 1-3, traag | **1-3; de vloot van het Bolwerk negeert als verdediger 1 schade per ronde. Traag: een vloot met het Bolwerk heeft maximaal snelheid 2; bonussen daarboven worden genegeerd.** Besluit 4-11-2026. |
| Vlaggenschip | 2-2; de andere schepen krijgen +1 verdediging | **2-3; de vloot krijgt +1 verdediging, dus volgens de vertaalregel: de vloot negeert 1 schade per gevechtsronde.** Besluit 4-11-2026 (+1 voor alle schepen was te veel); akkoord Martijn. |
| Drone-zwerm | 1-1, gratis, verdwijnt na de generatie | **Ongewijzigd. Akkoord Martijn 4-11-2026.** Martijn: "ook een tech waardig"; voorstel voor een tech, zie hieronder. |
| Kaperschip | 2-1, steelt 2 geld bij winst | **Ongewijzigd. Akkoord Martijn 4-11-2026.** |
| Reddingsschip | 1-2, het eerste eigen schip dat sneuvelt gaat terug naar de basis | **1-2; eenmalig per generatie per Reddingsschip: het eerste andere eigen schip in zijn vloot dat zou sneuvelen, gaat terug naar de basis in plaats van dood. Niet het Reddingsschip zelf.** Besluit 4-11-2026. |
| Mijnenlegger | 1-1, mijn doet 2 schade | **Vervalt** (besluit 4-11-2026: mijnen vertragen het spel). In de plaats komen drie schepen die alleen tijdens het gevecht werken: zie hieronder. |
| Onderschepper (nieuw) | — | **2-1. Eerste slag: in de eerste gevechtsronde valt de schade van dit schip vóór die van de tegenstander; vijandelijke schepen die daardoor sneuvelen, doen die ronde geen schade.** Besluit 4-11-2026. |
| Stoorzender (nieuw) | — | **1-1. In een gevecht met deze vloot mag de tegenstander geen techs gebruiken.** Besluit 4-11-2026. |
| Saboteur (nieuw) | — | **1-1. Wint zijn vloot een gevecht, dan verliest de verliezer 1 ongebruikte tech per vloot (terug naar de voorraad).** Besluit 4-11-2026 (alle techs was te veel). |

**Tech Dronehangar** (akkoord Martijn 4-11-2026): L1-tech voor 4 geld op de Constructiewerf (die nu geen tech heeft). Eenmalig: plaats een gratis 1-1 drone in de vloot van dit schip, als er plaats is. De drone verdwijnt aan het einde van de generatie.

---

## 6a. Algemeen principe (besluit 3-11-2026)

**Werk met kleine getallen.** Bonussen en schade-negatie blijven bij voorkeur op 1; grotere waarden alleen voor dure of zeldzame onderdelen.

## 6b. Scheepswerf koppelen aan sporen of factie (geparkeerd, 3-11-2026)

Idee van Martijn om de gemeenschappelijke Scheepswerf aan sporen of een factie te koppelen. Uitgewerkte richtingen: het D-spoor (D1/D3/D6 bepalen 1/2/3 schepen per aankoop), per generatie voor iedereen, of de Prospecteerders. **Besluit 3-11-2026:** het blijft bij "tot 3 schepen per gridactie voor iedereen"; het idee staat in de Airtable-tabel Goede ideeën.

## 6c. Economische techs worden upgrades (besluit 3-11-2026)

De Mijnbouwlaser en de Fabricator Unit leverden als eenmalige tech minder op dan ze kostten. Ze worden **upgrades**: permanent en voor al je vloten. Claimen gebeurt met een vloot, en de techplek op een schip blijft zo vrij voor gevecht en beweging. Zie de tabel in deel 1, ook voor de nieuwe tekst van Industriële Extractie (de upgrade geeft materialen, de engine geld).

Rekensom Mijnbouwlaser: 1–3 claims per generatie geven 2–6 geldwaarde per generatie, over 3–4 generaties 8–24 voor 9 geld. Fabricator: de unieke actiebonus in laag 3 is ±4–6 waard; met 2–3 claims in laag 3 per generatie is 28 geld in één à twee generaties terugverdiend. Playtesting moet uitwijzen of het genoeg is.

## 6d. Analyse Diepteboorstation: te veel losse schepen? (3-11-2026)

Nee. Het Diepteboorstation maakt **geen nieuwe schepen**: het verplaatst een schip dat je al hebt uit een vloot in de basis. Alleen het aantal vloten kan tijdelijk boven je limiet komen. Dat blijft klein:

- De tegel kan per biedfase maar door één speler worden geactiveerd (first-come). Aan de hele tafel gebeurt het dus hooguit één keer per generatie, of twee keer als iemand het Pompstation gebruikt om de actie te herhalen.
- Het kost 1 P (2 per generatie beschikbaar, waarde ±9), een hoofdactie en een schip dat je al bezit.
- Een vloot van één schip is kwetsbaar (verdediging 1 of 2) en sneuvelt snel als iemand aanvalt.
- Boven de limiet mag je geen nieuwe vloot vormen. Het losse schip sluit dus vroeg of laat aan bij een andere vloot, bijvoorbeeld in de basis aan het einde van de generatie, of het sneuvelt.

Over een hele partij gaat het naar verwachting om 3 à 5 keer voor de hele tafel. Het is een sterke, maar realistische zet: een snelle claim in laag 2 of 3 voor een speler die P en een hoofdactie wil investeren.

## 7. Vragen voor Martijn

1. **Per groep:** alle groepen (1–6) zijn besloten op 4-11-2026. Groepen die niet kloppen, lopen we een voor een door.
