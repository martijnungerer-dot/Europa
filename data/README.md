# Data

Alle concrete spelinhoud als CSV-bestanden. Dit is **één bron voor twee doelen**:

1. **Het fysieke prototype:** kaartsjablonen worden automatisch gevuld vanuit deze bestanden. Pas je een prijs aan, dan print je opnieuw zonder iets opnieuw te ontwerpen.
2. **De digitale versie:** de game leest dezelfde bestanden. Een kaart bestaat dus maar op één plek.

## Bestanden

| Bestand | Inhoud | Bron in v22 |
| --- | --- | --- |
| `ontwikkelingskaarten.csv` | 56 personen in 8 categorieën | Bijlage C |
| `infrastructuur.csv` | 28 infrastructuurtegels, level 1 tot 4 | Bijlage A |
| `tegelteksten.csv` | de korte teksten die op de tegel zelf passen (68 x 44 mm), per tegel en per onderdeel (sinds 31-12-2026); bij verschil gaat `infrastructuur.csv` voor | Bijlage A |
| `missiekaarten.csv` | 8 missiekaarten met versnellers | Bijlage B |
| `missiechassis.csv` | 1 gedeeld missiechassis (`MC-standaard`): bijdragevakjes, VP en prijs per positie, legitimiteit, barometer, versnellers en geldbestemming | Bijlage B, §8 |
| `wetkaarten.csv` | 11 wetkaarten (alleen naam en thema; de volledige tekst staat in `regels/19-permanente-wetten.md`) | §19.4 |
| `wetvarianten.csv` | 33 varianten, drie per wetkaart: de korte kaarttekst, de stembonus en het geld naar de pot (sinds 29-12-2026) | §19.4 |
| `facties.csv` | 5 facties met hun sporen | §7 |
| `hemellichamen.csv` | 37 kaarten: Dokring (5), laag 2 (20), laag 3 (12), met Safe Havens en non-kaarten; plus 4 kaarten Uitgeputte sector (`U2-01`, `U2-02`, `U3-01`, `U3-02`, soort `wetkaart-extra`) die pas in het deck komen als wetkaart 11, variant Volledige robotisering, geldt | §11, §19 |
| `eventkaarten.csv` | 38 kaarten: Fase I (12), Fase II (12), Fase III (10) en Corporatie (4) | §14 |
| `invloedskaarten.csv` | 24 invloedskaarten, elk 2 keer in de stapel: een middel, een bordeffect en een grideffect | §14 |
| `invloedseffecten.csv` | 35 effecten op de invloedskaarten: 23 bord en 12 grid, waarvan 9 topeffecten | §14 |
| `generatieschip.csv` | 8 onderdelen van het generatieschip, twee per spoor, met een sfeertekst (sinds 31-12-2026) | §9 |
| `familieborden.csv` | 5 familieborden met startbonus en eenmalig effect | §4 |

## Regels voor deze map

