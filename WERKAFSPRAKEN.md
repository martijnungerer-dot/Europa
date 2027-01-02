# Werkafspraken

Deze afspraken gelden voor iedereen die aan Europa werkt: Martijn, Claude, ChatGPT en Gemini. AI-assistenten lezen dit bestand aan het begin van elke sessie.

## Rollen

| Rol | Wie | Wat |
| --- | --- | --- |
| **Eigenaar en beslisser** | Martijn | Bepaalt wat er gebeurt en keurt elke wijziging goed of af |
| **Auteur** | Claude of ChatGPT, per taak één | Schrijft het voorstel als pull request |
| **Reviewer** | De andere auteur (Claude of ChatGPT); Gemini handmatig via een reviewpakket | Controleert voorstellen op fouten, tegenstrijdigheden en gevolgen elders |

## De gouden regel

**Niemand schrijft rechtstreeks op `main`.** Elke wijziging loopt via een branch en een pull request. Martijn merget, met één uitzondering: Claude mag een eigen pull request zelf mergen als Martijn de inhoudelijke keuzes erin heeft gemaakt en de Codex-review geen open bevindingen meer heeft (besluit 15-12-2026).

## Werkwijze per taak

1. **Begin bij Airtable.** Lees de taak, de status, de acceptatiecriteria en de overdrachtsnotitie. Werk alleen aan taken waar jij als uitvoerder staat en die voldoen aan [Welke taak pak je op?](#welke-taak-pak-je-op).
2. **Maak een branch** met een herkenbare naam: `claude/biedprocedure`, `chatgpt/eventdeck`, `martijn/paragraaf-6`.
3. **Wijzig alleen wat de taak vraagt.** Geen ongevraagde herschrijvingen van andere paragrafen.
4. **Open een pull request** met:
   - wat er verandert en waarom;
   - welke paragrafen, kaarten of data het raakt;
   - welke open vragen er voor Martijn zijn;
   - de link naar de Airtable-taak.
5. **Werk Airtable bij:** zet de status na het openen van het pull request op "Wacht op Martijn", vul "Bijgewerkt door" in en voeg een korte overdrachtsnotitie toe. Het formuleveld "Wacht op Martijn" toont alles wat Martijns actie vraagt (een pull request om te beoordelen of een ontwerptaak om goed te keuren).

## Welke taak pak je op?

**Velden in de tabel Taken**

- **Prioriteit** (P1 = eerst, P3 = later): alleen Martijn bepaalt of bevestigt de prioriteit. De kolom "Volgorde" heeft geen betekenis voor prioriteit.
- **Soort:** *Routine* voert een genomen besluit uit of onderhoudt de werkomgeving. *Ontwerp* verandert het spel (regels, balans, mechanieken, kaartwaarden).
- **Geblokkeerd door / Blokkeert:** taken die eerst klaar moeten zijn voordat een taak kan worden opgepakt.
- **Acceptatiecriteria:** 2 tot 4 controleerbare punten die zeggen wanneer de taak klaar is. Een AI mag een voorstel doen; Martijn bevestigt.
- **Status "Klaar voor uitvoering":** Martijn geeft hiermee een taak vrij voor uitvoering.

**Regels**

1. **Prioriteit.** Een AI pakt alleen taken op met de hoogste prioriteit en zonder openstaande blokkade.
2. **Beslissingsmatrix.**
   - *Routine*: een AI mag de taak zelf oppakken als er acceptatiecriteria zijn.
   - *Ontwerp*: pas oppakken na de status "Klaar voor uitvoering" door Martijn.
   - *Uitzondering voor Claude (besluit 10-11-2026):* Claude mag ontwerptaken in de sporen Prototype en Digitaal zelf oppakken en uitwerken **als voorstel in `ontwerp/`**, zonder vrijgave per taak. Wijzigingen in `regels/` en `data/` alleen na akkoord van Martijn. Martijn kiest wat in het spel komt.
   - Nieuwe ideeën gaan alleen naar de tabel "Goede ideeën".
   - Mergen blijft bij Martijn, behalve de uitzondering onder [De gouden regel](#de-gouden-regel).
3. **Escalatie.** Raakt een routinetaak onderweg aan het ontwerp, stop dan en leg het voor aan Martijn.
4. **Goedkeuren via chat is geldig.** Zegt Martijn in een gesprek "pak X op" of "akkoord", dan zet de AI dat in Airtable met de notitie "goedgekeurd via chat".
5. **Overdracht.** Lees het record vlak voor het schrijven opnieuw en voeg je notitie onderaan toe, met datum en naam. Overschrijf of kort nooit bestaande tekst in. (Aanleiding: op 6-10-2026 overschreef een update een eerdere notitie.)

## Inhoudelijke regels

- **Voorstellen zijn geen besluiten.** Pas na een merge wordt iets leidend. Besluiten komen in `BESLUITEN.md`.
- **Niets stilletjes verwijderen.** Vervalt een regel of kaart, noem dat expliciet in het pull request.
- **Nieuwe ideeën gaan naar Airtable, tabel "Goede ideeën"**, niet direct het ontwerp in.
- **ID's in `data/` veranderen nooit.** Een kaart mag van naam veranderen; het ID blijft.
- **Leeswijzer-labels uit v22 blijven in gebruik:** GEWIJZIGD, TESTBASELINE, OPEN, GEPARKEERD.
- **Het Word-archief in `export/` is nooit leidend.**
- **Infrastructuur is gemeengoed** (§9). Een infrastructuurtegel ligt in de kolonie en nooit bij een familie, ook niet in een ontwerp of op een scherm. Wat een familie er koopt, is van haar: upgradekaarten, enginekaarten en technologiefiches (§10).
- **Regels staan op één plek.** `CLAUDE.md`, `AGENTS.md` en `GEMINI.md` verwijzen naar dit bestand en herhalen de regels niet, op hooguit een korte samenvatting na. Zeggen ze iets anders dan dit bestand, werk ze dan bij.

## Kruisreview

Elke pull request wordt gereviewd door een andere AI dan de auteur.

- **Verplicht** bij pull requests die `regels/` of `data/` wijzigen, bij ontwerptaken en bij code. **Optioneel** bij routinewerk aan de werkwijze.
- **Automatisch:** Codex reviewt pull requests van Claude: automatisch als dat in de Codex-instellingen aanstaat, en anders na het commentaar `@codex review`, dat de auteur na het openen plaatst. Is Codex de auteur, dan reviewt Claude. Een pull request die nog niet gereviewd moet worden, wordt als concept geopend.
- **Gemini** reviewt alleen handmatig: bij grote ontwerpstukken maakt Claude een zelfstandig reviewpakket dat Martijn in Gemini plakt (besluit 10-11-2026).
- De reviewer plaatst zijn bevindingen in het pull request: botsingen met andere paragrafen, verdwenen tekst, gewijzigde ID's, fouten in code of tests en afwijkingen van de werkafspraken.
- De reviewer signaleert ontwerpkeuzes maar beoordeelt ze niet; dat is aan Martijn.
- **De auteur verwerkt:** elke bevinding wordt verwerkt of met een reden beantwoord. Hooguit 2 rondes review en verwerking; daarna zet de auteur de taak op "Wacht op Martijn".
- Martijn merget; Claude alleen onder de uitzondering bij [De gouden regel](#de-gouden-regel).

Zie ook `digitaal/ROADMAP.md` (workflow).

## Taal

Alles in het Nederlands: regels, data, pull requests en commitberichten.
