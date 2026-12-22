# Voorstel: hemellichamen bezet houden in plaats van claimen en verdwijnen

**Status:** paragraaf 1 tot 6 BESLOTEN (20-12-2026, Martijn via chat): alle vijf keuzes A, als TESTBASELINE verwerkt in §11, §5, §12, §2, §13, §15 en §18. `data/` verandert niet. Aanvulling bij het verwerken: een inname telt als claim voor kaarten, tegels en wetten die over een claim spreken; de bezettingsopbrengst niet. Paragraaf 7 (doorrekening): BESLOTEN 21-12-2026, Martijn koos de aanbeveling (VP en 1 geld voor de pot per bezette generatie), verwerkt in §11, §5, §2 en §12. Paragraaf 8 (terugkeer naar de basis): BESLOTEN 21-12-2026, Martijn koos A (blijven staan, gratis terug mag), verwerkt in §5 en §11.
**Datum:** 20-12-2026. **Auteur:** Claude.
**Aanleiding:** Martijn (20-12-2026, via chat), op de vraag of hemellichamen moeten blijven liggen en bezet gehouden worden voor inkomsten: "Ik denk dat dit een strategischer spel oplevert."
**Raakt:** §11 (Claimen en opbrengst, Opbrengst per laag, het grid), §5 (statusfase stap 4 en 9), §12 (potwaarde), §2 (VP-bron Deep Space), §15 (opbrengstbanden), `ontwerp/rekenmodellen/vp-model.py`.

## 1. Het idee in één alinea

Nu verdwijnt een hemellichaam in laag 2 of 3 zodra iemand het claimt: de claimer krijgt eenmalig de opbrengst en de VP, de pot krijgt 2 geld, en het vakje is weer leeg. In het nieuwe idee **blijft het hemellichaam liggen**, net als in de Dokring. Wie het aan het begin van statusfase stap 4 als enige bezet, krijgt de opbrengst, en de generatie daarna opnieuw, zolang hij het vasthoudt. Deep Space wordt daarmee een positioneel spel: je bouwt een gebied op, verdedigt flessenhalzen en neemt de posities van een ander over, in plaats van hemellichamen leeg te plukken.

## 2. Wat hetzelfde blijft

- De Dokring (blijft liggen, wie het eerst aankomt claimt).
- Safe Havens in laag 2 en 3 verdwijnen nog steeds in stap 4, met afkoop en verval.
- Gevechten, terugtocht, Reach, snelheid en de gridactie.
- Kaarten liggen in twee standen (rechtop of een halve slag) en de hyperlanes van laag 3 blijven zoals ze zijn (keuze B, PR 45).
- "Als enige met schepen" blijft de voorwaarde; het aantal schepen telt niet voor de opbrengst.

## 3. Vijf keuzes

### K1. Hoe houd je een hemellichaam bezet?

**A. Met een vloot die blijft liggen (aanbevolen).** Een vloot op een hemellichaam in laag 2 of 3 gaat na de opbrengst niet terug naar de basis en blijft ook in stap 9 staan. Schade verdwijnt wel in stap 9. Vertrekt de vloot, of verliest zij een gevecht, dan is het hemellichaam vrij. Je aantal vloten (I + D, hooguit 5) is dan meteen het maximum aantal posities: elke vloot die een positie vasthoudt, kan niet ook aanvallen of ontdekken. Dat is de afweging die het spel strategisch maakt. Er zijn geen nieuwe onderdelen nodig.

**B. Met een bezettingsmarker.** Na de eerste claim leg je een marker in je kleur op de kaart en keert de vloot terug, zoals nu. De marker blijft liggen tot een andere speler in stap 4 als enige op het vak staat. Je kunt dan veel meer posities hebben dan vloten. Dat beloont uitbreiden, maar verdedigen wordt bijna gratis en er is een nieuw onderdeel nodig (markers per familie).

**C. Marker plus vloot.** Een marker houdt de positie vast, maar alleen met een vloot erop krijg je de opbrengst. Meer regels, en het verschil met A is in de praktijk klein.

### K2. Hoeveel levert bezet houden op?

Nu is de opbrengst ingericht op één keer: laag 2 ongeveer 6 tot 8 geldwaarde, laag 3 ongeveer 10 tot 14 plus een actiebonus (§15). Elke generatie de hele opbrengst zou Deep Space veel rijker maken dan de rest van het spel.