- **Elk record heeft een vast ID** (`OK-`, `IN-`, `MI-`, `MC-`, `WK-`, `FA-`, voor hemellichamen `HD-`, `H2-`, `H3-`, `S2-`, `S3-`, `N2-`, `N3-`, `U2-`, `U3-`, voor eventkaarten `EV1-`, `EV2-`, `EV3-`, `EC-`, voor familieborden `FB-`, voor invloedskaarten `IK-` en voor hun effecten `IE-`, voor het generatieschip `GS-`). Een variant van een wet heeft het ID van de wet met `-L`, `-M` of `-R`. Dat ID verandert nooit, ook niet als de naam verandert.
- **Kolommen `waarde` en `materialen`** (eventkaarten): het geld en de materialen die de kaart aan de gemeenschapspot geeft (sinds 31-12-2026; eerder was `waarde` alles in geld).
- **Kolom `links`** (hemellichamen): de bonussen waaruit je bij aankomst kiest, gescheiden door ` / `; een `+` binnen een bonus betekent dat je beide krijgt. Na `; bonus: ` staat de onderste balk (alleen laag 3) (§11).
- **Kolommen `vp` en `vp_bezit`** (hemellichamen): `vp` krijg je bij je eerste inname, `vp_bezit` in elke volgende generatie dat je het hemellichaam bezet houdt (§11).
- **Kolom `rechts`** (hemellichamen): de potwaarde, in geld of in materialen, bijvoorbeeld `2 geld` of `1 materiaal`.
- **Kolom `status`:** `concept-v22` voor alles wat uit v22 komt. Later: `test`, `definitief`, `vervallen`.
- **Kolom `afkoop`** (ontwikkelingskaarten): afkoopprijs → opbrengst, zoals in Bijlage C (sinds 31-12-2026): `2 → niets`, een stap op een spoor (`5 → 1 T-token`), een middel (`4 → 2 materialen`) of een klein effect in woorden.
- **Kolommen `ontw_token` en `upgrade_prijs`** (infrastructuur, sinds 31-12-2026): de spoorstappen voor de koper (`2 Geld + 1 Tech`, of `1 Tech, Deep Space of Geld naar keuze`) en de prijs van de upgrade: altijd `1 P`, vanaf level 2 met geld erbij (`1 P + 7 geld`).
- **Kolommen `bijnaam`, `zoekt`, `verval_soort` en `verval`** (ontwikkelingskaarten, sinds 24-12-2026): wat er gebeurt als het personage van plek 6 van de ontwikkelingslijn valt (§14). `zoekt` is wie bezoek krijgt; `verval_soort` is `kost`, `geeft` of `bijzonder` (raakt geen familie op een spoor). Bij `zoekt` met "kiest" kiest die familie alleen waar het personage of schip komt te liggen. `geeft` is groen verval, de andere twee zijn rood. De kolom `kant` (`rat` of `held`) is op 27-12-2026 vervallen. De kolom `effect` bevat alleen nog wat je krijgt als je de kaart koopt.
- **Kolom `afkoop`** (hemellichamen): leeg sinds 28-12-2026. Safe Havens kunnen niet meer worden afgekocht (§11).
- **Kolom `factie`** (ontwikkelingskaarten en infrastructuur, sinds 15-12-2026): de factietag, als ID uit `facties.csv`, of leeg. Een kaart of tegel met een tag hoort thematisch bij die factie. Het gebruik bij factiegebonden verval van Safe Havens is op 27-12-2026 vervallen; nu heeft de tag geen werking in de regels. Niet elke kaart heeft een tag.
- **Kolom `barometer_resultaat`** (missiekaarten, sinds 28-12-2026): wat er bij een volle barometer op het bord komt, of leeg. Uitleg in Bijlage B.
- **Kolom `chassis`** (missiekaarten, sinds 15-12-2026): het ID van het chassis uit `missiechassis.csv` dat voor de kaart geldt. Het chassis staat één keer vast; de kosten per positie volgen uit `vp_per_positie` × `prijs_per_vp` (12/8/4 geld bij 3/2/1 VP).
- **Kolom `activeringsprijs`** (infrastructuur, sinds 15-12-2026): de prijs om de tegel te activeren, ingevuld bij de P-tegels (`1 P`) en bij tegels met een actie voor geld (`6 geld`, sinds 28-12-2026) of losse invloed (`2 invloed`). De hoofdactie staat er niet in, omdat elke tegelactivering al een hoofdactie is (§6). Bij het Pompstation blijft deze P-kost betaald (§9).
- **Kolommen `bord` en `grid`** (invloedskaarten, sinds 28-12-2026): het ID van het effect uit `invloedseffecten.csv`. Eén effect kan op meer kaarten staan.
- **Effecten staan nu nog als tekst.** Voor de digitale versie worden ze later omgezet naar een gestructureerde vorm die een computer kan uitvoeren. Dat gebeurt per kaart, als aparte taak.
- **Airtable houdt de voortgang bij** (status, nodig voor test, tijd besteed). De inhoud van een kaart staat hier.
