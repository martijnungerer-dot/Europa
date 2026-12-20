# Voorstel: factiebeloningen tegenover de inzet

**Status:** keuze 5 besloten (20-12-2026: richtpunt ± 8–12, verwerkt in §15). Keuze 1 t/m 4 vervangen door de tweede ronde in paragraaf 8. A1, B3 en C1 besloten (20-12-2026), verwerkt in §7 en §2.
**Aanleiding:** Martijn vroeg op 16-12-2026 (via chat): "Er mag 1, 3 of 5 worden geboden per ronde op specifieke facties. Hoe verhouden de bonussen van de facties ten opzichte van de inzet op de facties? Kan je dit doorrekenen?"
**Bronnen:** §3 (conversietabel), §6 (bieden), §7 (facties), §15 (prijsreferentie), §2 en §19 (VP en Europa Verenigd), `data/eventkaarten.csv` (Corporatiekaarten), `ontwerp/voorstel-factiegebonden-verval.md`.
**Rekenmodel:** `ontwerp/rekenmodellen/factiebiedingen.py` (alle aannames staan bovenin als parameter).

## 1. Hoe bieden nu werkt

- Per hoofdactie één munt van 1, 3 of 5; biedingen op dezelfde factie tellen op, maximaal 25 uit vijf biedacties (§7).
- Het bedrag is openbaar, de factie geheim (variant C, besluit 15-12-2026).
- All-pay: alle munten gaan naar de bank, ook die van verliezers (§7).
- Wie minstens één munt op een factie heeft, dingt mee; elke speler hooguit één rang per factie.
- Een bod kost dus **geld én een hoofdactie**. Die hoofdactie telt mee in de inzet.

## 2. Gemeenschappelijke maat

Alles staat in geldwaarde volgens §3: 1 materiaal = 2, 1 losse invloed = 3, 1 VP = 9. Daarnaast deze aannames:

| Aanname | Waarde | Waarom |
|---|---|---|
| Ontwikkelingstoken (T, D, I) | 6,25 | Gebruik 4 (zo geprijsd in het hemellichamen-voorstel) plus spoor-VP: ±0,5 VP per token vanaf niveau 4 (§2), in de helft van de gevallen gehaald (2,25) |
| G-token | via inkomen | +2 G levert extra inkomen in de huidige en alle volgende statusfases (tokens tellen direct, §4; inkomen in stap 5) plus spoor-VP: 14,5 in generatie 1, 16,5 in generatie 2 en 3, 14,5 in generatie 4, 10,5 in generatie 5. Ook het losse G-token van de Prospecteerders (3e plaats) gaat via inkomen |
| Invloedskaart | 3 | Ongeveer één losse invloed; kaarten zijn nog niet geprijsd |
| Tijdelijke P | 6 | P-referentie is 9, maar deze is tijdelijk en vraagt een hoofdactie om te gebruiken |
| Een gewone hoofdactie | 3 | Ruwe schatting; zie gevoeligheid in paragraaf 4 |
| Europa Verenigd | 31 | +2 VP zeker als initiatiefnemer, +2 VP met 70 % kans dat hij op de aangenomen variant stemt (hij kiest de wet, heeft +1 stemkracht en beslist bij gelijkstand) |

Een Actie die zelf een hoofdactie kost (Corporatiekaart, Verkenningsmissie, Technological Prowess, Gilde-acties) telt alleen mee met wat hij **meer** oplevert dan een gewone hoofdactie.

## 3. Waarde per plaats

Gemiddeld over generatie 1 t/m 4. Daarna volgt nog een biedfase, dus abilities en gewonnen Acties zijn bruikbaar. Generatie 5 staat apart in paragraaf 4.

