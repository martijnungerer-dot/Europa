# Voorstel: hyperlanes op de kaarten voor het nieuwe grid

**Status:** voorstel van Claude (20-12-2026), op verzoek van Martijn. Geen besluit. Wijzigt nog niets in `regels/` of `data/`; na akkoord worden vier rijen in `data/hemellichamen.csv` aangepast (alleen de kolom `hyperlanes_open`, geen ID's).
**Hoort bij:** §11 (grid drie breed, lagen boven elkaar, besluit 15-12-2026) en `ontwerp/voorstel-hemellichamen-decks.md`.

## Hoe het was bedacht

- Elk vakje heeft acht mogelijke verbindingen: N, NO, O, ZO, Z, ZW, W en NW. N wijst weg van de Dokring, Z naar de Dokring.
- Elke kaart toont welke verbindingen open zijn. Twee vakjes zijn alleen verbonden als **beide kaarten** de verbinding tonen. Kaarten liggen rechtop.
- Hoe verder weg, hoe minder er open is: Dokring altijd alle 8, laag 2 tussen 5 en 8, laag 3 tussen 1 en 8. Laag 3 heeft daardoor de flessenhalzen.
- Een leeg vakje heeft alle 8 open. Een ontdekking kan een bestaande route dus afsluiten.

## Wat er misgaat in de nieuwe opbouw

De kaarten van laag 3 zijn verdeeld toen laag 3 nog één rij was, de bovenste. Verbindingen naar het noorden hadden daar geen effect, dus bijna geen kaart heeft ze: van de 8 kaarten die op het grid komen, hebben er 2 een verbinding naar N, NO of NW. Nu laag 3 drie rijen diep is, werkt elke andere kaart in de eerste of tweede rij als een muur: je komt erop, maar niet verder.

Laag 2 heeft dit probleem niet. Daar hebben 14 van de 18 kaarten een verbinding naar N en zijn de richtingen ongeveer gelijk verdeeld.

**Doorgerekend** (20.000 willekeurige grids per regel; laag 2 vol, laag 3 met het genoemde aantal kaarten; percentage vakjes per rij dat vanuit de Dokring bereikbaar is):

| Kaarten in laag 3 | Nu: rij 1 / rij 2 / rij 3 | Voorstel A: rij 1 / rij 2 / rij 3 |
|---|---|---|
| 4 | 97 / 95 / 93 | 98 / 99 / 98 |
| 6 | 96 / 83 / 71 | 96 / 95 / 91 |
| 8 | 94 / 60 / 35 | 94 / 87 / 76 |

Kans dat een rij in haar geheel onbereikbaar is (geen van de drie vakjes), uit dezelfde berekening:

| Kaarten in laag 3 | Nu: rij 1 / rij 2 / rij 3 | Voorstel A: rij 1 / rij 2 / rij 3 |
|---|---|---|
| 4 | 0 / 2 / 4 | 0 / 0 / 0 |
| 6 | 0 / 10 / 20 | 0 / 1 / 2 |
| 8 | 0 / 26 / 54 | 0 / 2 / 5 |

Met de huidige kaarten is bij 8 kaarten in laag 3 ongeveer twee derde van de vakjes in de achterste rij onbereikbaar, en in ruim de helft van de grids de hele achterste rij. Dat raakt ook het terugtrekken: dat gaat alleen via ontdekte vakjes en passende hyperlanes (§11).

## Keuze

**A. Vier kaarten van laag 3 krijgen een verbinding naar het noorden (aanbevolen).** Het aantal open verbindingen per kaart blijft gelijk, dus het principe "laag 3: 1 tot 8, met flessenhalzen" blijft staan. Elke kaart houdt minstens één verbinding naar het zuiden, zodat zij bereikbaar blijft en er een weg terug kan zijn. Twee kaarten blijven een doodlopend eindpunt.

| ID | Naam | Nu | Voorstel | Karakter |
|---|---|---|---|---|
| H3-03 | Vergeten Station Eurydome | Z | Z (ongewijzigd) | Eindpunt: één weg erin, dezelfde weg eruit |
| H3-06 | Moederader Megaclite | Z, ZO | Z, ZO (ongewijzigd) | Eindpunt met de grootste buit |
| H3-04 | Poolwrak Cyllene | Z, ZW, ZO | **N, Z, ZW** | Doorgang van zuid naar noord |
| H3-01 | Diepkern Sponde | Z, ZW, W, O | **N, Z, W, O** | Kruispunt |
| H3-02 | IJsreus Kore | Z, ZO, ZW, O, W | **NO, NW, Z, ZO, ZW** | Waaier: alleen schuin verder |
| S3-01 | Zwarte Markt van Kalyke | Z, ZW, ZO, W, O | **N, Z, ZO, W, O** | Safe Haven op een kruispunt |
| S3-02 | Observatorium Herse | N, NW, W, ZW, Z, ZO, O | ongewijzigd | Open |
| H3-05 | Stormoog Autonoe | Alle 8 | ongewijzigd | Open |

Na de wijziging hebben 6 van de 8 kaarten een verbinding naar het noorden. Laag 2 en de Dokring blijven zoals ze zijn.

**B. Niets veranderen.** Diep in laag 3 komen blijft dan vooral een kwestie van lege vakjes: wie ontdekt, bouwt muren. Dat geeft een scherp spel, maar de achterste rij ligt bij een vol grid meestal buiten bereik en terugtrekken lukt er zelden.

**C. De verbindingen laten afhangen van de rij in plaats van de kaart.** Bijvoorbeeld: elke rij verder is één vaste verbinding minder. Dat is voorspelbaar, maar het haalt de variatie per kaart weg en vraagt een nieuwe regel in §11.

**Aanbeveling: A.** Het houdt het oorspronkelijke idee intact en kost vier kleine aanpassingen in de data.

## Wat dit niet oplost

- Verbindingen naar N, NO en NW hebben in de achterste rij geen effect, en verbindingen naar O of W niet aan de rand. Dat is bedoeld: dezelfde kaart is op een andere plek een andere kaart.
- Of de flessenhalzen in de praktijk goed voelen, moet uit de testpartij blijken. De getallen hierboven meten alleen bereikbaarheid.
- `ontwerp/voorstel-hemellichamen-decks.md` beschrijft de kaarten nog voor de oude opbouw; na akkoord krijgt het een verwijzing naar dit voorstel.
