# Voorstel: beurtstructuur en vloten

**Status:** voorstel, niet leidend. Pas na een merge door Martijn en verwerking in `regels/` wordt iets leidend.
**Datum:** 31-10-2026, bijgewerkt 2-11-2026
**Bron:** brainstorm tussen Martijn en Claude op 31-10-2026.
**Airtable-taken:** [Beurtstructuur: 5 rondes met gridactie](https://airtable.com/app5Sgf7yOaYxfD6p/tblfoK5ZpdfInCBJz/recFjDETi9LeAR2Y9) en [Unitsysteem en vloten](https://airtable.com/app5Sgf7yOaYxfD6p/tblfoK5ZpdfInCBJz/recEAafiY2BJAfYrP)

Dit document bundelt alles wat op 31-10-2026 is besproken over twee pijlers van het spel: de beurtstructuur van de biedfase en een nieuw systeem van schepen en vloten. Het bestaat uit drie delen:

1. **Besluiten van Martijn**: de richting die Martijn in het gesprek heeft gekozen.
2. **Gevolgen voor de huidige regels**: wat opnieuw moet worden doordacht.
3. **Voorstellen van Claude**: ideeën waarover Martijn nog niet heeft besloten.

Beide pijlers gaan samen in vóór de eerste testronde. Er komt geen aparte deeltest met alleen pijler 1.

---

## 1. Besluiten van Martijn

### Pijler 1: beurtstructuur

| Onderwerp | Besluit |
| --- | --- |
| Biedfase | 5 rondes in plaats van 7. Per ronde één vrije hoofdactie: bieden, kaart kopen of afkopen, infrastructuur, missie, ruilen, enzovoort. |
| Grid | Bewegen en lanceren zijn geen hoofdactie meer. Elke beurt bevat daarnaast één **gridactie**. |
| Zichtbaarheid | De gridactie is open en gebeurt in de eigen beurt. |
| Volgorde | De speler kiest of hij eerst de hoofdactie of eerst de gridactie doet. |
| Gridactie | Niet verplicht. Een gridactie is één vloot bewegen of lanceren, **of** schepen kopen voor de grid. |
| Tijdlijn (2-11-2026) | De tijdlijn krijgt 5 eventkaarten. De opbrengst voor de gemeenschapspot wordt herberekend op 5 kaarten; dat geldt voor alles wat daarmee samenhangt. |

### Pijler 2: schepen en vloten

| Onderwerp | Besluit |
| --- | --- |
| Basisschepen | Drie typen, genoteerd als aanval-verdediging: **2-1**, **1-2** en **2-2**. |
| Vloot | Een vloot bestaat uit maximaal 3 schepen. |
| Aantal vloten | Het D-spoor bepaalt hoeveel vloten een speler mag hebben. |
| Doodgaan | Schepen kunnen doodgaan. |
| Kosten (2-11-2026) | **2-1 en 1-2: 2 geld + 1 materiaal** (geldwaarde 4). **2-2: 4 geld + 1 materiaal** (geldwaarde 6). Het huidige schip kost 4 geld + 2 materialen (8). |
| Onderhoud (2-11-2026) | Schepen kosten geen onderhoud. |
| Snelheid (2-11-2026) | Snelheid geldt per vloot. **Basissnelheid 1**; het traagste schip bepaalt de snelheid van de vloot. Snelheidsupgrades gelden voor de hele vloot. Met de drie upgrades "Snelle Reactieprotocollen" (InterJovian Motion Systems L1–L3) komt een vloot op maximaal 4; tijdelijke bonussen (Prospecteerders, kaarten) komen daar bovenop. Onderbouwing: met een gridactie in elke beurt kwam een vloot met basis 2 al overal (het verste vakje in laag 3 ligt ±4 stappen van de basis); met basis 1 telt afstand weer en worden snelheidsupgrades waardevol. |
| Kopen (2-11-2026; bijgewerkt 9-11-2026) | Met één gridactie koop je bij de Scheepswerf tot 3 schepen voor één vloot. **De schepen komen in de Dokring** (besluit 9-11-2026; vervangt "in de basis"). |
| Scheepswerf (4-11-2026, na review Gemini; 9-11-2026) | **Geen limiet per biedfase meer:** de oude regel "per speler één activering per biedfase" (§9) vervalt. Kopen is een gridactie en kan dus elke beurt. **Gekochte schepen komen altijd in laag 1**, ongeacht Reach (besluit 9-11-2026). |
| Vloot wisselen (4-11-2026, na review Gemini; 9-11-2026) | Schepen wisselen van vloot als hun vloten op **aangrenzende vakken** staan. **Wisselen kost de gridactie, verder niets.** Twee vloten op één vak is te sterk: **eigen vloten mogen alleen in laag 1 op hetzelfde vak staan.** |
| Tech | Elk schip draagt maximaal 1 tech, dus een vloot heeft maximaal 3 techs. Techontwikkeling werkt daardoor anders dan voorheen; zie `ontwerp/aanpassingen-kaarten-vloten.md`, deel 0.1. |
| Upgrades | Een upgrade geldt voor de vloot als geheel, of die nu 1, 2 of 3 schepen heeft. |
| Vloot wisselen | Schepen mogen van vloot wisselen als ze in hetzelfde vak liggen. |
| Scheepswerf (2-11-2026) | Blijft nodig om schepen te kopen. |
| Reach en vloten (2-11-2026) | **Reach hangt aan T + D:** Reach 2 bij T3 + D2, Reach 3 bij T6 + D4 (zoals nu). **Het aantal vloten hangt aan I + D:** vloot 1 vanaf de start, vloot 2 bij I3 + D2, vloot 3 bij I6 + D4, vloot 4 bij I8 + D7, vloot 5 bij I10 + D10 (uitgebreid op 2-11-2026; maximaal 5 vloten, dus 15 schepen). De D-drempels zijn precies de oude stappen van de vlootcapaciteit (D1/D2/D4/D7/D10 gaven 1–5 schepen): waar je vroeger een schip kreeg, krijg je nu een vloot. Vloot 4 en 5 zijn eindspel: volgens de streefprofielen haalt een specialist D7 rond het einde van generatie 3 en D10 rond het einde van generatie 4. D alleen geeft dus geen Reach en geen vloten meer; de andere D-niveaus worden stille stappen die kaarten en tegels als voorwaarde kunnen gebruiken. G valt af als tweede spoor, omdat geld als betaalmiddel al indirect een voorwaarde is. Let op in de test: I wordt sterker (Incentives én vloten), en I3 en I6 moeten passen in de nog te verdelen Incentivedrempels (I-spoor ongeveer 10). |
| Bestaande kaarten (2-11-2026) | Alle bestaande techs, schepen, kaarten en tegels blijven bestaan, ook de voorstellen in deel 3.2 en 3.3. Ze worden aangepast aan het nieuwe systeem; Claude doet daarvoor een voorstel. |
| Schepen op kaarten (2-11-2026) | Sommige kapiteins nemen een schip mee. De brute schepen **4-3 en 3-4** zijn alleen te krijgen via de ontwikkelingsrij. |
| Ontwikkelingskaarten | Ontwikkelingskaarten mogen direct schepen op de grid toevoegen of veranderen, ook bijzondere schepen, bijvoorbeeld een 2-2 met Whisperdrive of een 3-1. |
| Combat | Niet te moeilijk, wel met interactie. Zie hieronder (besluiten van 2-11-2026). |

### Combat (besluiten van 2-11-2026)

Het liniegevecht en het kleurgevecht uit eerdere versies van dit document zijn afgevallen: te langzaam of te ingewikkeld. Martijn koos voor dit systeem:

**Per ronde:**

1. Beide kanten tellen hun **aanval** op, inclusief techs en vlootupgrades.
2. **Beide kanten doen tegelijk schade** gelijk aan hun totale aanval.
3. **De ontvanger verdeelt** de schade over zijn eigen schepen, tenzij een kaart of effect dat expliciet doorbreekt.
   **Geen overkill:** een schip krijgt geen schade meer zodra het genoeg heeft om te sneuvelen; de rest moet naar een ander schip, zolang er nog schepen zijn. De ontvanger kiest wel de volgorde.
4. **Aan het einde van de ronde** sneuvelt elk schip met schade gelijk aan of hoger dan zijn **verdediging**.
5. **Doodt de aanvaller geen enkel schip, dan trekt hij terug.** (Uitzondering: onder de wet Gemilitariseerde grens trekt in dat geval de verdediger terug; zie `ontwerp/aanpassingen-kaarten-vloten.md`, deel 4.)
6. Anders mogen **beide spelers** kiezen om terug te trekken: **eerst zegt de aanvaller** of hij terugtrekt, daarna de verdediger. Trekt niemand terug, dan volgt een nieuwe ronde, tot een kant wint.

**Terugtrekken.** Wie terugtrekt, gaat naar de direct lagere laag (de bestaande regel).

**Invloedskaarten.** Kaarten worden open gespeeld. Een speler zegt dat hij een kaart speelt en draait hem open; daarna mag de ander ook een kaart spelen. Normaal speelt elke speler hooguit één kaart per ronde, tenzij een kaart zelf zegt dat er meer mag. De details volgen bij het uitwerken van de invloedskaarten.

**Herstel.** Een vloot in de basis (het familiebord, alleen bereikbaar vanuit de Dokring; besluit 9-11-2026) herstelt vanzelf per beurt één schip volledig; dit kost geen actie. Techs en ontwikkelingskaarten kunnen ook herstel geven.

**Beide vloten tegelijk weg.** Sneuvelen beide vloten in dezelfde ronde, dan blijft het vak leeg en heeft niemand daar een claimpositie.

**Lengte van een gevecht (4-11-2026, na review Gemini).** Streefdoel: een gevecht duurt hooguit 2 rondes. De terugtochtcascade blijft bestaan; het is een mooi principe. Een gevecht met cascade kan lang worden; dat moet blijken uit playtesting. Kaarten en techs raken in een gevecht snel op, waardoor beslissingen korter worden.

**Schade blijft liggen.** Schade op een overlevend schip telt mee in de volgende rondes en blijft liggen tot de volgende generatie.

**Voorbeeld.** De aanvaller heeft 2-1 en 2-2 (aanval 4). De verdediger heeft twee keer 1-2 (aanval 2).

- De verdediger krijgt 4 schade en moet die verdelen over twee schepen met verdediging 2: beide sneuvelen.
- De aanvaller krijgt 2 schade. Hij kiest: 1 op de 2-1 (sneuvelt) en 1 op de 2-2 (overleeft met 1 schade), of 2 op de 2-2 (sneuvelt). Hij offert de 2-1.
- De aanvaller wint met een 2-2 die 1 schade draagt tot de volgende generatie.

**Voorbeeld zonder overkill (van Martijn).** Een vloot met 2-1, 1-3 en 1-3 krijgt 6 schade. De ontvanger legt 1 op de 2-1 (sneuvelt), 3 op de eerste 1-3 (sneuvelt) en de laatste 2 op de tweede 1-3. Die overleeft met 1 punt over.

**Dodelijkheid.** Met alleen basisschepen is combat hard: twee 2-1's tegen twee 1-2's vaagt alles weg. Dat is de bedoeling. Kaarten, techs en upgrades maken het werkbaarder: een 2-2 of een eenmalige +1 verdediging is in zo'n gevecht voor beide partijen al heel sterk.

---

## 2. Gevolgen voor de huidige regels

Het grootste deel van het spel blijft staan. Twee dingen moeten echt opnieuw worden doordacht: het **tempo**, omdat veel getallen uitgaan van 7 acties, en **Deep Space**, omdat alles aan schepen en slagkracht hangt.

### 2.1 Minder hoofdacties (7 naar 5)

| Waar | Wat er verandert |
| --- | --- |
| §2, §5, §6 | Overal staat "7 rondes"; §18E noemt "zeven hoofdacties". |
| §5, tijdlijn | 7 eventkaarten, één per ronde, worden 5. Er gaat minder geld naar de gemeenschapspot. Dat raakt het onderhoud en het Noodprotocol (§13). |
| §7, factiebieden | Nu maximaal 35 geld uit zeven biedacties; dat wordt 25. Elk bod kost relatief meer van je beurten. |
| §14, kaartenrij en verval | De rij heeft 9 kaarten en de rekensom "2–3 vervaleffecten per generatie" gaat uit van 7 rondes. Minder acties betekent minder aankopen en dus meer verval. |
| §8, missie | De barometerdrempel (24 geld) en de bijdragen (12/8/4) kosten hoofdacties. Lukt dat nog in 5 rondes? |
| §15, koopkrachtmodel | Het inkomen blijft gelijk, maar je hebt minder acties om het uit te geven. Wordt geld minder waard? |
| §9, Publieke Werken | Kost een hoofdactie en wordt dus relatief duurder. |
| §5, beurtvolgorde | Wordt belangrijker: wie eerst beweegt, is eerst bij een hemellichaam in laag 1. |

**Tijdlijn (9-11-2026):** het principe van de tijdlijn blijft: per ronde schuift de tijdlijn één positie op en vloeit de waarde van de actieve eventkaart in de gemeenschapspot. Alleen het aantal gaat van 7 naar 5 kaarten. Het doel per generatie blijft gelijk (±13–15 geld, 80–90% van het onderhoud, §12/§15), dus de gemiddelde waarde per eventkaart gaat van ±2 naar ±3 geld. Dit is een ontwerpdoel voor het eventdeck, dat nog moet worden gemaakt; de escalatie over vroeg, midden en laat blijft.

**Besluit (2-11-2026): de economie blijft gelijk; alleen de tijdlijn wordt herberekend.** Onderbouwing: in het huidige spel kost bewegen en lanceren hoofdacties, zodat een speler die in Deep Space meedoet ongeveer 5 van zijn 7 acties aan de economie besteedt. In het nieuwe spel heeft hij 5 economische acties plus 5 gratis gridacties. Factiebieden (winnend bod ±4–5 geld), de missie (hooguit 3 bijdragen per generatie) en het inkomen blijven passen. Claims gelden pas in de statusfase en per vloot, dus meer bewegen geeft niet vanzelf meer claims. Na de eerste test meten: geld dat spelers overhouden, aantal vervaleffecten per generatie, speelduur per generatie. **Verval (4-11-2026, na review Gemini):** met minder acties vallen er waarschijnlijk meer vervaleffecten. Verval is een belangrijke spelmechaniek; eerst testen, en pas ingrijpen als het te veel is.

### 2.2 Bewegen is elke beurt gratis

| Waar | Wat er verandert |
| --- | --- |
| §11, claims | De gridactie is optioneel en kan ook aan kopen of terughalen worden besteed. **Spelers die hun gridactie gebruiken om te bewegen**, kunnen vaker claimen: dat geeft mogelijk meer inkomen voor speler en pot, en de laagdecks raken sneller leeg. Laag 1 kan een race worden. (Verduidelijkt na review Codex.) |
| §15, Expansionist | Het geplande investeringsdal in generatie 1–2 verdwijnt waarschijnlijk. |
| §7, Prospecteerders | De ability "één bewegingsactie per biedfase +1 stap" blijft waardevol nu de basissnelheid 1 is. |
| §10, §11, Bijlage A | Basis-Movement 2 per schip wordt basissnelheid 1 per vloot. Snelheidsupgrades (Snelle Reactieprotocollen L1–L3) gelden per vloot. |

### 2.3 Van schepen naar vloten

| Waar | Wat er verandert |
| --- | --- |
| §3, §10, §11, D- en I-spoor | De vlootcapaciteit (1–5 schepen op D1/D2/D4/D7/D10) vervalt; het aantal vloten hangt aan I + D. Het absolute maximum van 5 schepen wordt 15 (5 vloten van 3). §3 en §14 (I-spoor) moeten de nieuwe rol van I noemen. |
| §11, Reach | Reach blijft T plus D met dezelfde drempels. |
| §10, upgrades | Het maximum van 3 upgrades per speler vervalt; dezelfde upgrade (zelfde level) niet twee keer; gelijke effecten op verschillende levels stapelen. Chef-Werktuigbouw aanpassen. Zie `ontwerp/aanpassingen-kaarten-vloten.md`, deel 0.3. |
| §10, techs | Nu maximaal 2 techs per schip (3 met upgrade); wordt 1 per schip. Raakt ook de open procedure "Bouw- en technieksvolgorde". |
| §5 stap 4 en 9, §11 | Hits per schip worden schade per schip: een schip sneuvelt bij schade gelijk aan of hoger dan zijn verdediging. Schade blijft tot de volgende generatie en verdwijnt in statusfase stap 9 (zoals hits nu). Omdat claims pas in statusfase stap 4 vallen, maakt een aparte reparatie bij een claim geen verschil: de schade verdwijnt in dezelfde statusfase toch (verduidelijkt na review Gemini, 4-11-2026). |
| §5 stap 4, §11, Dokring | Hemellichamen in de Dokring blijven na een claim liggen en zijn elke generatie opnieuw te claimen; nu verdwijnen ze "in alle lagen". Laag 1 heet de Dokring. De basis is het familiebord, alleen bereikbaar vanuit de Dokring. |
| Componenten | De hitmarkers worden **schademarkers**, die naast of onder het beschadigde schip liggen, zodat zichtbaar blijft welk schip schade heeft, ook bij bewegen en wisselen (na review Gemini 2). |
| §11, slagkracht en conflict | "Basis 3 + upgrades + techs" wordt aanval en verdediging per schip. Het conflict wordt het combatsysteem uit deel 1; het combatvenster en de terugtochtcascade moeten daarop aansluiten. |
| §9, Scheepswerf | Schepen kopen wordt een gridactie. Blijft de Scheepswerf nodig, of geeft die korting of een extra schip? |
| §8, missiekaart | De rechterkant noemt "een schip voor 6 in plaats van 8"; die korting moet opnieuw. |
| §19, wetten | Twee wetten met slagkracht per schip; een daarvan verhoogt de vlootcapaciteit (max 7) en laat onderhoud per schip betalen. |
| Bijlage C | Kaarten met slagkracht of schepen: Osei, Vray, Thessaly, Reyk, Kade, De Zwarte Kaper (en het Piratenschip, slagkracht 5), Werktuigkundige, Wapensmid, Baas, Voss, Solveig, Bergingskapitein, Vashti. |
| Bijlage A | Militaire tegels: Wapenarsenaal, Wapendepot, Schildfaciliteit, Scheepswerf. |
| Bijlage D | Militaire personen en ketenontwerpen. |
| `data/` | `infrastructuur.csv`, `ontwikkelingskaarten.csv` en `wetkaarten.csv` bevatten slagkracht, schepen en D-voorwaarden. ID's blijven ongewijzigd. |
| Airtable | Open procedure "Combat: terugtocht, bereikbaarheid en voorrang" verandert of verdwijnt. |
| §6, §11, invloedskaarten in combat | Nu geldt in combat geen limiet op invloedskaarten ("handverbruik is een beoogde prijs"). Wordt: één kaart per speler per ronde. Het combatvenster uit §11 vervalt of wordt hierop aangepast. |

### 2.4 Wat (bijna) niet verandert

- de wetsprocedure;
- de structuur van de facties, behalve de Prospecteerders;
- de familieborden;
- de opbouw van de ontwikkelingskaarten;
- de gemeenschapspot als systeem;
- de economische infrastructuur;
- de statusfase, behalve hits en reparatie.

### 2.5 Onderbouwing van de prijzen (besloten 2-11-2026)

**Sterkte.** Aanval doodt vijandelijke schepen, verdediging houdt eigen schepen in leven. Een vloot is ongeveer zo sterk als totale aanval × totale verdediging:

| Vloot | Totale aanval | Totale verdediging | Sterkte |
| --- | --- | --- | --- |
| 3× 2-1 | 6 | 3 | 18 |
| 3× 1-2 | 3 | 6 | 18 |
| 3× 2-2 | 6 | 6 | 36 |

Controle met de combatregels: 3× 2-1 tegen 3× 1-2 vaagt beide vloten in één ronde weg (even sterk). 3× 2-2 tegen 3× 1-2: de 2-2's doden alle 1-2's en verliezen er zelf één. Daarom kosten 2-1 en 1-2 hetzelfde, en kost 2-2 ongeveer anderhalf keer zoveel: wiskundig ongeveer 1,4 keer, plus extra waarde omdat een vloot maar 3 plekken heeft.

**Terugverdienen.** Opbrengst per claim (§15): laag 1 ±3–4, laag 2 ±6–8, laag 3 ±10–14 geldwaarde. Een goedkoop schip (4) is na één claim in laag 1 terugverdiend (het huidige schip na 2–3). Een claim in laag 2 blijft winst, ook als je een goedkoop schip verliest. Laag 3 is twee schepen risico waard.

**Generatie 1.** Start: 18 geld + 2 materialen. Nu: één schip voor 4 geld + 2 materialen (slagkracht 3). Nieuw: een 2-1 en een 1-2 voor dezelfde 4 geld + 2 materialen (aanval 3, verdediging 3). De opening kost evenveel; dat past bij het besluit om de economie gelijk te houden.

**Maximum.** Vijf volle vloten 2-2 kosten 15 × 6 = 90 geldwaarde; het huidige maximum van 5 schepen kost 40. Vloot 4 en 5 zijn eindspel (I8 + D7 en I10 + D10).

**Kaartcontrole.** Fantoom (2-2 met Whisperdrive): 6 + ±4 voor de tech ≈ 10, de hoogste prijsband van de ontwikkelingskaarten (8–10).

**Geen onderhoud,** omdat schepen vaak sneuvelen (vaste uitgave), het aantal schepen begrensd is door I + D en de gridactie, en extra posten de rekensom van de gemeenschapspot ingewikkelder maken.

### 2.6 Gevolgen van goedkopere schepen

1. **Meer schepen in het spel.** Nu maximaal 5 schepen; bij 3 vloten van 3 schepen wordt dat 9. Goedkoper per stuk betekent niet vanzelf minder uitgaven aan het leger.
2. **Natuurlijke rem.** Kopen is een gridactie: hooguit 5 keer per generatie, en in een koopbeurt beweeg je niet.
3. **Geen onderhoud.** Schepen kosten nu geen onderhoud. Met goedkope schepen loont stapelen. Mogelijke remmen: onderhoud per schip, of de bestaande regel dat een vloot boven de capaciteit niet mag groeien.
4. **Prijs van 2-2.** Een vloot heeft 3 plekken; de waarde van 2-2 is meer kracht per plek. Hij moet meer kosten dan een 2-1 of 1-2, maar minder dan die twee samen.
5. **Doodgaan maakt de prijs belangrijk.** Lage prijs: het spel blijft in beweging. Hoge prijs: voorzichtig spel wordt beloond. Hangt af van combat.
6. **VP-waarde.** 1 VP ≈ 9 geldwaarde; het huidige schip kost ongeveer 8–9 geldwaarde. Denkrichting, nog geen voorstel: 2-1 of 1-2 voor ongeveer de helft, 2-2 voor ongeveer driekwart.

### 2.7 Nog open

- De opbrengst per eventkaart bij 5 kaarten (besloten: herberekenen, ongeveer 3 geld per kaart).
- Het aanpassingsvoorstel in `ontwerp/aanpassingen-kaarten-vloten.md` is per groep besloten (3 en 4-11-2026).

---

## 2a. Safe Harbour (idee van Martijn, in uitwerking sinds 4-11-2026)

**Aanleiding:** review Gemini. Van 7 naar 5 hoofdacties kost een speler die niet in Deep Space speelt 2 acties. De Safe Harbour geeft spelers een manier om via de grid hoofdacties terug te winnen.

**Richting van Martijn (4 en 5-11-2026):**

- **Wat:** een bijzondere kaart op de grid, in elke laag mogelijk. Wie er met een vloot komt, claimt niets, maar doet **direct een hoofdactie** (geen gridactie).
- **Gebruik:** alleen als er nog **geen eigen vloot** van jou ligt. Je brengt een schip of vloot erheen en doet de actie. Een vloot die blijft liggen, krijgt in volgende beurten geen actie meer: je krijgt de actie alleen bij aankomst (verduidelijkt na review Gemini 2). Om dat nog een keer te doen, moet je eerst de vloot die er staat weer weg bewegen.
- **Laag 1 krijgt een eigen deck van 5 kaarten.** Bij de opzet worden er 3 gelegd, en die blijven het hele spel liggen. Een Safe Harbour in laag 1 is dus mogelijk, maar niet zeker. Dat geeft variatie in de start.
- **Geen gevechten op een Safe Harbour.** Vloten van verschillende spelers mogen er samen liggen.
- **Vrijplaats voor handel:** spelers die er samen liggen, mogen bijvoorbeeld techs uitwisselen, tegen een vergoeding aan de gemeenschapspot.
- **Een Safe Harbour verdwijnt met de generatie**, met mogelijk een vervalclausule, bijvoorbeeld: de Safe Harbour wordt een piratenbasis, of een mislukt experiment.

**Besluiten van Martijn (5-11-2026):**

1. **Heen en terug:** de vloot moet haar beweging elders beginnen om de actie te krijgen.
2. **Geen maximum** aan extra hoofdacties per generatie. Een Safe Harbour ligt er niet elke generatie, en een speler mag best voor een route zonder oorlog kiezen als dat lukt.
3. **Verval aan het einde van de generatie**, met een **afkoopclausule**: afkopen met geld en/of materialen, invloed, of bijvoorbeeld het inleveren van een tech. Precieze vorm nog te bepalen.
4. **Handel:** techs ruilen 1 tegen 1, zonder bijbetaling voor het levelverschil (een L1-tech mag dus voor een L3-tech worden geruild). **Beide spelers betalen** per ruil aan de gemeenschapspot: **1 geld in laag 1, 2 in laag 2, 3 in laag 3.**
5. **Laag 2 en 3:** de Safe Harbours zitten in de trekstapels (wie ontdekt, vindt er misschien een). Streefdoel voor de verdeling: zie open punt b.
6. **Verschuilen mag:** een vloot op een Safe Harbour kan niet worden aangevallen.

**Besluiten van Martijn (9-11-2026):**

7. **Laag 1 is permanent.** De 3 hemellichamen die bij de opzet uit het deck van 5 worden gelegd, blijven het hele spel liggen en kunnen elke generatie opnieuw worden geclaimd. Elk spel start zo een beetje anders, maar geeft wel houvast. Dit verandert §11 (nu: ook in laag 1 verdwijnt een hemellichaam na een claim; consistentie-audit v13, §17).
8. **Frequentie in laag 2 en 3:** gemiddeld **driekwart keer per generatie** verschijnt er een Safe Haven op de grid. Hij hoeft er dus niet elke generatie te zijn, maar meestal wel. Martijn noemt dit een kernmechaniek. Het aandeel in de trekstapels wordt berekend zodra de laagdecks worden ontworpen: aandeel ≈ 0,75 / verwachte aantal ontdekkingen per generatie in laag 2 en 3 samen.
9. **Namen:** **laag 1 krijgt een andere naam** (nu "Veilige Haven"). **Elke Safe Haven-kaart heeft een eigen naam, met als ondertitel "Safe Haven".**

12. **Een Safe Haven in de Dokring is permanent** (besluit 9-11-2026, na review Gemini 2): geen verval, hij blijft het hele spel liggen. Dat geeft houvast voor speelstijlen. Alleen Safe Havens in laag 2 en 3 verdwijnen met de generatie.

11. **Ketens via een Safe Haven zijn toegestaan** (besluit 9-11-2026, na review Gemini 2). Levert de actie op een Safe Haven een extra gridactie op (bijvoorbeeld door de Expeditieleider te kopen), dan mag die naar een volgende Safe Haven leiden. Geen maximum: als het te sterk is, blijkt dat uit playtesting. "Ketens laten boardgamers glunderen."

10. **Laag 1 heet voortaan de Dokring** (besluit 9-11-2026). Kanttekening van Martijn: iedereen gaat dit natuurlijk de "cockring" noemen.

### Dokring en basis (besluit 9-11-2026)

- **De basis blijft bestaan als het familiebord**, of als een weergave daarvan naast de grid. De basis is **alleen bereikbaar vanuit de Dokring**.
- **Gekochte schepen komen altijd in de Dokring**, ongeacht Reach. De regel "is laag 1 vol, dan laag 2" vervalt: de Dokring raakt niet vol, omdat eigen vloten daar op hetzelfde vak mogen staan.
- Herstel ("een vloot in de basis herstelt vanzelf één schip per beurt") en de terugkeer aan het einde van de generatie blijven bij de basis.
- **In de Dokring mogen vloten van verschillende spelers samen op één vak staan**, zoals nu in laag 1: er wordt niet gevochten en er zijn geen blokkades. De regel "eigen vloten alleen in de Dokring op hetzelfde vak" gaat over eigen vloten buiten de Dokring, niet over vijandige vloten in de Dokring. Een terugtochtcascade eindigt dus nog steeds in de Dokring (verduidelijkt na review Gemini 2).
- **Claimen in de Dokring:** een hemellichaam in de Dokring blijft na een claim liggen en kan de volgende generatie opnieuw worden geclaimd; de claimende vloot keert terug naar de basis zoals nu. Dit vraagt een uitzondering in statusfase stap 4 (§5) en in §11, Claimen en opbrengst. Claims in de Dokring blijven exclusief: wie het eerst aankomt (§11).

---

## 3. Voorstellen van Claude (nog niet besloten)

Martijn heeft over deze voorstellen nog niet besloten. Wat hij goedkeurt, wordt een besluit; wat hij wil bewaren, gaat naar de Airtable-tabel "Goede ideeën".

### 3.1 Combatsysteem

Alle eerder open punten zijn op 2-11-2026 door Martijn besloten; ze staan in deel 1. De uitzonderingen op "één invloedskaart per ronde" worden uitgewerkt bij de invloedskaarten.

### 3.2 Nieuwe techideeën (1 per schip, eenmalig zoals elke tech)

| Tech | Effect |
| --- | --- |
| Kanon | +1 aanval |
| Pantser | +1 verdediging |
| Schild | Negeert de eerste schade die het schip in een gevecht krijgt |
| Whisperdrive | De vloot passeert blokkades (bestaat al) |
| Stuwers | De vloot krijgt +1 beweging |
| Vizier | De schutter verdeelt 1 punt van zijn schade zelf, in plaats van de ontvanger |

### 3.3 Bijzondere schepen via ontwikkelingskaarten

Elk bijzonder schip telt mee voor het maximum van 3 per vloot.

| Schip | Waarde | Eigenschap |
| --- | --- | --- |
| Fantoom | 2-2 | Met Whisperdrive (voorbeeld van Martijn) |
| Kruiser | 3-1 | Sterk, maar snel dood (voorbeeld van Martijn) |
| Bolwerk | 1-3 | Bijna onverwoestbaar, maar traag (aanpassen: basissnelheid is nu al 1) |
| Vlaggenschip | 2-2 | De andere schepen in de vloot krijgen +1 verdediging |
| Drone-zwerm | 1-1 | Gratis, verdwijnt na de generatie; vangt schade op |
| Kaperschip | 2-1 | Steelt 2 geld van de verliezer als zijn vloot wint |
| Reddingsschip | 1-2 | Het eerste eigen schip dat sneuvelt, gaat terug naar de basis in plaats van dood |
| Mijnenlegger | 1-1 | Laat een mijn achter: de eerste vijandelijke vloot in dat vak krijgt 2 schade |

Neutrale schepen passen ook in dit systeem, bijvoorbeeld het Piratenschip als **3-2-piraat** uit de laagdecks.

### 3.4 Kleine regels (vervangen)

Deze voorstellen zijn vervangen door latere besluiten van Martijn: vloot wisselen gebeurt tussen aangrenzende vakken en kost de gridactie (4 en 9-11-2026); terugtrekken volgt de combatregels in deel 1; laag 1 heet de Dokring (9-11-2026). Zie deel 1.

### 3.5 Open vragen voor Martijn