| Factie | 1e plaats | 2e plaats | 3e plaats | Verschil 1e − 2e | Grootste posten 1e plaats |
|---|---|---|---|---|---|
| **Kolonistenraad** | **46** | 6 | 3 | **40** | Europa Verenigd (31), tijdelijke P (6) |
| **Denktank** | 33 | 19 | 2 | 14 | Direct: 3 tokens (19), Technological Prowess (6) |
| **Corporatie** | 27 | 16 | 1 | 11 | +2 G (±15,5), Direct: 4 geld + 2 invloed (10) |
| **Prospecteerders** | 24 | 9 | 7 | 14 | Indirect: 2 tokens (12,5), Direct (6) |
| **Technisch Gilde** | **19** | 7 | 3 | 12 | Twee Gilde-acties (7), Direct (9) |

## 4. Opbrengst per ingezette eenheid

Inzet = geld + hoofdacties (munten 5, 3, 1; een bod van 8 kost twee hoofdacties). Getal = waarde van de 1e plaats gedeeld door de inzet; boven 1,0 is winst.

| Factie | Bod 1 | Bod 3 | Bod 5 | Bod 8 | Bod 10 | Bod 13 | Bod 15 | Break-even bod |
|---|---|---|---|---|---|---|---|---|
| Kolonistenraad | 11,5 | 7,6 | 5,7 | 3,3 | 2,9 | 2,1 | 1,9 | **25 (maximum)** |
| Denktank | 8,2 | 5,5 | 4,1 | 2,3 | 2,0 | 1,5 | 1,4 | 20 |
| Corporatie | 6,7 | 4,5 | 3,4 | 1,9 | 1,7 | 1,2 | 1,1 | 15 |
| Prospecteerders | 5,9 | 3,9 | 2,9 | 1,7 | 1,5 | 1,1 | 1,0 | 13 |
| Technisch Gilde | 4,8 | 3,2 | 2,4 | 1,4 | 1,2 | 0,9 | 0,8 | 10 |

**Een rang met één munt.** Inzet 4 (1 geld en een hoofdactie). De 2e plaats levert dan 1,6 (Kolonistenraad) tot 4,7 keer (Denktank) de inzet op, bij de Corporatie 3,9 keer. Een 3e plaats is alleen bij de Prospecteerders de inzet waard (1,8 keer); elders 0,2 tot 0,8 keer.

**Generatie 5.** Na de statusfase van generatie 5 eindigt het spel (§2). Abilities en gewonnen Acties zijn dan niet meer te gebruiken; ontwikkelingstokens tellen alleen nog als spoor-VP. Geld, materialen en losse invloed blijven bruikbaar: voor de persoonlijke aanschaf in stap 7a en bij Europa Verenigd in stap 7c, dat in dezelfde statusfase volgt en dus heel blijft.

| Factie | 1e plaats | 2e plaats | 3e plaats | Bij bod 5 |
|---|---|---|---|---|
| Kolonistenraad | 36 | 2 | 3 | 4,5× |
| Corporatie | 20 | 10 | 0 | 2,6× |
| Prospecteerders | 10 | 2 | 5 | 1,3× |
| Denktank | 10 | 7 | 0 | 1,2× |
| Technisch Gilde | 2 | 0 | 3 | 0,3× |

**Gevoeligheid.** Is een hoofdactie 0 waard, dan levert een winnend bod van 5 3,9 (Gilde) tot 9,2 keer (Kolonistenraad) de inzet op; bij 5 per hoofdactie 1,9 tot 4,6 keer. De rangorde van de facties verandert niet.

## 5. Bevindingen

