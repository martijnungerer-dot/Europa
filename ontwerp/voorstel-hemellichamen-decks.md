# Voorstel: de hemellichamen-decks

**Status:** verwerkt als TESTBASELINE in §11 en `data/hemellichamen.csv` (15-12-2026). Dit document blijft de onderbouwing.
**Taak:** issue #15, Airtable "Hemellichamen-decks ontwerpen". Oorspronkelijk voor Codex; op 14-12-2026 via chat door Martijn aan Claude gegeven, omdat Codex geen omgeving voor deze repository heeft.
**Bronnen:** §11 (Deep Space, opbrengsttabel, Safe Haven), §15 (opbrengstbanden), §3 (conversietabel), §2 en `ontwerp/voorstel-eindtelling-vp.md` (VP-banden), `ontwerp/voorstel-beurtstructuur-en-vloten.md` deel 2a, `ontwerp/rekenmodellen/vp-model.py` (verwachte claims).

## 1. Samenvatting

| Deck | Kaarten | Hemellichamen | Safe Havens | Non-kaarten |
|---|---|---|---|---|
| Dokring | 5 (3 gelegd bij de opzet) | 4 | 1 (permanent) | 0 |
| Laag 2 | 20 | 14 (11 met 1 VP) | 4 (20%) | 2 (10%) |
| Laag 3 | 12 | 6 (5 met 3 VP) | 2 (17%) | 4 (33%) |

Samen 37 kaarten. Verwacht: ongeveer 19 ontdekkingen per partij en 3,6 Safe Havens in laag 2 en 3, dus **0,73 per generatie** (streefdoel 0,75).

## 2. Uitgangspunten

**Geldwaarde.** Volgens §3: 1 geld = 1, 1 materiaal = 2, 1 losse invloed = 3, 1 VP = 9. Voor een **ontwikkelingstoken** (T, D of G) bestaat geen vaste waarde. Ik reken met **≈ 4** (een L1-tegel kost 4 geldwaarde en geeft 1 token plus een effect; de Dokringband van 3–4 sluit hierop aan). Een L1-technologiefiche telt als 4 (§15).

**Opbrengstbanden (§15).** Dokring ≈ 3–4, laag 2 ≈ 6–8 plus 2 geld naar de pot, laag 3 ≈ 10–14 plus 2 geld naar de pot plus een unieke actiebonus.

**VP-banden (voorstel eindtelling, antwoord Martijn 14-12-2026).** Laag 2: 1 VP op ongeveer 80% van de hemellichamen. Laag 3: 3 VP. Dokring: 0 VP. Een kaart met VP geeft minder van de rest (§2).

**Structureel inkomen.** Elke hemellichaamkaart in laag 2 en 3 geeft rechts **2 geld naar de pot** (startpunt §11). Ik varieer dit bewust niet: één getal is makkelijker te onthouden en het potmodel (§15) rekent ermee.

**Hyperlanes.** Notatie met windrichtingen: **N** is de richting van de hogere laag (weg van Europa), **Z** de richting van de Dokring. De acht richtingen zijn N, NO, O, ZO, Z, ZW, W, NW. Kaarten liggen altijd rechtop; draaien mag niet. (GEWIJZIGD 20-12-2026: draaien mag, zie §11 en `ontwerp/voorstel-hyperlanes-nieuw-grid.md`.) Laag 2: 5–8 open, laag 3: 1–8 open (§11). Lege vakjes en de Dokring hebben alle 8 open.

## 3. Verwacht aantal ontdekkingen per generatie

Ontdekken kan via een gridactie (beweging eindigt op een leeg vakje), via events (zoals "Onder het ijs ligt nog iets") en via ontwikkelingskaarten en tegels (Kapitein Voss, Verkenner Solveig, De Zwarte Kaper bij verval, het Diepteboorstation, Nieuwe Grens). Laag 2 vraagt Reach 2 (T ≥ 3 én D ≥ 2), laag 3 Reach 3 (T ≥ 6 én D ≥ 4). Volgens de streefprofielen (§15) haalt een D-specialist Reach 2 eind generatie 1 en Reach 3 rond generatie 3.

Schatting voor 4 spelers, 5 rondes per generatie (20 gridacties per generatie aan tafel). Het aantal claims sluit aan op het VP-model (`CLAIMS_L2`, `CLAIMS_L3`, tafelplafond 4 en 2); ontdekkingen liggen iets hoger, omdat niet elk ontdekt hemellichaam wordt geclaimd en non-kaarten ook trekkingen zijn.

