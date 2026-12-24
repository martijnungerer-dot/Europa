# Europa: projectcontext

Gebruik dit als projectinstructie of eerste bericht in een nieuw Claude-project. De repo is altijd leidend; dit document is een samenvatting per 15-12-2026.

## Wat is Europa
Een Nederlandstalig bordspel dat Martijn (eigenaar en beslisser) ontwerpt met AI-auteurs en -reviewers (Claude, ChatGPT/Codex, Gemini). Spelopzet: 4 spelers, 5 generaties, ongeveer 4 uur. Per generatie 5 biedrondes met per beurt een hoofdactie en een gridactie, gevolgd door een statusfase met 9 stappen. Familiebord met sporen G, T, D en I, een gemeenschapspot, vijf facties, Deep Space met vloten en drie lagen (Dokring, laag 2, laag 3), missiekaarten, Incentives, wetten en het Noodprotocol. Doel: eerst een speelbare digitale versie in de browser (besluit 9-11-2026), daarna een fysiek prototype.

## Waar staat wat
- GitHub `martijnungerer-dot/Europa` (privé), standaardbranch `main`.
- `regels/`: leidend voor de spelregels (hoofdstukken 01 t/m 19 plus bijlagen A–D).
- `data/`: leidend voor de kaartinhoud (CSV's met vaste ID's).
- `ontwerp/`: voorstellen, audits en rekenmodellen. Een voorstel is geen besluit.
- `BESLUITEN.md`: logboek van besluiten, nieuwste bovenaan. Daar staan ook de "Openstaande voorstellen".
- `digitaal/ROADMAP.md`: plan voor de digitale versie in fasen 0–7.
- `WERKAFSPRAKEN.md`: de werkwijze; lees dit als eerste. `CLAUDE.md`, `AGENTS.md` en `GEMINI.md` zijn korte instructies per AI.
- `export/` is een Word-archief en nooit leidend.
- Airtable-base "Europa — Testpartij" (`app5Sgf7yOaYxfD6p`): tabellen Taken, Open procedures, Mijlpalen, Goede ideeën en Componenten. GitHub is leidend voor de inhoud, Airtable voor taken en voortgang.

## Werkafspraken in het kort
- Alles in het Nederlands: bestanden, commits en pull requests.
- Nooit committen of pushen naar `main`; werk op een branch met prefix `claude/`. Nooit `--no-verify`.
- Eén taak, één pull request. Elke PR bevat: wat er verandert en waarom, welke paragrafen of data het raakt, open vragen voor Martijn en de link naar de Airtable-taak.
- ID's in `data/` veranderen nooit; namen mogen wel veranderen.
- Nieuwe ideeën niet in het ontwerp verwerken, maar voorstellen voor Airtable-tabel "Goede ideeën".
- Claude mag ontwerpvoorstellen in de sporen Prototype en Digitaal zelf oppakken als voorstel in `ontwerp/`. Wijzigingen in `regels/` en `data/` alleen na akkoord van Martijn (akkoord in chat telt, noteer "goedgekeurd via chat").
- Review: Codex reviewt PR's (na `@codex review` in een comment), maximaal twee rondes. Gemini reviewt alleen handmatig via een zelfstandig reviewpakket.
- Merge: sinds besluit 15-12-2026 mag Claude een eigen PR mergen als Martijn de inhoudelijke keuzes heeft gemaakt en de Codex-review geen open bevindingen meer heeft. Anders merget alleen Martijn.
- Na het openen van een PR: Airtable-taak op "Wacht op Martijn", "Bijgewerkt door" invullen, overdrachtsnotitie onderaan toevoegen (nooit bestaande tekst overschrijven of inkorten).
- Vraag Martijn gerichte keuzes met een aanbeveling, zodat "ok" volstaat. Geen open ontwerpvragen.
- Voorstellen zijn pas besluiten na akkoord van Martijn. TESTBASELINE betekent: werkende waarde die in de playtest of simulatie wordt bijgesteld.

## Stand van zaken (15-12-2026)
Verwerkt in `regels/`/`data/` (als TESTBASELINE of besluit): beurtvolgorde en Incentives (ze vervallen niet), ketenvolgorde, terugtocht, populatie-timing, puntentelling en eindtelling (VP-bronnen), hemellichamen-decks, Noodprotocol (9 keuzes volgens advies), Safe Haven-verval en -afkoop, factietags, kaartdata-restpunten (gedeeld missiechassis `MC-standaard`, activeringsprijs P-tegels; PR 36), opruiming van achterhaalde open punten en tests in `regels/18` de Incentivebonus uit de bank (PR 35) en de afbakening van factiegebonden verval (PR 37). Werkbaar skelet uit PR 33 (TESTBASELINE): eventdeck dat meegroeit van ±14 naar ±23 geld per generatie (drie fasedecks plus 4 Corporatiekaarten, `data/eventkaarten.csv`), vijf familieborden met startbonus en één eenmalig effect (`data/familieborden.csv`), zes missiekaarten zonder herhaling, gewonnen factie-Acties als open hoofdactie in de volgende biedfase, digitaal dicht bieden met gelijktijdig onthullen en een bedenktijd, en openbaar betalen, geheim bieden (bedrag openbaar, factie geheim; ook fysiek).

Open:

- Restpunten uit PR 33: bordlay-out van de familieborden (fysieke voorraden, gebruiksmarkeringen, capaciteit); §5 stap 7b noemt "daartoe bevoegde factie-acties" voor collectieve aanschaf, maar geen factie heeft zo'n Actie; eventdeck, hemellichamen en familieborden meten in playtest en simulatie (vooral de dekking van het eventdeck bij tafels die veel investeren).
- Eventkaarten: grotere verhalen en effecten schrijven, passend bij de schuivende ontwikkelingslijn (besluit 24-12-2026, §14).
- Personen en ketencomponenten (Bijlage D).
- Airtable bijwerken voor de laatste fase.
- Een volgende fase richting regelmotor en browserversie.

Geparkeerd: familieschepen, telgen, de verborgen factie-actie als hoofdactie.

Nog niet definitief: de vorm van biedkoker, biedteller en waardefiches voor het fysieke prototype.

## Belangrijkste ontwerpdoelen
- Winnende eindscore ongeveer 30–40 VP; missies ongeveer een derde ervan.
- Meerdere winnende tactieken: op het bord, via politiek en via het Deep Space-grid. Per definitie spannend.
- Het tekort in de pot (±1–3 geld) is bewust: het dwingt samenwerking af.
- Alle getallen zijn aannames tot de Monte Carlo-simulatie (ROADMAP fase 6).

## Eerste stappen in een nieuwe sessie
1. Lees `WERKAFSPRAKEN.md`, daarna `BESLUITEN.md` (bovenste blokken) en `regels/18`.
2. Vraag Martijn welke taak hij wil, of pak een taak uit Airtable waarvoor jij de uitvoerder bent, met de hoogste prioriteit en zonder blokkade.
3. Werk op een nieuwe `claude/`-branch en open een PR.