1. **Alle facties zijn ruim de inzet waard.** Bij een winnend bod van 5 leveren ze 2,4 tot 5,7 keer de inzet op. §15 noemt als richtpunt een winnend bod van ±4–5; bij deze beloningen loont het om door te bieden tot 10 à 20 (twee tot vier biedacties). In de praktijk worden winnende biedingen dus eerder 8 tot 13 dan 4 tot 5.
2. **De Kolonistenraad is veruit het sterkst** (46, bijna anderhalf keer de Denktank). Bijna alles zit in Europa Verenigd: 2 tot 4 VP per generatie, over vijf generaties ±10 tot 20 VP, een derde tot de helft van een winnende score. De 2e en 3e plaats zijn bijna niets waard (4 en 3). Gevolg: winner takes all en een bieddoorloop tot het maximum van 25 blijft rendabel.
3. **Het Technisch Gilde is het zwakst aan de top** (19). De Corporatie zit in het midden (26) dankzij +2 G; de Corporatiekaart zelf levert weinig op (±3,4 bruto, ongeveer gelijk aan een gewone hoofdactie).
4. **De 2e plaats van Denktank en Corporatie is gunstig** (19 en 14, ruim de helft van de 1e plaats). Het verschil met winnen is daar relatief klein.
5. **Eén munt koopt vaak een 2e plaats.** Met vijf facties en drie tot vijf spelers hebben veel facties minder dan drie bieders; dan geeft een bod van 1 een gegarandeerde rang. Inclusief de hoofdactie levert een 2e plaats voor één munt 1,6 tot 4,7 keer de inzet op (Denktank 4,7, Corporatie 3,9). Een 3e plaats voor één munt loont alleen bij de Prospecteerders.
6. **Factiegebonden verval kost weinig en treft het Gilde het meest.** Alleen twee Safe Havens (S2-03 Gilde, S2-04 Prospecteerders) kunnen een factie verzwakken. Wie op de Prospecteerders biedt en vooral op het grid speelt, merkt er niets van (regel E: het grid valt erbuiten). Wie op het Gilde biedt, is volledig geraakt (Noodreparatie, Gilde-acties en getagde kaarten). Verwachte kosten zijn klein (geschat minder dan 1 geld per generatie), maar het maakt het Gilde iets zwakker dan in de tabel.
7. **De waarde verschuift met de generatie.** +2 G daalt van ±16,5 in generatie 2 en 3 naar ±10,5 in generatie 5; Europa Verenigd (VP) blijft constant. In generatie 5 zijn vooral de Kolonistenraad (4,5 keer) en de Corporatie (2,6 keer) een bod van 5 nog waard; Prospecteerders en Denktank komen net boven de inzet (1,3 en 1,2 keer) en het Gilde ver eronder (0,3 keer). De laatste biedfase wordt zo een strijd om de Kolonistenraad.
8. **Tekstpunt in §7.** Bij de Corporatie staat "+2 geldontwikkeling — verhoogt het inkomen in de volgende statusfase", terwijl tokens volgens §4 direct tellen en het inkomen in stap 5 van dezelfde statusfase komt. Dit model volgt §4 en §5; met de lezing van §7 valt één inkomen weg (±2 tot 6 minder).

Een kanttekening: een veiling corrigeert zichzelf deels. Een sterke factie trekt hogere biedingen en een zwakke wordt goedkoop gewonnen. Ongelijke beloningen zijn dus geen ramp, maar ze bepalen wel waar het geld naartoe gaat: in dit model bijna elke generatie een biedoorlog om de Kolonistenraad, en goedkope rangen elders.

## 6. Keuzes voor Martijn

### Keuze 1. De Kolonistenraad (te sterk, winner takes all)

- **A. Laten en meten in de playtest.** De diplomatieke route is volgens het VP-model al de zwakste (≈ 8 % winkans); Europa Verenigd is haar motor. Meet het winnende bod op de Kolonistenraad.
- **B. Initiatiefnemer +1 VP in plaats van +2.** Waarde 1e plaats van 46 naar ±37. Raakt het VP-besluit van 15-12-2026 (§2) en verzwakt de diplomatieke route verder.
- **C. Spreiden over de plaatsen.** De 1e plaats verliest Direct en Indirect (−9); de 2e plaats krijgt +1 stemkracht bij Europa Verenigd. Minder winner takes all, VP-besluit blijft heel.

**Aanbeveling: C.** Het VP-besluit blijft intact en de 2e plaats wordt het bieden waard, zodat niet één speler alles naar de Kolonistenraad schuift.

### Keuze 2. De zwakke top (Technisch Gilde)