| Generatie | Laag 2 (gridactie + kaarten) | Laag 3 | Samen |
|---|---|---|---|
| 1 | 0,2 | 0 | 0,2 |
| 2 | 2,0 | 0,3 | 2,3 |
| 3 | 3,5 | 1,0 | 4,5 |
| 4 | 4,0 | 1,8 | 5,8 |
| 5 | 4,0 | 2,3 | 6,3 |
| **Partij** | **13,7** | **5,4** | **19,1** |
| **Gemiddeld per generatie** | 2,7 | 1,1 | **3,8** |

**Aandeel Safe Havens.** Streefdoel 0,75 per generatie, dus 3,75 per partij. Aandeel ≈ 0,75 / 3,8 ≈ **20%** van alle trekkingen. Met 4 Safe Havens in 20 laag-2-kaarten en 2 in 12 laag-3-kaarten:

- laag 2: 13,7 × 4/20 = 2,74
- laag 3: 5,4 × 2/12 = 0,90
- samen 3,64 per partij = **0,73 per generatie**.

**Spreiding.** Een voorzichtige tafel (laag 2: 10, laag 3: 3 trekkingen) ziet ongeveer 2,5 Safe Havens (0,5 per generatie); een agressieve tafel (20 en 9) ongeveer 5,5 (1,1 per generatie). Generatie 1 heeft vrijwel nooit een Safe Haven in laag 2 of 3; de Safe Haven in de Dokring (kans 3/5 dat hij ligt) vangt dat op.

## 4. Deckgroottes

- **Laag 2: 20 kaarten.** De verwachte 14 trekkingen laten 6 kaarten over; ook een agressieve tafel (20) put het deck net uit. Groter maakt de samenstelling minder voorspelbaar maar het deck dikker; kleiner laat een actieve Expansionist het deck halverwege generatie 5 leegtrekken.
- **Laag 3: 12 kaarten.** Verwacht 5–6 trekkingen, maximaal rond 9–10. Met 30% non-kaarten zitten er 6 echte hemellichamen in: genoeg voor de ongeveer 2,5 laag-3-claims die het VP-model verwacht.
- **Dokring: 5 kaarten**, waarvan 3 gelegd (§11).

Voorgestelde regels bij de decks (zie open vragen):

- **Lege stapel:** wie zou moeten ontdekken, trekt niets. Er wordt niet geschud.
- **"Trek 2, kies 1"** (Solveig, Diepteboorstation): de niet-gekozen kaart gaat **onder** de stapel. Zo trekken deze effecten het deck niet sneller leeg.
- **Non-kaart:** handel de tekst af en leg de kaart op de aflegstapel. Het vakje blijft leeg (alle 8 hyperlanes open); de vloot blijft staan. Er wordt niet opnieuw getrokken. (GEWIJZIGD 27-12-2026: de vloot gaat door naar een vakje ernaast, zie §11.)

## 5. Het Dokring-deck (5 kaarten)

Opbrengst: materialen, óf een ontwikkelingstoken (T/D/G naar keuze), óf direct geld. Geen structureel inkomen, alle 8 hyperlanes open, geen VP. De namen komen van kleine binnenmanen van Jupiter: dichtbij en vertrouwd.

| ID | Naam | Opbrengst | Geldwaarde | Reden |
|---|---|---|---|---|
| HD-01 | Vrachtdok Amalthea | 2 materialen | 4 | Materialen zijn nodig voor schepen en bouw; vroege motor voor de Expansionist |
| HD-02 | Bergingsveld Adrastea | 3 geld | 3 | Direct geld is het meest flexibel, daarom het laagste getal |
| HD-03 | Meetstation Metis | 1 ontwikkelingstoken T, D of G naar keuze | ≈ 4 | Hemellichamen zijn de hoofdbron van tokens (§11) |
| HD-04 | Relaisboei Thebe | 1 ontwikkelingstoken T, D of G naar keuze | ≈ 4 | Tweede tokenkaart: elke opzet heeft dan grote kans (90%) op minstens één tokenbron |
| HD-05 | **Ankerplaats Sinope** — *Safe Haven* | Geen claim; extra hoofdactie bij aankomst (§11) | — | Permanente Safe Haven (besluit 9-11-2026) |

