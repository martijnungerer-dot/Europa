# Kaarttekst in symbolen

**Stand:** 27-12-2026. **Besluit van Martijn:** zoveel mogelijk symbolen op de ontwikkelingskaarten, met de set hieronder. **Voorstel van Claude:** hoe elke kaart het precies zegt. Wijzigt niets in `data/` of `regels/`: het effect blijft gelijk, alleen de weergave verandert.

![Alle 51 kaarten](beeldverhaal/12-alle-kaarten.png)

Alle kaarten met de volledige tekst eronder: `kaarten/ontwikkelingskaarten.html`.

## Uitkomst

| Soort | Aantal |
|---|---|
| Alleen symbolen | 11 |
| Symbolen met een korte regel | 29 |
| Een korte zin | 11 |

- **Afkopen** staat op alle kaarten in symbolen.
- **Verval** staat sinds 24-12-2026 op alle toenmalige 51 kaarten: 37 met alleen symbolen, 11 met een korte regel en 3 met een korte zin.
- **Kaartteksten:** bijgewerkt met de teksten die op 22-12-2026 zijn ingevuld (PR 52). Er staan geen kaartteksten meer open.

## Afspraken

1. Een kaart gebruikt symbolen als je hem met de symbolen uit het overzicht kunt lezen. Zodra je moet raden, komt er een korte zin.
2. Liefst één rij symbolen en één korte regel per effect.
3. De volledige tekst blijft bestaan: op het scherm bij aanwijzen, op tafel op een overzichtskaart per speler. De korte tekst laat bijzonderheden weg, zoals wat er bij gelijke afstand gebeurt. De volledige tekst is leidend.
4. "Gekocht:" en "direct" vervallen, want bijna elk effect gebeurt bij aankoop. Wanneer een effect werkt, zie je aan het vak (zie hieronder).

## De symbolen

Samengevoegd uit Martijns symbolenblad van september en de set van Claude (verdeling akkoord door Martijn, 22-12-2026). De bestanden staan in `iconen/`.

![Beide sets naast elkaar](beeldverhaal/11-symbolen-vergelijking.png)

- **Van Martijn:** invloed (golven), legitimiteit (rozet), geld (planeet met banden als munt), verval, mag niet en infrastructuur.
- **Van Claude:** technologie, schip, pot, missiebarometer, deze generatie en token naar keuze.
- **Gevolg:** Reach had ook golven en is nu een pijl door drie lagen. Het schild betekent alleen nog verdediging of Safe Haven.
- **Stijl:** lijndikte 2, middelen in een gekleurd rondje en tokens in een zeshoek, zodat ze klein leesbaar blijven.

Daarna toegevoegd (22-12-2026): geschenk (hetzelfde bakje als verval, met een plus) en een hertekende moersleutel voor het Technisch Gilde, beide akkoord door Martijn. Politici krijgen een ronde tafel met poppetjes eromheen, een idee van Martijn. Een hamer hoort bij rechters, en de weegschaal is van Huis Orsini.

Gekozen op 23-12-2026 (Martijn):

- **Aanval:** een rond vizier met het getal erin, bijvoorbeeld 3 of +1. Verdediging krijgt het getal in het schild. Een schip "3-4" is dus een vizier met 3 en een schild met 4. Het zwaard vervalt, want het past niet bij sciencefiction.
- **Commandanten:** een ruimtehelm in plaats van gekruiste zwaarden.

## Wanneer een effect werkt en wie het raakt

De tint van het effectvak zegt wanneer het werkt. Hoe donkerder, hoe langer (keuze van Martijn, 23-12-2026).

| Vak | Betekenis | Kaarten |
|---|---|---|
| Wit | Meteen, of één keer met het tapsymbool | 32 |
| Lichtgrijs met zandloper | Deze generatie | 18 |
| Donkerder grijs met oneindigteken | Blijvend | 3 |

Hoofd Onderhoud en Magistraat Corwin doen twee dingen op een ander moment. Zij hebben twee vakken en tellen dus dubbel.

**Raakt ook andere families:** een dikke donkere rand met twee poppetjes, om precies dat vak. Nu bij De Tinkerer, Tycoon Vashti, Koerier Renn en de Bergingskapitein. De rand staat ook om het vervalvak van de Verstekelingen en het Handelsraad-lid, omdat die naar een andere familie kunnen worden doorgestuurd.

![De keuzes van 23-12, gekozen: tinten B](beeldverhaal/13-kaartsymbolen-keuzes.png)

**Tapsymbool** (keuze van Martijn, 27-12-2026): draai de kaart om als je het effect gebruikt. Duur en tapsymbool staan los van elkaar. In een wit vak is het effect daarna op; met een zandloper of oneindigteken mag je het elke ronde één keer gebruiken (§14).

## Verval: wie krijgt bezoek en wat gebeurt er

Eerst staat er wie bezoek krijgt: het spoor met een pijl omhoog tot een streep (wie het verst staat) of een pijl omlaag (wie het minst ver staat). Na de dubbele punt staat wat er gebeurt. Een apart vervalsymbool is niet nodig, want de kleur van het vak zegt het al (keuzes van Martijn, 24-12-2026). Een rood vak kost iets, een groen vak geeft iets. Bij Premiejager Onyx staat er geen spoor, want hij zoekt een personage op de lijn.

Gekozen door Martijn op 24-12-2026: de twee pijlen, de gridactie (schip in een raster), de laag 2-kaart met acht streepjes en het piratenschip. Sinds 27-12-2026 staan de gridactie, de laag 2-kaart en het piratenschip als woord op de kaart; de schrijfwijze staat in `kaarttaal.md`.

Als woord, niet als teken (keuze van Martijn, 27-12-2026): kaart, Reach, snelheid, bekijken, de eerstvolgende keer, trekt bij je in en mag niet. Technologiefiche, enginekaart en upgrade houden een teken.

Trekt iemand bij je in, dan staat op de kaart dat wegsturen een hoofdactie kost. Betalen gaat vanzelf (keuze van Martijn, 27-12-2026).

## Aanpassen

- **Prijs, naam of voorwaarde:** in `data/ontwikkelingskaarten.csv`.
- **Symbolen of korte tekst:** in `kaarten/kaartweergave.json`. Verandert een effect in `data/`, pas dan ook dit bestand aan. Bovenaan het bestand staat hoe je het moment en de rand opgeeft.
- **Portret:** zet het bestand met het kaart-ID in `kaarten/portretten/`, bijvoorbeeld `OK-kapitein-voss.png`.
- Draai daarna `python3 ontwerp/digitaal-bord/kaarten/maak_kaarten.py`.
