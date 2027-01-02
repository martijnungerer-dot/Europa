# Beelden voor het bord in kaartstijl

Verkleinde art voor het speelbare bord in `digitaal/bord/`. Martijn koos op 28-12-2026 voor "Alles op GitHub", ook voor de personages.

| Map | Inhoud |
|---|---|
| `kaarten/` | De achttien portretten die Martijn koos, zonder de tekstvakken van de kaart |
| `infra/`, `facties/`, `huizen/` | Art per tegel, factie en huis |
| `huizen/groot/` | **Standaard voor nieuw werk (Martijn, 2-1-2027):** de art per huis, scherp en 1600 pixels breed. `huis-orsini`, `huis-halden`, `huis-marek`, `huis-lindqvist` en `huis-sarra`. De kleine versie in `huizen/` is hetzelfde beeld voor het bord |
| `schip/` | Het generatieschip van opzij (`schip.jpg`) en een beeld per onderdeel, verkleind uit de schermbeelden uit Flow van 31-12-2026 |
| `heel/`, `tegels/` | De 56 ontwikkelingskaarten en 28 tegels, precies zoals goedgekeurd |
| `gebeurtenissen/`, `missies/`, `wetten/` | De hele event-, Corporatie-, missie- en wetkaarten; `gebeurtenissen/` is alleen voor het 3D-bord |
| `hemel/` | De 41 kaarten van de hemellichamen, op hun ID, 920 pixels breed; alleen voor het 3D-bord |
| `invloed/` | De 24 invloedskaarten en de achterkant (`rug.jpg`), 680 pixels breed, in de gekozen kleuren koper en staalblauw |
| `invloed-maken/` | Script, sjabloon en Flow-achtergrond waarmee de invloedskaarten uit `data/` worden gemaakt |
| `pionnen/` | Het pionnetje van elk huis voor op de familieborden, verkleind uit `tegels-maken/pionnen/` |
| `factietegels/` | De vijf factietegels (88 x 63 mm) met tekst en de factiekleur, gekozen door Martijn op 2-1-2027, en `zones.json` met de plaats van elk vak (deel van breedte en hoogte; sleutels zoals in de regelmotor) |
| `borden/` | Familieborden, goedgekeurd door Martijn op 2-1-2027: `FB-0x.jpg` is je eigen bord (brede balk), `FB-0x-tegenstander.jpg` het bord van een ander (zonder voorraad en hand). Plaats van elk vak in `zones-borden.json`. Ook het generatieschip en Publieke Werken (goedgekeurd op 2-1-2027) |
| `incentives/` | De Incentivefiches per huis: 2, 3, 4 of 5 geld (stap 1, 4, 7 en 10 op Invloed) en de ultieme met een eigen ontwerp |
| `tegels-maken/` | `maak.py` maakt de factietegels (inhoud uit §7 staat in `F`), `borden.py` de borden |
| `zegels/` | De glimmende tokens van de kaarten (middelen en sporen), en de metalen logo's van de huizen, de verdedigingswerken, aanval en verdediging voor het gevechtsscherm |
| `hemelart/` | De hemellichamen zonder kaart eromheen, voor het gevechtsscherm |
| `symbolen.json`, `symbolen/` | Waar elk symbool staat op elke kaart en tegel, en de scripts die dat zoeken. Verandert een kaartbeeld, draai ze dan opnieuw voor dat beeld |
| `achtergronden/` | Europa van boven voor de kolonie, en Europa met Jupiter voor het grid |

De bestandsnaam is het ID uit `data/`; huizen hebben hun naam. Mist er een beeld, dan toont het bord een kleurverloop. `kaartbeelden.py` zet de hele kaarten klaar vanaf de goedgekeurde bestanden. `verklein.py` maakt de beelden uit de grote originelen; de achtergronden zijn schermbeelden uit Flow van 1280 bij 720.
