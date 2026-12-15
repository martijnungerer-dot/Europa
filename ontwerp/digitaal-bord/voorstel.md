# Voorstel: een werkend digitaal speelbord

**Status:** voorstel van Claude (15-12-2026), op verzoek van Martijn. Geen besluit: Martijn kiest per keuze hieronder. Wijzigt niets in `regels/` of `data/`.
**Hoort bij:** `digitaal/ROADMAP.md` fase 3 tot en met 5, en `digitaal/README.md` ("Nog te kiezen").
**Mockup:** `ontwerp/digitaal-bord/mockup.html` (open het bestand in een browser; geen installatie nodig).

## Waar het om gaat

Martijn wil een werkend digitaal bord met familieborden, in de sfeer van een goede digitale bordspelversie zoals Dune: Imperium van Dire Wolf Digital. Daaruit nemen we de **kwaliteit**, niet het uiterlijk:

- één rustig hoofdscherm waarop je altijd ziet wie aan de beurt is, wat je mag en wat het kost;
- een rijk maar overzichtelijk eigen familiebord dat altijd in beeld is;
- elke zet is één klik of één sleepbeweging, met direct zichtbaar gevolg;
- een logboek dat vertelt wat er gebeurde en waarom.

Naam, beeldtaal en kleuren zijn van Europa zelf: het ijs van de maan met de roestbruine breuklijnen (lineae) erop, de diepe oceaan eronder en Jupiter aan de hemel. Geen kaarten, iconen of layouts van een ander spel.

De oorspronkelijke projectdoelstelling vraagt ook om **AI-ondersteuning bij elke stap**. Dat zit in dit voorstel als een vast paneel "Wat mag ik nu?" (zie [Regelhulp](#regelhulp-bij-elke-stap)).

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

De mockup laat vier schermen zien, met boven een vaste statusbalk en onder een vaste strook met het eigen familiebord.

| Onderdeel | Wat je ziet | Wat je doet |
|---|---|---|
| **Statusbalk** (altijd) | Generatie, ronde (1–5) en fase; beurtvolgorde met de families in hun kleur; wie aan de beurt is met twee lampjes (hoofdactie, gridactie); de gemeenschapspot; de bedenktijd | Niets; alleen overzicht |
| **Hoofdbord** | Tijdlijn met 5 eventkaarten en de actieve kaart; vijf facties met per familie alleen de openbare biedteller; ontwikkelingsrij (9 kaarten); infrastructuur per level met de ankertegels; missiekaart met linker- en rechterkant; wetagenda | Een kaart kopen, een tegel activeren, bijdragen aan de missie, ruilen met de pot, op een factie bieden |
| **Deep Space** | Het grid van 3 + 6 + 9 vakjes met hyperlanes, de basis onder de Dokring, alle vloten open zichtbaar, ontdekte hemellichamen en Safe Havens | Een vloot kiezen; de bereikbare vakjes lichten op; klik om te bewegen of te lanceren |
| **Familieborden** | Het volledige bord van een familie: sporen G, T, D en I met de drempels (Reach, vloten, VP), P (vast en beschikbaar), geld, materialen, losse invloed, legitimiteit, biedteller, eenmalig effect, vloten en bezit | Bekijken; je eigen invloedskaarten zie je alleen in je eigen beurt |
| **Statusfase** | De negen stappen als een rij; stap 1 onthult alle biedingen tegelijk; stap 2 toont per factie de rangorde | Doorklikken stap voor stap; keuzes (zoals de afkoop van een Safe Haven) komen als vraag |
| **Familiestrook** (altijd) | Je eigen sporen, middelen en biedteller in het klein | Klik om het volledige bord te openen |
| **Regelhulp** (rechts) | Wat je nu mag, wat het kost en waarom iets niet mag, met de paragraaf | Klik op een zet om hem te doen |
| **Logboek** (rechts) | Alle openbare gebeurtenissen van deze generatie | Terugkijken |

Het familiebord volgt §4: dezelfde sporen en drempels voor iedere familie, met de startbonus en het eenmalige effect uit `data/familieborden.csv`. De kleur van een familie is alleen een herkenningskleur; facties hebben een eigen, rustiger kleur zodat ze niet met families verward worden.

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

Bij elke keuze staat een aanbeveling. Zeg je "ok", dan nemen we alle aanbevelingen over.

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
- A. Tabs voor Hoofdbord, Deep Space, Familieborden en Statusfase, met een vaste statusbalk boven en een vaste familiestrook onder (zoals de mockup).
- B. Alles op één groot, verschuifbaar en zoombaar speelveld.

*Aanbeveling: A.* Werkt ook op een tablet en laptop; je raakt nooit kwijt waar iets ligt. B kan later als extra weergave voor een groot scherm.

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

De mockup is een **klikbaar plaatje**: je kunt tussen de schermen wisselen, een geheim bod plaatsen, een vloot verplaatsen over het grid, familieborden bekijken en de onthulling in de statusfase afspelen. Er draait geen echte regelmotor achter; de getallen zijn een verzonnen moment in generatie 2, ronde 3, met echte namen uit `data/`. Het doel is dat Martijn de indeling, de sfeer en de flow kan beoordelen voordat er code wordt geschreven.