**A. Volle opbrengst bij inname, daarna een vaste bezettingsopbrengst (aanbevolen).** Wie een hemellichaam inneemt (de eerste keer, of het afpakt van een ander), krijgt de linkerkant van de kaart zoals nu, inclusief de actiebonus van laag 3. In elke volgende generatie dat hij het vasthoudt, krijgt hij een vaste bezettingsopbrengst: **laag 2: 2 geld, laag 3: 4 geld**. De kaarten in `data/` hoeven niet te veranderen; er komt één regel bij. Veroveren levert veel op, vasthouden een stabiel inkomen.

**B. Elke generatie de volle linkerkant.** Het eenvoudigst te onthouden, maar elke kaart wordt een inkomensbron van 6 tot 14 per generatie. De opbrengsten op alle 20 kaarten zouden dan omlaag moeten, ongeveer gehalveerd. Dat is een wijziging van `data/hemellichamen.csv` (geen ID-wijziging).

**C. Een tweede getal op elke kaart.** Elke kaart krijgt naast de opbrengst bij inname een eigen bezettingsopbrengst. Dat geeft de meeste variatie per kaart, maar vraagt een nieuwe kolom in `data/` en 20 nieuwe waarden.

### K3. Wanneer krijg je de VP?

Nu: laag 2 1 VP (op 11 van de 14), laag 3 3 VP (op 5 van de 6), bij de claim.

**A. Bij elke inname door een nieuwe bezitter (aanbevolen).** De VP gaan naar wie het hemellichaam inneemt, ook als hij het van een ander afpakt. Vasthouden levert geen nieuwe VP op, alleen de bezettingsopbrengst. Zo staat VP voor veroveren en inkomen voor vasthouden. Een uitzondering is nodig tegen heen en weer schuiven: wie zijn eigen hemellichaam loslaat en terugneemt, krijgt de VP niet opnieuw (een VP per speler per kaart). Het VP-model blijft ongeveer kloppen, omdat het aantal innames ongeveer gelijk is aan het aantal claims nu.

**B. Alleen bij de eindtelling, voor wie het dan bezet houdt.** De VP liggen op het bord en tellen pas na generatie 5. Dat is het sterkste "bezet houden", maar Deep Space-VP worden dan in de laatste generatie beslist, met kans op een laatste-ronde-aanval of kingmaking. Ook valt Deep Space dan grotendeels weg van de gemeenschappelijke VP-tracker tijdens het spel.

**C. Elke generatie dat je het houdt.** Geeft te veel VP: één laag-3-kaart over drie generaties is al 9 VP. Niet aanbevolen.

### K4. Wat krijgt de pot?

Nu: 2 geld eenmalig per geclaimd hemellichaam (§12, besluit Noodprotocol 15-12-2026).

**A. 2 geld bij elke inname (aanbevolen).** Zelfde getal, zelfde moment als nu. De pot krijgt ongeveer evenveel als in het huidige model, omdat innames de claims vervangen.

**B. 2 geld alleen bij de eerste inname van een kaart.** Iets minder voor de pot; terugveroveren levert de pot niets op.

**C. 1 geld per bezet hemellichaam per generatie** (het oude idee van structureel inkomen). Geeft de pot een groeiende stroom naarmate het grid volloopt (bij 6 bezette kaarten 6 geld per generatie). Dat verandert de dekking van het onderhoud en het Noodprotocol, en is in december bewust afgewezen.

### K5. Het maximum per laag en ontdekken

Als hemellichamen niet meer verdwijnen, loopt het grid vol. Bij 4 spelers mag laag 2 hooguit 6 hemellichamen hebben (N + 2), laag 3 hooguit 9 (N + 5). Met het verwachte aantal ontdekkingen uit `voorstel-hemellichamen-decks.md` (laag 2: 0,2 / 2,0 / 3,5 / 4,0 / 4,0 per generatie) zijn er eind generatie 3 ongeveer 5,7 kaarten getrokken, waarvan ruim 4 hemellichamen (14 van de 20 kaarten); eind generatie 4 ongeveer 9,7, waarvan bijna 7 hemellichamen. Laag 2 zit dus **in de loop van generatie 4 vol**, bij 3 spelers (maximum 5) eerder. Laag 3 (verwacht 5 tot 6 trekkingen per partij) loopt waarschijnlijk niet vol. Daarna kan in laag 2 alleen nog worden ontdekt als een Safe Haven verdwijnt.

**A. Maximum houden: van ontdekken naar veroveren (aanbevolen).** Generatie 1 tot 3 gaan vooral over verkennen en posities nemen, de laatste generaties over vechten om wat er ligt. Dat is precies de positionele oorlog die Martijn zoekt. Het laag-2-deck van 20 kaarten wordt dan maar voor ongeveer de helft gebruikt; inkorten kan later, na de testpartij.

