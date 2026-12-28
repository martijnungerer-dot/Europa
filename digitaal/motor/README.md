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
- **Verdedigingswerk.** Kopen gaat met `werken` in de zet `scheepswerf`; `motor.zetten` noemt alleen kopen zonder schepen (`vloot: "geen"`), samen met schepen mag ook. Het gekochte werk komt in `familie.fiches` en gaat met `laad-fiche` op een schip. Geplaatst staat het in `grid[vak].werk`; het is van de bezetter en doet in een gevecht mee aan de kant van de verdediger. `gevecht.verdediger` is null als er geen vloot bij ligt.
- **Zaad.** Hetzelfde zaad en dezelfde zetten geven altijd hetzelfde spel.
- **Zicht.** Geef een scherm, computerspeler of server alleen `motor.zicht` en `partij.logboekVoor`, nooit de volle staat. Daarin zitten de geheime biedingen en de volgorde van de stapels.

## Wat werkt

| Onderdeel | Regels |
|---|---|
| Opzet voor 3 tot en met 5 families, beurtvolgorde kiezen, 5 generaties van 5 rondes | §5, §6 |
| Bieden met geheime factie, rangorde, minimumbod voor plaats 2, beloningen en keuzes | §6, §7 |
| Ontwikkelingslijn: kopen, afkopen, doorschuiven en vallen; het verval van 55 van de 56 personages, met het piratenschip van De Zwarte Kaper, ook wat pas later gebeurt of langs meer families gaat | §14, Bijlage C |
| Personages die op het bord blijven liggen: Kaan, Mei, Amara, Noor en Livia, met de blokjes en de beloningen | §14 |
| Koopeffecten van 48 van de 56 personages, met kaarten die je omdraait (eenmalig of 1× per ronde) | §14, Bijlage C |
| Tegels gebruiken: de vier P-tegels van level 1 en 2, upgrades, technologiefiches, enginekaarten en de technische subacties; de ability van de Denktank | §7, §9, §10 |
| Incentives plaatsen, vervullen en weghalen, met het open factiebod van 5 (nog met de oude regel, zie hieronder) | §14 |
| Tijdlijn, Corporatiekaart, pot, inkomen, ruilen, Publieke Werken | §7, §9, §12, §14, §15 |
| Missie links en rechts, barometer | §8 |
| Onderhoud en het hele Noodprotocol, met aanwijzen, beschermen en herstellen | §13 |
| Tegels kopen in de statusfase | §5, §9 |
| Deep Space: grid van 18 vakjes, laagdecks, Reach, vlootlimiet, Scheepswerf, bewegen over hyperlanes, schepen achterlaten en oppikken, ontdekken en kaarten draaien, non-kaarten | §11 |
| Technologiefiches gesloten bewaren op het familiebord en op een schip leggen; verdedigingswerken kopen, meenemen, plaatsen en ermee vechten | §9, §10, §11 |
| Gevechten: schade verdelen, terugtrekken, cascade, doorbraak, herstel | §11 |
| Claims, inname, bezetting en de bonussen van laag 3; het familiefiche; Safe Havens met extra hoofdactie, die blijven liggen | §11, §12 |
| Prospecteerders (ability en Verkenningsmissie), Deep Space Integratie, startschip en snelheid van Huis Marek | §4, §7, §11 |
| Eindtelling en gelijkspel | §2 |
| Ongedaan maken binnen de beurt, opslaan en terugspelen | besluit K3b |

## Wat nog niet werkt

