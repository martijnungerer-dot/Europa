# Regelmotor

De spelregels van Europa als code, zonder scherm. Het digitale bord, computerspelers en een simulator gebruiken straks allemaal deze motor. Opzet volgens `ontwerp/digitaal-bord/voorstel.md` (keuzes K1 tot en met K5, besluit 15-12-2026).

`regels/` en `data/` blijven leidend. De motor leest prijzen, kaarten, tegels en missies uit `data/`; verandert daar een getal, dan speelt de motor er direct mee.

## Gebruiken

Nodig: Node 22.18 of nieuwer. In deze map:

- `npm ci`: eenmalig installeren.
- `npm run controle`: typecontrole en alle tests.

```ts
const motor = new Motor(laadInhoud(csvBestanden));
const partij = Partij.nieuw(motor, { zaad: "abc", families: ["FB-01", "FB-02", "FB-04", "FB-05"] });
motor.zetten(partij.staat);           // wat kan er nu, en waarom iets niet mag, met de paragraaf
partij.doe({ soort: "bied", speler: "FB-01", factie: "FA-denktank", munt: 3 });
motor.zicht(partij.staat, "FB-02");   // wat Huis Halden mag zien
partij.maakOngedaan();
```

- **Staat.** De hele stand staat in één object dat je als JSON kunt opslaan. `motor.doe` geeft een nieuwe staat en laat de oude heel.
- **Vraag.** Moet een speler iets kiezen buiten een gewone zet om (beurtvolgorde, factiebeloning, tegel kopen), dan staat dat in `staat.vraag` met alle geldige antwoorden.
- **Zaad.** Hetzelfde zaad en dezelfde zetten geven altijd hetzelfde spel.
- **Zicht.** Geef een scherm, computerspeler of server alleen `motor.zicht` en `partij.logboekVoor`, nooit de volle staat. Daarin zitten de geheime biedingen en de volgorde van de stapels.

## Wat werkt

| Onderdeel | Regels |
|---|---|
| Opzet voor 3 tot en met 5 families, beurtvolgorde kiezen, 5 generaties van 5 rondes | §5, §6 |
| Bieden met geheime factie, rangorde, minimumbod voor plaats 2, beloningen en keuzes | §6, §7 |
| Ontwikkelingslijn: kopen, afkopen, doorschuiven, vallen, bezoek, logés, Onyx | §14 |
| Tijdlijn, Corporatiekaart, pot, inkomen, ruilen, Publieke Werken | §7, §9, §12, §14, §15 |
| Missie links en rechts, barometer | §8 |
| Onderhoud en het hele Noodprotocol, met aanwijzen, beschermen en herstellen | §13 |
| Tegels kopen in de statusfase | §5, §9 |
| Deep Space: grid van 18 vakjes, laagdecks, Reach, vlootlimiet, Scheepswerf, bewegen over hyperlanes, ontdekken en kaarten draaien, non-kaarten | §11 |
| Gevechten: schade verdelen, terugtrekken, cascade, doorbraak, herstel | §11 |
| Claims, inname, bezetting en de bonussen van laag 3; Safe Havens met extra hoofdactie, samen afkopen en verval | §11, §12 |
| Prospecteerders (ability en Verkenningsmissie), Deep Space Integratie, startschip en snelheid van Huis Marek | §4, §7, §11 |
| Eindtelling en gelijkspel | §2 |
| Ongedaan maken binnen de beurt, opslaan en terugspelen | besluit K3b |

## Wat nog niet werkt

