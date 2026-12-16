# Voorstel: factiebeloningen tegenover de inzet

**Status:** voorstel, wacht op Martijn. Geen wijziging in `regels/` of `data/`.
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
| Ontwikkelingstoken (T, D, I) | 4 | Zo geprijsd in het hemellichamen-voorstel (2 tokens ≈ 8) |
| G-token | via inkomen | +2 G levert over de resterende generaties gemiddeld ±6 op: 8 in generatie 1 tot 3, 5 in generatie 4, 0 in generatie 5 |
| Invloedskaart | 3 | Ongeveer één losse invloed; kaarten zijn nog niet geprijsd |
| Tijdelijke P | 6 | P-referentie is 9, maar deze is tijdelijk en vraagt een hoofdactie om te gebruiken |
| Een gewone hoofdactie | 3 | Ruwe schatting; zie gevoeligheid in paragraaf 4 |
| Europa Verenigd | 31 | +2 VP zeker als initiatiefnemer, +2 VP met 70 % kans dat hij op de aangenomen variant stemt (hij kiest de wet, heeft +1 stemkracht en beslist bij gelijkstand) |

Een Actie die zelf een hoofdactie kost (Corporatiekaart, Verkenningsmissie, Technological Prowess, Gilde-acties) telt alleen mee met wat hij **meer** oplevert dan een gewone hoofdactie.

## 3. Waarde per plaats

| Factie | 1e plaats | 2e plaats | 3e plaats | Verschil 1e − 2e | Grootste posten 1e plaats |
|---|---|---|---|---|---|
| **Kolonistenraad** | **44** | 4 | 3 | **40** | Europa Verenigd (31), tijdelijke P (6) |
| **Denktank** | 26 | 12 | 2 | 14 | Direct: 3 tokens (12), Technological Prowess (6) |
| **Prospecteerders** | 19 | 7 | 4 | 12 | Indirect: 2 tokens (8), Direct (6) |
| **Corporatie** | 17 | 10 | 1 | 7 | Direct: 4 geld + 2 invloed (10), +2 G (±6) |
| **Technisch Gilde** | 17 | 7 | 3 | 10 | Twee Gilde-acties (7), Direct (7) |

## 4. Opbrengst per ingezette eenheid

Inzet = geld + hoofdacties (munten 5, 3, 1; een bod van 8 kost twee hoofdacties). Getal = waarde van de 1e plaats gedeeld door de inzet; boven 1,0 is winst.

| Factie | Bod 1 | Bod 3 | Bod 5 | Bod 8 | Bod 10 | Bod 13 | Bod 15 | Break-even bod |
|---|---|---|---|---|---|---|---|---|
| Kolonistenraad | 10,9 | 7,3 | 5,5 | 3,1 | 2,7 | 2,0 | 1,8 | **25 (maximum)** |
| Denktank | 6,5 | 4,3 | 3,2 | 1,9 | 1,6 | 1,2 | 1,1 | 15 |
| Prospecteerders | 4,8 | 3,2 | 2,4 | 1,4 | 1,2 | 0,9 | 0,8 | 10 |
| Corporatie | 4,4 | 2,9 | 2,2 | 1,2 | 1,1 | 0,8 | 0,7 | 10 |
| Technisch Gilde | 4,2 | 2,8 | 2,1 | 1,2 | 1,1 | 0,8 | 0,7 | 10 |

**Gevoeligheid.** Is een hoofdactie 0 waard, dan levert een winnend bod van 5 bij de vier middelste facties 3,4 tot 5,2 keer de inzet op; bij 5 per hoofdactie 1,7 tot 2,6 keer. De rangorde van de facties verandert niet.

## 5. Bevindingen