**Ankerplaats Sinope (Safe Haven).** Toegestane ruil: **geld en materialen**, in elke verhouding die beide spelers afspreken, hooguit 3 eenheden per kant. Elk betaalt 1 geld aan de pot (Dokringtarief). Geen verval en geen afkoop: hij blijft het hele spel liggen.

**Kansen bij de opzet.** De Safe Haven ligt in 3 van de 5 gevallen (60%). Minstens één tokenkaart ligt in 9 van de 10 combinaties.

## 6. Het laag-2-deck (20 kaarten)

Hemellichamen geven links een combinatie van geld en materialen of een specifieke ontwikkeling, rechts 2 geld naar de pot. De namen komen van de buitenste, kleine manen van Jupiter.

### 6a. Hemellichamen met VP (11)

Opbrengst: 1 VP plus 2–4 geldwaarde. De VP neemt de plaats in van de rest van de opbrengst (§2).

| ID | Naam | Links (winnaar) | Rechts (pot) | Hyperlanes dicht | Open |
|---|---|---|---|---|---|
| H2-01 | Ruwe Kern Ananke | 1 VP + 1 materiaal + 1 geld | 2 geld | NO, NW, ZW | 5 |
| H2-02 | Kristalveld Carme | 1 VP + 2 materialen | 2 geld | — | 8 |
| H2-03 | Zoutmeer Pasiphae | 1 VP + 3 geld | 2 geld | NO | 7 |
| H2-04 | Sluimerwrak Elara | 1 VP + 1 T-token | 2 geld | NW, ZO | 6 |
| H2-05 | Signaalbaken Lysithea | 1 VP + 1 D-token | 2 geld | N, ZW | 6 |
| H2-06 | Handelsboei Himalia | 1 VP + 1 G-token | 2 geld | — | 8 |
| H2-07 | IJsvlok Kale | 1 VP + 1 materiaal + 2 geld | 2 geld | W | 7 |
| H2-08 | Stofwolk Taygete | 1 VP + 1 losse invloed | 2 geld | NO, O, ZO | 5 |
| H2-09 | Oude Mijn Chaldene | 1 VP + 2 materialen | 2 geld | NW | 7 |
| H2-10 | Breukzone Isonoe | 1 VP + 3 geld | 2 geld | N, NO, NW | 5 |
| H2-11 | Echopunt Erinome | 1 VP + 1 ontwikkelingstoken naar keuze | 2 geld | ZW, ZO | 6 |

### 6b. Hemellichamen zonder VP (3)

Opbrengst 7–8 geldwaarde: de keuze voor de speler die liever bouwt dan punten haalt.

| ID | Naam | Links (winnaar) | Rechts (pot) | Hyperlanes dicht | Open |
|---|---|---|---|---|---|
| H2-12 | Ertsader Harpalyke | 4 geld + 2 materialen (8) | 2 geld | N, O, Z | 5 |
| H2-13 | Labowrak Praxidike | 1 L1-technologiefiche naar keuze uit de voorraad + 2 materialen (8) | 2 geld | O | 7 |
| H2-14 | Kometenstaart Iocaste | 2 verschillende ontwikkelingstokens naar keuze (≈ 8) | 2 geld | NW, W | 6 |

Harpalyke heeft Z dicht: de rijkste kaart is alleen schuin vanuit de Dokring bereikbaar.

### 6c. Safe Havens in laag 2 (4)

Ruilkosten: beide spelers 2 geld aan de pot per ruil (§11). Verval en afkoop volgen paragraaf 8: **samen afkopen** is de basisregel, het verval verschilt per kaart (lokaal, collectief of factiegebonden) en elke kaart heeft een eigen afkoopbedrag. Alle Safe Havens in laag 2 en 3 vervallen in statusfase stap 4 van de generatie waarin ze zijn ontdekt.