**B. Maximum naar het hele grid (6 en 9) bij elk aantal spelers.** Bij 3 spelers één vakje meer per laag. Uitstel, geen oplossing.

**C. Uitputting.** Een hemellichaam verdwijnt na bijvoorbeeld drie generaties opbrengst. Houdt het grid in beweging, maar vraagt een teller per kaart en haalt een deel van het "bezet houden" weer weg.

## 4. Gevolgen die bij elke keuze gelden

- **Muren worden blijvend.** Bij keuze B voor de hyperlanes (PR 45) was een van de redenen dat een geclaimd hemellichaam verdwijnt en het vakje weer open gaat. Dat vervalt: een kaart die een route afsluit, blijft dat de rest van het spel doen. De Phase Navigator, het Diepteboorstation en Verkenner Solveig worden daardoor waardevoller, en het leggen en draaien van een kaart wordt een blijvende zet. In de testpartij nog scherper letten op vastlopen in laag 3; voorstel A uit `voorstel-hyperlanes-nieuw-grid.md` blijft de terugvaloptie.
- **Terugtrekken wordt makkelijker.** Terugtrekken gaat alleen via ontdekte vakjes (§11). Kaarten die blijven liggen, zijn routes terug.
- **De verdediger krijgt een vaste plek.** Bij K1-A staat een vloot generaties lang op hetzelfde vak. Herstel in de basis (één schip per beurt) werkt daar niet; de schade verdwijnt wel in stap 9. Dat lijkt genoeg; niets extra's voorgesteld.
- **Stap 4 en stap 9 veranderen** (§5): "geclaimde hemellichamen in laag 2 en 3 verdwijnen" en "de claimende vloten keren terug naar de basis" vervallen; in stap 9 keren alleen vloten terug die geen hemellichaam in laag 2 of 3 bezet houden (bij K1-A).
- **Opbrengsttabel (§11) en banden (§15):** de kolom "Verdwijnt na inname?" wordt overal "Nee", en er komt een regel voor de bezettingsopbrengst.
- **Kaarten met een eenmalig effect** (de actiebonus van laag 3, zoals een extra gridactie volgende generatie): bij K2-A alleen bij inname, dus geen wijziging aan de kaarten.

## 5. Aanbeveling

**K1-A, K2-A, K3-A, K4-A, K5-A.** Vloten houden posities vast, veroveren geeft de kaart plus de VP, vasthouden geeft 2 of 4 geld per generatie, de pot krijgt 2 geld per inname, en het maximum per laag blijft staan zodat het spel in de tweede helft omslaat van verkennen naar vechten. Geen wijziging in `data/`; alleen §11, §5, §12, §2 en §15.

Na akkoord: verwerken in `regels/`, besluit in `BESLUITEN.md`, en het VP-model (`ontwerp/rekenmodellen/vp-model.py`) opnieuw draaien met innames in plaats van claims en de bezettingsopbrengst erbij. Dat is nog niet doorgerekend; de getallen hierboven (2 en 4 geld, laag 2 vol in generatie 4) zijn schattingen.

## 6. Open vragen voor Martijn

1. Akkoord met de aanbeveling (alle vijf A)? Dan volstaat "ok".
2. Zo niet: welke van K1 tot K5 wil je anders? K3 (wanneer de VP) en K1 (vloot of marker) maken het meeste verschil voor het gevoel van het spel.

## 7. Doorrekening met het VP-model (21-12-2026)

Op verzoek van Martijn is `ontwerp/rekenmodellen/vp-model.py` uitgebreid met de stand "bezet" (`python3 vp-model.py --tafels 20000 --seed 1 --alleen-deep-space`). Het model speelt geen echte partij: het laat elke route een aantal posities willen vasthouden (afgeleid van de vlootladder), voegt elke generatie nieuwe hemellichamen toe volgens de verwachte ontdekkingen, laat routes vrije hemellichamen innemen en, als er niets vrij is, posities van anderen aanvallen. Alle routegetallen zijn aannames. Lees de uitkomsten als richting.

**Uitkomst bij de gekozen regels (K1 tot K5 A)**, 20.000 tafels:

