# Voorstel: een werkend digitaal speelbord

**Status:** voorstel van Claude (15-12-2026), op verzoek van Martijn. Herzien op 15-12-2026: de schermopbouw volgt nu de interface van Dire Wolf Digital. **Besluit 15-12-2026: Martijn kiest bij alle keuzes optie A (zie `BESLUITEN.md`).** Geen besluit: Martijn kiest per keuze hieronder. Wijzigt niets in `regels/` of `data/`.
**Hoort bij:** `digitaal/ROADMAP.md` fase 3 tot en met 5, en `digitaal/README.md` ("Nog te kiezen").
**Mockup:** `ontwerp/digitaal-bord/mockup.html` (open het bestand in een browser; geen installatie nodig).

## GEWIJZIGD (23-12-2026): tweeschermen-prototype van Martijn

Martijn heeft zelf een prototype gemaakt: "Dit is hoe ik het digitale bord wil." Het staat uitgewerkt in `tweeschermen/` en vervangt de schermopbouw en bediening hieronder. De technische keuzes (regelmotor, React, hot seat, ongedaan maken) blijven staan.

## GEWIJZIGD (15-12-2026): tweede opzet van de mockup

Martijn heeft de eerste mockup afgekeurd en een nieuwe schermopbouw beschreven. `mockup.html` is opnieuw gebouwd; de eerste versie is vervallen en staat alleen nog in de git-geschiedenis. Waar de tekst verderop in dit voorstel iets anders zegt over de schermindeling (de tabel met Dire Wolf-patronen en keuze K3), geldt deze paragraaf. De technische keuzes (regelmotor, React, hot seat, ongedaan maken) blijven staan.

**Schermopbouw, van boven naar beneden**

1. **Bovenbalk:** generatie en ronde, de opdrachtregel, en rechts de speelhulp, het logboek en de instellingen.
2. **Families:** vier even grote bordjes naast elkaar. De eigen familie staat als laatste en is gemarkeerd.
3. **Missie:** korte strook met de bijdragevakjes, de barometer en de versnellers.
4. **Het bord:** het hoofdbord of het Deep Space-grid. Naast het hoofdbord staat rechts een kleine weergave van het grid; naast het grid staat links een samenvatting van het hoofdbord. Een klik daarop wisselt van bord.
   - Hoofdbord: tijdlijn met de gemeenschapspot, daaronder de 9 ontwikkelingskaarten, de facties en de infrastructuur van level 1 tot en met 4.
   - Grid: drie vakken breed. Laag 3 heeft drie rijen, laag 2 twee rijen en de Dokring één rij; de bases liggen eronder. Rechts van elke laag ligt het deck van die laag.
5. **Onderbalk:** links de stand van je hoofdactie en gridactie, in het midden je invloedskaarten (die blijven staan op beide borden), rechts Ongedaan maken en Beurt beëindigen.

**Bediening, overal hetzelfde**

- **Aanwijzen** geeft één of twee regels uitleg: alleen wat het item in het spel doet.
- **Klikken** vergroot het item met de volledige uitleg. Een kaart wordt ongeveer een derde van het scherm, een bord (missie, familiebord, logboek) driekwart.
- **Dubbelklikken** voert de actie uit. Er is geen aparte knop om een zet te bevestigen.
- Wat je kunt doen, licht op: goud voor een hoofdactie, groenblauw voor een gridactie.
- **Bevestiging** vraagt het spel alleen als er nieuwe informatie vrijkomt, zoals een kaart van een stapel of een ontdekt hemellichaam. Al het andere kun je binnen je beurt ongedaan maken.
- Aan het begin van je beurt verschijnt midden op het scherm een venster. Je kiest daar op welk bord je begint; de volgorde van hoofdactie en gridactie is vrij.
- Bieden: klik op de munt 1, 3 of 5 bij een factie om hem te kiezen, dubbelklik om blind in te zetten.

**Tijdlijn en verval**

- De gemeenschapspot staat links van de tijdlijn. Aan het einde van elke ronde schuift de actieve eventkaart zichtbaar de pot in en schuiven de andere kaarten een plek op (§5, §14).
- Ontwikkelingskaarten schuiven niet mee. Een gekochte of afgekochte kaart wordt direct aangevuld. Kaarten met een vervalstrip dragen een merk; het verval gaat af in de statusfase (§14).

**Grid.** De gridopbouw in de mockup (drie breed, lagen boven elkaar met meerdere rijen) volgt §11 zoals die op 15-12-2026 is aangepast.