| ID | Naam | Toegestane ruil | Soort verval | Wie wordt geraakt | Verval als de afkoop niet lukt | Afkoop (tafel samen) | Hyperlanes dicht | Open |
|---|---|---|---|---|---|---|---|---|
| S2-01 | **Vrijplaats Mneme** — *Safe Haven* | Techs 1 tegen 1, zonder bijbetaling voor het levelverschil | Lokaal | Wie daar komt of erlangs wil | *Wordt een piratennest:* op het vakje komt tot het einde van de volgende generatie een piratenschip 4-3 (zoals bij De Zwarte Kaper) | 4 geld | — | 8 |
| S2-02 | **Markt van Eukelade** — *Safe Haven* | Geld, materialen en losse invloed, tot 3 eenheden per kant | Collectief | Alle spelers | *Marktcrash:* elke speler verliest 1 materiaal (als hij er een heeft) | 3 geld | NO | 7 |
| S2-03 | **Schuilhaven Hermippe** — *Safe Haven* | Invloedskaarten 1 tegen 1 | Factiegebonden: Het Technisch Gilde | Iedereen met een biedmarkering op het Technisch Gilde in deze generatie | *Verraden schuilplaats:* het Technisch Gilde is de volgende generatie verzwakt voor de geraakte spelers (paragraaf 8, punt 5) | 3 geld | N, Z | 6 |
| S2-04 | **Werfhaven Aitne** — *Safe Haven* | Schepen 1 tegen 1 tussen vloten hier (zonder tech; schade gaat mee) | Factiegebonden: De Prospecteerders | Iedereen met een biedmarkering op de Prospecteerders in deze generatie | *Mislukt experiment:* de Prospecteerders zijn de volgende generatie verzwakt voor de geraakte spelers (paragraaf 8, punt 5) | 3 geld | W, NW, ZO | 5 |

### 6d. Non-kaarten in laag 2 (2)

| ID | Naam | Effect |
|---|---|---|
| N2-01 | Verdwaalde koerier | Leg de bovenste ontwikkelingskaart van de stapel extra open in de kaartenrij. Hij verloopt met de rest van de rij. |
| N2-02 | Lege baan | Blanco. Niets gebeurt. |

## 7. Het laag-3-deck (12 kaarten)

Hemellichamen geven links inkomen plus familiebordontwikkeling plus een **unieke actiebonus**, rechts 2 geld naar de pot. Laag 3 is de enige rij met kaarten die maar 1–3 open hyperlanes hebben: dat maakt de chokepoints. Laag 3 is de bovenste rij, dus N, NO en NW hebben daar in het huidige grid geen effect.

**Timing van de actiebonus.** Een claim valt in statusfase stap 4. Een bonus die in stap 7 (bouw) werkt, geldt in dezelfde statusfase; een bonus voor de biedfase geldt in de volgende generatie. Leg daarvoor een bonusfiche bij de speler.

### 7a. Hemellichamen (6)

| ID | Naam | Links (winnaar) | Unieke actiebonus | Rechts (pot) | Hyperlanes open |
|---|---|---|---|---|---|
| H3-01 | Diepkern Sponde | 3 VP + 1 ontwikkelingstoken naar keuze | +1 persoonlijke infrastructuuraankoop in stap 7 van deze statusfase (boven de cap van 2) | 2 geld | Z, ZW, W, O (4) |
| H3-02 | IJsreus Kore | 3 VP + 2 materialen | Volgende generatie: één factiebod van 1 zonder hoofdactie | 2 geld | Z, ZO, ZW, O, W (5) |
| H3-03 | Vergeten Station Eurydome | 3 VP + 1 T-token | Volgende generatie: één extra gridactie in ronde 1 | 2 geld | Z (1) |
| H3-04 | Poolwrak Cyllene | 3 VP + 3 geld | Trek direct 1 extra invloedskaart (handlimiet 5 blijft) | 2 geld | Z, ZW, ZO (3) |
| H3-05 | Stormoog Autonoe | 3 VP + 1 D-token | Neem gratis 1 basisschip (2-1 of 1-2); het komt in de volgende generatie in de Dokring | 2 geld | alle 8 |
| H3-06 | Moederader Megaclite | 6 geld + 2 materialen + 1 ontwikkelingstoken naar keuze (≈ 14), **geen VP** | +1 persoonlijke infrastructuuraankoop in stap 7 van deze statusfase | 2 geld | Z, ZO (2) |

Vijf van de zes laag-3-hemellichamen geven 3 VP (het VP-model rekent met 3 VP per laag-3-claim). Megaclite is de rijke uitzondering zonder VP, voor de bouwende speler.

### 7b. Safe Havens in laag 3 (2)

Ruilkosten: beide spelers 3 geld aan de pot per ruil (§11). Verval en afkoop volgen paragraaf 8.

