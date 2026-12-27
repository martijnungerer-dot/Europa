# Speelbaar bord

Eerste speelbare versie van Europa: het goedgekeurde bord met twee schermen (`ontwerp/digitaal-bord/tweeschermen/`), aangesloten op de regelmotor in [`../motor/`](../motor/README.md). Je speelt met 3 tot 5 families aan één scherm.

## Gebruiken

```
npm ci
npm run dev        # lokaal spelen, ververst bij elke wijziging
npm run build      # maakt dist/index.html: één bestand, werkt ook zonder internet
npm run controle   # typecheck, tests en build
```

Een partij wordt in de browser bewaard. Op het startscherm kun je verder spelen.

## Terugnemen

Besluit van Martijn (28-12-2026): je mag alle acties terugnemen tot je op Volgende drukt, behalve als je nieuwe informatie hebt gekregen. Wat telt als nieuwe informatie, is een uitwerking van Claude:

- een getrokken of omgedraaide kaart, ook de nieuwe kaart die op de ontwikkelingslijn komt als je koopt of afkoopt;
- een ontdekking op het grid;
- iets wat door loting wordt bepaald;
- een onthuld bod;
- een keuze die een andere familie door jouw actie maakt.

Vanaf dat moment kun je niet verder terug. Wat je daarna doet, kun je wel weer terugnemen. Moet je buiten je eigen beurt kiezen, dan staat je keuze pas vast na Volgende.

## Wat nog niet werkt

- Alles wat de motor nog niet kan (zie zijn README), zoals wetten, invloedskaarten en ruilen op een Safe Haven. Het bord doet nooit alsof: een effect dat ontbreekt, staat in het logboek.
- Bij een Incentive kies je de inzet en de families nog niet zelf: het is altijd 1 geld, voor iedereen.
- De nieuwe art. De repo is openbaar; die beelden komen erin na akkoord van Martijn.
- Op afstand spelen, computertegenstanders en een indeling voor telefoons. Het bord is bedoeld voor een scherm van minstens 1080 punten breed.

De speler ziet deze lijst op het startscherm en in de Speelhulp (`NOG_NIET` in `src/Begin.tsx`).

De donkere stijl volgt het voorstel in kaartstijl. Martijn heeft nog niet besloten of die het gewone bord vervangt.

## Opbouw

| Bestand | Wat het doet |
|---|---|
| `src/verloop.ts` | Beurten, terugnemen, Volgende, scherm afdekken en bewaren. Zonder scherm te testen. |
| `src/teksten.ts` | Elke zet en elk antwoord in gewone taal |
| `src/spel.ts` | Leest `data/` in en legt iconen en kleuren vast |
| `src/App.tsx` | Het geheel: bovenbalk, twee schermen, nieuws, logboek en uitslag |
| `src/Kolonie.tsx`, `src/Ruimte.tsx` | De twee schermen |
| `src/Venster.tsx`, `src/Vraag.tsx` | Wat je met een onderdeel kunt doen, en de vragen van de motor |

Het bord kent zelf geen spelregels. Wat mag, wat iets kost en waarom iets niet kan, komt uit de motor.