- **A. Laten.**
- **B. Kleine opwaardering.** Gilde 1e plaats: 3 van de 4 Gilde-acties in plaats van 2 (+±2), en de Direct-beloning +1 materiaal (+2). Dan ±23, in de buurt van de Prospecteerders.

**Aanbeveling: B.** Los daarvan: de Corporatiekaart kost een hoofdactie en levert ongeveer evenveel op als een gewone hoofdactie. Laten we hem in stap 2 van de statusfase direct plaatsen (zonder hoofdactie)? Dat is een kleine opwaardering (±3) voor de Corporatie; geen aanbeveling, de Corporatie staat al in het midden.

### Keuze 3. Goedkope rangen (één munt = een rang)

- **A. Laten.** Een bod van 1 blijft een goedkope troostprijs.
- **B. Minimumbod voor de 2e plaats.** Een 2e plaats vraagt een totaalbod van minstens 3; met minder schuif je door naar de 3e plaats.
- **C. Corporatie 2e plaats beperken** tot Direct of de basis ability (niet meer Indirect).

**Aanbeveling: B.** Eén eenvoudige regel voor alle facties; C lost alleen de Corporatie op. De 3e plaats voor één munt loont nu al nauwelijks en kan blijven.

### Keuze 4. Generatie 5

- **A. Laten.** In de laatste generatie is bieden vooral politiek: de strijd om Europa Verenigd is een passende finale.
- **B. Eindwaarde geven.** In generatie 5 leveren gewonnen Acties en abilities bij de factieresolutie direct een vaste vergoeding op (bijvoorbeeld 1 VP voor de 1e plaats bij Denktank, Prospecteerders en Gilde).

**Aanbeveling: A**, en meten in de playtest of spelers in generatie 5 nog op andere facties bieden.

### Keuze 5. Het richtpunt in §15

- **A. Beloningen verlagen** tot een winnend bod van ±4–5 weer klopt (ongeveer halveren).
- **B. Richtpunt aanpassen naar ±8–12** (twee of drie biedacties) en de beloningen laten.

**Besloten (Martijn, 20-12-2026): B.** Facties zijn een kernmechaniek en hoge biedingen voeden via de bank geen extra spelers. Het past bij vijf hoofdacties per biedfase: twee à drie daarvan voor de factie die je echt wilt.

## 7. Wat dit raakt (na akkoord)

