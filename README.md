# Europa

Een strategisch bordspel over families op een ijsmaankolonie van Jupiter, ontworpen door Martijn. Het spel wordt eerst als speelbare computerversie gebouwd en getest; daarna volgt een fysiek prototype.

## Hoe dit project is ingericht

| Waar | Wat | Leidend voor |
| --- | --- | --- |
| **GitHub** (deze repository) | Spelregels, kaartdata, ontwerpbestanden, besluiten | De inhoud van het spel |
| **Airtable** (base "Europa — Testpartij") | Taken, status, mijlpalen, wie wat doet, goede ideeën | Wat er moet gebeuren |

Elke taak in Airtable verwijst naar het bestand of het pull request in GitHub waar het werk gebeurt.

## Mappen

| Map | Inhoud |
| --- | --- |
| `regels/` | De spelregels, één bestand per paragraaf van het leidende document. Dit is de leidende regeltekst. |
| `data/` | Kaarten, tegels, facties en wetten als CSV. Eén bron voor het printen van prototypes én voor de digitale versie. Zie `data/README.md`. |
| `ontwerp/` | Uitwerkingen van onderdelen, zoals de biedprocedure en de biedkoker. |
| `digitaal/` | De computerversie: regelmotor, speelbaar bord, logboek en plan. Zie `digitaal/README.md`. |
| `export/` | Momentopnamen, zoals het archief van v22 als Word-bestand. Nooit leidend. |
| `BESLUITEN.md` | Logboek van ontwerpbesluiten: wat, wanneer, waarom. |
| `WERKAFSPRAKEN.md` | Hoe Martijn, Claude, ChatGPT en Gemini samenwerken. **Lees dit eerst.** |

## Eenmalige instelling na clonen

Deze repository bevat een pre-push-hook (`.githooks/pre-push`) die elke push naar `main` weigert. Git gebruikt die hook pas nadat je dit eenmalig in de map van de clone uitvoert:

```
git config core.hooksPath .githooks
```

## Status

- Basis: leidend document v22 (9 september 2026), omgezet naar deze repository op 4 oktober 2026.
- Huidige fase: toewerken naar een eerste speelbare digitale versie, waarmee testpartijen met 4 spelers worden gespeeld (besluit 9-11-2026, zie `BESLUITEN.md` en `digitaal/README.md`). Het fysieke prototype volgt later.
- De regelmotor en een eerste speelbaar bord staan in `digitaal/`. De actuele stand en het lopende werk staan in `PROJECT-CONTEXT.md`.
