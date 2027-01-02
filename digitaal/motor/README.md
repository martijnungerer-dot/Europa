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

De volgorde van `families` is ook de plaats aan tafel: wie na jou in de lijst staat, zit links van je.

- **Staat.** De hele stand staat in één object dat je als JSON kunt opslaan. `motor.doe` geeft een nieuwe staat en laat de oude heel.
- **Vraag.** Moet een speler iets kiezen buiten een gewone zet om (beurtvolgorde, factiebeloning, tegel kopen), dan staat dat in `staat.vraag` met alle geldige antwoorden.
- **Route.** Een beweging kan onderweg schepen achterlaten en oppikken, met `route: [{ vak, mee }]`: op dat vakje vliegen alleen de schepen in `mee` verder. `motor.zetten` noemt alleen het vertrek met een deel van de vloot; langere routes stelt het scherm zelf samen en `motor.doe` keurt ze.
- **Doorreizen met tussenstops.** Na een gewonnen gevecht, met Strategisch Commando en bij In de Greep van Jupiter mag je onderweg schepen achterlaten en oppikken. Staat `reis` bij de vraag, dan neemt de motor ook een antwoord `{ doel, route, bij }` aan dat niet bij de opties staat.
- **Ruil op een Safe Haven.** De zet `handel` is een voorstel; de andere familie krijgt daarna de vraag of ze akkoord gaat. Bij een invloedskaart en een fiche van het familiebord biedt die iets terug, en beslist de voorsteller. `motor.zetten` noemt alleen eenvoudige ruilen (één soort tegen een andere); gemengde stelt het scherm samen.
- **Verdedigingswerk.** Kopen gaat met `werken` in de zet `scheepswerf`; `motor.zetten` noemt alleen kopen zonder schepen (`vloot: "geen"`), samen met schepen mag ook. Het gekochte werk komt in `familie.fiches` en gaat met `laad-fiche` op een schip. Geplaatst staat het in `grid[vak].werk`; het is van de bezetter en doet in een gevecht mee aan de kant van de verdediger. `gevecht.verdediger` is null als er geen vloot bij ligt.
- **Zaad.** Hetzelfde zaad en dezelfde zetten geven altijd hetzelfde spel.
- **Zicht.** Geef een scherm, computerspeler of server alleen `motor.zicht` en `partij.logboekVoor`, nooit de volle staat. Daarin zitten de geheime biedingen en de volgorde van de stapels.

## Wat werkt

