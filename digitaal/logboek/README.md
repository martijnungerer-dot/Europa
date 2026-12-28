# Logboek van alle spelacties

Maakt van een partij op het digitale bord een leesbaar logboek in Airtable: base [Europa — Logboek](https://airtable.com/appoYyBtdK9hKd5MW), met één rij per partij (tabel Partijen) en één rij per actie (tabel Acties).

## Hoe het werkt

Een partij is een zaad en een lijst zetten. `logregels` speelt die na in de regelmotor en schrijft per zet op wie wat deed, welke onderdelen uit `data/` het raakte, wat het die familie kostte of opleverde en wat er daarna gebeurde. Teruggenomen acties staan er dus niet in. Een beurt die alleen maar eindigt, krijgt geen rij; een beurt waarin een familie niets deed, heet Passen.

| Bestand | Wat het doet |
|---|---|
| `src/logregels.ts` | Van een opgeslagen partij naar rijen. De veldnamen zijn de kolomnamen in Airtable: verander ze op beide plekken tegelijk. |
| `src/airtable.ts` | Verstuurt de rijen, 10 per keer. Nog een keer versturen werkt dezelfde rijen bij. |
| `src/csv.ts` | Dezelfde rijen als bestand, voor de CSV-import van Airtable. |

`npm ci` en `npm run controle` draaien de typecontrole en de tests.

## Regels

- **De Airtable-sleutel komt nooit in het bord of in deze repo.** De repo is openbaar en het bord draait in de browser. Alleen een server mag `stuurNaarAirtable` aanroepen, met de sleutel uit zijn eigen geheime instellingen.
- **Pas versturen als de partij klaar is of gestopt.** In het logboek staan ook geheime biedingen en verborgen kaarten, en wie meespeelt kan in Airtable kijken.
- **Zelfde versie.** Een partij is alleen na te spelen met de motor en de `data/` waarmee ze is gespeeld. Verstuur daarom direct na afloop, niet weken later.

## Ruimte in Airtable

Een partij met vier families is ongeveer 300 rijen en 30 verzoeken (gemeten met willekeurige zetten; echte spelers kunnen afwijken). Volgens [Airtable](https://support.airtable.com/articles/2277136852-airtable-plans-overview) (28-12-2026) kan een gratis base 1.000 rijen bevatten, dus ongeveer drie partijen, en een gratis werkruimte 1.000 API-aanroepen per maand. Met het Team-abonnement zijn dat 50.000 rijen en 100.000 aanroepen. Daarom heeft het logboek een eigen base: zo loopt de base met de taken nooit vol.

## Nog te doen

- De server die na afloop verstuurt. Die komt bij Supabase; tot die tijd gaat het met `Download alle acties` in het bord en de CSV-import van Airtable.
- Denktijd per actie. Het bord bewaart nog geen tijden.