**Toegevoegd (20-12-2026):** bij het ontdekken van een hemellichaam kiest de speler in een venster een van de twee standen (rechtop of een halve slag gedraaid, §11). Het venster toont per stand welke verbindingen open zijn. Kaarten die in beide standen gelijk zijn, slaan de vraag over.

## Waar het om gaat

Martijn wil een werkend digitaal bord met familieborden, opgezet zoals Dire Wolf Digital de interface van zijn bordspelversies opzet (Dune: Imperium, Root en andere). Het gaat om de **opbouw en de bediening** van het scherm, niet om de beeldstijl. Naam, beeldtaal en kleuren blijven van Europa zelf.

### Wat we overnemen van de Dire Wolf-opzet

Uit reviews van Dune: Imperium en Root digitaal ([Dude, Take Your Turn](https://dudetakeyourturn.ca/2023/12/17/app-review-early-access-dune-imperium/), [Meeple Mountain](https://www.meeplemountain.com/reviews/root-digital/), [Gaming Trend](https://gamingtrend.com/reviews/these-arent-your-ordinary-forest-creatures-root-digital-review), [Board Game Quest](https://www.boardgamequest.com/root-digital-board-game-review/)) halen we deze patronen:

| Patroon bij Dire Wolf | Hoe het in Europa terugkomt |
|---|---|
| **Eén scherm, het bord in het midden.** Geen tabbladen; alles blijft op dezelfde plek. | Het bord (Kolonie en Deep Space naast elkaar) staat in het midden. Er zijn geen aparte schermen meer. |
| **Tegenstanders compact in een hoek** (Dune: linksboven, Root: links), met per speler de belangrijkste getallen. Klik om alles te zien. | Links een kolom met per tegenstander VP, geld, wat hij heeft geboden en de sporen. Een klik opent zijn volledige familiebord als lade. |
| **Eigen spelersbord in dezelfde kolom als de tegenstanders**, onderaan en groter (Dune), met je hand en je mogelijke acties onder het bord. | Links onderaan je eigen familiebord: middelen, sporen en een marker "aan de beurt". "Volledig familiebord" opent het grote bord. Onder het speelbord staan de actieknoppen en je invloedskaarten als hand. |
| **Legale zetten lichten op.** Wat je niet kunt doen, is gedimd. | Kaarten die je kunt betalen, facties waarop je kunt bieden en vakken waar je vloot heen mag, krijgen een gloed. De rest wordt gedimd zodra je een actie kiest. |
| **Direct op het bord handelen** (een agent naar een vak slepen, een kaart naar de koopknop). | Je klikt direct op een kaart, factie of vak. Slepen kan later; klikken werkt ook op een tablet. |
| **Vergroten bij aanwijzen.** Kaarten worden groot als je ze aanwijst; tooltips bij bijna alles. | Een vast vergrootglas rechts toont de volledige tekst van wat je aanwijst, met de paragraaf. |
| **De camera gaat naar waar het gebeurt** (gevecht in Root, conflict in Dune). | Kies je een gridactie, dan vergroot het bord Deep Space vanzelf; daarna springt het terug. "Vergroot" kan ook met de hand. |
| **Begeleide stappen** (de tutorial van Root beperkt je keuzes en legt ze uit). | Een opdrachtbalk boven het bord zegt steeds wat je nu kunt doen, en vraagt om bevestiging met de gevolgen ("Je geld gaat van 14 naar 8"). |
| **Terugblik op de beurten van anderen** (Dune, asynchroon spelen). | Het afdekscherm tussen twee beurten toont "Sinds je vorige beurt" met wat de anderen deden. |

### Wat we beter doen dan Dire Wolf

Reviewers missen in beide spellen een knop **ongedaan maken** en een **logboek**. Europa krijgt beide: binnen je eigen beurt kun je de laatste stap ongedaan maken tot je de beurt beëindigt, behalve als er iets verborgens is onthuld of getrokken (een bod, een ontdekt hemellichaam). Het logboek staat altijd rechts open.

## Architectuur: regelmotor los van het scherm

```
data/*.csv ──► datalader ──► spelinhoud (JSON, gecontroleerd)
                                   │
                                   ▼
             ┌──────────── regelmotor (puur, zonder scherm) ────────────┐
             │ staat        één object met de hele spelstand            │
             │ legaleZetten(staat, speler)  → lijst met reden en §      │
             │ voerUit(staat, zet)          → nieuwe staat + gebeurtenissen │
             │ zicht(staat, kijker)         → wat deze speler mag zien  │
             └──────────────────────────────────────────────────────────┘
                 ▲                ▲                     ▲
                 │                │                     │
            browser-UI       AI-spelers            simulator
          (fase 5, mens)     (fase 6)          (fase 6, duizenden partijen)
```

1. **Eén staat.** De hele spelstand staat in één object dat je kunt opslaan als JSON: generatie, ronde, fase, beurtvolgorde, pot, tijdlijn, rij, facties, grid, familieborden en de verborgen delen (biedingen, invloedskaarten, gesloten tokens).
2. **Zetten zijn gegevens.** Elke handeling is een zet zoals `{ speler: "FB-02", soort: "bied", factie: "FA-denktank", munt: 3 }`. De motor controleert de zet, voert hem uit en geeft gebeurtenissen terug ("Huis Halden biedt 3"). Zo is elke partij een lijst zetten: opslaan, terugspelen, een fout reproduceren en online spelen gaan dan vanzelf.
3. **Toeval met een zaadgetal.** Schudden en trekken gebruiken een seed. Dezelfde seed en dezelfde zetten geven altijd hetzelfde spel; dat maakt tests en simulaties betrouwbaar.
4. **Verborgen informatie via `zicht`.** De motor kent alles. De functie `zicht(staat, kijker)` haalt weg wat een speler niet mag zien. Het scherm, een AI-speler en later een server krijgen alleen het zicht, nooit de volle staat. Zo is "geheim bieden" geen truc in het scherm, maar een regel in de motor.
5. **Regels per paragraaf.** Elke controle verwijst naar de paragraaf in `regels/` (bijvoorbeeld "§11 Reach 2: T ≥ 3 én D ≥ 2"). Die verwijzing komt terug in de regelhulp en in de testnamen: één test per regel.
6. **Inhoud uit `data/`.** De motor leest kaarten, tegels, facties en wetten uit `data/`. Er staat geen kaartinhoud in de code. Kaarteffecten krijgen in ROADMAP fase 3 een vaste vorm (moment, voorwaarde, kosten, effect); tot die tijd tonen we de tekst en voert de motor alleen de algemene regels uit.

## Schermindeling

Eén scherm, zonder tabbladen:

```
┌──────────────────────────── statusbalk: generatie, fasespoor, beurtvolgorde, pot, bedenktijd ─────────────────────────────┐
│ tegenstanders │ opdrachtbalk: [Huis Halden aan de beurt]  hoofdactie · gridactie   [Bevestig] [Terug] │ vergrootglas     │
│ Lindqvist     ├────────────────────────────────────────────┬──────────────────────────────────────────┤                  │
│ Marek         │ Kolonie                                    │ Deep Space                               │ wat mag je nu?   │
│ Orsini        │  tijdlijn, facties, ontwikkelingsrij,      │  grid 3 + 6 + 9 met de basis             │                  │
│               │  infrastructuur, missie, wetagenda         │  (vergroot vanzelf bij een gridactie)    │ logboek          │
│ ┌───────────┐ │                                            │                                          │                  │
│ │ jouw bord │ ├────────────────────────────────────────────┴──────────────────────────────────────────┴──────────────────┤
│ │ aan de    │ │ hoofdactie- en gridactieknoppen          invloedskaarten (privé)            [Beëindig beurt]          │
│ │ beurt     │ │                                                                                                         │
└─┴───────────┴─┴─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

| Onderdeel | Wat je ziet | Wat je doet |
|---|---|---|
| **Statusbalk** | Generatie, een fasespoor (opzet, ronde 1 tot 5, statusfase), beurtvolgorde, gemeenschapspot, bedenktijd | Alleen overzicht |
| **Opdrachtbalk** | Een marker met wie aan de beurt is en welke acties nog open staan; bij een keuze wat die kost en oplevert | Bevestigen, terug, ongedaan maken, beurt beëindigen |
| **Tegenstanders** (links) | Per familie VP, geld, totaal geboden en de sporen, wie na jou komt bovenaan | Aanwijzen toont meteen een snelle blik (middelen, Reach en vloten, bezit, eenmalig effect, aantal invloedskaarten); klik voor het volledige familiebord als lade |
| **Kolonie** (midden) | Tijdlijn met de actieve eventkaart, vijf facties, ontwikkelingsrij, infrastructuur per level, missie, wetagenda | Klik op een factie om te bieden, op een kaart om te kopen, op het missievakje om bij te dragen |
| **Deep Space** (midden) | Het grid met hyperlanes, de basis, alle vloten open | Kies je vloot, klik een opgelicht vak |
| **Vergrootglas** (rechts) | De volledige tekst van wat je aanwijst | Aanwijzen of met de tab-toets erheen |
| **Wat mag je nu?** (rechts) | Alle zetten, met de reden als iets niet mag | Naslag |
| **Logboek** (rechts) | Alle openbare gebeurtenissen | Terugkijken |
| **Jouw familiebord** (links onder) | Marker "aan de beurt", sporen, middelen, wat je hebt geboden | Het volledige bord openen |
| **Actiebalk** (onder) | Actieknoppen en je hand invloedskaarten | Een actie kiezen, de beurt beëindigen |
| **Statusfase** | Een venster dat de negen stappen doorloopt; stap 1 onthult alle biedingen tegelijk | Doorklikken; alleen een keuze waar dat moet |

Op een smal scherm (telefoon, tablet staand) schuiven de delen onder elkaar: tegenstanders en je eigen familiebord als een rij bovenaan, dan het bord, dan de actiebalk.

Het familiebord volgt §4: dezelfde sporen en drempels voor iedere familie, met de startbonus en het eenmalige effect uit `data/familieborden.csv`. De kleur van een familie is alleen een herkenningskleur; facties hebben een eigen, rustiger kleur.

## Openbaar betalen, geheim bieden

Volgens §6 (TESTBASELINE 15-12-2026): de tafel ziet dát en hoeveel iemand biedt, niet op welke factie.

1. In je beurt kies je **Bied op een factie** als hoofdactie.
2. Een afgeschermd venster opent. Je kiest de factie en de munt (1, 3 of 5). Alleen jij ziet de factie.
3. Na bevestigen gaat het bedrag direct van je geld af. In het logboek en op je biedteller verschijnt "Huis Halden biedt 3". Bij elke factie zie je niets veranderen.
4. In statusfase stap 1 onthult de app alle biedingen tegelijk. Daarna volgt stap 2 met de rangorde en de tiebreak (kaarteffecten, dan invloed, dan beurtvolgorde).

**Aan één scherm** (eerste versie) is er een **afdekscherm**: aan het begin van elke beurt staat er "Huis Halden is aan de beurt. Geef het apparaat aan Huis Halden." Pas na een klik verschijnen de privé-delen (eigen biedingen, invloedskaarten). Na de beurt sluit het weer. **Op afstand** krijgt iedere speler zijn eigen zicht van de motor op zijn eigen apparaat, en is er geen afdekscherm nodig.

Alles wat openbaar is, blijft gewoon in beeld: geld, de biedteller, de pot, de tijdlijn, vloten en de missie.

## Regelhulp bij elke stap

Een vast paneel naast het bord, gevuld door de motor zelf (geen taalmodel nodig, dus altijd juist volgens de huidige regels):

- **Wat mag je nu:** de legale zetten van dit moment, gegroepeerd naar hoofdactie, gridactie en vrije handelingen (technische subacties, Incentives, invloedskaarten).
- **Waarom niet:** grijze zetten met de reden, bijvoorbeeld "Laag 2 vraagt Reach 2: T ≥ 3 en D ≥ 2 (§11). Je hebt T 2."
- **Wat kost het:** de prijs en wat je ervoor terugkrijgt.

Later (ROADMAP fase 6) kan een AI-adviseur hierop aansluiten met een suggestie ("de Econoom zou hier..."). Dat is een aparte keuze en staat niet in dit voorstel.

## Fasering

Volgens `digitaal/ROADMAP.md`. Elke stap is een eigen pull request met tests.

| Stap | Roadmap | Wat er werkt | Klaar als |
|---|---|---|---|
| **1. Skelet** | 4 + 5 | Opzet, beurtvolgorde, 5 rondes met hoofdactie en gridactie als lege zetten, statusfase als negen lege stappen, opslaan en terugspelen. Het scherm toont de staat. | Een lege partij loopt van generatie 1 tot de eindtelling. |
| **2. Economie** | 4 + 5 | Geld, materialen, P, ruilen met de pot, tijdlijn en pot, onderhoud, inkomen, eindtelling met de spoor-VP. | Pot en inkomen kloppen met §5, §12 en §2 in tests. |
| **3. Bieden en facties** | 4 + 5 | Geheim bieden, afdekscherm, onthulling, rangorde en tiebreak, beloningen en gewonnen Acties. | Een biedronde met vier spelers werkt aan één scherm. |
| **4. Deep Space** | 4 + 5 | Grid, Reach, vloten, Scheepswerf, bewegen, ontdekken, claims, gevecht en terugtocht, Safe Havens. | Een vloot kan de Dokring tot laag 3 halen en vechten volgens §11. |
| **5. Kaarten en bord** | 3 + 4 | Ontwikkelingskaarten, infrastructuur, missie, Noodprotocol, wetten en Incentives met hun effecten uit `data/`. | Vier mensen kunnen een volledige partij spelen. |

Na stap 5 volgen de AI-spelers en de simulator (ROADMAP fase 6).

## Keuzes voor Martijn

Bij elke keuze staat een aanbeveling. Zeg je "ok", dan nemen we alle aanbevelingen over (K1 tot en met K5, met K3b).

**K1. Techniek.**
- A. TypeScript voor de regelmotor (draait in de browser én zonder scherm voor tests en simulatie), een lichte schermlaag (React) en een bouwstap met Vite. De site komt op GitHub Pages; spelen kan dan via een link.
- B. Eén HTML-bestand zonder bouwstap, zoals de skill `develop-board-game`.
- C. Losse JavaScript-bestanden zonder bouwstap.

*Aanbeveling: A.* Europa is te groot voor één bestand. Types vangen veel fouten in een staat met zoveel onderdelen, en dezelfde motor draait straks in de simulator. De bouwstap is één commando.

**K2. Eerste speelvorm.**
- A. Eerst aan één scherm (hot seat) met afdekscherm; de motor is vanaf het begin klaar voor online (zetten als gegevens, `zicht` per speler).
- B. Direct online met een eigen apparaat per speler (vraagt een server).

*Aanbeveling: A.* Sneller speelbaar. Online is daarna vooral een server die zetten doorgeeft, omdat de motor er al op is gebouwd.

**K3. Schermindeling.**
- A. Eén scherm volgens de Dire Wolf-opzet: bord in het midden, tegenstanders links met het eigen familiebord daaronder, acties en hand onderaan, opdrachtbalk met beurtmarker boven het bord, vergrootglas en logboek rechts. De camera gaat vanzelf naar Deep Space bij een gridactie (zoals de mockup).
- B. Hetzelfde, maar Kolonie en Deep Space als twee helften van één doorlopend speelveld waarin je vrij schuift en zoomt, zoals een fysieke tafel.

*Aanbeveling: A.* Je raakt nooit kwijt waar iets ligt en het werkt met klikken én op een tablet. B kan later als extra weergave voor een groot scherm.

**K3b. Ongedaan maken.**
- A. Binnen je eigen beurt kun je de laatste stap ongedaan maken, tot je de beurt beëindigt of iets verborgens is onthuld of getrokken.
- B. Geen ongedaan maken; elke bevestiging is definitief (zoals bij Dire Wolf).

*Aanbeveling: A.* Reviewers van Dune: Imperium en Root missen dit het meest; door de bevestigingsstap blijft het toch zorgvuldig.

**K4. Beeldstijl.**
- A. Vlakke 2D-kaarten en -tegels in de Europa-stijl van de mockup (ijs, lineae, oceaan), met plaats voor illustraties die later komen.
- B. Een 3D-tafel met componenten.

*Aanbeveling: A.* Snel te bouwen en te wijzigen, en dezelfde opmaak is straks de basis voor de printbestanden van het fysieke prototype.

**K5. Regelhulp.**
- A. Het paneel "Wat mag ik nu?" uit de motor, zoals hierboven; een AI-adviseur later als aparte keuze.
- B. Meteen een AI-adviseur die zetten voorstelt.

*Aanbeveling: A.* Altijd juist en gratis; een adviseur heeft pas zin als de AI-spelers uit fase 6 bestaan.

## Open vragen (geen keuze nodig voor de start)

- **Kaarteffecten in code.** De vaste vorm van effecten (ROADMAP fase 3) is nog niet ontworpen. Stap 1 tot en met 4 kunnen zonder; stap 5 niet. Voorstel: dat wordt een eigen voorstel in `ontwerp/` zodra stap 3 loopt.
- **Bedenktijd.** De tafel stelt die in bij de start (§6). De mockup toont 2 minuten als voorbeeld.
- **Illustraties.** De mockup gebruikt alleen vormen en kleuren. Wie de illustraties maakt en in welke stijl, is een latere keuze.

## Wat de mockup wel en niet is

De mockup is een **klikbaar plaatje** van de tweede opzet: je kunt blind bieden, een kaart kopen of afkopen, bijdragen aan de missie, een vloot verplaatsen en een hemellichaam ontdekken, de beurt doorgeven en zien hoe de tijdlijn aan het einde van een ronde opschuift. Het is geen regelmotor: gevechten, de volledige statusfase en de meeste kaarteffecten zijn niet uitgewerkt, en de kaartgegevens zijn een momentopname uit `data/`.
