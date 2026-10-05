# Digitale versie

Doel: een speelbare computerversie van Europa.

## Uitgangspunten

- **Datagedreven.** De game leest kaarten, tegels, facties en wetten uit `data/`. Er staat geen spelinhoud in de code zelf.
- **Regels als bron.** De spellogica volgt `regels/`. Verandert een regel, dan verandert eerst de regeltekst (via een pull request), daarna de code.
- **Eigen spoor.** De digitale versie is een apart traject naast het fysieke prototype. Het mag de eerste testpartij met 4 spelers niet vertragen.

## Voorgestelde volgorde (nog niet besloten)

1. **Data compleet en gestructureerd.** Alle kaarten in `data/`, effecten stap voor stap omgezet naar een vorm die een computer kan uitvoeren.
2. **Een eenvoudige simulator.** Geen mooie game, maar een programma dat een generatie kan doorrekenen. Nuttig om de economie en balans te testen, ook voor het bordspel.
3. **Een speelbare versie.** Interface, spelers, eventueel computertegenstanders.

## Nog te kiezen

- Platform: in de browser, op de computer of op de telefoon.
- Programmeertaal en eventuele game-engine.

Deze keuzes worden pas gemaakt als de regels voor de eerste testpartij stabiel zijn.