| Onderdeel | Regels |
|---|---|
| Opzet voor 3 tot en met 5 families, beurtvolgorde kiezen met losse invloed in de vuist, 4 tot 6 generaties van 5 rondes, met de race tot 40 | §2, §5, §6 |
| Bieden met geheime factie, rangorde, minimumbod voor plaats 2, beloningen en keuzes | §6, §7 |
| Ontwikkelingslijn: kopen, afkopen met alle opbrengsten (`src/afkoop.ts`), doorschuiven en vallen; het verval van alle 56 personages, met het piratenschip van De Zwarte Kaper, ook wat pas later gebeurt of langs meer families gaat | §14, Bijlage C |
| Personages die op het bord blijven liggen: Kaan, Mei, Amara, Noor en Livia, met de blokjes en de beloningen | §14 |
| Koopeffecten van alle 56 personages, met kaarten die je omdraait (eenmalig of 1× per ronde), en de drie werkplaatsen: Koeriersdienst, Vashti Fabriek en Tinkerwerkplaats | §14, Bijlage C |
| Tegels gebruiken: alle P-tegels, de Academie, de Getijdencentrale en het Kredietkantoor (voor geld), het Diplomatiek Kantoor en de Inlichtingendienst (voor invloed), upgrades (1 P, met geld vanaf level 2), technologiefiches, enginekaarten en de technische subacties; de ability van de Denktank | §7, §9, §10 |
| Alle 24 invloedskaarten: 2 uit 4 kiezen, trekken, de handlimiet, inleveren als middel, en de 35 effecten, ook buiten je eigen beurt | §5, §14 |
| Basis abilities van alle vijf facties, en al hun acties | §7 |
| Eenmalige effecten van de vijf familieborden | §4 |
| Gewone en ultieme Incentives plaatsen, vervullen en in stap 9 weghalen, met het open factiebod van 5 | §14 |
| Tijdlijn, Corporatiekaart, pot, inkomen, ruilen, Publieke Werken | §7, §9, §12, §14, §15 |
| Alle 38 eventkaarten, met de veertien grote gebeurtenissen, ook als restkaart in stap 5 | §14 |
| Missie links en rechts, barometer, alle 16 versnellers, en het resultaat van De Open Bouwplaats en De Nieuwe Vrijhaven | §8, Bijlage B |
| Onderhoud en het hele Noodprotocol, met aanwijzen, om en om beschermen, herstellen, een huis dat onderloopt en leegpompen | §13 |
| Bouwen aan het generatieschip als hoofdactie | §9 |
| Tegels kopen in de generatiewissel, met VP op level 3 en 4, en bouwen met de pot door de winnaar van het Technisch Gilde | §5, §9 |
| Deep Space: grid van 18 vakjes, laagdecks, Reach, vlootlimiet, Scheepswerf, bewegen over hyperlanes, schepen achterlaten en oppikken, ontdekken en kaarten draaien, non-kaarten | §11 |
| Technologiefiches gesloten bewaren op het familiebord en op een schip leggen; verdedigingswerken kopen, meenemen, plaatsen en ermee vechten | §9, §10, §11 |
| Gevechten: schade verdelen, terugtrekken, cascade, doorbraak, herstel | §11 |
| Een bonus kiezen bij aankomst (stap `hemelbonus`) of met de gridactie `activeer`, inname, VP voor bezit en de onderste balk van laag 3; het familiefiche; Safe Havens met extra hoofdactie, die blijven liggen, en de ruil die op elke Safe Haven mag | §11, §12 |
| Prospecteerders (ability en Verkenningsmissie), Deep Space Integratie, startschip en snelheid van Huis Marek | §4, §7, §11 |
| Wetten: een van drie kiezen uit de gesloten stapel, de wet op de tijdlijn, de gesloten stemming aan het einde van de ronde met VP en geld voor de pot, en het effect van alle 33 varianten; opnieuw stemmen en een wet weghalen; Juridisch Vetorecht, Agendazetter en het familiebord van Huis Sarra | §14, §19, Bijlage A en B |
| Eindtelling en gelijkspel | §2 |
| Ongedaan maken binnen de beurt, opslaan en terugspelen | besluit K3b |

| 95 | Wat is "op de kolonie" voor een huis onder water (§13)? | Alles in je beurt behalve de gridactie en wat daarbij hoort. Een invloedskaart inleveren als middel of spelen op het grid mag ook; herstellen, Incentives en legitimiteit omzetten niet. Vragen aan iedereen, zoals stemmen en beschermen, beantwoordt het huis gewoon |
| 96 | Staan er twee huizen onder water, mag je dan eerst het andere leegpompen (§13)? | Nee, eerst je eigen huis |

## Wat nog niet werkt

- **Meer dan 3 schepen na een gevecht** (§11): geen enkel effect voegt nu tijdens een gevecht een schip toe zonder zelf plaats te vragen, dus die regel zit er nog niet in.
- **Kaartteksten.** Eenvoudige teksten ("+2 invloed", "Verlies 2 geld aan…") leest de motor zelf uit `data/`. Bijzondere teksten staan letterlijk in `src/personages.ts`, `src/afkoop.ts`, `src/techniek.ts`, `src/gebeurtenissen.ts`, `src/invloedskaarten.ts` en `src/inhoud.ts`. Verandert zo'n tekst in `data/`, dan kent de motor hem niet meer en meldt een test dat.

De motor doet nooit alsof: een kaart of versneller waarvan hij het effect niet kan uitvoeren, is niet te koop (afkopen kan wel). Een verval- of eventtekst die hij niet kan uitvoeren, meldt hij als `open-effect`.

## Vragen voor Martijn

