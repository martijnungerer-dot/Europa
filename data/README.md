# Data

Alle concrete spelinhoud als CSV-bestanden. Dit is **één bron voor twee doelen**:

1. **Het fysieke prototype:** kaartsjablonen worden automatisch gevuld vanuit deze bestanden. Pas je een prijs aan, dan print je opnieuw zonder iets opnieuw te ontwerpen.
2. **De digitale versie:** de game leest dezelfde bestanden. Een kaart bestaat dus maar op één plek.

## Bestanden

| Bestand | Inhoud | Bron in v22 |
| --- | --- | --- |
| `ontwikkelingskaarten.csv` | 51 personen in 8 categorieën | Bijlage C |
| `infrastructuur.csv` | 23 infrastructuurtegels, level 1 tot 4 | Bijlage A |
| `missiekaarten.csv` | 6 missiekaarten met versnellers | Bijlage B |
| `wetkaarten.csv` | 11 wetkaarten (alleen naam en thema; de volledige tekst staat in `regels/19-permanente-wetten.md`) | §19.2 |
| `facties.csv` | 5 facties met hun sporen | §7 |
| `hemellichamen.csv` | 37 kaarten: Dokring (5), laag 2 (20), laag 3 (12), met Safe Havens en non-kaarten | §11 |
| `eventkaarten.csv` | 38 kaarten: Fase I (12), Fase II (12), Fase III (10) en Corporatie (4) | §14 |
| `familieborden.csv` | 5 familieborden met startbonus en eenmalig effect | §4 |

## Regels voor deze map

- **Elk record heeft een vast ID** (`OK-`, `IN-`, `MI-`, `WK-`, `FA-`, voor hemellichamen `HD-`, `H2-`, `H3-`, `S2-`, `S3-`, `N2-`, `N3-`, voor eventkaarten `EV1-`, `EV2-`, `EV3-`, `EC-` en voor familieborden `FB-`). Dat ID verandert nooit, ook niet als de naam verandert.
- **Kolom `status`:** `concept-v22` voor alles wat uit v22 komt. Later: `test`, `definitief`, `vervallen`.
- **Kolom `afkoop`** (ontwikkelingskaarten, sinds 10-11-2026): afkoopprijs → bonus, zoals in Bijlage C.
- **Kolom `factie`** (ontwikkelingskaarten en infrastructuur, sinds 15-12-2026): de factietag, als ID uit `facties.csv`, of leeg. Een kaart of tegel met een tag hoort thematisch bij die factie. Gebruik: bij factiegebonden verval van een Safe Haven werkt alles met die tag de volgende generatie 1 minder goed voor de geraakte spelers (`ontwerp/voorstel-hemellichamen-decks.md`, paragraaf 8). Niet elke kaart heeft een tag.
- **Effecten staan nu nog als tekst.** Voor de digitale versie worden ze later omgezet naar een gestructureerde vorm die een computer kan uitvoeren. Dat gebeurt per kaart, als aparte taak.
- **Airtable houdt de voortgang bij** (status, nodig voor test, tijd besteed). De inhoud van een kaart staat hier.