1. **Alle facties zijn ruim de inzet waard.** Bij een winnend bod van 5 leveren ze 2 tot 5,5 keer de inzet op. §15 noemt als richtpunt een winnend bod van ±4–5; bij deze beloningen loont het om door te bieden tot 10 (twee of drie biedacties). In de praktijk worden winnende biedingen dus eerder 8 tot 13 dan 4 tot 5.
2. **De Kolonistenraad is veruit het sterkst** (44, ruim anderhalf keer de Denktank). Bijna alles zit in Europa Verenigd: 2 tot 4 VP per generatie, over vijf generaties ±10 tot 20 VP, een derde tot de helft van een winnende score. De 2e en 3e plaats zijn bijna niets waard (4 en 3). Gevolg: winner takes all en een bieddoorloop tot het maximum van 25 blijft rendabel.
3. **Het Technisch Gilde en de Corporatie zijn het zwakst aan de top** (beide 17). Bij de Corporatie levert de Corporatiekaart weinig op (±3,4 bruto, ongeveer gelijk aan een gewone hoofdactie), en +2 G is in generatie 5 niets meer waard.
4. **De 2e plaats van de Corporatie is te gunstig** (10 voor een bod van mogelijk 1). Dat is 60 % van de 1e plaats; het verschil van 7 maakt winnen weinig aantrekkelijk.
5. **Eén munt koopt vaak een rang.** Met vijf facties en drie tot vijf spelers hebben veel facties minder dan drie bieders; dan geeft een bod van 1 gegarandeerd een 2e of 3e plaats. Bij de Corporatie (10), Denktank (12), Prospecteerders (7) en het Gilde (7) is dat 7 tot 12 keer de inzet.
6. **Factiegebonden verval kost weinig en treft het Gilde het meest.** Alleen twee Safe Havens (S2-03 Gilde, S2-04 Prospecteerders) kunnen een factie verzwakken. Wie op de Prospecteerders biedt en vooral op het grid speelt, merkt er niets van (regel E: het grid valt erbuiten). Wie op het Gilde biedt, is volledig geraakt (Noodreparatie, Gilde-acties en getagde kaarten). Verwachte kosten zijn klein (geschat minder dan 1 geld per generatie), maar het maakt het Gilde iets zwakker dan in de tabel.
7. **De waarde verschuift met de generatie.** G-tokens (Corporatie) en ontwikkelingstokens zijn vroeg veel waard en in generatie 5 weinig; Europa Verenigd (VP) blijft constant. Late generaties maken de Kolonistenraad dus relatief nog sterker.

Een kanttekening: een veiling corrigeert zichzelf deels. Een sterke factie trekt hogere biedingen en een zwakke wordt goedkoop gewonnen. Ongelijke beloningen zijn dus geen ramp, maar ze bepalen wel waar het geld naartoe gaat: in dit model bijna elke generatie een biedoorlog om de Kolonistenraad, en goedkope rangen elders.

## 6. Keuzes voor Martijn

### Keuze 1. De Kolonistenraad (te sterk, winner takes all)

- **A. Laten en meten in de playtest.** De diplomatieke route is volgens het VP-model al de zwakste (≈ 8 % winkans); Europa Verenigd is haar motor. Meet het winnende bod op de Kolonistenraad.
- **B. Initiatiefnemer +1 VP in plaats van +2.** Waarde 1e plaats van 44 naar ±35. Raakt het VP-besluit van 15-12-2026 (§2) en verzwakt de diplomatieke route verder.
- **C. Spreiden over de plaatsen.** De 1e plaats verliest Direct en Indirect (−7); de 2e plaats krijgt +1 stemkracht bij Europa Verenigd. Minder winner takes all, VP-besluit blijft heel.

**Aanbeveling: C.** Het VP-besluit blijft intact en de 2e plaats wordt het bieden waard, zodat niet één speler alles naar de Kolonistenraad schuift.

### Keuze 2. Zwakke toppen (Technisch Gilde, Corporatie)

- **A. Laten.**
- **B. Kleine opwaardering.** Gilde 1e plaats: 3 van de 4 Gilde-acties in plaats van 2 (+±2). Corporatie: de Corporatiekaart kost geen hoofdactie meer, maar wordt in stap 2 van de statusfase direct geplaatst (+±3).

**Aanbeveling: B.** Beide komen dan op ±20, in de buurt van de Prospecteerders.

### Keuze 3. Goedkope rangen (één munt = een rang)

- **A. Laten.** Een bod van 1 blijft een goedkope troostprijs.
- **B. Minimumbod voor de 2e plaats.** Een 2e plaats vraagt een totaalbod van minstens 3; met minder schuif je door naar de 3e plaats.
- **C. Corporatie 2e plaats beperken** tot Indirect of de basis ability (niet meer Direct).

**Aanbeveling: B.** Eén eenvoudige regel voor alle facties; C lost alleen de Corporatie op.

### Keuze 4. Het richtpunt in §15

- **A. Beloningen verlagen** tot een winnend bod van ±4–5 weer klopt (ongeveer halveren).
- **B. Richtpunt aanpassen naar ±8–12** (twee of drie biedacties) en de beloningen laten.

**Aanbeveling: B.** Facties zijn een kernmechaniek en hoge biedingen voeden via de bank geen extra spelers. Het past bij vijf hoofdacties per biedfase: twee à drie daarvan voor de factie die je echt wilt.

## 7. Wat dit raakt (na akkoord)

- §7 (Kolonistenraad, Technisch Gilde, Corporatie, rangen), §15 (richtpunt), §18 (meetpunten).
- `data/facties.csv` niet: daar staan geen beloningen. `data/eventkaarten.csv` alleen als de Corporatiekaart van moment verandert (geen ID's gewijzigd).
- Rekenmodel bijwerken na de playtest: meet per factie het winnende bod, het aantal bieders en welke rang met één munt is gewonnen.
