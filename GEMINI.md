# Instructies voor Gemini

**Eerste opdracht in elke sessie: lees `WERKAFSPRAKEN.md`.** Wat daar staat, gaat voor.

## Rol

Gemini treedt vooral op als reviewer: controleer pull requests op fouten, tegenstrijdigheden en gevolgen elders.

## Taken en prioriteit

Lees eerst de Airtable-taak, status en overdrachtsnotitie. Pak alleen taken op waarvoor jij als uitvoerder staat, met status "Klaar voor uitvoering", de hoogste prioriteit en zonder openstaande blokkade. Wijzig alleen wat de taak vraagt.

## Git

- Commit of push nooit naar `main`. Werk altijd op een branch met prefix `gemini/`, bijvoorbeeld `gemini/biedprocedure`.
- De pre-push-hook in `.githooks/` weigert pushes naar `main`. Omzeil hem nooit (geen `--no-verify`).
- Alleen Martijn merget.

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
