# Europa: projectcontext

Gebruik dit als projectinstructie of eerste bericht in een nieuw Claude-project. De repo is altijd leidend; dit document is een samenvatting per 29-12-2026.

## Wat is Europa
Een Nederlandstalig bordspel dat Martijn (eigenaar en beslisser) ontwerpt met AI-auteurs en -reviewers (Claude, ChatGPT/Codex, Gemini). Spelopzet: 4 spelers, 5 generaties, ongeveer 4 uur. Per generatie 5 biedrondes met per beurt een hoofdactie en een gridactie, gevolgd door een statusfase met 9 stappen. Familiebord met sporen G, T, D en I, een gemeenschapspot, vijf facties, Deep Space met vloten en drie lagen (Dokring, laag 2, laag 3), missiekaarten, Incentives, wetten en het Noodprotocol. Doel: eerst een speelbare digitale versie in de browser (besluit 9-11-2026), daarna een fysiek prototype.

## Waar staat wat
- GitHub `martijnungerer-dot/Europa` (openbaar: zet er geen sleutels, privégegevens of niet-goedgekeurde art in), standaardbranch `main`.
- `regels/`: leidend voor de spelregels (hoofdstukken 01 t/m 19 plus bijlagen A–D).
- `data/`: leidend voor de kaartinhoud (CSV's met vaste ID's).
- `ontwerp/`: voorstellen, audits en rekenmodellen. Een voorstel is geen besluit.
- `BESLUITEN.md`: logboek van besluiten, nieuwste bovenaan. Daar staan ook de "Openstaande voorstellen".
- `digitaal/`: de regelmotor (`motor/`), het speelbare bord (`bord/`) en het logboek voor Airtable (`logboek/`). `digitaal/ROADMAP.md` is het plan in fasen 0–7.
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

## Stand van zaken (29-12-2026)
Op `main`:

- **Regels en data:** alles wat Martijn tot en met 29-12-2026 koos, behalve de open pull requests hieronder. Elk besluit staat met datum in `BESLUITEN.md`. Nieuw op 29-12: de 24 invloedskaarten (PR 96) en elf regelvragen van het speelbare bord (PR 81).
- **Regelmotor** (`digitaal/motor/`): speelt een volledige partij. Wat nog ontbreekt en welke regelvragen een voorlopige keuze van Claude hebben, staat in de README daar.
- **Speelbaar bord** (`digitaal/bord/`, PR 81): 3 tot 5 families aan één scherm. De indeling blijft die van het goedgekeurde bord tot Martijn een nieuwe kiest. De donkere kaartstijl is een voorstel. De art in `ontwerp/digitaal-bord/kaartstijl/` mag openbaar (akkoord Martijn, 28-12-2026).
- **Logboek** (`digitaal/logboek/`, PR 98): alle acties van een partij als CSV. Automatisch versturen naar Airtable is niet met het echte Airtable getest.

PR 96 en 98 en het laatste deel van PR 81 zijn samengevoegd zonder Codex-review. Die volgt in de gezamenlijke ronde (Martijn, 28-12-2026).

Open pull requests:

- **PR 101, wetten op de tijdlijn:** wacht op de wetkaarten en twee korte vragen. `main`, de motor en het bord werken nog met de wetagenda en de stemming in de statusfase.
- **PR 100, sporen via infrastructuur:** voorstel; Martijn loopt de vernieuwde kaarten en tegels na.
- **PR 99, tien scenario's voor het bord:** concept; wacht op zijn antwoorden.
- **PR 97, online spelen met Supabase:** concept; wacht op review.

Open:

- Nog te verwerken in regels, motor en bord: 6 open ontwikkelingskaarten in plaats van 9, met korting op de laatste 3 (besluit Martijn, 29-12-2026).
- Indeling van het digitale bord.
- Vanaf welk moment het voordeel van de Corporatie geldt (voorlopige keuze van Claude, zie de motor-README).
- Eventdeck, hemellichamen en familieborden meten in playtest en simulatie.
- Namen van de rustige eventkaarten; personen en ketencomponenten (Bijlage D).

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