- **Deep Space, de rest** (§11): ruilen op een Safe Haven, factiegebonden verval ("1 minder goed", de motor meldt het als `open-effect`), het technologiefiche van Labowrak Praxidike, en alles wat van kaarten, upgrades en technologiefiches komt, zoals bijzondere schepen en het piratenschip van De Zwarte Kaper. Van de Safe Haven-piraten werkt het piratenschip wel.
- **Tegels gebruiken**: P-tegels, upgrades, technologiefiches en enginekaarten (§9, §10), en daarmee de technische subacties.
- **Wetten** (§19): de varianten staan alleen als tekst in de regels, niet in `data/`.
- **Kaartteksten als effect.** De motor leest eenvoudige teksten ("+2 invloed", "Verlies 2 geld aan…") zelf uit `data/`. Nu lukt dat bij 10 van de 51 koopeffecten, 27 van de 51 vervalteksten, 8 van de 12 versnellers en 26 van de 38 eventkaarten. De rest wacht op een vaste vorm voor effecten (ROADMAP fase 3).
- **De overige factie-acties en basis abilities**: de motor houdt bij wie ze heeft, maar voert ze niet uit. Wel klaar: de Corporatiekaart, Verkenningsmissie, Deep Space Integratie en de ability van de Prospecteerders.
- **Eenmalige effecten van de familieborden** (§4), behalve de snelheid van Huis Marek.
- **Incentives** (§14, zie vraag 3) en **invloedskaarten**: alleen het aantal wordt bijgehouden.

De motor doet nooit alsof: een kaart of versneller waarvan hij het effect niet kan uitvoeren, is niet te koop (afkopen kan wel). Een verval- of eventtekst die hij niet kan uitvoeren, meldt hij als `open-effect`.

## Vragen voor Martijn

Hier geven de regels geen antwoord. De motor gebruikt zolang de voorlopige keuze; dat is geen besluit.

| Nr. | Vraag | Voorlopig in de motor |
|---|---|---|
| 1 | Hoe en wanneer zet je losse invloed in voor de beurtvolgorde (§5)? | Alleen het I-spoor telt |
| 2 | In welke volgorde worden de facties afgehandeld? Een beloning van de ene factie kan een gelijke stand bij de volgende veranderen. | Eerst alle rangordes vaststellen, dan uitbetalen |
| 3 | Bij welke I-waarden liggen de vier Incentivedrempels (§14)? | Incentives zitten er nog niet in |
| 4 | Mag één familie meer dan één vakje aan de linkerkant van de missie vullen (§8)? | Ja |
| 5 | Mag een versneller meer dan één keer per generatie worden gebruikt, ook door dezelfde familie (§8)? | Ja |
| 6 | Mag je je hoofdactie overslaan (§6)? | Ja |
| 7 | Wat gebeurt er bij ruilen als de pot te weinig geld heeft (§12)? | Die ruil kan dan niet |
| 8 | Wie mag met potgeld tegels kopen in stap 7b? Geen enkele factie heeft die actie (§5, §7). | Stap 7b wordt overgeslagen |
| 9 | Welke koopvoorwaarde hebben de P-tegels? In `data/` staat alleen de voorwaarde om ze te gebruiken. | De gewone voorwaarde van het level (T ≥ 1 of T ≥ 3) |
| 10 | Liggen de tegels die in dit spel te koop zijn vanaf het begin open (§9)? | Ja, geloot bij de opzet |
| 11 | Een Safe Haven in laag 2 of 3 verdwijnt terwijl er vloten van meer families liggen, of er komt een piratenschip op het vakje. Waar gaan die vloten heen (§11)? | Allemaal terug naar de basis; een vloot die er alleen ligt, blijft staan |
| 12 | Telt een vloot die je net in de Dokring koopt als aangekomen, zodat zij daar kan claimen zonder te bewegen (§11)? | Ja |
| 13 | Mag je een vloot splitsen in twee vloten, en mag je schepen wisselen tussen vloten in de basis (§11)? | Nee; een nieuwe vloot ontstaat alleen met schepen van de Scheepswerf, en wisselen kan alleen op het grid |
| 14 | Geeft terugtrekken naar een Safe Haven ook de extra hoofdactie (§11)? | Nee |
| 15 | Blokkeert een vloot van een ander op een Safe Haven in laag 2 of 3 de doorgang (§11)? Er wordt daar niet gevochten, maar alleen de Dokring is als uitzondering genoemd. | Ja; er eindigen mag wel |