| ID | Naam | Toegestane ruil | Soort verval | Wie wordt geraakt | Verval als de afkoop niet lukt | Afkoop (tafel samen) | Hyperlanes open |
|---|---|---|---|---|---|---|---|
| S3-01 | **Zwarte Markt van Kalyke** — *Safe Haven* | Techs 1 tegen 1, plus bij dezelfde ruil tot 3 geld bijbetalen | Lokaal | Vloten op Kalyke, en wie daarna langs het vakje wil | *Wordt een piratenbasis:* elke vloot op Kalyke verliest 1 schip (eigenaar kiest), en op het vakje komt tot het einde van de volgende generatie een piratenschip 4-3 | 6 geld | Z, ZW, ZO, W, O (5) |
| S3-02 | **Observatorium Herse** — *Safe Haven* | Gekochte ontwikkelingskaarten 1 tegen 1 (geen personen met een schip) | Collectief | De gemeenschapspot, dus iedereen | *Instorting:* de gemeenschapspot verliest 5 geld | 5 geld | Z, ZW, ZO, W, O, NW, N (7) |

### 7c. Non-kaarten in laag 3 (4)

| ID | Naam | Effect |
|---|---|---|
| N3-01 | Noodsignaal | Voeg de bovenste eventkaart toe aan de tijdlijn, direct achter de actieve eventkaart (zie open vraag 4). |
| N3-02 | Verloren vracht | Leg de bovenste ontwikkelingskaart van de stapel extra open in de kaartenrij. |
| N3-03 | Stilte | Blanco. |
| N3-04 | Stilte | Blanco. |

## 8. Verval en afkoop: samen afkopen, verval per kaart

**BESLOTEN (14-12-2026, Martijn, via chat).**

- **Basisregel: samen afkopen.** Elke Safe Haven in laag 2 en 3 heeft één afkoopbedrag voor de hele tafel. Tijdens de statusfase mag iedere speler in beurtvolgorde bijdragen. Bij voldoende bijdragen verdwijnt de Safe Haven zonder gevolgen; anders treedt het vervaleffect op.
- **Toezeggen, dan pas betalen.** Spelers zeggen hun bijdrage toe en betalen alleen als het volledige bedrag wordt gehaald. Zo betaalt niemand voor een mislukte afkoop. Er is **één bijdragenronde**, zodat het onderhandelmoment beperkt blijft.
- **Verval specifiek per Safe Haven.** Elke kaart vermeldt vooraf **wanneer** zij vervalt, **wie** wordt geraakt, **wat** er gebeurt en het **gezamenlijke afkoopbedrag**. De bedragen hoeven niet voor elke kaart gelijk te zijn. Er zijn drie soorten verval, elk met een ander belang aan tafel:
  - **Lokaal** (bijvoorbeeld een piraat op het vakje): vooral gebruikers en omwonenden willen betalen. Niet afkopen kan een verstandige keuze zijn: laat de piraat verschijnen en vermijd of bestrijd hem.
  - **Collectief** (bijvoorbeeld verlies uit de gezamenlijke pot): iedereen heeft belang bij afkoop.
  - **Factiegebonden** (raakt een genoemde factie): andere spelers kunnen helpen, meeliften of bewust weigeren.

**Uitwerking (voorstel).**

1. **Moment:** statusfase stap 4 van de generatie waarin de Safe Haven is ontdekt, wanneer hij verdwijnt. Vloten liggen er dan nog (ze keren pas in stap 9 terug).
2. **Bijdragenronde:** in beurtvolgorde zegt elke speler één keer hoeveel geld hij toezegt (0 mag). Meer toezeggen dan nodig mag; bij succes gaat alles naar de **gemeenschapspot**.
3. **Meerdere Safe Havens:** elk afzonderlijk, eerst laag 2, daarna laag 3, en binnen een laag van links naar rechts.
4. **Verdeling over de zes kaarten:** 2 lokaal (Mneme, Kalyke), 2 collectief (Eukelade, Herse), 2 factiegebonden (Hermippe, Aitne). Afkoopbedragen 3–4 geld in laag 2, 5–6 in laag 3.
5. **Factiegebonden verval (richting Martijn 15-12-2026, via chat):**
   - **Wie wordt geraakt:** iedereen die in deze generatie een biedmarkering op de genoemde factie heeft, niet alleen de winnaar. Heeft niemand een markering op die factie of doet zij niet mee, dan wordt het verval collectief: de gemeenschapspot verliest 3 geld.
   - **Wat er gebeurt (voorstel):** de factie is de **volgende generatie verzwakt** voor de geraakte spelers. Alles wat met die factie te maken heeft, werkt 1 minder goed: de ability van de factie geeft 1 minder (of kost 1 meer), een actie op het factiebord kost 1 geld meer, en een kaart met de tag van die factie levert 1 minder op. Leg een verzwakkingsmarker op het factiebord als geheugensteun; hij gaat weg in stap 9 van de volgende generatie.
   - **Waarom de volgende generatie:** het verval valt in statusfase stap 4, na de factieresolutie in stap 2. De beloningen van deze generatie zijn dan al uitgekeerd; abilities gelden in de volgende generatie (§5), dus daar grijpt de verzwakking aan.
