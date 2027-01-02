# Beelden voor het bord in kaartstijl

Verkleinde art voor het speelbare bord in `digitaal/bord/`. Martijn koos op 28-12-2026 voor "Alles op GitHub", ook voor de personages.

| Map | Inhoud |
|---|---|
| `kaarten/` | De achttien portretten die Martijn koos, zonder de tekstvakken van de kaart |
| `infra/`, `facties/`, `huizen/` | Art per tegel, factie en huis |
| `schip/` | Het generatieschip van opzij (`schip.jpg`) en een beeld per onderdeel, verkleind uit de schermbeelden uit Flow van 31-12-2026 |
| `hemel/` | De 41 kaarten van de hemellichamen, op hun ID, 720 pixels breed; alleen voor het 3D-bord |
| `zegels/` | De glimmende tokens van de kaarten: geld, materiaal, populatie en de vier sporen |
| `achtergronden/` | Europa van boven voor de kolonie, en Europa met Jupiter voor het grid |

De bestandsnaam is het ID uit `data/`; huizen hebben hun naam. Mist er een beeld, dan toont het bord een kleurverloop. `verklein.py` maakt de beelden uit de grote originelen; de achtergronden zijn schermbeelden uit Flow van 1280 bij 720.