| | Oud (claimen en verdwijnen) | Bezet houden |
|---|---|---|
| Deep Space-VP Expansionist | 10,8 | **4,8** |
| Winkans Expansionist | 24% | **2%** |
| Winkans Econoom / Institutionalist / Diplomaat | 35 / 33 / 8% | 44 / 44 / 11% |
| Innames (claims) per partij, hele tafel | 11,5 | 6,0 |
| Deep Space-geld Expansionist per partij | 34 | 28 |
| Geld voor de pot uit hemellichamen per partij | 23 | **12** |
| Laag 2 vol na generatie 3 / 4 / 5 | n.v.t. | 21 / 67 / 91% |
| Publieke leider na generatie 4 wint | 69% | 79% |

**Wat er gebeurt.** Een vloot die een positie vasthoudt, kan niet nog een hemellichaam claimen. In het oude model claimde dezelfde vloot elke generatie een nieuwe kaart en pakte zij elke keer de VP; nu pakt zij de VP één keer en houdt daarna alleen nog geld vast. Het aantal innames halveert ongeveer, en daarmee de VP en het potgeld. Aanvallen op posities gebeuren in het model weinig (0,3 per partij), omdat er tot generatie 4 bijna altijd nog een vrij hemellichaam is. Meer posities per route (variant 4a) of meer aanvalslust (4c) verandert daar weinig aan.

**Mogelijke reparaties**, zelfde tafels (bij strooptochten blijft elke positie een vloot kosten, binnen de vlootladder):

| Variant | Deep Space-VP Expansionist | Winkans Expansionist | Winnende score | Leider na gen 4 wint |
|---|---|---|---|---|
| 5a. VP nog een keer voor wie bij het einde bezet houdt | 9,5 | 14% | 30,0 | 71% |
| **5b. VP elke generatie dat je het bezet houdt** | **12,6** | **30%** | **31,2** | **70%** |
| 5c. Expansionist pakt actief VP-posities af (gedrag, geen regel) | 5,8 | 4% | 28,6 | 78% |
| 5d. VP op de kaarten omhoog (laag 2: 2, laag 3: 5) | 8,5 | 9% | 29,8 | 77% |
| 5e. 5a en 5c samen | 11,6 | 27% | 29,9 | 62% |

- **5b** brengt de Expansionist terug op het oude niveau, hoe de spelers zich ook gedragen. Vasthouden wordt dan de motor van Deep Space-VP. Nadeel: een goed verdedigde positie levert elke generatie punten, dus wie vroeg sterk staat, kan zich ingraven.
- **5e** geeft het spannendste verloop (de leider na generatie 4 wint maar 62%), maar alleen als de Expansionist echt op jacht gaat. Zonder dat gedrag (5a alleen) blijft hij op 14%.
- **5d** vraagt een wijziging in `data/` en helpt minder.

**De pot.** De pot krijgt ongeveer 11 geld per partij minder, ruim 2 per generatie. Dat vergroot het bedoelde tekort van 1 tot 3 geld (§15) merkbaar. Met **1 geld voor de pot per bezette generatie** (K4-C) komt er 9,9 bij en is de pot terug op ongeveer 22.

**Gekozen (21-12-2026), variant 0c in het model:** Expansionist 12,6 Deep Space-VP en 30% winkans; Econoom 35%, Institutionalist 27%, Diplomaat 8%; winnende score 31,2; pot uit hemellichamen 21,9 per partij.

**Aanbeveling:** 5b plus 1 geld voor de pot per bezette generatie. Concreet: in stap 4 geeft een hemellichaam dat je al de vorige generatie bezet hield, de bezettingsopbrengst (2 of 4 geld), opnieuw de VP op de kaart, en 1 geld aan de pot. De VP-uitzondering "één keer per speler per kaart" geldt dan alleen voor de inname. In de testpartij meten of ingraven een probleem wordt.

### 7b. Correctie na de review: de vlootladder telt mee (21-12-2026)

Codex wees erop dat het model meer posities en diepere lagen toeliet dan de vlootladder (§11) geeft. Een tweede vloot vraagt I ≥ 3 én D ≥ 2, een derde I ≥ 6 én D ≥ 4. Het routeprofiel van de Expansionist eindigt op I 3, dus groeit hij in het model nauwelijks boven één vloot uit. Dat gold ook voor het **oude** model: daar claimde de Expansionist tot drie hemellichamen per generatie, terwijl één vloot er maar één per generatie kan claimen. De vergelijking hierboven (24% tegen 2%) was dus niet eerlijk: beide kanten gingen uit van te veel vloten, het oude model het meest.

