# Instructies voor Claude

**Eerste opdracht in elke sessie: lees `WERKAFSPRAKEN.md`.** Wat daar staat, gaat voor.

## Git

- Commit of push nooit naar `main`. Werk altijd op een branch met prefix `claude/`, bijvoorbeeld `claude/biedprocedure`.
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
