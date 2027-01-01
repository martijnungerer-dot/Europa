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
| Onderhoud en het hele Noodprotocol, met aanwijzen, beschermen en herstellen | §13 |
| Tegels kopen in de statusfase, met VP op level 3 en 4, bouwen met de pot door de winnaar van het Technisch Gilde, en het generatieschip | §5, §9 |
| Deep Space: grid van 18 vakjes, laagdecks, Reach, vlootlimiet, Scheepswerf, bewegen over hyperlanes, schepen achterlaten en oppikken, ontdekken en kaarten draaien, non-kaarten | §11 |
| Technologiefiches gesloten bewaren op het familiebord en op een schip leggen; verdedigingswerken kopen, meenemen, plaatsen en ermee vechten | §9, §10, §11 |
| Gevechten: schade verdelen, terugtrekken, cascade, doorbraak, herstel | §11 |
| Een bonus kiezen bij aankomst (stap `hemelbonus`) of met de gridactie `activeer`, inname, VP voor bezit en de onderste balk van laag 3; het familiefiche; Safe Havens met extra hoofdactie, die blijven liggen, en de ruil die op elke Safe Haven mag | §11, §12 |
| Prospecteerders (ability en Verkenningsmissie), Deep Space Integratie, startschip en snelheid van Huis Marek | §4, §7, §11 |
| Wetten: een van drie kiezen uit de gesloten stapel, de wet op de tijdlijn, de gesloten stemming aan het einde van de ronde met VP en geld voor de pot, en het effect van alle 33 varianten; opnieuw stemmen en een wet weghalen; Juridisch Vetorecht, Agendazetter en het familiebord van Huis Sarra | §14, §19, Bijlage A en B |
| Eindtelling en gelijkspel | §2 |
| Ongedaan maken binnen de beurt, opslaan en terugspelen | besluit K3b |

## Wat nog niet werkt

- **Meer dan 3 schepen na een gevecht** (§11): geen enkel effect voegt nu tijdens een gevecht een schip toe zonder zelf plaats te vragen, dus die regel zit er nog niet in.
- **Kaartteksten.** Eenvoudige teksten ("+2 invloed", "Verlies 2 geld aan…") leest de motor zelf uit `data/`. Bijzondere teksten staan letterlijk in `src/personages.ts`, `src/afkoop.ts`, `src/techniek.ts`, `src/gebeurtenissen.ts`, `src/invloedskaarten.ts` en `src/inhoud.ts`. Verandert zo'n tekst in `data/`, dan kent de motor hem niet meer en meldt een test dat.

De motor doet nooit alsof: een kaart of versneller waarvan hij het effect niet kan uitvoeren, is niet te koop (afkopen kan wel). Een verval- of eventtekst die hij niet kan uitvoeren, meldt hij als `open-effect`.

## Vragen voor Martijn

De vragen die je aan tafel merkt (6, 7, 16, 17, 20, 21, 24, 34, 41, 42, 43, 46, 50, 51, 52, 55, 57, 60, 65, 71, 72, 74, 85, 86, 88, 91 en 92) staan sinds 1-1-2027 op de keuzepagina, onder "Regels voor de testpartij". Vragen over de grid gaan mee in het stappenplan voor de grid.

Hier geven de regels geen antwoord. De motor gebruikt zolang de voorlopige keuze; dat is geen besluit. Vraag 1, 2, 3, 4, 5, 8, 9, 11, 12, 13, 15, 23, 25, 26, 27, 31, 33, 36, 38, 39, 54, 61, 63, 66 t/m 70, 73, 75 t/m 77, 81 en 82 zijn beantwoord en staan nu in §5, §7, §8, §9, §11, §14, §19 en Bijlage A en C. Vraag 48 (Loodsen) is vervallen met het nieuwe effect van die versneller.