- §7 (Kolonistenraad, Technisch Gilde, rangen, en het tekstpunt bij de Corporatie), §15 (richtpunt), §18 (meetpunten).
- `data/facties.csv` niet: daar staan geen beloningen. `data/eventkaarten.csv` alleen als de Corporatiekaart van moment verandert (geen ID's gewijzigd).
- Rekenmodel bijwerken na de playtest: meet per factie het winnende bod, het aantal bieders en welke rang met één munt is gewonnen.

## 8. Tweede ronde (20-12-2026)

Martijn reageerde op de keuzes: de Kolonistenraad devalueren, de Corporatie en het Technisch Gilde opwaarderen, de specials van facties koppelen aan winstrategieën en punten koppelen aan acties van een factie. Hij vroeg ook hoe een minimumbod werkt als de biedingen blind zijn.

### 8.1 Antwoorden

- **"Spreiden over de plaatsen"** betekende: de 1e plaats krijgt minder, de 2e plaats meer. Nu krijgt de winnaar van de Kolonistenraad 46 en de nummer 2 maar 6; daardoor is het alles of niets en blijft doorbieden tot 25 lonen.
- **Minimumbod bij blind bieden.** Het minimum wordt niet gecontroleerd bij het bieden, maar bij de factieresolutie. In statusfase stap 1 worden alle biedingen onthuld; in stap 2 ziet iedereen per factie het totaalbod van elke speler. Wie daar minder dan 3 heeft, kan geen 2e plaats krijgen en schuift naar de 3e. Fysiek: de fiches liggen dan open; digitaal: de app past het toe. Blind bieden blijft dus blind; je weet alleen vooraf niet of je het minimum nodig hebt.

### 8.2 Facties en winstrategieën

De missiekaarten noemen vijf archetypes. Zo passen de facties er nu bij:

| Factie | Strategie | Wat de factie al voor die strategie doet |
|---|---|---|
| Corporatie | Econoom | +2 G (inkomen) |
| Denktank | Ingenieur | T-tokens, kaarten met T-voorwaarden |
| Kolonistenraad | Diplomaat / Institutionalist | Europa Verenigd (wetten en VP) |
| Prospecteerders | Expansionist | Snelheid, Verkenningsmissie, D-token |
| Technisch Gilde | Ingenieur (infrastructuur) | Gilde-acties op tegels |

De koppeling bestaat dus al in de beloningen, maar alleen de Kolonistenraad geeft punten. Daar zit het verschil: VP zijn het zwaarst (9 geldwaarde) en tellen ook in generatie 5.

### 8.3 Voorstel: één VP-haak per factie-actie

Elke factie krijgt één Actie die punten geeft, in de stijl van de eigen strategie. De Kolonistenraad houdt Europa Verenigd maar levert iets in.

| Factie | Wijziging bij de 1e plaats | Waarde (gen. 1–4) | Gen. 5 |
|---|---|---|---|
| Kolonistenraad | Direct en Indirect gaan van de 1e naar de 2e plaats (2e: Direct én Indirect samen, of Vakbond; nu kiest de 2e er één). 1e plaats: ability en Europa Verenigd | 46 → **37** (2e: 6 → 9) | 36 → 31 |
| Corporatie | **Corporatiekaart: de plaatser krijgt 1 VP.** Direct wordt +4 geld (de +2 invloed vervalt) | 27 → **30** | 20 → 23 |
| Technisch Gilde | **Versnelde Bouw: wie zo een tegel bouwt, krijgt 1 VP.** Kies 3 van de 4 Gilde-acties; Direct +1 materiaal | 19 → **30** | 2 → 13 |
| Prospecteerders | **Verkenningsmissie: wie een hemellichaam claimt met de kaart uit zijn hand, krijgt 1 VP** | 24 → **30** | 10 → 20 |
| Denktank | Geen wijziging (al 33) | 33 | 10 |

**Generatie 5.** Een VP-haak die pas in de volgende biedfase gebruikt kan worden, betaalt in generatie 5 de VP direct uit bij de factieresolutie. Zo zijn ook in de laatste generatie de Corporatie, het Gilde en de Prospecteerders het bieden waard.

**Gevolgen.**
- De 1e plaatsen liggen tussen 30 en 37 in plaats van 19 tot 46. Bij het nieuwe richtpunt (bod 10) leveren ze 1,9 tot 2,3 keer de inzet op: winnen loont, maar niet bij elke prijs.
- Er komen per generatie ±3 VP bij aan tafel, over het spel ±3 à 4 VP per speler. De winnende score schuift van ±30 naar ±33–35; dat sluit aan bij het open meetpunt "winnende score naar 35" in §2.
- De Diplomaat verliest wat aan de Kolonistenraad, maar alleen in geld en tokens; de VP uit Europa Verenigd blijven.

### 8.4 Keuzes

**Keuze A. Hoe ver de Kolonistenraad omlaag**
- **A1.** Direct en Indirect samen naar de 2e plaats (1e 37, 2e 9). Alleen verschuiven zonder dat de 2e beide krijgt, helpt niet: de 2e kan Indirect nu al kiezen.
- **A2.** A1 en de initiatiefnemer krijgt +1 VP in plaats van +2 (±28). Raakt het VP-besluit van 15-12-2026 en verzwakt de diplomatieke route verder.

*Aanbeveling: A1.*

**Keuze B. VP-haken voor Corporatie, Gilde en Prospecteerders**
- **B1.** Zoals in de tabel: één VP-haak per factie-actie, in generatie 5 direct uitbetaald.
- **B2.** Alleen de opwaardering zonder VP (Gilde 3 van 4 acties en +1 materiaal, Corporatiekaart zonder hoofdactie). Corporatie 30, Gilde 23, Prospecteerders 24; generatie 5 blijft een strijd om de Kolonistenraad.

*Aanbeveling: B1.* Het is wat Martijn vroeg en lost generatie 5 in één keer op.

**Keuze C. Minimumbod van 3 voor de 2e plaats**
- **C1.** Invoeren, gecontroleerd bij de factieresolutie (zie 8.1).
- **C2.** Niet invoeren.

*Aanbeveling: C1.*

Na akkoord: §7 (vijf facties), §2 (VP-bronnen: facties krijgen VP-haken in plaats van 0 VP), §6 (generatie 5), `data/eventkaarten.csv` alleen als de Corporatiekaart een VP-regel krijgt (ID's blijven), en het rekenmodel.

### 8.5 Keuze B herzien (20-12-2026)

Martijn: A1 en C1 akkoord. Over B: "in dit systeem vallen alle andere kleine bonussen weg toch? Dat is niet leuk." En over het Gilde: "Het gilde heeft een andere macht. Het kan een infrastructuur danwel maken of breken. Dat is niet goed in geld uit te drukken, maar wel in kracht."

- In B1 viel alleen bij de Corporatie iets weg (+2 invloed). Dat hoeft niet: de VP-haak kan er gewoon bij.
- Het Gilde is in dit model ondergewaardeerd: maken of breken van infrastructuur (Brownout, Herstructurering, Noodreparatie in een crisis) is macht over anderen, niet eigen opbrengst. Het Gilde krijgt daarom geen VP en geen geld, maar meer van die macht.

| Optie | Corporatie | Prospecteerders | Technisch Gilde |
|---|---|---|---|
| **B3** | Corporatiekaart: plaatser +1 VP; alle bonussen blijven (36) | Claim met kaart uit de hand: +1 VP (30) | Kies 3 van de 4 Gilde-acties in plaats van 2; geen VP |
| **B2** | Geen wijziging (27) | Geen wijziging (24) | Kies 3 van de 4 Gilde-acties |

In beide gevallen betaalt een VP-haak in generatie 5 direct uit bij de factieresolutie. Bij B3 liggen de 1e plaatsen van Corporatie, Denktank, Kolonistenraad en Prospecteerders tussen 30 en 37; het Gilde staat in geld lager maar heeft de meeste macht over het bord.

*Aanbeveling: B3.* **Besloten (Martijn, 20-12-2026): B3.**

## 9. Stand na de besluiten (20-12-2026)

Paragraaf 3 t/m 5 beschrijven de regels vóór 20-12-2026. Met A1, B3 en C1 (rekenmodel, `REGELS = "nieuw"`):

| Factie | 1e plaats | 2e plaats | 3e plaats | Bij bod 10 | Generatie 5, bod 5 |
|---|---|---|---|---|---|
| Kolonistenraad | 37 | 9 | 3 | 2,3× | 3,8× |
| Corporatie | 36 | 16 | 1 | 2,2× | 3,7× |
| Denktank | 33 | 19 | 2 | 2,0× | 1,2× |
| Prospecteerders | 30 | 9 | 7 | 1,9× | 2,4× |
| Technisch Gilde | 21 | 7 | 3 | 1,3× | 0,3× |

Vier facties liggen nu tussen 30 en 37. Het Gilde staat in geld lager; zijn waarde zit in macht over infrastructuur (maken of breken), die dit model niet meet. In generatie 5 zijn Kolonistenraad, Corporatie en Prospecteerders het bieden waard. Met het minimumbod (C1) kost een 2e plaats minstens 3 geld en een hoofdactie; zie de uitvoer van het rekenmodel. Coalitiebestuur (§19, wetkaart 8): bij de Kolonistenraad draagt de winnaar niets over, omdat de 2e plaats Direct en Indirect al krijgt (TESTBASELINE, door Claude gekozen; Martijn kan dit herzien). Meten in de playtest: winnend bod per factie, en of het Gilde nog geboden wordt.
