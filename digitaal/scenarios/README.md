# Tien scenario's voor het bord

Tien uitgewerkte speelsituaties om samen het digitale bord op te zetten. Links staat per stap wat er gebeurt, de regels, de hele kaarten en wat het bord moet laten zien. Rechts draait het echte speelbare 3D-bord (`digitaal/bord`) in die stand, op de regelmotor (`digitaal/motor`).

| Commando | Doet |
|---|---|
| `npm ci` | installeren |
| `npm run dev` | de pagina openen tijdens het werken |
| `npm run controle` | typecontrole, tests en bouwen naar `dist/` |

- `src/scenarios/`: de tien scenario's, elk een eigen bestand met beginstand, stappen en teksten. `src/scenarios.ts` zet ze bij elkaar en speelt ze na.
- `src/basis.ts`: zet een stand klaar. `src/soort.ts`: hoe een scenario eruitziet en hulp bij het spelen van een stap.
- `src/main.tsx`, `src/pagina.css`: de pagina. `src/antwoorden.ts`: Klopt, Anders en opmerkingen.
- `bord.html`, `src/bord.tsx`: het 3D-bord in een eigen kader op de pagina. `src/plek.ts`: wat de pagina en het bord aan elkaar doorgeven.
- `public/kaarten/`: beelden van de kaarten die in beeld komen, gekopieerd uit `ontwerp/digitaal-bord/kaartstijl/`. De test meldt het als een beeld daar is veranderd.

De bouw geeft twee bestanden: `dist/index.html` en `dist/bord.html`. Het bord is 32,7 MB; de grens voor een bestand op de online pagina is 33,5 MB. `vite.config.ts` laat daarom de beelden weg die alleen het gewone bord gebruikt.

De regelmotor speelt elke stap echt, ook de invloedskaarten. Alleen de beginstand van elk scenario is met de hand gezet.

De teksten onder "Wat het bord moet laten zien" zijn voorstellen, geen besluiten.
