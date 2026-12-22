# Kaarttekst in symbolen

**Stand:** 22-12-2026. **Besluit van Martijn:** zoveel mogelijk symbolen op de ontwikkelingskaarten, met de set hieronder. **Voorstel van Claude:** hoe elke kaart het precies zegt. Wijzigt niets in `data/` of `regels/`: het effect blijft gelijk, alleen de weergave verandert.

![Alle 51 kaarten](beeldverhaal/12-alle-kaarten.png)

Alle kaarten met de volledige tekst eronder: `kaarten/ontwikkelingskaarten.html`.

## Uitkomst

| Soort | Aantal |
|---|---|
| Alleen symbolen | 12 |
| Symbolen met een korte regel | 29 |
| Een korte zin | 10, waarvan één (Magistraat Corwin) nog geen effect heeft |

- **Afkopen** staat op alle 51 kaarten in symbolen.
- **Verval of geschenk** staat op 17 kaarten; op 8 daarvan volstaan symbolen.
- **Nog open:** de tekst van Verstekelingen, Gouverneur van de Instroom, Senator Voran, Senator Malbrec en Magistraat Corwin staat zelf nog niet vast. Die kaarten zijn in de HTML gemarkeerd.

## Afspraken

1. Een kaart gebruikt symbolen als je hem met de symbolen uit het overzicht kunt lezen. Zodra je moet raden, komt er een korte zin.
2. Liefst één rij symbolen en één korte regel per effect.
3. De volledige tekst blijft bestaan: op het scherm bij aanwijzen, op tafel op een overzichtskaart per speler. De korte tekst laat bijzonderheden weg, zoals wat er bij gelijke afstand gebeurt. De volledige tekst is leidend.
4. "Gekocht:" en "direct" vervallen, want bijna elk effect gebeurt bij aankoop. Een zandloper betekent: geldt deze hele generatie.

## De symbolen

Samengevoegd uit Martijns symbolenblad van september en de set van Claude (verdeling akkoord door Martijn, 22-12-2026). De bestanden staan in `iconen/`.

![Beide sets naast elkaar](beeldverhaal/11-symbolen-vergelijking.png)

- **Van Martijn:** invloed (golven), legitimiteit (rozet), geld (planeet met banden als munt), verval, mag niet en infrastructuur.
- **Van Claude:** technologie, schip, pot, missiebarometer, deze generatie en token naar keuze.
- **Gevolg:** Reach had ook golven en is nu een pijl door drie lagen. Het schild betekent alleen nog verdediging of Safe Haven.
- **Stijl:** lijndikte 2, middelen in een gekleurd rondje en tokens in een zeshoek, zodat ze klein leesbaar blijven.

Daarna toegevoegd (22-12-2026): geschenk (hetzelfde bakje als verval, met een plus) en een hertekende moersleutel voor het Technisch Gilde, beide akkoord door Martijn. Politici krijgen een ronde tafel met poppetjes eromheen, een idee van Martijn. Een hamer hoort bij rechters, en de weegschaal is van Huis Orsini.

## Aanpassen

- **Prijs, naam of voorwaarde:** in `data/ontwikkelingskaarten.csv`.
- **Symbolen of korte tekst:** in `kaarten/kaartweergave.json`. Verandert een effect in `data/`, pas dan ook dit bestand aan.
- **Portret:** zet het bestand met het kaart-ID in `kaarten/portretten/`, bijvoorbeeld `OK-kapitein-voss.png`.
- Draai daarna `python3 ontwerp/digitaal-bord/kaarten/maak_kaarten.py`.