Nu begrenzen de vlootladder en Reach (laag 2: T ≥ 3 én D ≥ 2, laag 3: T ≥ 6 én D ≥ 4) beide modellen. De spoorniveaus groeien lineair naar het eindniveau en tellen zodra ze gehaald zijn (stand aan het einde van de generatie). Ook dit op aanwijzing van Codex; Martijn vroeg om de Reach-controle (21-12-2026). Het routeprofiel is verder hetzelfde, met als tweede regel een Expansionist die tot I 6 investeert. Wat die investering kost, zit niet in het model; de opbrengst wel (meer vloten, meer spoor-VP).

| Variant (met vlootladder en Reach) | Deep Space-VP Expansionist | Winkans Expansionist | Pot uit hemellichamen per partij |
|---|---|---|---|
| Oud (claimen en verdwijnen), I 3 | 5,5 | 5% | 12,5 |
| Bezet houden zoals gekozen (0c), I 3 | 5,2 | 3% | 14,0 |
| Oud (claimen en verdwijnen), I 6 | 7,1 | 16% | 15,7 |
| **Bezet houden zoals gekozen (0c), I 6** | **7,9** | **15%** | **17,3** |

**Wat dit betekent.**

- Met de gekozen regels (VP en 1 potgeld per bezette generatie) doet de Expansionist het **ongeveer even goed als onder de oude regels**, en de pot krijgt iets meer. De keuze van 21-12 houdt dus stand.
- Het echte probleem zit ergens anders: een Expansionist die niet in I investeert, heeft te weinig vloten en wint vrijwel nooit, onder welke regels ook. Ook met I 6 blijft hij onder de andere routes (15 tot 16% tegen 36 tot 41% voor Econoom en Institutionalist). Dat is een vraag over de vlootladder (I + D, §11) en de VP-balans, niet over bezet houden. Voorstel: meten in de testpartij, en als het klopt een aparte taak maken (bijvoorbeeld de tweede vloot bij I ≥ 2, of D alleen voor de tweede vloot).
- De tabellen in paragraaf 7 hierboven zijn zonder vlootladder en Reach gemaakt (variant 0d in het model) en blijven staan als gevoeligheid.

## 8. Vloten terug naar de basis in stap 9?

Martijn vroeg wat ik vind van de regel dat alle vloten elke generatie terug naar de basis gaan. Sinds 20-12-2026 blijven vloten die een hemellichaam bezet houden staan; alle andere vloten gaan nog terug.

**Mijn mening: de verplichte terugkeer past niet meer.** Drie redenen:

1. **Laag 3 wordt onbereikbaar voor wie nog niets heeft.** Van de basis naar de achterste rij van laag 3 zijn 6 stappen (Dokring, twee rijen laag 2, drie rijen laag 3). Met snelheid 1 en vijf gridacties per generatie haal je dat niet in één generatie, en de terugkeer zet je elke keer op nul. Alleen wie al een positie vasthoudt of snelheidsupgrades heeft, komt diep. Dat maakt het spel statischer dan bedoeld.
2. **Het is inconsistent.** Een vloot op een hemellichaam blijft staan, een vloot één vakje verder (op weg, op een leeg vakje of op een Safe Haven) wordt teruggezet. Dat voelt willekeurig en is in het digitale bord lastig uit te leggen.
3. **Positioneel spel vraagt dat je posities kunt opbouwen.** Een vloot als buffer voor je eigen hemellichaam, of op een flessenhals, hoort bij het spel dat Martijn zoekt.

**Keuze:**

- **A. Vloten blijven staan; in stap 9 mag je elke vloot gratis naar de basis halen (aanbevolen).** Niemand wordt gedwongen terug, maar wie wil herstellen of opnieuw wil beginnen, kan dat zonder gridacties. Vloten die in de Dokring hebben geclaimd, gaan wel verplicht terug, anders blijft dezelfde speler elke generatie als eerste op die kaart. Schade verdwijnt zoals nu in stap 9.
- **B. Vloten blijven staan, zonder gratis terugkeer.** Het zuiverst: je vloot is waar je haar liet. Terug naar de basis kost bewegingen. Strenger voor wie ver weg zit.
- **C. Zoals nu:** alleen vloten op een bezet hemellichaam blijven staan.

**Risico bij A en B:** een vloot op een leeg vakje in laag 2 of 3 blokkeert dat vak (§11, blokkades), nu ook over generaties heen. Dat maakt flessenhalzen echt, maar kan het grid laten vastlopen. In de testpartij meten; als het misgaat, gaan vloten op een leeg vakje in stap 9 alsnog terug.