Martijn beantwoordde op 2-1-2027 de 27 vragen die je aan tafel merkt (keuzepagina, "Regels voor de testpartij"). De antwoorden staan in `BESLUITEN.md`. De zestien vragen over het grid (14, 16, 18, 19, 22, 28, 29, 30, 32, 37, 47, 49, 58, 59, 83 en 90) besliste hij later die dag; ze staan in §11, Kaarten op het grid.

Hier geven de regels geen antwoord. De motor gebruikt zolang de voorlopige keuze; dat is geen besluit. Vraag 1, 2, 3, 4, 5, 8, 9, 11, 12, 13, 15, 17, 23, 25, 26, 27, 31, 33, 36, 38, 39, 54, 61, 63, 66 t/m 70, 73, 75 t/m 77, 81 en 82 zijn beantwoord en staan nu in §5, §7, §8, §9, §10, §11, §14, §19 en Bijlage A en C. Vraag 48 (Loodsen) is vervallen met het nieuwe effect van die versneller.

| Nr. | Vraag | Voorlopig in de motor |
|---|---|---|
| 10 | Liggen de tegels die in dit spel te koop zijn vanaf het begin open (§9)? | Ja, geloot bij de opzet |
| 35 | Je volgende factiebod ligt open door de Dubbelagent, en je legt met de Protocolchef twee munten. Liggen ze allebei open? | Ja |
| 40 | Amara of Kaan ligt op een tegel en je krijgt via een ander personage gratis een upgrade of fiche (§9, Bijlage C). Telt dat als de tegel gebruiken? | Gratis upgrades, fiches en enginekaarten van een personage gaan altijd door, zonder geld voor Kaan. |
| 44 | Moet je voor het gebruiken van de Academie en de Getijdencentrale ook de T-eis van de koop halen (§9, Bijlage A)? | Ja: T ≥ 6 en T ≥ 9, net als bij een upgrade van dat level |
| 45 | De Grote Sluis kan in één generatie twee keer worden gebruikt, bijvoorbeeld via de Getijdencentrale. Hebben alle vloten dan +2 snelheid? | Nee, het blijft +1; de verplaatsing krijg je wel twee keer |
| 53 | Telt een tegel van Bouwploeg mee als eerste tegel bij Gereguleerde aanbesteding (§19)? | Nee, alleen tegels uit de bouwstap van de generatiewissel |
| 62 | Leg je een kaart klaar en gebruik je hem niet: ben je hem kwijt (§14)? | Nee, hij blijft in je hand |
| 64 | Kost het materiaal van De Markt op het IJs of De Grote Veiling je hoofdactie (§14)? | Nee |
| 78 | De tegel naast de Tinkerwerkplaats is verplaatst met Herstructurering (§7, Bijlage C). Schuift de prijs in de werkplaats mee? | Ja, het is dezelfde actie |
| 79 | Kun je met Herstructurering ook een ondergelopen tegel verplaatsen (§7)? | Ja; hij blijft ondergelopen |
| 80 | Vanaf wanneer werkt de ability van de Corporatie in de generatiewissel (§7)? | Vanaf het moment dat je haar wint, tot de beloningen van de volgende factieresolutie |
| 87 | Je wint een Actie met een VP-haak, maar pas later in die generatiewissel blijkt het de laatste generatie (§2, §7). Krijg je de 1 VP? | Ja, altijd bij de eindtelling |
| 89 | Je kocht een kaart af voor "je volgende aankoop op een tegel kost 4 geld minder" en neemt daarna een upgrade van level 1, die geen geld kost (§14). Ben je de korting dan kwijt? | Nee, je bewaart haar tot een aankoop die wel geld kost, uiterlijk tot het einde van de generatie |
| 93 | Mag je een werkplaats met Herstructurering naar een ander level verplaatsen (§7, §9)? | Nee, een werkplaats neemt geen plek in |
| 94 | Open protocollen en Publieke certificering (§19) noemen je T, maar een technologiefiche vraagt D en twee enginekaarten vragen I. Gelden ze daar ook? | Ja: de eis van de aankoop is 1 lager, of je krijgt de korting als je spoor hoger is dan de eis, welk spoor het ook is |
