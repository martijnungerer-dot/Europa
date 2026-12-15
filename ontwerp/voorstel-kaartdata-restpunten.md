# Voorstel: kaartdata-restpunten (missiechassis en P-prijs)

**Status:** akkoord van Martijn op chassis A en P-prijs A (15-12-2026, via chat); verwerkt in `data/`. **Datum:** 15-12-2026. **Auteur:** Claude. **Hoort bij:** de twee restpunten uit `ontwerp/audits/2026-10-kaartdata-controle.md` (regels 161 en 162) die na PR #16 en PR #24 nog openstaan.

Dit voorstel verandert geen spelregel. Het gaat alleen over **hoe** regels die al vastliggen in `data/` worden opgeslagen, zodat de kaartsjablonen en de digitale versie ze uit één plek kunnen lezen. Bestaande ID's veranderen niet.

## 1. Restpunt: het gedeelde missiechassis

**Wat ontbreekt.** Bijlage B en §8 beschrijven één chassis dat voor elke missiekaart geldt: N − 1 bijdragevakjes, 3/2/1 VP voor 12/8/4 geld (4 geld per VP, daarna vlak 1 VP voor 4 geld), 1 legitimiteitstoken per linkse bijdrage, een barometer met drempel = som van de linkse posities (24 bij 4 spelers) en +1 VP per gevuld linkervakje als de drempel gehaald is, 2 versnellers van 3 tot 5 geld zonder VP, en al het missiegeld naar de gemeenschapspot. `data/missiekaarten.csv` bevat alleen thema, focus en de twee versnellers. Een printer of importeur weet dus niet waar het chassis staat.

**Opties**

| | Optie | Voordeel | Nadeel |
| --- | --- | --- | --- |
| **A** | **Nieuw bestand `data/missiechassis.csv` met één record `MC-standaard`**, één kolom per chassisparameter. `missiekaarten.csv` krijgt een kolom `chassis` met `MC-standaard`. | Chassis staat één keer vast; elke kaart verwijst ernaar. Past bij de ID-werkwijze. Een latere variant (bijvoorbeeld bij 5 spelers of een speciale missie) wordt een tweede record, zonder de kaarten te kopiëren. | Eén nieuw bestand en een nieuw ID-voorvoegsel `MC-`. |
| B | Nieuw bestand `data/missiechassis.csv` als lijst `parameter,waarde,toelichting`, zonder ID en zonder verwijzing vanuit de kaarten. | Makkelijk te lezen voor mensen. | Geen verwijzing: alle kaarten gebruiken impliciet hetzelfde chassis. Een variant past er niet in. Wijkt af van de regel "elk record heeft een vast ID". |
| C | De chassiskolommen in elke rij van `missiekaarten.csv`. | Alles in één bestand. | Drie (later meer) kopieën die uit elkaar kunnen lopen. De audit raadt dit uitdrukkelijk af. |

**Aanbeveling: A.**

Uitwerking van A (waarden letterlijk uit Bijlage B en §8):

| Kolom | Waarde `MC-standaard` |
| --- | --- |
| `id` | `MC-standaard` |
| `naam` | Standaardchassis |
| `bijdragevakjes` | N − 1 |
| `vp_per_positie` | 3; 2; 1 (elke volgende positie 1) |
| `prijs_per_vp` | 4 geld |
| `legitimiteit_per_bijdrage` | 1 |
| `barometer_drempel` | som van de linkse posities (24 bij 4 spelers) |
| `barometer_telt` | al het missiegeld, links en rechts |
| `barometer_bonus` | +1 VP per gevuld linkervakje |
| `versnellers` | 2 |
| `versneller_prijs` | 3–5 geld, geen VP |
| `geldbestemming` | gemeenschapspot |
| `status` | concept-v22 |

De kosten per positie (12/8/4) staan er bewust niet als aparte kolom in: ze volgen uit `vp_per_positie` × `prijs_per_vp`. Zo kunnen ze niet uit elkaar lopen.

## 2. Restpunt: de P-prijs van P-tegels

**Wat ontbreekt.** De vier P-tegels (`IN-pompstation-l1`, `IN-diepteboorstation-l1`, `IN-onderhoudscorps-l2`, `IN-rekruteringscentrum-l2`) activeer je met 1 populatie en een hoofdactie (§9, §6). In `data/infrastructuur.csv` staat die prijs nergens als veld; alleen het Diepteboorstation noemt hem in zijn tekst. Het Pompstation heeft hem wel nodig: bij een gratis actie "blijft een P-kost betaald" (§9), en de digitale versie moet die kost kunnen opzoeken.

**Opties**

| | Optie | Voordeel | Nadeel |
| --- | --- | --- | --- |
| **A** | **Nieuwe kolom `activeringsprijs` in `infrastructuur.csv`**, met `1 P` bij de vier P-tegels en leeg bij de andere tegels. | Expliciet per tegel, net als `aanschaf`. De importeur hoeft geen tegelsoort-regel te kennen. Een latere P-tegel met een andere prijs past zonder uitzondering. | Vier keer dezelfde waarde. |
| B | Nieuw bestand `data/tegelsoorten.csv` (soort → activeringsprijs), dus `P-tegel` → `1 P`. | Eén plek; precies wat de audit "generieke metadata" noemt. | Extra koppeling voor vier tegels; een afwijkende P-tegel vraagt een nieuwe soort of een uitzondering. |
| C | Alleen in `data/README.md` vastleggen dat elke P-tegel 1 P kost. | Geen wijziging in de CSV. | De computer kan het niet lezen; het restpunt blijft feitelijk open. |

**Aanbeveling: A.** Eén waarde, vier tegels: een kolom is eenvoudiger dan een extra tabel, en de prijs blijft zichtbaar op de plek waar de printer hem nodig heeft. De hoofdactie staat niet in de kolom, omdat elke tegelactivering volgens §6 al een hoofdactie is.

**Niet in dit voorstel.** De tekst "Activering: 1 P en een hoofdactie." in de persoonlijke winst van het Diepteboorstation blijft staan, omdat die gelijk is aan Bijlage A. De activeringsprijs van gewone tegels (2/4/6/8 geld per level, §9) en de vraag "afkoopprijs bij een P-prijs" voor P-personen (§18D) zijn aparte onderwerpen en blijven buiten deze taak.

## 3. Wat er na akkoord verandert

- `data/missiechassis.csv` (nieuw, één record `MC-standaard`).
- `data/missiekaarten.csv`: kolom `chassis` als laatste kolom, zodat bestaande kolomposities gelijk blijven.
- `data/infrastructuur.csv`: kolom `activeringsprijs` als laatste kolom.
- `data/README.md`: het nieuwe bestand, het voorvoegsel `MC-` en beide nieuwe kolommen.
- Geen wijziging in `regels/`; geen ID verandert; niets vervalt.

## 4. Keuze voor Martijn

"ok" betekent: A voor het missiechassis en A voor de P-prijs. Een andere combinatie kan ook, bijvoorbeeld "chassis A, P-prijs B".