- **Deep Space, de rest** (§11): ruilen op een Safe Haven, en tussenstops bij het doorreizen na een gewonnen gevecht of met Strategisch Commando (een deel achterlaten bij vertrek en samengaan bij aankomst kan wel). Nog geen enkel effect in de motor voegt tijdens een gevecht een schip toe, dus de regel voor meer dan 3 schepen na een gevecht zit er nog niet in.
- **Vier tegels van level 3 en 4** (§9, Bijlage A): Academie, Kelpkoepel, De Grote Sluis en Getijdencentrale zijn te koop, maar hun actie is nog niet te gebruiken.
- **Nieuwe Incentives** (§14, 28-12-2026): de motor werkt nog met de vrije inzet. Nog om te zetten: vaste prijs van 2 geld, beloning 2 tot 5, minstens 2 families, meteen terug na vervullen, weghalen alleen in stap 9, en de ultieme Incentive van 8 geld.
- **Signaalonderschepping en Juridisch Vetorecht** (enginekaarten, §10): zie vraag 27; het vetorecht hoort bij de wetten.
- **Wetten** (§19): de varianten staan alleen als tekst in de regels, niet in `data/`.
- **Personages.** Magistraat Corwin wacht op de nieuwe wetregels, zowel bij kopen als bij verval. Zeven andere koopeffecten zitten er nog niet in: Tinkerer, Vashti, Renn, Baret, Marktspeculant, Vance en Dahl.
- **Kaartteksten.** Eenvoudige teksten ("+2 invloed", "Verlies 2 geld aan…") leest de motor zelf uit `data/`. Bijzondere teksten staan letterlijk in `src/personages.ts` en `src/techniek.ts`. Verandert zo'n tekst in `data/`, dan kent de motor hem niet meer en meldt een test dat. Van de versnellers werken er 8 van de 12, van de eventkaarten 13 van de 38 (de veertien grote gebeurtenissen van 28-12-2026 meldt hij als `open-effect`).
- **De overige factie-acties en basis abilities**: de motor houdt bij wie ze heeft, maar voert ze niet uit. Wel klaar: de Corporatiekaart, Verkenningsmissie, Deep Space Integratie en de abilities van de Prospecteerders en de Denktank.
- **Eenmalige effecten van de familieborden** (§4), behalve de snelheid van Huis Marek.
- **Invloedskaarten** (§14): alleen het aantal wordt bijgehouden.

De motor doet nooit alsof: een kaart of versneller waarvan hij het effect niet kan uitvoeren, is niet te koop (afkopen kan wel). Een verval- of eventtekst die hij niet kan uitvoeren, meldt hij als `open-effect`.

## Vragen voor Martijn

Hier geven de regels geen antwoord. De motor gebruikt zolang de voorlopige keuze; dat is geen besluit. Vraag 1, 2, 11, 13, 15, 33 en 36 zijn beantwoord en staan nu in §5, §7, §11 en Bijlage C.

