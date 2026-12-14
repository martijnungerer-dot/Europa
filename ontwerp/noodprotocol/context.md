# Context: het Noodprotocol (voor een apart ontwerpgesprek)

**Status:** achtergronddocument, geen besluit. **Datum:** 14-12-2026. Alles hieronder komt uit `regels/` en `data/` op `main`; waar iets nog niet vaststaat, staat dat erbij. Het Noodprotocol is een van de moeilijkste onderdelen: het is de belangrijkste samenwerkingsdruk in het spel, maar de getallen zijn niet gevalideerd.

## 1. Waarom het Noodprotocol bestaat
Europa is een spel waarin spelers elkaar nodig hebben. De gemeenschapspot betaalt het onderhoud van alle infrastructuur. Het eventdeck dekt maar 80–90% daarvan; het bewuste tekort van ±1–3 geld dwingt spelers om bij te dragen (missiekaart, afkoop van ontwikkelingskaarten, hemellichaam-claims, ruil). Als de pot het onderhoud niet dekt, valt infrastructuur uit. Dat is geen balansfout maar een kernmechaniek (`regels/15`).

## 2. Wat staat er nu in de regels
`regels/13` (volledige tekst, kort):
- Het Noodprotocol activeert in statusfase stap 6 (`regels/05`) als de pot het verschuldigde onderhoud niet dekt, na inkomsten en onderhoudsverlagingen.
- Drie niveaus naar omvang van het tekort: **1 Spanning** (een beperkt aantal tegels valt mogelijk uit), **2 Crisis** (meerdere), **3 Catastrofe** (een groot deel). Valt tweemaal opeenvolgend 100% uit, dan is Europa collectief verloren.
- **Beslissingsvolgorde:** spelers kiezen om beurten welke tegel gespaard blijft. 1e: hoogste bijdragescore (missiekaart-linkerkant, `regels/08`); 2e: hoogste invloed in het Technisch Gilde; 3e: invloedsontwikkelingsspoor. Wie geen positie heeft, mag daarna tegen onderhoudskosten + 1 (betaald aan de winnaar van het Technisch Gilde) specifieke tegels in werking houden. Elke tegel mag worden beschermd, ook die van een concurrent: bescherming is een politiek instrument.
- Uitgevallen infrastructuur is onbruikbaar tot herstel (volledige potdekking in een volgende statusfase, of een herstelactie in de biedfase). Herstel kost altijd meer dan voorkomen.
- Onderbouw uit `regels/09`: een ondergelopen tegel kan niets aanschaffen; reeds verkregen upgrades, enginekaarten en tech blijven actief.

## 3. Onderhoud (`regels/12`, `regels/15`)
| Kostenpost | Berekening | Bij start, 4 spelers |
|---|---|---|
| Factieonderhoud | 5 geld vast per generatie | 5 |
| Populatie | 1 geld per populatie, alleen over de vaste voorraad (TESTBASELINE 14-12-2026) | 8 |
| Infrastructuur | 1 geld per level per tegel | 3 ankertegels L1 = 3 |
| **Totaal** | | **16** |

Het onderhoud wordt betaald over de infrastructuur die aan het begin van de statusfase stond. Nieuwe tegels kosten pas onderhoud vanaf de volgende generatie. Eventdeck-doel: ±13–15 geld per generatie, groeiend met elke gekochte tegel. Dit zijn historische getallen uit een eerder koopkrachtmodel, nog niet opnieuw gevalideerd na de nieuwe sporen, Publieke Werken, claims en P-bestedingen.

Inkomsten van de pot: eventkaarten (primair), hemellichamen (structurele bijdrage bij claims in laag 2 en 3, plus restwaarde), rendabele infrastructuur (max 20% van de tegels), spelers (missiebijdragen, afkoopgeld, ruil).

## 4. Hoe het raakt aan andere onderdelen
- **Missiekaart en bijdrage** (`regels/08`): linkerkant-bijdragen geven bijdragepositie (bepaalt de volgorde in het Noodprotocol) en een legitimiteitstoken per bijdrage.
- **Technisch Gilde** (`regels/07`): de hoogste invloed in het Gilde bepaalt de tweede plek in de beslissingsvolgorde en ontvangt de betaling van "onderhoud + 1".
- **Wetkaarten** (`data/wetkaarten.csv`, `regels/19`): meerdere wetten verhogen het onderhoud van de pot of verlagen het (bijvoorbeeld WK-02, WK-05, WK-06, WK-09). Ze veranderen daarmee direct hoe vaak het Noodprotocol afgaat.
- **Kaarten:** Crisismanager Dahl (eerst kiezen bij het Noodprotocol, verval: niemand mag beschermen wat hij niet gebruikt), Politici (Noodprotocol-manipulatie), Pompstation (kies één tegel die niet onderloopt), Onderhoudscorps (verlaagt het onderhoud met 4).
- **Deep Space** (`regels/11`): claims leveren blijvende potinkomsten en eenmalige opbrengst; onderscheid tussen eenmalige claimopbrengst, blijvende potinkomsten en restwaarde is nog niet eenduidig (`regels/18`).
- **Collectief verlies** (`regels/05`/`13`): twee opeenvolgende generaties van 100% uitval beëindigen het spel voor iedereen.

## 5. Wat nog open is (`regels/18`, `regels/15`)
1. Exacte **tekortdrempels** per niveau (hoeveel geld tekort geeft Spanning, Crisis, Catastrofe).
2. **Omvang van de uitval** per niveau (aantal of percentage tegels; hoe de uitgevallen tegels worden bepaald als iedereen mag kiezen wat gespaard wordt).
3. **Herstelprijs** en herstelmoment ("kost altijd meer dan voorkomen", maar hoeveel meer).
4. Het precieze **collectieve-verlies-criterium** ("100% uitval" bij twee opeenvolgende generaties) en wat er gebeurt als dat bijna gebeurt.
5. Hoe **onderhoudsverlagingen** (wetten, Onderhoudscorps) en **restwaarde van hemellichamen** worden verwerkt in de dekkingsberekening, en onderscheid tussen eenmalig en blijvend.
6. Hoe het **bescherm-bod** werkt: wat kost "onderhoud + 1", kan dat voor tegels van anderen, wat als de winnaar van het Technisch Gilde zelf de beschermde partij is?
7. Of het eventdeck (13–15 geld) nog klopt na de overgang naar **5 eventkaarten** per generatie (±3 geld per kaart, `regels/05`).
8. **Balans:** het systeem moet samenwerking afdwingen zonder dat één speler kingmaker wordt of dat het spel in een spiraal van verlies eindigt.

## 6. Ontwerpprincipes die al gelden
- Het tekort is bewust; het is geen balansfout.
- Bescherming mag politiek worden gebruikt (ook voor concurrenten).
- Herstel kost altijd meer dan voorkomen.
- Europa vermijdt expliciete onderhandelmechanieken (geen vrij ruilen of afdwingbare afspraken).
- IDs in `data/` veranderen nooit; wijzigingen in `regels/` en `data/` alleen na akkoord van Martijn.

## 7. Bronnen in de repository
`regels/05` (stap 6), `regels/08`, `regels/09`, `regels/12`, `regels/13`, `regels/15`, `regels/18` (regel Noodprotocol en claims), `regels/19` en `data/wetkaarten.csv`, `data/ontwikkelingskaarten.csv`, `regels/bijlage-a`, `regels/bijlage-c`.