6. **Afkoop iets lager dan de schade:** de afkoop gaat naar de pot, dus ook een geslaagde afkoop helpt de tafel. Bij Herse (pot verliest 5) is het verschil voor de pot 10 geld.

**Afgewezen varianten.** B (wie er ligt, kiest voor zichzelf) en C (afkoop verlengt de Safe Haven) zijn niet gekozen.

## 9. Wat dit raakt

- **§11** (de hemellichamen-decks, Safe Haven, OPEN verval en afkoop) en **§18B** punt 3: na akkoord komen de decks als TESTBASELINE in de regels.
- **`data/`:** na akkoord een nieuw bestand, bijvoorbeeld `data/hemellichamen.csv`, met de ID's uit dit voorstel. Die ID's veranderen daarna niet meer.
- **§5 stap 4** (verval van Safe Havens): de bijdragenronde voor de afkoop komt in deze stap.
- Kaarten die ontdekken (Voss, Solveig, De Zwarte Kaper, Diepteboorstation) krijgen de regel "niet-gekozen kaart onder de stapel".

## 10. Open vragen voor Martijn

1. **Verval en afkoop:** BESLOTEN 14-12-2026 en 15-12-2026 (paragraaf 8). Nog open bij factiegebonden verval:
   - **F3.** BESLOTEN 15-12-2026: "1 minder" is de goede maat.
   - **F4.** BESLOTEN 15-12-2026: factietags worden ingevoerd, in een aparte PR.
   - **F5.** GECORRIGEERD 15-12-2026: hier stond dat factieacties GEPARKEERD zijn. Dat klopt niet: alleen de aparte, verborgen factie-actie als hoofdactie is geparkeerd (besluit 6-10-2026). De Acties die je per rang wint (§7) bestaan wel, en de verzwakking raakt ze gewoon, volgens de vaste volgorde in §11.
2. **VP-kaarten in laag 2:** GEKOZEN 15-12-2026 — 1 VP + 2 tot 4 geldwaarde, zoals voorgesteld. De Deep Space-VP zijn de motor van de Expansionist; het VP-model (15-12-2026) laat zien dat het aantal claims de grote knop is, niet de extra opbrengst.
3. **Ontwikkelingstoken:** GEKOZEN — rekenwaarde 4 geldwaarde.
4. **Event toevoegen (N3-01):** GEKOZEN — direct achter de actieve eventkaart.
5. **Lege stapel en "trek 2, kies 1":** GEKOZEN — niets trekken bij een lege stapel; de niet-gekozen kaart gaat onder de stapel.
6. **Safe Haven in de Dokring plus de basis:** GEKOZEN — laten zoals het is en meten in de playtest.
7. **Structureel inkomen:** GEKOZEN — overal 2 geld.
8. **Kaarten liggen rechtop:** GEKOZEN — niet draaien. GEWIJZIGD (20-12-2026, Martijn): draaien mag in twee standen (rechtop of een halve slag); de speler die de kaart legt, kiest de stand.
9. **Namen:** GEKOZEN — kleine manen van Jupiter.

Vragen 3 tot en met 9 zijn op 15-12-2026 op verzoek van Martijn door Claude gekozen volgens het advies, als TESTBASELINE ("het hoeft niet meteen perfect"). Bij het finetunen komen we terug op de sterktes en zwaktes van de archetypes, met een nieuwe doorrekening.

## 11. Goede ideeën voor Martijn (niet verwerkt)

- Een Safe Haven die met afkoop een generatie langer blijft liggen (variant C) als losse, zeldzame kaart in plaats van als regel.
