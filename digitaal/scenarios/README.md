# Tien scenario's voor het bord

Tien uitgewerkte speelsituaties om samen het digitale bord op te zetten. Links staat per stap wat er gebeurt, de regels, de hele kaarten en wat het bord moet laten zien. Rechts draait het echte speelbare bord (`digitaal/bord`) in die stand, op de regelmotor (`digitaal/motor`).

| Commando | Doet |
|---|---|
| `npm ci` | installeren |
| `npm run dev` | de pagina openen tijdens het werken |
| `npm run controle` | typecontrole, tests en bouwen naar `dist/` |

- `src/scenarios.ts`: de tien scenario's, met beginstand, stappen en teksten.
- `src/basis.ts`: zet een stand klaar en speelt een stap na.
- `src/main.tsx`, `src/pagina.css`: de pagina. `src/antwoorden.ts`: Klopt, Anders en opmerkingen.
- `public/kaarten/`: beelden van de kaarten die in beeld komen. Het zijn plaatjes: verandert een kaart in `data/`, vervang dan ook het beeld.

De regelmotor speelt elke stap echt, ook de invloedskaarten. Alleen de beginstand van elk scenario is met de hand gezet.

De teksten onder "Wat het bord moet laten zien" zijn voorstellen, geen besluiten.