| Nr. | Vraag | Voorlopig in de motor |
|---|---|---|
| 3 | Bij welke I-waarden liggen de vier Incentivedrempels (§14)? | I ≥ 1, 4, 7 en 10 |
| 4 | Mag één familie meer dan één vakje aan de linkerkant van de missie vullen (§8)? | Ja |
| 5 | Mag een versneller meer dan één keer per generatie worden gebruikt, ook door dezelfde familie (§8)? | Ja |
| 6 | Mag je je hoofdactie overslaan (§6)? | Ja |
| 7 | Wat gebeurt er bij ruilen als de pot te weinig geld heeft (§12)? | Die ruil kan dan niet |
| 8 | Wie mag met potgeld tegels kopen in stap 7b? Geen enkele factie heeft die actie (§5, §7). | Stap 7b wordt overgeslagen |
| 9 | Welke koopvoorwaarde hebben de P-tegels? In `data/` staat alleen de voorwaarde om ze te gebruiken. | De gewone voorwaarde van het level (T ≥ 1 of T ≥ 3) |
| 10 | Liggen de tegels die in dit spel te koop zijn vanaf het begin open (§9)? | Ja, geloot bij de opzet |
| 12 | Telt een vloot die je net in de Dokring koopt als aangekomen, zodat zij daar kan claimen zonder te bewegen (§11)? | Ja |
| 14 | Geeft terugtrekken naar een Safe Haven ook de extra hoofdactie (§11)? | Nee |
| 16 | Hoeveel technologiefiches van elke soort zijn er (§10)? En mag een gekocht fiche op elk eigen schip, waar het ook ligt? | N − level, minstens 1, net als bij upgrades; ja, op elk schip. Een bewaard fiche alleen op een schip in de basis, de Dokring of op de Scheepswerf (§10) |
| 17 | Geldt voor een aankoop op een tegel ook de D-voorwaarde van die tegel (§10)? | Nee, alleen de T-drempel van het level: 1, 3, 6 of 9 |
| 18 | Wie zet in een gevechtsronde het eerst technologiefiches in (§10, §11)? | Eerst de aanvaller, dan de verdediger |
| 19 | Decoy Suite geeft extra verdediging in één gevecht. Wat gebeurt er daarna met schade die het schip dan te veel heeft? | Die vervalt; het schip overleeft |
| 20 | Het Noodprotocol wijst tegels aan, maar alle tegels die nog over zijn, zijn beschermd door het Pompstation (§9, §13). Wat gebeurt er met de rest van het tekort? | Die vervalt |
| 21 | Wanneer kies je de factie voor het Onderhandelingsmandaat (§10)? | Geheim, aan het einde van de biedfase |
| 22 | Geldt korting op de Scheepswerf per schip of per aankoop (§10)? | Per aankoop, dus één keer per gridactie |
| 23 | Het Pompstation geeft de actie van de gekozen tegel. Op de Scheepswerf zijn dat drie gratis schepen (§9). Is dat de bedoeling? Het is erg sterk. | Ja: schepen kosten dan geen geld, materialen of gridactie |
| 24 | Welke acties mag je met een Incentive vragen, en mag je er ook in de statusfase een plaatsen (§14)? | Tegel kopen, gebruiken of herstellen, kaart kopen of afkopen, missie links of rechts, open bod van 5, vloot op een vakje; alleen plaatsen in je eigen biedbeurt |
| 25 | Krijg je je inzet terug als je je eigen Incentive weghaalt (§14)? | Nee |
| 26 | Wat is een "infrastructuuractivatie" bij Contractarbeiders, Chef-Werktuigbouw en Hoofd Onderhoud (Bijlage C)? P-tegels hebben geen geldprijs, dus korting doet daar niets. | Een P-tegel gebruiken en elke aankoop op een tegel; de Scheepswerf niet |
| 27 | Signaalonderschepping kijkt naar biedingen aan het einde van de biedfase, vlak voordat alles open gaat (§10). Wat heb je er dan aan? | Niet te koop |
| 28 | Verkenner Solveig brengt een schip met RCS Stuwers mee (Bijlage C). En als die fiches op zijn? | Het schip komt zonder fiche |
| 29 | Senator Voran rekent als je vloot "vanuit een lagere laag" in laag 2 of 3 komt (Bijlage C). Telt een schip dat door een kaart of tegel daar wordt neergezet? | Nee, alleen een beweging |
| 30 | De Smokkelaarsloods laat 1× per ronde één vloot één blokkade passeren (Bijlage C). Wanneer draait de kaart om? | Vanzelf, zodra je vloot er zonder de kaart niet kan komen. Zet je een Whisperdrive in, dan gaat die voor |
| 31 | Veteraan Kade haalt een schip weg vóór het verdelen van de schade (Bijlage C). Telt de aanval van dat schip nog mee, en mag het ook een schip buiten het gevecht zijn? | Ja, de aanval stond al vast; alleen een schip uit dit gevecht. Is er geen plaats in de basis, dan gaat het naar de Scheepswerf |
| 32 | De Zwarte Kaper valt en de getrokken laag-2-kaart is geen hemellichaam (Bijlage C). Waar komt het piratenschip? | Op een vakje naar keuze in laag 2 zonder hemellichaam en zonder vloot; de getrokken kaart doet gewoon haar werk |
| 34 | Gezant Mira maakt je 2e in het Technisch Gilde 1e. Telt dat ook in het Noodprotocol (§13)? | Ja |
| 35 | Je volgende factiebod ligt open door de Dubbelagent, en je legt met de Protocolchef twee munten. Liggen ze allebei open? | Ja |
| 37 | Geldt de Bergingskapitein ook na een gevecht waar je zelf niet bij was (Bijlage C)? | Ja, na elk gevecht |
| 38 | Kaan maakt elke activatie en aankoop op zijn level 1 geld duurder (§14). Gaat een korting, zoals die van Hoofd Onderhoud, daar ook van af? En betaal je per schip op de Scheepswerf? | Ja, de korting gaat van het hele bedrag af en de pot krijgt wat er van Kaans geld overblijft; één keer per aankoop, niet per schip |
| 39 | Wie Amara wegstuurt van de Scheepswerf, gebruikt die tegel meteen (§14). Kost dat ook de gridactie? | Nee, wel het geld en de materialen |
| 40 | Amara of Kaan ligt op een tegel en je krijgt via een ander personage gratis een upgrade of fiche, of via het Pompstation gratis schepen (§9, Bijlage C). Telt dat als de tegel gebruiken? | Gratis upgrades, fiches en enginekaarten van een personage gaan altijd door, zonder geld voor Kaan. Het Pompstation geeft geen gratis schepen zolang Amara op de Scheepswerf ligt; bij Kaan wel, zonder extra geld |
| 41 | Na de onthulling mag de ene familie een munt verplaatsen (Dubbelagent) en een andere haar bod met 2 verhogen (Livia, gekocht). Wie gaat eerst? | Eerst de munt, dan het hogere bod |
| 42 | Met Noor wint een familie hooguit één factie (§14). Blijft zij in het Technisch Gilde wel de hoogste bieder voor het Noodprotocol (§13)? | Ja; alleen de 1e plaats vervalt, en het geld voor beschermen gaat dan naar de pot |
| 43 | Je kocht Amara en hebt ook de ability van de Denktank. Welke gebruik je bij een upgrade die al verkocht is? | Eerst de Denktank; Amara blijft dan over voor later |
