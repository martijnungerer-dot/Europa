# Beelden voor het bord in kaartstijl

Verkleinde art voor het speelbare bord in `digitaal/bord/`. Martijn koos op 28-12-2026 voor "Alles op GitHub", ook voor de personages.

| Map | Inhoud |
|---|---|
| `kaarten/` | De achttien portretten die Martijn koos, zonder de tekstvakken van de kaart |
| `infra/`, `facties/`, `huizen/` | Art per tegel, factie en huis |
| `schip/` | Het generatieschip van opzij (`schip.jpg`) en een beeld per onderdeel, verkleind uit de schermbeelden uit Flow van 31-12-2026 |
| `invloed/` | De 24 invloedskaarten en de achterkant (`rug.jpg`), 680 pixels breed, in de gekozen kleuren koper en staalblauw |
| `invloed-maken/` | Script, sjabloon en Flow-achtergrond waarmee de invloedskaarten uit `data/` worden gemaakt |
| `factietegels/` | Voorstel: de vijf factietegels (88 x 63 mm) met tekst, en `zones.json` met de plaats van elk vak (deel van breedte en hoogte; sleutels zoals in de regelmotor) |
| `borden/` | Voorstel: vijf familieborden (A5), het generatieschip en Publieke Werken met art en regels in één beeld, en `zones-borden.json` |
| `tegels-maken/` | `maak.py` maakt de factietegels (inhoud uit §7 staat in `F`), `borden.py` de borden |
| `zegels/` | De glimmende tokens van de kaarten: geld, materiaal, populatie en de vier sporen |
| `achtergronden/` | Europa van boven voor de kolonie, en Europa met Jupiter voor het grid |

De bestandsnaam is het ID uit `data/`; huizen hebben hun naam. Mist er een beeld, dan toont het bord een kleurverloop. `verklein.py` maakt de beelden uit de grote originelen; de achtergronden zijn schermbeelden uit Flow van 1280 bij 720.
