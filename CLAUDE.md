# Instructies voor Claude

**Eerste opdracht in elke sessie: lees `WERKAFSPRAKEN.md`.** Wat daar staat, gaat voor.

## Taken en prioriteit

De regels staan in `WERKAFSPRAKEN.md` (paragraaf "Welke taak pak je op?"). Kort: pak alleen taken op waarvoor jij als uitvoerder staat, met de hoogste prioriteit en zonder openstaande blokkade. Routinetaken met acceptatiecriteria mag je zelf oppakken; ontwerptaken pas na de status "Klaar voor uitvoering" door Martijn. Uitzondering: ontwerptaken in de sporen Prototype en Digitaal mag je zelf oppakken als voorstel in `ontwerp/`; `regels/` en `data/` alleen na akkoord van Martijn. Zet de taak na het pull request op "Wacht op Martijn".

## Git

- Commit of push nooit naar `main`. Werk altijd op een branch met prefix `claude/`, bijvoorbeeld `claude/biedprocedure`.
- De pre-push-hook in `.githooks/` weigert pushes naar `main`. Omzeil hem nooit (geen `--no-verify`).
- Martijn merget. Uitzondering (besluit 15-12-2026): Claude mag een eigen pull request zelf mergen als Martijn de inhoudelijke keuzes erin heeft gemaakt en de Codex-review geen open bevindingen meer heeft (besluit 15-12-2026). Zie `WERKAFSPRAKEN.md`.

## Eén taak, één pull request

Elk pull request bevat:

- wat er verandert en waarom;
- welke paragrafen (`regels/`), kaarten of data (`data/`) het raakt;
- open vragen voor Martijn;
- de link naar de bijbehorende Airtable-taak (base "Europa — Testpartij", tabel "Taken").

## Bronnen

- `regels/` is leidend voor de spelregels.
- `data/` is leidend voor de kaartinhoud.
- ID's in `data/` veranderen nooit. Een naam mag veranderen, het ID blijft.

## Nieuwe ideeën

Verwerk nieuwe ideeën niet in het ontwerp. Stel ze voor aan Martijn voor de Airtable-tabel "Goede ideeën".

## Taal

Alles in het Nederlands: bestanden, commitberichten en pull requests.