| Nr. | Vraag | Voorlopig in de motor |
|---|---|---|
| 6 | Mag je je hoofdactie overslaan (§6)? | Ja |
| 7 | Wat gebeurt er bij ruilen als de pot te weinig geld heeft (§12)? | Die ruil kan dan niet |
| 10 | Liggen de tegels die in dit spel te koop zijn vanaf het begin open (§9)? | Ja, geloot bij de opzet |
| 14 | Geeft terugtrekken naar een Safe Haven ook de extra hoofdactie (§11)? | Nee |
| 16 | Hoeveel technologiefiches van elke soort zijn er (§10)? En mag een gekocht fiche op elk eigen schip, waar het ook ligt? | N − level, minstens 1, net als bij upgrades; ja, op elk schip. Een bewaard fiche alleen op een schip in de basis, de Dokring of op de Scheepswerf (§10) |
| 17 | Geldt voor een aankoop op een tegel ook de D-voorwaarde van die tegel (§10)? | Nee, alleen de T-drempel van het level: 1, 3, 6 of 9. Heeft de tegel een voorwaarde zonder T, zoals G ≥ 2 bij het Onderhoudscorps, dan geldt die in plaats van de drempel |
| 18 | Wie zet in een gevechtsronde het eerst technologiefiches in (§10, §11)? | Eerst de aanvaller, dan de verdediger |
| 19 | Decoy Suite geeft extra verdediging in één gevecht. Wat gebeurt er daarna met schade die het schip dan te veel heeft? | Die vervalt; het schip overleeft |
| 20 | Het Noodprotocol wijst tegels aan, maar alle tegels die nog over zijn, zijn beschermd door het Pompstation (§9, §13). Wat gebeurt er met de rest van het tekort? | Die vervalt |
| 21 | Wanneer kies je de factie voor het Onderhandelingsmandaat (§10)? | Geheim, aan het einde van de biedfase |
| 22 | Geldt korting op de Scheepswerf per schip of per aankoop (§10)? | Per aankoop, dus één keer per gridactie |
| 24 | Welke acties mag je met een Incentive vragen, en wanneer in de statusfase is het je beurt om er een te plaatsen (§14)? | Tegel kopen, gebruiken of herstellen, kaart kopen of afkopen, missie links of rechts, open bod van 5, vloot op een vakje; in de statusfase kan het als jij aan de beurt bent bij de aanschaf van tegels (stap 7) |
| 28 | Verkenner Solveig brengt een schip met RCS Stuwers mee (Bijlage C). En als die fiches op zijn? | Het schip komt zonder fiche |
| 29 | Senator Voran rekent als je vloot "vanuit een lagere laag" in laag 2 of 3 komt (Bijlage C). Telt een schip dat door een kaart of tegel daar wordt neergezet? | Nee, alleen een beweging |
| 30 | De Smokkelaarsloods laat 1× per ronde één vloot één blokkade passeren (Bijlage C). Wanneer draait de kaart om? | Vanzelf, zodra je vloot er zonder de kaart niet kan komen. Zet je een Whisperdrive in, dan gaat die voor |
| 32 | De Zwarte Kaper valt en de getrokken laag-2-kaart is geen hemellichaam (Bijlage C). Waar komt het piratenschip? | Op een vakje naar keuze in laag 2 zonder hemellichaam en zonder vloot; de getrokken kaart doet gewoon haar werk |
| 34 | Gezant Mira maakt je 2e in het Technisch Gilde 1e. Telt dat ook in het Noodprotocol (§13)? | Ja |
| 35 | Je volgende factiebod ligt open door de Dubbelagent, en je legt met de Protocolchef twee munten. Liggen ze allebei open? | Ja |
| 37 | Geldt de Bergingskapitein ook na een gevecht waar je zelf niet bij was (Bijlage C)? | Ja, na elk gevecht |
| 40 | Amara of Kaan ligt op een tegel en je krijgt via een ander personage gratis een upgrade of fiche (§9, Bijlage C). Telt dat als de tegel gebruiken? | Gratis upgrades, fiches en enginekaarten van een personage gaan altijd door, zonder geld voor Kaan. |
| 41 | Na de onthulling mag de ene familie een munt verplaatsen (Dubbelagent) en een andere haar bod met 2 verhogen (Livia, gekocht). Wie gaat eerst? | Eerst de munt, dan het hogere bod |
| 42 | Met Noor wint een familie hooguit één factie (§14). Blijft zij in het Technisch Gilde wel de hoogste bieder voor het Noodprotocol (§13)? | Ja; alleen de 1e plaats vervalt, en het geld voor beschermen gaat dan naar de pot |
| 43 | Je kocht Amara en hebt ook de ability van de Denktank. Welke gebruik je bij een upgrade die al verkocht is? | Eerst de Denktank; Amara blijft dan over voor later |
| 44 | Moet je voor het gebruiken van de Academie en de Getijdencentrale ook de T-eis van de koop halen (§9, Bijlage A)? | Ja: T ≥ 6 en T ≥ 9, net als bij een upgrade van dat level |
| 45 | De Grote Sluis kan in één generatie twee keer worden gebruikt, bijvoorbeeld via de Getijdencentrale. Hebben alle vloten dan +2 snelheid? | Nee, het blijft +1; de verplaatsing krijg je wel twee keer |
| 46 | Kan een tegel die je met Bouwploeg koopt dezelfde generatie al onderlopen (Bijlage B, §13)? | Ja; hij kost alleen nog geen onderhoud |
| 47 | In de Greep van Jupiter beweegt een vloot buiten een beurt (§14). Geeft een Safe Haven dan een extra hoofdactie, en werkt Strategisch Commando? | Nee, allebei niet |
| 49 | Heeft een piratenschip met Gemilitariseerde grens ook +1 aanval (§19)? | Ja; het kost alleen geen onderhoud |
| 50 | Kan een variant zonder stemmen winnen door de stembonus op de kaart (§19)? | Ja |
| 51 | Geldt Open protocollen (je T telt 1 hoger) ook voor technische subacties (§19)? | Nee, alleen voor het kopen van een upgrade, fiche of enginekaart |
| 52 | Links bijdragen kost met Vrijwillig initiatief 1 geld extra (§19). Telt dat geld mee voor de barometer? | Nee, het gaat naar de bank |
| 53 | Telt een tegel van Bouwploeg mee als eerste tegel bij Gereguleerde aanbesteding (§19)? | Nee, alleen tegels uit de bouwstap van de statusfase |
| 55 | Sommige kaarten speel je buiten je beurt (§14). Vraagt het bord iedereen, of alleen wie zo'n kaart heeft? | Alleen wie een kaart heeft die nu kan. Aan de vraag kan de tafel dus merken dat iemand iets in de hand heeft |
| 56 | Betaalt een tegel van Bouwvergunning dezelfde generatie al onderhoud (§13, §14)? | Ja, anders dan bij Bouwploeg |
| 57 | Telt de extra stemkracht van Motie van orde mee voor de grootste steun (§14, §19)? | Nee, alleen voor de variant |
| 58 | Slagorde telt de aanval van naburige vloten mee (§14). Ook hun bonussen? | Nee, alleen de aanval op de schepen zelf |
| 59 | Geeft Vuur tijdens de terugtocht schade door een schild of Verstevigde Romp heen (§14)? | Ja, die golden voor de ronde die voorbij is |
| 60 | Werkt Publieke garantie ook als je een versneller koopt (§8, §14)? | Ja, dat is ook bijdragen |
| 62 | Leg je een kaart klaar en gebruik je hem niet: ben je hem kwijt (§14)? | Nee, hij blijft in je hand |
| 64 | Kost het materiaal van De Markt op het IJs of De Grote Veiling je hoofdactie (§14)? | Nee |
| 65 | Een personage met een werkplaats komt later weer op de lijn, terwijl zijn werkplaats er nog ligt (Bijlage C). Is hij te koop? | Nee, alleen af te kopen |
| 71 | Kosten de Koeriersdienst, de Vashti Fabriek en de Tinkerwerkplaats onderhoud, en kunnen ze onderlopen (§13, Bijlage C)? | Nee, allebei niet |
| 72 | Mag Consul Baret een factie kiezen waar je niet op bood (Bijlage C)? | Ja; in de laatste generatie doet hij niets meer |
| 74 | Telt een tegel van Versnelde Bouw mee voor de 2 tegels per generatie (§7, §9)? | Ja, en hij betaalt gewoon onderhoud |
| 78 | De tegel naast de Tinkerwerkplaats is verplaatst met Herstructurering (§7, Bijlage C). Schuift de prijs in de werkplaats mee? | Ja, het is dezelfde actie |
| 79 | Kun je met Herstructurering ook een ondergelopen tegel verplaatsen (§7)? | Ja; hij blijft ondergelopen |
| 80 | Vanaf wanneer werkt de ability van de Corporatie in de statusfase (§7)? | Vanaf het moment dat je haar wint, tot de beloningen van de volgende factieresolutie |
| 83 | Je plaatst met Havenrechten een schip op een Safe Haven (Bijlage B). Krijg je de extra hoofdactie van een aankomst, en mag het op elke Safe Haven? | Nee, neerzetten is geen aankomst; alleen op een Safe Haven binnen je Reach waar geen vloot van een ander ligt |
| 85 | Je koopt Magistraat Corwin en er is geen wet om opnieuw over te stemmen (§19, Bijlage C). Mag dat? | Ja; je krijgt dan alleen de +2 stemkracht |
| 86 | Iemand haalt de 40 VP pas in de statusfase, bijvoorbeeld bij de missie (§2). Eindigt het spel dan al? | Ja, deze generatie is dan de laatste |
| 87 | Je wint een Actie met een VP-haak, maar pas later in die statusfase blijkt het de laatste generatie (§2, §7). Krijg je de 1 VP? | Ja, altijd bij de eindtelling |
| 88 | Twee families hebben evenveel VP bij het generatieschip (§9). Wie kiest eerst? | Wie eerder in de beurtvolgorde staat |
| 89 | Je kocht een kaart af voor "je volgende aankoop op een tegel kost 4 geld minder" en neemt daarna een upgrade van level 1, die geen geld kost (§14). Ben je de korting dan kwijt? | Nee, je bewaart haar tot een aankoop die wel geld kost, uiterlijk tot het einde van de generatie |
| 90 | Een vloot met +1 snelheid van het afkopen splitst zich of gaat samen met een andere vloot (§14). Welke vloot houdt de bonus? | Schepen die je afsplitst verliezen hem; na samenvoegen heeft de hele vloot hem |
| 91 | Bij een wetstemming heeft de ene familie Motie van orde en de andere Juridisch Vetorecht (§14, Bijlage A). Wie gaat eerst? | Eerst alle invloedskaarten, daarna het Vetorecht |
| 92 | De Meteorenstorm geeft elke vloot in laag 2 en 3 schade (§14). Ook een verdedigingswerk? | Nee, alleen vloten |
