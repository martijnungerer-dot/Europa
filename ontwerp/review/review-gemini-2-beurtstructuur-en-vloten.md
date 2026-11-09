# Reviewpakket 2 voor Gemini: beurtstructuur en vloten

**Project:** Europa, een strategisch bordspel over families op een ijsmaankolonie van Jupiter, ontworpen door Martijn.
**Repository:** martijnungerer-dot/Europa (Gemini heeft geen toegang; alles wat nodig is, staat in dit document).
**Pull request:** martijnungerer-dot/Europa#8, branch `claude/laughing-noether-ywn0yp`.
**Datum pakket:** 9-11-2026. Samengesteld door Claude. Dit is de **tweede** review; de eerste was op 4-11-2026.

---

## Jouw opdracht

Je bent reviewer. Martijn heeft samen met Claude twee grote wijzigingen uitgewerkt: een nieuwe beurtstructuur (5 rondes met een gridactie) en een nieuw systeem van schepen, vloten en combat, met een aangepaste grid (de Dokring en Safe Havens). Alle besluiten staan in deel 1 en 2. Deel 3 bevat de huidige, leidende regels waartegen je ze moet controleren.

**Wat er sinds review 1 (4-11-2026) is veranderd,** zodat je daar extra op kunt letten:

- Je negen bevindingen van review 1 zijn verwerkt of door Martijn besloten (zie de vermeldingen "na review Gemini" in deel 1).
- De Scheepswerf heeft geen limiet per biedfase meer; gekochte schepen komen altijd in laag 1.
- Laag 1 heet nu de **Dokring**. De 3 hemellichamen daar blijven het hele spel liggen en kunnen elke generatie opnieuw worden geclaimd. De **basis** is het familiebord en is alleen bereikbaar vanuit de Dokring.
- Nieuw onderdeel: de **Safe Haven** (deel 1, 2a): een kaart waar je in plaats van een claim direct een hoofdactie doet, zonder gevechten, met handel in techs.
- Vloot wisselen gebeurt tussen aangrenzende vakken en kost de gridactie; eigen vloten mogen alleen in de Dokring op hetzelfde vak staan.
- Maximaal 5 vloten (I + D), schepen boven de limiet gaan naar de Scheepswerf.
- Alle groepen van het aanpassingsvoorstel (deel 2) zijn besloten.

**Controleer:**

1. **Botsingen:** staat er in deel 1 of 2 iets dat botst met een huidige regel uit deel 3, terwijl die botsing niet in de voorstellen is benoemd?
2. **Ontbrekende gevolgen:** mist er een paragraaf, kaart, tegel of wet die door de wijzigingen geraakt wordt, maar niet in de voorstellen staat? Let vooral op de gevolgen van de Dokring, de permanente hemellichamen in laag 1 en de Safe Haven.
3. **Gaten in de regels:** situaties die de nieuwe regels niet afdekken (combat, terugtrekken, vloten boven de limiet, de basis, de Safe Haven, techs, upgrades, kaarteffecten, timing).
4. **Rekenfouten:** kloppen de getallen en voorbeelden?
5. **Interne tegenstrijdigheden:** zeggen de twee voorstellen, of verschillende delen van hetzelfde voorstel, iets anders? Oudere besluiten zijn soms door latere vervangen; signaleer plekken waar de oude tekst nog niet is bijgewerkt.

**Werkafspraken voor de reviewer (uit WERKAFSPRAKEN.md):**

- Signaleer ontwerpkeuzes, maar beoordeel ze niet: of een keuze goed is, beslist Martijn.
- Benoem botsingen met andere paragrafen, verdwenen tekst, gewijzigde ID's (ID's in `data/` veranderen nooit) en afwijkingen van de werkafspraken.
- Nieuwe ideeën horen niet in het ontwerp; stel ze hooguit voor als kandidaat voor de lijst "Goede ideeën".
- Schrijf in het Nederlands. Bied niet aan om regelteksten te herschrijven; dat gebeurt later in aparte pull requests.

**Lever je bevindingen zo aan:**

Een genummerde lijst, gesorteerd van ernstig naar klein. Per bevinding:
- **Waar:** het deel of de regel.
- **Wat:** de botsing, het gat of de fout, in één of twee zinnen.
- **Voorbeeld:** een concrete spelsituatie die het probleem laat zien.
- **Soort:** botsing / ontbrekend gevolg / gat / rekenfout / tegenstrijdigheid / ontwerpkeuze (alleen signaleren).

Sluit af met een korte lijst van punten waar je twijfelt maar geen fout kunt aanwijzen.

---

# DEEL 1 — Voorstel: beurtstructuur en vloten

*(Bestand `ontwerp/voorstel-beurtstructuur-en-vloten.md`)*

## Voorstel: beurtstructuur en vloten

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
| Kopen (2-11-2026) | Met één gridactie koop je bij de Scheepswerf tot 3 schepen voor één vloot in de basis. |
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

**Herstel.** Een vloot in de basis (Europa) herstelt vanzelf per beurt één schip volledig; dit kost geen actie. Techs en ontwikkelingskaarten kunnen ook herstel geven.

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
- **Gebruik:** alleen als er nog **geen eigen vloot** van jou ligt. Je brengt een schip of vloot erheen en doet de actie. Om dat nog een keer te doen, moet je eerst de vloot die er staat weer weg bewegen.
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

10. **Laag 1 heet voortaan de Dokring** (besluit 9-11-2026). Kanttekening van Martijn: iedereen gaat dit natuurlijk de "cockring" noemen.

### Dokring en basis (besluit 9-11-2026)

- **De basis blijft bestaan als het familiebord**, of als een weergave daarvan naast de grid. De basis is **alleen bereikbaar vanuit de Dokring**.
- **Gekochte schepen komen altijd in de Dokring**, ongeacht Reach. De regel "is laag 1 vol, dan laag 2" vervalt: de Dokring raakt niet vol, omdat eigen vloten daar op hetzelfde vak mogen staan.
- Herstel ("een vloot in de basis herstelt vanzelf één schip per beurt") en de terugkeer aan het einde van de generatie blijven bij de basis.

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

### 3.4 Kleine regels

- **Vloot wisselen kost geen actie.** Schepen ruilen van vloot als onderdeel van de gridactie, wanneer ze in hetzelfde vak liggen.
- **Terugtrekken kost geen schip.** Wie zich terugtrekt, verliest geen extra schip; de schade die al op zijn schepen ligt, blijft liggen.
- **Laag 1 blijft zonder combat.** Daar kun je veilig je vloten herschikken.

### 3.5 Open vragen voor Martijn


---

# DEEL 2 — Aanpassingen aan kaarten, tegels en wetten

*(Bestand `ontwerp/aanpassingen-kaarten-vloten.md`)*

## Aanpassingen aan kaarten, tegels en wetten voor het vlootsysteem

**Status:** besloten door Martijn per groep (3 en 4-11-2026), maar nog niet leidend: pas na merge en verwerking in `regels/` en `data/`.
**Datum:** 2-11-2026
**Hoort bij:** `ontwerp/voorstel-beurtstructuur-en-vloten.md`

Martijn besloot op 2-11-2026 dat alle bestaande techs, schepen, kaarten en tegels blijven bestaan, maar worden aangepast aan het nieuwe systeem van vloten. Dit document geeft per onderdeel de huidige tekst, de voorgestelde tekst en de reden. ID's veranderen niet; namen alleen waar dat genoemd wordt.

---

## 0. Vertaalregels

Deze regels gelden overal waar hieronder niets anders staat.

| Nu | Wordt | Waarom |
| --- | --- | --- |
| "+X slagkracht vlootbreed" (upgrade) | **+X aanval voor elk van je vloten.** De vloot krijgt de bonus één keer, ongeacht of ze 1, 2 of 3 schepen heeft. | Besluit: upgrades gelden voor de vloot als geheel. |
| Verdedigingsbonus voor een vloot | **De vloot negeert X schade per gevechtsronde.** | Verdediging hoort bij een schip (het sneuvelt bij schade ≥ verdediging). Een vlootbonus op verdediging werkt daarom als schade die niet aankomt. Akkoord Martijn 2-11-2026. |
| "+X slagkracht" voor één gevecht (kaart) | **+X aanval in één gevechtsronde.** | De bonus valt op een duidelijk moment. Bedragen omlaag waar ze in het nieuwe systeem te groot zijn: één punt aanval is nu veel. |
| "hit" / "hits" | **schade** | Het hitsysteem vervalt. |
| "Wint gelijkspel" | Vervalt; zie per kaart | Er bestaat geen gelijkspel meer: beide kanten doen tegelijk schade. |
| Technologiefiche op een schip | **Maximaal 1 per schip, dus maximaal 3 per vloot.** Zie 0.1. | Besluit van Martijn. |
| "Plaats 1 schip uit je voorraad" | **Plaats een vloot van 1 schip.** Je moet ruimte hebben voor een extra vloot (I + D). | Schepen staan altijd in een vloot. |
| "Schepen −1 geld" (korting) | **1 geld korting per aankoop op de Scheepswerf** (één aankoop is tot 3 schepen). | Een schip kost nu 2 of 4 geld; 1 geld per schip zou de prijs halveren. |
| Movement / stappen | **Snelheid van de vloot** (basis 1). | Besluit: snelheid per vloot. |

### 0.1 Techs: één per schip (besloten 2-11-2026)

Martijn besloot: een tech hoort bij één schip, en elk schip draagt er hooguit één. Een vloot heeft dus hooguit 3 techs.

- **Een tech blijft eenmalig, zoals nu (§10).** Na gebruik gaat het fiche terug naar de algemene voorraad. Ongebruikt blijft het op het schip, ook bij terugkeer naar de basis.
- **Een schip met een ongebruikte tech kan geen tweede tech krijgen.**
- **De uitzondering "3 met upgrade" vervalt** (§10, kolom Schaarste en limieten: "Max 2 per schip (3 met upgrade)" wordt "Max 1 per schip"). Er bestaat geen tegel of kaart die een tweede of derde tech per schip toestaat; die regel vervalt overal.

Het voorstel om techs een vaste eigenschap van het schip te maken, is afgewezen: dat verandert de werking van het spel te veel.

### 0.2 Schepen op kaarten

Martijn besloot: sommige kapiteins nemen een schip mee, en de brute schepen **4-3 en 3-4 zijn alleen te krijgen via de ontwikkelingsrij**.

- Een kaart met een schip krijgt een nieuw veld **"Schip: X-Y"**, eventueel met een vaste tech.
- Het schip komt in een vloot naar keuze in de basis of, als de kaart dat zegt, op de grid. De gewone grenzen blijven gelden: maximaal 3 schepen per vloot en het aantal vloten volgens I + D.
- Het schip blijft na de generatie bij de speler, zoals gekochte schepen. Het verdwijnt als het sneuvelt.

**Waarde van een schip op een kaart** (zie deel 2.5 van het voorstelsdocument):

| Schip | Waarde (geldwaarde) | Onderbouwing |
| --- | --- | --- |
| 2-1 of 1-2 | 4 | Prijs op de Scheepswerf |
| 2-2 | 6 | Prijs op de Scheepswerf |
| 4-3 of 3-4 | ±10 | 7 punten aanval plus verdediging; een 2-2 kost 1,5 per punt. Een brute schip neemt maar één van de 3 plekken in, wat het extra waard maakt. |

Een kaart met een brute schip komt daardoor boven de huidige hoogste prijsband (8–10). **Besluit 2-11-2026:** een nieuwe band "zeer groot" van 11–13 geld, alleen voor kaarten met een brute schip.

---

### 0.2a Schepen boven de vlootlimiet gaan naar de Scheepswerf (besluit 4-11-2026)

Zit een speler boven zijn vlootlimiet (bijvoorbeeld als de extra vloot van de Denktank vervalt, of na het Diepteboorstation), dan gaan de schepen die niet in een toegestane vloot passen **naar de Scheepswerf**. Ze blijven van de speler. Ze komen pas weer op het bord als er plaats is in een vloot, of ruimte voor een nieuwe vloot.

**Terughalen (akkoord Martijn 4-11-2026):** een gridactie op de Scheepswerf, zoals kopen, maar gratis. Het telt mee voor de 3 schepen per gridactie.

### 0.3 Upgrades: geen maximum per speler (besluit 3-11-2026)

- **Het maximum van 3 upgrades per speler (4 via kaart) vervalt** (§10, kolom Schaarste en limieten). Upgrades zijn duur genoeg; de prijs en de beperkte voorraad (N − level, first-come) zijn de rem.
- **Dezelfde upgrade mag een speler niet twee keer kopen.** "Dezelfde" betekent: dezelfde upgrade op hetzelfde level.
- **Upgrades met hetzelfde effect op verschillende levels stapelen.** Wie Snelle Reactieprotocollen op L1, L2 en L3 koopt, of de Verstevigde Romp op L2 en L3, plant goed. Dit sluit aan op de bestaande stapelregel in §10.
- **Chef-Werktuigbouw** (Bijlage C): de zin "telt mee voor je maximum van 3" vervalt.

Ter indicatie wat alle stapels samen kosten: snelheid 4 (9 + 16 + 20 = 45 geld), +3 aanval (9 + 9 + 28 = 46 geld), 3 schade negeren in de eerste ronde (16 + 20 + 16 = 52 geld). Alles samen is ±143 geld, bij een inkomen van hooguit 18 per generatie. Een vloot die alles heeft, is dus een bewuste en dure eindspelkeuze.

## 1. Infrastructuurtegels (Bijlage A, `data/infrastructuur.csv`)

| ID | Onderdeel | Nu | Voorstel |
| --- | --- | --- | --- |
| IN-engineering-bay-l1 | Upgrade Railgun-sloten | +1 slagkracht vlootbreed | **+1 aanval** voor elk van je vloten **Akkoord Martijn 3-11-2026.** |
| IN-engineering-bay-l1 | Tech RCS Stuwers | Win gelijkspel als aanvaller | **Eenmalig: de vloot van dit schip doet direct een extra gridactie om te bewegen.** Besluit 3-11-2026 ("+1 snelheid bij één beweging" was te weinig). Het alternatief "na een gevecht mag de vloot direct 1 stap bewegen" staat in de Airtable-tabel Goede ideeën. |
| IN-interjovian-motion-systems-l1/l2/l3 | Upgrade Snelle Reactieprotocollen | Elke bewegingsactie +1 stap (vlootbreed) | **+1 snelheid voor elk van je vloten.** Stapelt over L1–L3: basis 1 + 3 = maximaal 4 (besluit). |
| IN-interjovian-motion-systems-l1/l2/l3 | Tech Phase Navigator L1/L2/L3 | Beweeg via 1/2/3 niet-bestaande hyperlaneverbindingen (eenmalig) | Ongewijzigd (eenmalig) |
| IN-sensorpost-l1 | Upgrade Gevechtscoördinatie AI | +1 gezamenlijke slagkracht bij 2+ eigen schepen | **+1 aanval voor elke vloot met 3 schepen.** Tel de schepen aan het begin van elke gevechtsronde. **Akkoord Martijn 3-11-2026;** te licht blijkt uit playtesting. |
| IN-sensorpost-l1 | Tech Decoy Suite | +2 slagkracht bij solo-verdediging | **Eenmalig: als dit schip als enige schip van zijn vloot verdedigt, +2 verdediging in dat gevecht** **Akkoord Martijn 3-11-2026.** |
| IN-constructiewerf-l1 | Engine Efficiënte Aandrijving | Schepen bouwen kost 1 geld minder (permanent) | **1 geld korting per aankoop op de Scheepswerf** (zie vertaalregels). Besluit 2-11-2026: wie maar één goedkoop schip koopt, betaalt dan de helft; dat is acceptabel en vooral vroeg in het spel gunstig. |
| IN-extractieplatform-l1 | Tech Mijnbouwlaser → **upgrade** | Tech: +1 materiaal op het hemellichaam van dit schip (4 geld) | **Upgrade (9 geld): elke claim van je vloten levert 1 materiaal extra.** Besluit 3-11-2026: van tech naar upgrade, omdat claimen met een vloot gebeurt en de techplek vrij blijft voor gevecht en beweging. |
| IN-extractieplatform-l1 | Engine Industriële Extractie | Eerste claim per generatie geeft +1 materiaal extra (8 geld) | **Elke claim van je vloten levert 2 geld extra; prijs 10 geld.** Besluit 3-11-2026: de upgrade geeft materialen, de engine geld. Geld is makkelijker te gebruiken, dus de engine is duurder dan de upgrade (10 tegen 9). |
| IN-wapendepot-l2 | Upgrade Verstevigde Romp | +1 slagkracht vlootbreed (stapelt met L1) | **Elk van je vloten negeert 1 schade per gevechtsronde.** Een romp beschermt; zo verschilt deze upgrade van Railgun-sloten (aanval). **Akkoord Martijn 3-11-2026.** |
| IN-wapendepot-l2 | Tech Whisperdrive | Wordt niet tegengehouden door blokkades (eenmalig) | **Eenmalig: de vloot van dit schip passeert een blokkade.** **Akkoord Martijn 3-11-2026.** |
| IN-schildfaciliteit-l2 | Upgrade Reactive Armor | Negeert eerste +2 vijandelijke bonusslagkracht (vlootbreed) | **Elke vloot negeert in de eerste ronde van een gevecht 1 schade.** **Besluit 3-11-2026: 1 schade in plaats van 2** (algemeen principe: werk met kleine getallen). |
| IN-schildfaciliteit-l2 | Tech Schildgenerator | Telt als 2 schepen bij gelijkspelverdediging | **Eenmalig: dit schip negeert alle schade in één gevechtsronde, maar doet die ronde zelf geen schade.** Besluit 3-11-2026: volledige negatie zonder nadeel past alleen bij de hoogste techs; hier staat er een prijs tegenover (schilden op, wapens uit). **Verduidelijking:** de regel zonder overkill blijft gelden. Het afgeschermde schip krijgt hooguit schade tot zijn verdediging (die het negeert); de rest gaat naar de andere schepen. Zo kan het schild niet de hele vloot beschermen. Het alternatief "beschermerschip" staat in de Airtable-tabel Goede ideeën. |
| IN-wapenarsenaal-l3 | Upgrade Verstevigde Romp (3e laag) | +1 slagkracht vlootbreed | **Elk van je vloten negeert 1 extra schade per gevechtsronde** (stapelt met Wapendepot: samen 2). Besluit 2-11-2026: dit mag sterk zijn; het is een dure L3-upgrade (20 geld), en een bijna onverslaanbare vloot in het eindspel mag wat kosten. |
| IN-wapenarsenaal-l3 | Tech Torpedobay | +3 slagkracht tijdens deze combat (eenmalig) | **Eenmalig: +2 aanval in één gevechtsronde** **Akkoord Martijn 3-11-2026.** |
| IN-commandocentrum-l4 | Upgrade Gevechtscoördinatie AI II | +2 gezamenlijke slagkracht bij 2+ eigen schepen | **Nog eens +1 aanval voor elke vloot met 3 schepen (stapelt met AI: samen +2).** Tel de schepen aan het begin van elke gevechtsronde. **Akkoord Martijn 3-11-2026.** Onderbouwing: een gewone vloot van 3 sneuvelt bij hooguit 6 schade, en drie 2-1's of 2-2's doen al 6. Aanvalsbonussen zijn daarom vooral het antwoord op verdediging. Aanval stapelt zo tot +3 (Railgun, AI, AI II), verdediging tot 3 in de eerste ronde (2× Romp, Reactive Armor): in evenwicht. |
| IN-commandocentrum-l4 | Tech EMP Burst | Annuleer alle technologiefiches van 1 vijandelijk schip (eenmalig) | **Eenmalig: de tech van 1 vijandelijk schip werkt dit gevecht niet** |
| IN-commandocentrum-l4 | Engine Strategisch Commando | Bij elke activatie mag 1 extra schip gratis mee | **Wint een vloot van jou als aanvaller een gevecht, dan mag die vloot direct een extra gridactie doen om te bewegen. Hooguit één keer per beurt.** Besluit 2-11-2026. Afgewogen tegen "één vloot mag 4 schepen bevatten" (één monstervloot) en "elke beurt een tweede gridactie" (verdubbelt de bewegingen, te sterk): dit beloont agressie, past bij een commando en het maximum van één per beurt voorkomt ketens. Alleen als aanvaller, zodat er geen extra zet midden in de beurt van een ander valt. |
| IN-het-conglomeraat-l4 | Tech Fabricator Unit → **upgrade** | Tech: eenmalig 2 geld bij een succesvolle claim (16 geld) | **Upgrade (28 geld): elke claim van je vloten in laag 3 levert de unieke actiebonus twee keer.** Besluit 3-11-2026. Voorraad bij level 4: 1, dus één speler heeft hem. |
| IN-het-conglomeraat-l4 | Engine Monopolie-positie | Schepen −1 geld, hemellichamen +1 opbrengst, afkopen −2 geld | Schepen: **1 geld korting per aankoop op de Scheepswerf**. Rest ongewijzigd. |
| IN-diepteboorstation-l1 | Persoonlijke winst | Plaats direct 1 schip uit je voorraad op dit hemellichaam | **Besluit 3-11-2026.** Activering: 1 P en een hoofdactie (P-tegel, first-come). (1) Kies een laagdeck tot en met jouw Reach, trek 2 kaarten en kies er 1; het hemellichaam komt op een leeg vakje naar keuze in die laag. Zijn beide kaarten non-kaarten, trek dan opnieuw 2. (2) Neem één schip uit een vloot in de basis; het staat als eigen vloot direct op dat hemellichaam, buiten de beweging om en niet blokkeerbaar. Dit mag ook als je al aan je vlootlimiet zit: het Diepteboorstation is een uitzondering die een vloot boven de limiet mag vormen. Zolang je erboven zit, mag je verder geen nieuwe vloot vormen (verduidelijkt na review Gemini, 4-11-2026; daarna geldt de regel voor schepen boven de vlootlimiet, deel 0.2a). Het schip mag later aansluiten bij een eigen vloot in hetzelfde vak als daar plaats is. |
| IN-scheepswerf-l1 | Actie | Schip kopen (activering) | **Gridactie: koop tot 3 schepen voor één vloot in de basis** (2-1 en 1-2: 2 geld + 1 materiaal; 2-2: 4 geld + 1 materiaal). **Akkoord Martijn 3-11-2026.** |

**Tegels met een D-voorwaarde** (bijvoorbeeld "T ≥ 3 D ≥ 2"): de voorwaarden kunnen blijven. D is geen bron van Reach of vloten meer op zichzelf, maar blijft een spoor waar kaarten en tegels als voorwaarde naar kijken. De open audit uit Bijlage A over D≥3 op L3/L4 blijft staan.

---

## 2. Ontwikkelingskaarten (Bijlage C, `data/ontwikkelingskaarten.csv`)

**Besluit 4-11-2026: groep 2 akkoord,** inclusief de herzieningen in deel 2.5 (Wapensmid, Baas, Reyk, Thessaly) en de twee nieuwe kapiteins in 2.4 als voorstel voor Bijlage D.

### 2.1 Kapiteins & Piraten: kapiteins nemen een schip mee

| ID | Kaart | Nu | Voorstel | Prijs |
| --- | --- | --- | --- | --- |
| OK-kapitein-voss | Kapitein Voss | D ≥ 2. Leg een laag-2-hemellichaam over een bestaand systeem en plaats er 1 schip uit je voorraad op | Zelfde, maar **Voss brengt een 3-4 mee** en plaatst die als vloot op het nieuwe hemellichaam. Thema: hij legt een post aan en houdt die vast. Akkoord Martijn 2-11-2026. | 8 → **12** |
| OK-commodore-rhea | Commodore Rhea | Deze generatie wint jouw vloot gelijke standen ook als aanvaller | **Rhea brengt een 4-3 mee** (in de basis). Gelijkspel bestaat niet meer; de aanvalskracht zit nu in haar schip. Akkoord Martijn 2-11-2026. | 7 → **11** |
| OK-smokkelaarsloods | Smokkelaarsloods | Deze generatie passeren jouw schepen blokkades zonder te vechten | Ongewijzigd (geldt voor al je vloten) | 7 |
| OK-bergingskapitein | Bergingskapitein | Deze generatie: elk vernietigd schip (van elke speler) levert jou 1 materiaal | Ongewijzigd. Let op: in het nieuwe systeem sneuvelen meer schepen; na de test bekijken of 1 materiaal per 2 schepen beter is. | 5 → **6** |
| OK-de-zwarte-kaper | De Zwarte Kaper | 1× per biedfase krijgt één gevecht van jou +2 slagkracht. VERVAL: piratenschip (slagkracht 5) in laag 2 | Gekocht: **1× per biedfase +2 aanval in één gevechtsronde.** VERVAL: zelfde, maar het piratenschip is een **4-3**. | 7 |
| OK-verkenner-solveig | Verkenner Solveig | D ≥ 3. Trek 2 laag-3-kaarten, kies er 1, plaats hem en zet er 1 schip uit je voorraad op | Zelfde, maar **Solveig brengt een 2-2 met Stuwers mee** en plaatst die als vloot op het nieuwe hemellichaam. | 8 → **10** |

**Piratenschip (baseline):** slagkracht 5 wordt **4-3**. Het blokkeert zijn vak, verdedigt tegen elke aanvaller en verdwijnt aan het einde van de generatie. "Wint gelijkspel als verdediger" vervalt. Wie het verslaat, claimt het hemellichaam eronder direct (ongewijzigd).

### 2.2 Commandanten

| ID | Kaart | Nu | Voorstel |
| --- | --- | --- | --- |
| OK-kapitein-generaal-osei | Kapitein-Generaal Osei | Deze generatie +1 slagkracht vlootbreed | **Deze generatie +1 aanval voor elk van je vloten** |
| OK-squadron-leader-vray | Squadron Leader Vray | Deze generatie +2 slagkracht bij verdediging | **Deze generatie: als verdediger negeert je vloot 1 schade per ronde** |
| OK-wapeningenieur-baas | Wapeningenieur Baas | T ≥ 2. Plaats gratis 1 L2-technologiefiche op een schip | Ongewijzigd; alleen op een schip zonder tech. **Prijs 6 → 9** (besluit 4-11-2026): de kaart gaf meer dan ze kostte (een L2-tech is 8); prijs = geleverde waarde + kleine premie, zoals Bijlage C voorschrijft. |
| OK-admiraal-thessaly | Admiraal Thessaly | D ≥ 2. Deze generatie +2 gezamenlijke slagkracht bij 2+ eigen schepen | **Deze generatie +2 aanval voor elke vloot met 3 schepen.** Besluit 4-11-2026 (vervangt "+1 voor vloten met 2+ schepen"): Thessaly was duurder dan Osei maar zwakker. Nu is ze de sterkere, beperktere versie van Osei, zoals Gevechtscoördinatie zich verhoudt tot Railgun-sloten. |
| OK-kolonel-reyk | Kolonel Reyk | 1× deze generatie +6 slagkracht in één conflict. VERVAL: verlies 1 schip | **1× deze generatie +2 aanval in één gevechtsronde.** VERVAL ongewijzigd. Besluit 4-11-2026 (herziet +3): zo doet Reyk hetzelfde als de Torpedobay (12 geld) en de Zwarte Kaper, zonder een techplek te kosten; +3 was sterker én goedkoper dan de Torpedobay. |
| OK-veteraan-kade | Veteraan Kade | 1× deze generatie: je schepen worden bij een verloren conflict niet vernietigd en keren terug naar de basis | **1× deze generatie: zou een schip van jou sneuvelen, dan overleeft het met 1 schade minder dan zijn verdediging en keert de vloot terug naar de basis.** **Overige schade** (als er geen andere schepen zijn om de rest te krijgen) wordt door Kade opgevangen en verdwijnt. Besluit 4-11-2026, na review Gemini. |

### 2.3 Ingenieurs, Magnaten en Wetenschappers

| ID | Kaart | Nu | Voorstel |
| --- | --- | --- | --- |
| OK-werktuigkundige | Werktuigkundige | Plaats direct 1 L1-technologiefiche gratis op een schip, ook op de grid | Ongewijzigd; alleen op een schip zonder tech |
| OK-wapensmid | Wapensmid | Plaats direct 2 L1-technologiefiches gratis op je schepen, binnen de normale limieten | Ongewijzigd; de twee techs gaan op twee verschillende schepen zonder tech. **Prijs 7 → 9** (besluit 4-11-2026): twee L1-techs zijn samen 8 waard. |
| OK-prototype-navigator | Prototype-Navigator | T ≥ 3. Jouw Reach geldt deze generatie als +1 (maximum 3) | Ongewijzigd |
| OK-tycoon-vashti | Tycoon Vashti | Vashti Fabriek: koop 1 schip voor 3 geld + 1 materiaal; elke activering door een ander levert jou 1 geld | **Vashti Fabriek is een tweede Scheepswerf met het icoontje van de eigenaar.** Iedereen mag er als gridactie tot 3 schepen kopen, met 1 geld korting per aankoop. Koopt een andere speler er, dan krijgt de eigenaar 1 geld. Akkoord Martijn 4-11-2026. |
| OK-kwantumfysicus-aldric | Kwantumfysicus Aldric | 1 techtoken + 1 D-token | Ongewijzigd |

### 2.4 Nieuwe kapiteins met een brute schip (voorstel)

Martijn wil dat de brute schepen alleen via de ontwikkelingsrij komen. Voss (3-4) en Rhea (4-3) dragen ze nu al. Wil Martijn er meer in het deck, dan zijn dit twee kandidaten voor Bijlage D:

| Voorstel | Schip | Effect | Prijs |
| --- | --- | --- | --- |
| Kapitein — de Belegeraar | 4-3 met Torpedobay | Plaats de vloot direct in laag 2, buiten je beweging om | 13 |
| Kapitein — de Wachter | 3-4 met Schildgenerator (eenmalig: alle schade in één ronde negeren, die ronde geen schade doen) | Een hemellichaam waar de Wachter op staat, kan deze generatie niet worden ontdekt of overgelegd | 12 |

---

### 2.5 Prijscontrole kaarten tegen upgrades en techs (4-11-2026)

Principe van Martijn: upgrades (permanent, alle vloten) zijn duurder dan techs (eenmalig, één schip). Kaarten uit de rij vergelijken we met het onderdeel waar ze op lijken:

| Kaart | Lijkt op | Vergelijkbaar onderdeel en prijs |
| --- | --- | --- |
| Werktuigkundige (6), Wapensmid (9), Baas (9) | Geeft een tech | 1× L1-tech 4; 2× L1-tech 8; 1× L2-tech 8 |
| Chef-Werktuigbouw (9), Systeemarchitect (8 + 8) | Geeft een upgrade | L1-upgrade 9; L2-upgrade 16 |
| Osei (6), Vray (5), Thessaly (7), Smokkelaarsloods (7) | Upgrade voor één generatie | Railgun 9; Romp 16; Gevechtscoördinatie 9; Whisperdrive 8 |
| Reyk (7), Zwarte Kaper (7), Kade (7) | Eenmalig, zoals een tech | Torpedobay 12; Schildgenerator 8 |
| Voss (12), Rhea (11), Solveig (10) | Brengt een schip mee | Prijsband 11–13 voor brute schepen |

Een kaart uit de rij mag goedkoper zijn dan het vergelijkbare onderdeel, omdat je hem moet bemachtigen en hij meestal één generatie werkt. Hij mag niet tegelijk sterker én goedkoper zijn.

## 3. Facties (§7, `data/facties.csv`)

| ID | Onderdeel | Nu | Voorstel |
| --- | --- | --- | --- |
| FA-denktank | Actie Deep Space Integratie | Tot de volgende statusfase +1 Deep Space Capacity; nooit meer dan 5 schepen | **Tot de volgende statusfase mag je één vloot extra hebben (maximaal 5).** Vervalt de extra vloot, dan gaan de schepen die niet meer in een toegestane vloot passen naar de Scheepswerf (deel 0.2a). Akkoord Martijn 4-11-2026. |
| FA-prospecteerders | Ability | Eén bewegingsactie per biedfase +1 stap | **Eén gridactie per biedfase: de vloot krijgt +1 snelheid.** Met basissnelheid 1 is dit weer sterk. Akkoord Martijn 4-11-2026. |

---

## 4. Wetten (§19, `data/wetkaarten.csv`)

| ID | Positie | Nu | Voorstel |
| --- | --- | --- | --- |
| WK-06 | Links: Demilitarisering | Aanvallende spelersschepen −1 slagkracht per schip (min 0) | **Aanvallende vloten −1 aanval (min 0)** Akkoord Martijn 4-11-2026. |
| WK-06 | Midden: Inzetregels | Bij elk conflict betaalt de aanvaller 1 losse invloed of 3 geld aan de pot | Ongewijzigd |
| WK-06 | Rechts: Gemilitariseerde grens | Alle schepen +1 slagkracht; vlootcapaciteit +2, maximum 7; de pot betaalt 2 geld per schip | **+1 aanval voor elke vloot; elke familie mag één vloot extra hebben, maar nooit meer dan 5; de pot betaalt 1 geld per schip.** Akkoord Martijn 4-11-2026: "wapens of brood". Bij 4 spelers met ±8 schepen per speler betaalt de pot ±32 geld extra, tegen een normaal onderhoud van ±16 en eventinkomsten van 13–15: een tekort van ±33 per generatie, dus vrijwel zeker het Noodprotocol (niveau 2). Mogelijk net te veel, maar bewust zo testen. **Daarnaast, alleen zolang deze wet geldt (besluit 4-11-2026):** doodt de aanvaller in een ronde niets, dan trekt niet de aanvaller maar **de verdediger** terug (naar de direct lagere laag). Dit vervangt het oude "de verdediger verliest gelijkspel". |

---

## 5. Missiekaart en Bijlage D

| Waar | Nu | Voorstel |
| --- | --- | --- |
| §8, rechterkant (voorbeeld) | Een schip voor 6 in plaats van 8 geld | **Een aankoop op de Scheepswerf met 2 geld korting.** Akkoord Martijn 4-11-2026. |
| Bijlage D, Expeditieleider | Koop één schip tegen normale kosten; voer daarna een bewegingsactie uit met dat schip | **Koop tot 3 schepen voor één vloot en voer direct een extra gridactie uit met die vloot.** Akkoord Martijn 4-11-2026. |
| Bijlage D, Artilleriecommandant | Een overwinning kan extra hits of gerichte vernietiging veroorzaken | **Deze generatie: doodt jouw vloot in een gevechtsronde minstens één vijandelijk schip, dan doe je 1 extra schade, en jij kiest welk vijandelijk schip die krijgt.** Regelbrekend: normaal verdeelt de ontvanger. Akkoord Martijn 4-11-2026. |
| Bijlage D, Veldingenieur | Reparatie, hitverplaatsing of heractivering tijdens een cascade | **Deze generatie: na elke gevechtsronde mag je 1 schade van een schip in je vloot verwijderen, of verplaatsen naar een ander schip in dezelfde vloot.** Akkoord Martijn 4-11-2026. |
| Bijlage D, Vuur tijdens de terugtocht (invloedskaart) | Verdeel extra hits over terugtrekkende schepen | **Speel wanneer een vijandelijke vloot terugtrekt: die vloot krijgt eerst 1 schade** (de eigenaar verdeelt, zonder overkill). Akkoord Martijn 4-11-2026. |

---

## 6. Bijzondere schepen uit het voorstelsdocument (deel 3.3)

| Schip | Was | Voorstel |
| --- | --- | --- |
| Fantoom | 2-2 met Whisperdrive | **2-2 met een doorlopende Whisperdrive: zolang de Fantoom alleen in zijn vloot zit, passeert hij altijd blokkades.** Regelbrekend, alleen voor dit schip. Besluit 4-11-2026. |
| Kruiser | 3-1 | Ongewijzigd (kaart, ±6) |
| Bolwerk | 1-3, traag | **1-3; de vloot van het Bolwerk negeert als verdediger 1 schade per ronde. Traag: een vloot met het Bolwerk heeft maximaal snelheid 2; bonussen daarboven worden genegeerd.** Besluit 4-11-2026. |
| Vlaggenschip | 2-2; de andere schepen krijgen +1 verdediging | **2-3; de vloot krijgt +1 verdediging, dus volgens de vertaalregel: de vloot negeert 1 schade per gevechtsronde.** Besluit 4-11-2026 (+1 voor alle schepen was te veel); akkoord Martijn. |
| Drone-zwerm | 1-1, gratis, verdwijnt na de generatie | **Ongewijzigd. Akkoord Martijn 4-11-2026.** Martijn: "ook een tech waardig"; voorstel voor een tech, zie hieronder. |
| Kaperschip | 2-1, steelt 2 geld bij winst | **Ongewijzigd. Akkoord Martijn 4-11-2026.** |
| Reddingsschip | 1-2, het eerste eigen schip dat sneuvelt gaat terug naar de basis | **1-2; eenmalig per generatie per Reddingsschip: het eerste andere eigen schip in zijn vloot dat zou sneuvelen, gaat terug naar de basis in plaats van dood. Niet het Reddingsschip zelf.** Besluit 4-11-2026. |
| Mijnenlegger | 1-1, mijn doet 2 schade | **Vervalt** (besluit 4-11-2026: mijnen vertragen het spel). In de plaats komen drie schepen die alleen tijdens het gevecht werken: zie hieronder. |
| Onderschepper (nieuw) | — | **2-1. Eerste slag: in de eerste gevechtsronde valt de schade van dit schip vóór die van de tegenstander; vijandelijke schepen die daardoor sneuvelen, doen die ronde geen schade.** Besluit 4-11-2026. |
| Stoorzender (nieuw) | — | **1-1. In een gevecht met deze vloot mag de tegenstander geen techs gebruiken.** Besluit 4-11-2026. |
| Saboteur (nieuw) | — | **1-1. Wint zijn vloot een gevecht, dan verliest de verliezer 1 ongebruikte tech per vloot (terug naar de voorraad).** Besluit 4-11-2026 (alle techs was te veel). |

**Tech Dronehangar** (akkoord Martijn 4-11-2026): L1-tech voor 4 geld op de Constructiewerf (die nu geen tech heeft). Eenmalig: plaats een gratis 1-1 drone in de vloot van dit schip, als er plaats is. De drone verdwijnt aan het einde van de generatie.

---

## 6a. Algemeen principe (besluit 3-11-2026)

**Werk met kleine getallen.** Bonussen en schade-negatie blijven bij voorkeur op 1; grotere waarden alleen voor dure of zeldzame onderdelen.

## 6b. Scheepswerf koppelen aan sporen of factie (geparkeerd, 3-11-2026)

Idee van Martijn om de gemeenschappelijke Scheepswerf aan sporen of een factie te koppelen. Uitgewerkte richtingen: het D-spoor (D1/D3/D6 bepalen 1/2/3 schepen per aankoop), per generatie voor iedereen, of de Prospecteerders. **Besluit 3-11-2026:** het blijft bij "tot 3 schepen per gridactie voor iedereen"; het idee staat in de Airtable-tabel Goede ideeën.

## 6c. Economische techs worden upgrades (besluit 3-11-2026)

De Mijnbouwlaser en de Fabricator Unit leverden als eenmalige tech minder op dan ze kostten. Ze worden **upgrades**: permanent en voor al je vloten. Claimen gebeurt met een vloot, en de techplek op een schip blijft zo vrij voor gevecht en beweging. Zie de tabel in deel 1, ook voor de nieuwe tekst van Industriële Extractie (de upgrade geeft materialen, de engine geld).

Rekensom Mijnbouwlaser: 1–3 claims per generatie geven 2–6 geldwaarde per generatie, over 3–4 generaties 8–24 voor 9 geld. Fabricator: de unieke actiebonus in laag 3 is ±4–6 waard; met 2–3 claims in laag 3 per generatie is 28 geld in één à twee generaties terugverdiend. Playtesting moet uitwijzen of het genoeg is.

## 6d. Analyse Diepteboorstation: te veel losse schepen? (3-11-2026)

Nee. Het Diepteboorstation maakt **geen nieuwe schepen**: het verplaatst een schip dat je al hebt uit een vloot in de basis. Alleen het aantal vloten kan tijdelijk boven je limiet komen. Dat blijft klein:

- De tegel kan per biedfase maar door één speler worden geactiveerd (first-come). Aan de hele tafel gebeurt het dus hooguit één keer per generatie, of twee keer als iemand het Pompstation gebruikt om de actie te herhalen.
- Het kost 1 P (2 per generatie beschikbaar, waarde ±9), een hoofdactie en een schip dat je al bezit.
- Een vloot van één schip is kwetsbaar (verdediging 1 of 2) en sneuvelt snel als iemand aanvalt.
- Boven de limiet mag je geen nieuwe vloot vormen. Het losse schip sluit dus vroeg of laat aan bij een andere vloot, bijvoorbeeld in de basis aan het einde van de generatie, of het sneuvelt.

Over een hele partij gaat het naar verwachting om 3 à 5 keer voor de hele tafel. Het is een sterke, maar realistische zet: een snelle claim in laag 2 of 3 voor een speler die P en een hoofdactie wil investeren.

## 7. Vragen voor Martijn

1. **Per groep:** alle groepen (1–6) zijn besloten op 4-11-2026. Groepen die niet kloppen, lopen we een voor een door.

---

# DEEL 3 — Huidige leidende regels (ter controle)

De onderstaande teksten zijn de regels zoals ze nu op `main` staan (leidend document v22, met besluiten tot 6-10-2026). Ze zijn **nog niet** aangepast aan de voorstellen in deel 1 en 2. In deze teksten heet de Dokring nog "Laag 1 — Veilige Haven". Leeswijzer-labels: GEWIJZIGD = verwerkt sessiebesluit; TESTBASELINE = eerste testwaarde; OPEN = nog geen sluitend besluit; GEPARKEERD = bewust buiten de huidige ontwerpstap.


---

## Bron: `regels/02-spelstructuur-en-winnen.md`

### 2. Spelstructuur en winnen

Het spel duurt ongeveer 5 generaties; beoogde speelduur circa 4 uur. Elke generatie heeft een opzet, een biedfase met 7 rondes en een statusfase. Het eventdeck escaleert over vroeg, midden en laat. Een moeilijke specialisatie mag rond het einde van generatie 3 al macht opleveren die nog twee generaties bruikbaar is.

**Winnen**

De speler met de meeste **overwinningspunten (VP)** aan het einde van de laatste generatie wint. Richtpunt is dat er per generatie ongeveer **10 VP** per speler haalbaar is; een winnende eindscore ligt naar verwachting rond de 30–40 VP.

**VP-bronnen**

- **Missiekaarten** — circa een derde van een winnende score (2–3 VP per generatie voor actieve deelnemers, tot 3 VP voor de eerste bijdrager alleen al). De collectieve as van het spel; volledig uitgewerkt in §8, met VP-ankerwaarde in §3.

- **Deep Space** — richting: hemellichaamkaarten kunnen VP bevatten als onderdeel van hun opbrengst. Een kaart met VP levert minder overige resources — punten verdringen inkomen binnen de opbrengstmix, zodat VP-jacht een bewuste afweging blijft.

- **Familiebord** — richting: VP gekoppeld aan drempels op de ontwikkelingssporen (bijvoorbeeld: T ≥ 5 levert X VP). Structurele groei wordt zo aan het einde van het spel beloond.

Publieke Werken — vaste VP-opbrengst als herhaalbare P-besteding; huidige testversie 1 VP per actie (§9).

**OPEN:** *De VP-richtingen voor Deep Space en familiebord zijn vastgelegd als ontwerpkader; concrete waardes, drempels en de eindtelling worden later uitgewerkt. Eventuele aanvullende VP-bronnen (bijv. via facties) zijn een open beslispunt.*

Europa kan ook **collectief verloren** worden: wanneer de gemeenschapspot over meerdere opeenvolgende generaties het onderhoud niet dekt, is de kolonie niet langer levensvatbaar (zie §13).

---

## Bron: `regels/03-middelen-resources-en-ontwikkelingssporen.md`

### 3. Middelen: resources en ontwikkelingssporen

G, T, D en I zijn permanente ontwikkelingssporen. P wordt apart bijgehouden als vaste voorraad en beschikbare fiches. Tijdelijke resources en structurele ontwikkeling mogen niet door elkaar worden geboekt. Losse invloed en legitimiteit blijven afzonderlijke politieke middelen. Binnen wetten levert het I-spoor open stemkracht, losse invloed verborgen steun en legitimiteit een inzet van +3 of structurele I-ontwikkeling (§8 en §19).

| **Middel**          | **Type**                      | **Kernfunctie**                                                                                                                                                           |
|---------------------|-------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Populatie (P)**   | Vaste voorraad + resource     | Basis 2, door effecten maximaal 3. Extra P binnen de generatie mag; bij de wissel beschikbare P exact naar de vaste voorraad. Geen gebruikslimiet of overbevolkingsstraf. |
| **Geld (G)**        | Resource + spoor              | G0–G9: inkomen maximaal 18 in de statusfase. Geld betaalt bieden, kopen en activeren.                                                                                     |
| **Invloed (I)**     | Spoor; oudere resources apart | Incentives: inzet, doelactie en deelnemers kiezen; hogere I geeft betere bonuskwaliteit en meer plaatsingen. Geen extra autoriteitsmechaniek toevoegen.                   |
| **Technologie (T)** | Alleen spoor                  | T1–T9: toegang plus technische subacties op T2/T5/T8. Kosten en voorwaarden blijven gelden.                                                                               |
| **Deep Space (D)**  | Alleen spoor                  | D1–D10: capaciteit 1–5 schepen op D1/D2/D4/D7/D10; basis en grid tellen samen.                                                                                            |
| **Materialen**      | Alleen resource               | Bouwstof zonder spoor; onderdeel van kostenstructuren.                                                                                                                    |

**Conversietabel (basiswaarden)**

| **Middel**  | **Geldwaarde** |
|-------------|----------------|
| 1 geld      | 1              |
| 1 materiaal | 2              |
| 1 invloed   | 3              |
| 1 populatie | 9              |
| 1 VP        | 9              |

P is een schaars activeringsmiddel, geen teller van beschikbare hoofdacties. Naast de vaste voorraad komt extra P via personen en de Kolonistenraad. P-acties gebruiken normaal een hoofdactie; hun grotere effect maakt de investering aantrekkelijk.

Referentie uit het eerdere koopkrachtmodel: 1 VP ≈ 9 geldwaarde en 1 P ≈ 9 geldwaarde. Dit zijn vergelijkingsankers, geen toegestane ruilkoersen of bewezen balans. De nieuwe P-bestedingen en sporen vereisen een nieuwe toets (§15 en §18).

---

## Bron: `regels/04-familieborden.md`

### 4. Familieborden

GEWIJZIGD — Ontwerp eerst vijf familieborden; later eventueel vijf tot zeven. Een bord bevat G/T/D/I, vaste en beschikbare P, geld, materialen en ruimte voor de overige bezittingen. De borden zijn licht asymmetrisch en worden niet specifiek aan telgen gekoppeld.

Eerste ontwerpronde: alle families gebruiken dezelfde spoorlengtes, maxima, drempels, ontwikkeling en gebruiksfrequenties. Variatie zit in verbruikbare startmiddelen, startbezit en begrensde eenmalige effecten. Geen permanent goedkopere ontwikkeling of verlaagde T/D-drempel; ook permanente startstappen worden voorlopig niet gebruikt.

OPEN — Alleen de vijf licht verschillende familieborden en eventuele familieschepen moeten nog concreet worden ontworpen. Telgen maken geen deel uit van de huidige ontwikkelplanning: zij blijven bewaard als goed idee voor mogelijke toekomstige ontwikkeling na playtesting, zonder koppeling aan specifieke familieborden.

## Ontwikkeling en timing
Een ontwikkelingstoken verhoogt het genoemde G-, T-, D- of I-spoor één stap, tot het maximum. Tokens tellen direct zodra ze open op het familiebord liggen; gesloten tokens vanaf onthulling in de statusfase. P-opbrengsten volgen uitsluitend de voorraadregel hieronder.

| **Bron**       | **Ontwikkeling**                                                                                                                                        |
|----------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|
| Infrastructuur | De koper ontvangt de afgedrukte tokens. Activaties geven alleen tokens als hun tekst dit vermeldt; tegels zonder koper geven geen aanschafontwikkeling. |
| Personen       | Vaste of vrij te kiezen ontwikkeling zoals vermeld. Non-P-ontwikkeling kan geen populatie opleveren.                                                    |
| Facties        | Alleen expliciete ontwikkelingsbeloningen verhogen sporen; resourcebeloningen niet.                                                                     |
| Hemellichamen  | Afgedrukte ontwikkeling bij de gerechtigde claim; geen P via deze bron.                                                                                 |
| Missie/effect  | Een expliciet ontwikkelingseffect of de bestaande legitimiteitsconversie kan I verhogen; de algemene missiebetaling zelf niet.                          |

## P — vaste en beschikbare voorraad
Standaard vaste voorraad 2 P; bijzondere effecten kunnen die verhogen tot maximaal 3. Verkregen extra P mag tijdens de generatie boven die basis komen. Besteed P voor activaties of een persoon met P als koopprijs. De vaste voorraad daalt daardoor niet. Nieuw verkregen P mag opnieuw worden besteed: er is geen apart gebruiksmaximum per generatie.

Bij de generatiewisseling wordt beschikbare P precies gelijk aan de vaste voorraad: tekorten aanvullen, overschotten verwijderen. Tijdelijke P boven de basis keert niet automatisch terug. Voorbeeld: vaste voorraad 2, beschikbaar 0 of 4 aan het einde → volgende generatie 2. Overbevolkingsstraffen zijn geparkeerd. Schaling van de basis naar spelersaantal wordt later getest.

---

## Bron: `regels/05-de-generatiecyclus.md`

### 5. De generatiecyclus

**Opzet**

- 7 eventkaarten worden open op de tijdlijn geplaatst; de volgorde ligt vast voor de hele generatie.

- 9 ontwikkelingskaarten worden open in de rij geplaatst.

- Alleen bij de spelopzet worden drie wetkaarten opengelegd als openbare politieke agenda; daarna wordt de agenda uitsluitend na een stemronde vernieuwd (§19).

- De missiekaart van deze generatie wordt onthuld.

- Alleen bij generatie 1: iedere speler start met 18 geld, 2 materialen, 2 beschikbare P (vaste voorraad 2) en 2 invloedskaarten. G en I starten op 0; T en D op 1. De drie ankertegels liggen op het bord. D1 geeft capaciteit voor één schip, geen gratis schip.

OPEN — De volgende beurtvolgordeprocedure is overgenomen uit v20. De bijdrage van het I-spoornummer en de losse invloedresources moet nog worden verenigd met de keuze voor Incentives als enige eigen I-mechaniek. Er is in deze sessie geen vervangende procedure vastgesteld; dit is geen nieuwe laag “institutionele autoriteit”.

Beurtvolgorde wordt bepaald door invloed (invloedsspoor + ingezette invloed-resource). Spelers claimen hun plek in oplopende volgorde van totale invloed: de speler met de minste invloed kiest als eerste, de speler met de meeste invloed kiest als laatste en heeft daardoor volledig overzicht. Een speler mag zijn marker op elke plek zetten, ook een bezette — de zittende speler(en) schuiven dan door naar de dichtstbijzijnde lege plek (bij gelijke afstand kiest de plaatsende speler de richting), wat een kettingreactie van meerdere spelers kan veroorzaken. Bij gelijke totale invloed wint de speler met de hoogste beurtvolgordepositie van de vorige generatie de gelijke stand; in generatie 1 wordt dit blind getrokken. Deze beurtvolgorde ligt vervolgens vast voor de gehele biedfase.

**Biedfase — 7 rondes, 1 hoofdactie per speler per ronde**

Zie §6. Aan het einde van elke ronde schuift de tijdlijn één positie op; de waarde van de actieve eventkaart vloeit in de gemeenschapspot en directe effecten worden uitgevoerd.

**Statusfase — resolutievolgorde**

Kernprincipe: **oogsten → betalen → bouwen → opruimen.**

- 1\. **Onthulling** — gesloten biedingen en gesloten acties worden zichtbaar; verborgen tokens worden bijgeschreven en worden actief.

- 2\. **Factieresolutie** — rangorde per factie; beloningen worden direct uitgekeerd; abilities gelden in de volgende biedfase.

- 3\. **Ontwikkelingskaarten** — vervaleffecten van kaarten die nog in de rij liggen worden uitgevoerd (§14) en resterende verplichte activeringen afgehandeld; daarna verlopen alle kaarten van deze generatie.

- 4\. **Deep Space** — claims worden definitief; opbrengsten gaan naar speler én gemeenschapspot; geclaimde hemellichamen verdwijnen en de betrokken schepen keren terug naar de basis en worden gerepareerd.

- 5\. **Inkomen** — geldspoor-inkomen aan spelers; rendabele infrastructuur aan de pot.

- 6\. **Onderhoud & Noodprotocol** — de pot betaalt het onderhoud over de infrastructuur die aan het begin van de statusfase stond; bij tekort activeert het Noodprotocol (§13).

- 7\. Bouw — infrastructuuraanschaf en Europa Verenigd.

> **a) Persoonlijke aanschaf:** in beurtvolgorde koopt elke speler desgewenst één infrastructuurtegel per beurt (voorwaarden, plekken en kosten volgens §9; betaling met persoonlijk geld; de koper ontvangt de ontwikkelingstokens en deze tellen direct). Dit herhaalt in rondes tot alle spelers direct na elkaar passen. **Baseline: maximaal 2 tegels persoonlijke aanschaf per speler per generatie.**
>
> **OPEN:** *Deze cap voorkomt dat infrastructuuraanschaf, sinds v19 actieloos, de vermogende speler onbeperkt laat uitbreiden binnen één generatie. Het maximum van 2 is een baseline; specifieke ontwikkelingskaarten, infrastructuurtegels of factie-effecten mogen dit expliciet oprekken (bijv. "+1 persoonlijke aanschaf deze generatie"). Te bevestigen tijdens playtesting.*
>
> **b) Collectieve aanschaf:** overgebleven middelen uit de gemeenschapspot kunnen via de daartoe bevoegde factie-acties worden ingezet voor infrastructuur; invloed bepaalt wie de ontwikkelingstokens ontvangt (§9).
>
> c\) Indien de winnaar van de Kolonistenraad Europa Verenigd heeft verkregen, wordt de permanente-wetstemming volgens §19 uitgevoerd. De aangenomen wet treedt pas aan het begin van de volgende generatie in werking.
>
> *Nieuwe tegels kosten pas onderhoud vanaf de volgende generatie (zie Ontwerprationale hieronder).*

- 8\. **Missie-uitkering** — VP volgens de barometer (§8).

- 9\. Reset en voorbereiding — beschikbare P eerst precies naar de vaste voorraad; daarna ontvangt de winnaar van de Kolonistenraad +1 tijdelijke P voor de volgende biedfase. De nieuw aangenomen wet treedt nu in werking. Resterende schepen keren terug naar de basis en alle resterende hits verdwijnen; bijdragescores en missiekaart worden opgeruimd; een nieuwe tijdlijn en kaartenrij worden voorbereid; beurtvolgorde wordt bepaald. Iedere familie trekt 1 invloedskaart, plus eventuele extra kaarten door speciale effecten. Handhaaf daarna de handlimiet van 5. De precieze Incentive-verval- en resetvolgorde blijft OPEN (§14).

**Ontwerprationale**

- Inkomsten uit Deep Space en infrastructuur zitten in de pot vóórdat het onderhoud wordt betaald — een tekort is daardoor altijd een echt tekort, nooit een volgorde-artefact.

- Onderhoud vóór aanschaf: spelers investeren met volledige informatie over welke tegels werken en hoe gezond de kolonie is; doordat nieuwe bouw pas de volgende generatie onderhoud kost, is bouwen nooit direct zelfdestructief en groeit de onderhoudsdruk voorspelbaar.

- Tokens tellen direct (§4): wie in een bouwbeurt een drempel haalt, kan die gebruiken bij een volgende legale handeling in dezelfde statusfase. De resterende kosten, beurtvolgorde en aanschaflimiet blijven gelden.

- VP-uitkering ná het onderhoud: eerst blijkt of de kolonie overleeft, dan wordt de eer verdeeld.

---

## Bron: `regels/06-de-biedfase.md`

### 6. De biedfase

De biedfase heeft 7 rondes met één hoofdactie per speler per ronde. Technische subacties, Incentives en kaarttriggers volgen hun eigen expliciete rechten; zij voegen niet vanzelf extra hoofdacties toe. Combat heeft een afzonderlijk kaartvenster (§11).

**Gesloten acties (verborgen tot de statusfase)**

- Bieden op een factie (één muntje van 1, 3 of 5 per actie).

GEPARKEERD — De dichte en open familiebord-actie zijn verplaatst naar de lijst met goede ideeën (besluit 4-10-2026, zie BESLUITEN.md).

GEPARKEERD — Gesloten factie-acties uitvoeren. Er bestaan op dit moment geen factie-acties; de regel is verplaatst naar de lijst met goede ideeën (besluit 6-10-2026, zie BESLUITEN.md).

**Open acties (direct zichtbaar en direct effect)**

- Ontwikkelingskaart kopen of afkopen (§14; gekochte en afgekochte kaarten worden direct vervangen).

- Schepen lanceren of verplaatsen op de Deep Space grid; ontdekken van hemellichamen (§11).

- Infrastructuur activeren met geld/materialen, of een populatie-actie op infrastructuur uitvoeren (§9).

- Een upgrade, technologiefiche of enginekaart kopen via infrastructuur (§10).

- Bijdragen aan de missiekaart — linkerkant of rechterkant (§8).

- Reparatie van ondergelopen infrastructuur.

- Open factie-acties uitvoeren.

- Ruilen met de gemeenschapspot (vaste conversie, geeft geen bijdragescore).

Publieke Werken — besteed 1 P en één hoofdactie voor de vaste opbrengst uit §9.

Open factiebod van 5 voor een Incentive — plaats een legaal bod als hoofdactie; het contract vraagt plaatsen, niet winnen. De aansluiting op gesloten biedingen staat hieronder expliciet als uitwerking.

Zonder hoofdactie: technische subacties volgens T (§10), Incentiveplaatsing tijdens de eigen beurt in elke fase (§14), en een passende invloedskaart volgens het eigen spelmoment. Voor gewone invloedskaartmomenten blijft maximaal één kaart per moment de voorlopige basis; deze limiet geldt niet voor combat. De algemene invloedkaartenpool vervalt.

**Open bod en gesloten biedingen — TESTBASELINE (besluit 6-10-2026, zie BESLUITEN.md)**

- Een open bod van 5 (Incentive, Dubbelagent) telt volledig mee in het totaalbod.
- Een Incentive wordt direct na het plaatsen uitbetaald.
- Er is geen vrijwillig open bod.
- Tiebreak bij gelijk totaalbod: eerst kaarteffecten, dan de meeste invloed (I-spoor plus losse invloed), dan de hoogste positie in de beurtvolgorde.

**Openbaar betalen, geheim bieden — OPEN (voorstel, nog niet besloten; geen TESTBASELINE)**

Voorstel: bieden is een hoofdactie. De speler betaalt 1, 3 of 5 zichtbaar aan de bank, zet de biedteller op het onderdeel verder en werpt een waardefiche in spelerskleur in de sleuf van de factie in de eigen biedkoker. In stap 1 van de statusfase tilt iedereen tegelijk de koker op; de som van de fiches moet gelijk zijn aan de biedteller. Tot Martijn hierover besluit, is dit geen leidende regel.

---

## Bron: `regels/07-facties.md`

### 7. Facties

Factiebieden gebruikt geld: één munt van 1, 3 of 5 per hoofdactie; meerdere biedingen op dezelfde factie tellen op (normaal maximaal 35 geld uit zeven biedacties). Gesloten bieden blijft de basis. GEWIJZIGD — Een Incentive kan specifiek vragen om een open bod van 5. De opdracht is vervuld bij het plaatsen, niet pas bij factiewinst. De zichtbare bijdrage aan het totale bod en het afhandelingsmoment moeten in de biedprocedure nog exact worden opgenomen. De v20-rangschikking op totaalbod en invloed bij gelijke stand blijft een te harmoniseren basis (§18). Abilities gelden in de volgende biedfase tenzij anders vermeld.

**Biedafhandeling (all-pay).** Bij de factieresolutie tellen per speler alle eigen munten op dezelfde factie op tot één totaalbod. Alle geplaatste biedmunten worden uitgegeven — winnende én verliezende — en gaan naar de bank. Alleen spelers met ten minste één munt op een factie dingen mee naar de rangorde van die factie; rangen zonder gekwalificeerde speler vervallen en hun beloningen worden niet uitgekeerd. Een speler bekleedt per factie maximaal één rang. **De 1e plaats ontvangt, tenzij bij de factie anders vermeld, alle vermelde onderdelen (Direct, Indirect én Actie) plus de basis ability.**

**De Corporatie — As: Geld (primair) + Invloed (secundair)**

**Basis ability:** geld kan gebruikt worden als vervanging voor invloed: **3 geld = 1 invloed**. Deze conversie geldt voor kaarten, voorwaarden en andere systemen waar invloed vereist is — niet voor het bieden op facties, aangezien bieden altijd met geld gebeurt.

- **1e plaats — Direct:** +4 geld, +2 invloed.

- **1e plaats — Indirect:** +2 geldontwikkeling — verhoogt het inkomen in de volgende statusfase.

- **1e plaats — Actie:** plaats een Corporatiekaart in de eventlijn; het effect wordt uitgevoerd en de opbrengst gaat naar de gemeenschapspot.

- **2e plaats:** kies één — Direct, Indirect, Actie, of behoud van de basis ability.

- **3e plaats:** alleen de basis ability.

**De Denktank — As: Technologie (primair) + Invloed & Deep Space (secundair)**

**Basis ability (hertaald):** één keer per biedfase mag de speler een aankoop (upgrade, technologiefiche of enginekaart) doen op een infrastructuurtegel waarvan die aankoop deze biedfase al is geblokkeerd door een andere speler — mits de voorraad het toelaat. Alle overige voorwaarden blijven gelden.

- **1e plaats — Direct:** +2 technologieontwikkelingstokens, +1 invloedontwikkelingstoken.

- **1e plaats — Indirect:** +1 invloed (resource), 1 invloedskaart.

- 1e plaats — Actie (kies één): Technological Prowess — gebruik een ontwikkelingskaart uit de tijdlijn met technologievoorwaarden zonder extra resourcekosten; je moet nog steeds aan alle technologievoorwaarden voldoen. Óf Deep Space Integratie — tot de volgende statusfase +1 Deep Space Capacity (tijdelijk, geen permanente verhoging van het D-spoor). Ook met de tijdelijke capaciteit mag een familie nooit meer dan vijf schepen bezitten.

- **2e plaats:** kies één — Direct, Indirect, één van de acties, of behoud van de basis ability.

- **3e plaats:** alleen de basis ability.

**De Kolonistenraad — As: Populatie (primair) + Invloed (secundair)**

Basis ability: na het terugzetten van beschikbare P naar de vaste voorraad ontvangt de winnaar +1 tijdelijke P voor de volgende biedfase. Dit is geen structurele basisverhoging. Ongebruikte tijdelijke P verdwijnt bij de daaropvolgende generatiewisseling (§19).

- **1e plaats — Direct:** +1 invloed (resource).

- **1e plaats — Indirect:** +1 invloedontwikkelingstoken.

- 1e plaats — Actie: Europa Verenigd — kies één van de drie openbare wetkaarten en initieer een stemronde over haar drie varianten. Voor deze stemming heb je +1 extra stemkracht. Er is maximaal één permanente wet actief; een nieuwe wet vervangt de bestaande en treedt aan het begin van de volgende generatie in werking (§19).

- 2e plaats — TESTBASELINE, later opnieuw te beoordelen: kies +1 invloedontwikkelingstoken of Vrienden in de Vakbond — betaal 3 losse invloed voor +1 tijdelijke P. Vrienden in het Volk en tijdelijke wetten zijn verwijderd en GEPARKEERD.

- **3e plaats (kies één):** +1 invloed (resource), of Vrienden in de Vakbond — koop 1 populatie voor 3 invloed (tijdelijk).

**De Prospecteerders — As: Deep Space (primair) + Technologie & Geld (secundair)**

**Identiteit:** de Prospecteerders vertegenwoordigen de spelers die hun kracht buiten Europa zoeken. Zij richten zich op het verkennen, ontdekken en benutten van verborgen hemellichamen. Hun kracht ligt in het eerder verkrijgen van informatie, het gericht bewegen binnen de Deep Space grid en het omzetten van ontdekkingen naar economische waarde.

**Kernmechaniek — Verkenningsmissie (x):** bekijk geheim de bovenste x kaarten van één laagdeck naar keuze (laag ≤ jouw Reach). Kies er één en houd deze verborgen in je hand; leg de rest in dezelfde volgorde terug. Wanneer je zelf een ontdekking doet, mag je de kaart uit je hand spelen in plaats van blind te trekken — de speler bepaalt wat daar ligt en onthult het pas op dat moment. Ongespeelde kaarten gaan mee naar de volgende generatie.

- **1e plaats : Ability:** één bewegingsactie per biedfase krijgt +1 stap.

- **1e plaats : Direct:** +2 geld, +2 materialen.

- **1e plaats : Indirect:** +1 Deep Space ontwikkelingstoken, +1 technologieontwikkelingstoken.

- **1e plaats : Actie:** Verkenningsmissie (2).

- **2e plaats:** de ability (één bewegingsactie per biedfase +1 stap), plus kies één: +1 Deep Space ontwikkelingstoken, of Verkenningsmissie (1).

- **3e plaats (kies één):** +1 geldontwikkelingstoken, of de ability (één bewegingsactie per biedfase +1 stap).

**Het Technisch Gilde — As: Invloed (primair) + Technologie & Populatie (secundair)**

**Identiteit:** het Technisch Gilde vertegenwoordigt de spelers die de infrastructuur van Europa beheren, aanpassen en stabiliseren. Waar andere facties zich richten op groei of expansie, richt het Gilde zich op het optimaliseren van bestaande systemen, het beïnvloeden van kosten en efficiëntie en het beheren van risico's. Het is de enige factie die direct kan ingrijpen in de structuur van infrastructuur.

**Basis ability — Noodreparatie:** activeer één keer per biedfase één inactieve infrastructuur en voer een actie uit.

De vier Gilde-acties: **Reparatie** — herstel 1 inactieve infrastructuur tijdens de biedfase en voer direct één actie uit op deze infrastructuur. **Versnelde Bouw** — bouw 1 infrastructuur tijdens de biedfase (volgens alle normale regels) en voer direct één actie uit op deze infrastructuur. **Gerichte Brownout** — kies 1 infrastructuur; deze kan gedurende de huidige biedfase niet gebruikt worden. **Herstructurering** — verplaats tijdens de biedfase een infrastructuur naar een ander niveau; de functionaliteit blijft hetzelfde, de activeringskosten veranderen mee, andere regels blijven intact.

- **1e plaats:** Direct: +1 technologieontwikkelingstoken, +1 invloedkaart (§14). Én: kies 2 van de vier Gilde-acties. Én: de basis ability.

- **2e plaats:** kies 1 van de vier Gilde-acties. Én: de basis ability.

- **3e plaats (kies één):** +1 invloed (resource), of de basis ability.

---

## Bron: `regels/08-missiekaarten-en-bijdrage.md`

### 8. Missiekaarten en bijdrage

Elke generatie kent **één missiekaart** — de collectieve opgave van die generatie (bijvoorbeeld: 'Ganymedes vraagt ondersteuning'). De missiekaart is de plek waar spelers bijdragen aan de gemeenschap en vormt de opvolger van de losse Bijdragepiramide.

**GEWIJZIGD:** *De Bijdragepiramide als losse open actie (document 29-4-2026) is geïntegreerd in de linkerkant van de missiekaart (ontwerpbesluit 11-5-2026). De bijdragescore en de beslissingsvolgorde bij het Noodprotocol lopen via missiebijdragen.*

**Linkerkant — collectief (VP)**

- De linkerkant bevat **N − 1 bijdragevakjes**. Bijdragen is een open actie in de biedfase; spelers vullen vakjes in volgorde van bijdrage, niet in vaste positie.

- **VP-prijs: 4 geld per VP, altijd vast.** Dit is de helft van de VP-ankerwaarde uit §3 (1 VP ≈ 9 geldwaarde) — bijdragen is goedkoper dan de zuivere waarde omdat het ook risico en opportuniteitskost met zich meebrengt.

- **De VP-taper is omgekeerd (herzien 6-7-2026):** de eérste bijdrager krijgt het meeste, niet het minste. Dit lost de first-mover-kwetsbaarheid op — wie als eerste durft, wordt beloond in plaats van gestraft.

| **Volgorde van bijdrage**         | **VP** | **Kosten (4 geld/VP)** |
|-----------------------------------|--------|------------------------|
| **1e bijdrager**                  | 3 VP   | 12 geld                |
| **2e bijdrager**                  | 2 VP   | 8 geld                 |
| **3e bijdrager en elke volgende** | 1 VP   | 4 geld                 |

- Bij N = 4 zijn er 3 vakjes (N − 1): 3 / 2 / 1 VP. Bij grotere spelersaantallen taper je door: elke bijdrager na de tweede krijgt vlak 1 VP voor 4 geld.

- Linkerkant-bijdragen geven daarnaast **bijdragepositie** (bepaalt o.a. de beslissingsvolgorde bij het Noodprotocol) en **1 legitimiteitstoken** per bijdrage.

**Legitimiteitstokens (vastgesteld 6-7-2026)**

Legitimiteit is het politieke kapitaal van de Institutionalist — de structurele motor van de linkerkant-route. Tokens **blijven liggen over generaties heen** tot ze worden gebruikt, en kennen drie gebruiksmodi:

- **Converteren:** leg het token definitief als +1 op het invloedontwikkelingsspoor (vrije handeling in je eigen beurt; telt direct, zoals alle tokens).

- **Verbranden:** eenmalig **+3 invloed bij één stemming** (wetten, Kolonistenraad); het token gaat terug naar de voorraad.

- **Aanhouden:** ongebruikte tokens gelden als kwalificatie — hoge ontwikkelingskaarten met een administratieve functie (vooral de Politici-categorie) kunnen de voorwaarde 'Legitimiteit ≥ X' dragen.

Legitimiteit blijft een afzonderlijk politiek middel en is niet via de pot-ruil verzilverbaar. De drie gebruiksmodi blijven bestaan. Binnen permanente-wetstemmingen kan een token worden verbrand voor +3 gesloten stemkracht; conversie naar I en aanhouden voor Politici blijven ongewijzigd (§19).

**Rechterkant — persoonlijk (geen VP, geen legitimiteitstoken)**

- De rechterkant biedt **versnellers van je eigen speelstijl**: concrete bordvoordelen met korting die aansluiten op wat een speler toch al doet — bijvoorbeeld een schip voor 6 in plaats van 8 geld, factiepositie-voordeel of korting op ontwikkelingskaarten.

- Rechterkant-betalingen geven **geen VP**, maar wel een direct en zeker bordvoordeel.

**De barometer**

Elke betaling aan de missiekaart — links én rechts — verhoogt de **publiek zichtbare barometer**, geteld in geld. **Drempel: de som van alle linkse posities** (bij 4 spelers: 12 + 8 + 4 = 24; schaalt automatisch mee met N). Wordt de drempel gehaald, dan krijgt elk gevuld linkervakje **+1 VP** extra bij de uitkering. Fysiek is de barometer een **genummerd spoor met één gedeelde marker** — geen schuifmechanisme: elke betaling schuift de marker het betaalde bedrag vooruit en het drempelvakje is duidelijk gemarkeerd.

- Bij 4 spelers vullen alle drie linkervakjes samen de barometer precies: 12 + 8 + 4 = 24. Zijn ze alle drie gevuld, dan is de bonus gehaald. Rechterkantbetalingen kunnen de drempel eerder bereiken, ook wanneer niet alle linkervakjes bezet zijn.

- Rechterkant-spelers trekken de pool dus omhoog zonder er zelf uit te ontvangen: het communicerend vat tussen eigenbelang en collectief.

Zo ontstaan **drie posities** per generatie: **links** (nu met eerste-bijdrager-voordeel in plaats van -nadeel), **rechts** (laag risico, zeker voordeel) en **niet meedoen** (actie elders, maar zichtbaar gemis). Er is geen onderhandeling nodig; stille individuele keuzes beïnvloeden elkaar onvermijdelijk. VP worden uitgekeerd in de statusfase.

**Speler-archetypes voor de rechterkant**

Rechterkant-opties worden ontworpen rond vijf archetypes, met per archetype twee opties als bouwstenen:

- **De Institutionalist** — facties en bijdragepositie; speelt vrijwel altijd links.

- **De Expansionist** — Deep Space: schepen, hemellichamen, verre lagen.

- **De Ingenieur** — infrastructuur en het technologiespoor.

- **De Econoom** — geld, materialen en efficiënte conversies.

- **De Diplomaat** — politieke macht via de Kolonistenraad, wetten en stemmingen; inhoud wacht bewust op het eventdeck en de invloedkaarten.

**OPEN:** *Openstaand: de taper bij N \> 4 spelers (voorstel: vlak op 1 VP/4 geld na de tweede bijdrager — te bevestigen) en het samenstellen van de resterende missiekaarten uit de archetype-bouwstenen.*

---

## Bron: `regels/09-infrastructuur.md`

### 9. Infrastructuur

Infrastructuur is de motor achter technologische en ruimtelijke ontwikkeling en is **altijd eigendom van de gemeenschap**. Aanschaf gebeurt uitsluitend in de **statusfase** (uitzondering: Versnelde Bouw van het Technisch Gilde). Gebruik gebeurt in de **biedfase**.

**Levels, plekken en aanschaf**

| **Level**   | **Plekken (N spelers)** | **Koopvoorwaarde** | **Aanschafkosten**    | **Geldwaarde** |
|-------------|-------------------------|--------------------|-----------------------|----------------|
| **Level 1** | N + 4                   | T ≥ 1              | 2 geld + 1 materiaal  | 4              |
| **Level 2** | N + 1                   | T ≥ 3              | 4 geld + 2 materialen | 8              |
| **Level 3** | N − 1                   | T ≥ 6              | 6 geld + 3 materialen | 12             |
| **Level 4** | N − 2                   | T ≥ 9              | 8 geld + 4 materialen | 16             |

Specifieke tegels kunnen aanvullende voorwaarden hebben (bijv. D ≥ 1). Betaling kan met gemeenschapsgeld (invloed bepaalt dan wie de ontwikkelingstokens ontvangt) of met persoonlijk geld (de koper ontvangt de tokens).

**GEWIJZIGD:** *De koper van infrastructuur ontvangt ontwikkelingstokens. Dit bevestigt de A3-lijn; de Systeemduiding (juni 2026) stelde het tegenovergestelde en is hierbij gecorrigeerd (zie §16).*

**Wat een infrastructuurtegel biedt**

- **Toegang tot upgrades, technologiefiches en/of enginekaarten** — de op de tegel vermelde items zijn daar te koop als open actie (§10).

- **Eventueel een actie** — activeerbaar met geld/materialen (baseline: 2/4/6/8 geld per level) of, bij specifieke tegels, met populatie of andere resources zoals invloed.

- **Ontwikkelingstokens** voor de koper bij aanschaf. Tegels die zonder koper op het bord komen (de drie ankertegels bij de opzet, kaarteffecten) geven niemand tokens.

- **Eventueel inkomen voor de gemeenschapspot** — maximaal 20% van alle infrastructuur; een deel van de activatiekosten vloeit dan door naar de pot.

**Activeringsregels**

- **Standaardregel:** elke tegel kan **één keer per biedfase** worden geactiveerd — wie het eerst activeert, sluit de tegel voor de rest van de biedfase (first-come). Dit geldt ook voor de aankoop van upgrades en enginekaarten.

- **Uitzondering — technologiefiches:** tech-aankopen zijn niet gebonden aan de standaardregel. Meerdere spelers kunnen dezelfde tech in dezelfde biedfase kopen; de enige grens is de fysieke voorraad fiches.

- **Uitzondering — Scheepswerf:** per speler één activering per biedfase, in plaats van first-come.

**Scheepswerf (standaardtegel)**

De **Scheepswerf** is een standaard Level 1-tegel die in elk spel aanwezig is. Enige actie: **koop 1 schip voor 4 geld + 2 materialen**. Elke speler mag deze tegel één keer per biedfase activeren. Schepen verkrijgen via eventkaarten, ontwikkelingskaarten of hemellichamen zijn regelbrekende uitzonderingen op dit kanaal.

**Populatie-acties op infrastructuur**

Een beperkt aantal tegels heeft een actie die met **1 populatie** wordt geactiveerd. Ontwerpprincipe: een populatie-activatie levert altijd **dubbele waarde** — een systeembreed effect (op tijdlijn, pot, grid of infrastructuurnetwerk) én directe persoonlijke winst. De impact ligt bewust hoger dan bij geldacties (1 populatie = 9 geldwaarde plus een actie), en de spoorvoorwaarden liggen bewust iets lager.

| **Tegel**               | **Level** | **Voorwaarde** | **Systeembreed effect**                                                                                                            | **Persoonlijke winst**                                                                                             |
|-------------------------|-----------|----------------|------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **Pompstation**         | 1         | T ≥ 1          | Kies 1 infrastructuurtegel; deze kan deze generatie niet onderlopen.                                                               | Voer direct gratis de actie van die tegel uit.                                                                     |
| **Diepteboorstation**   | 1         | T ≥ 1, D ≥ 1   | Kies een laagdeck (laag ≤ jouw Reach), trek de bovenste kaart en plaats het hemellichaam op een leeg vakje naar keuze in die laag. | Plaats direct 1 schip uit je voorraad op dit hemellichaam — buiten de normale beweging om, niet blokkeerbaar.      |
| **Onderhoudscorps**     | 2         | T ≥ 2          | Verlaag de onderhoudskosten van de gemeenschapspot deze generatie met 4 geld.                                                      | Ontvang 2 non-populatietokens naar keuze. Geeft géén bijdragescore of missiepositie.                               |
| **Rekruteringscentrum** | 2         | T ≥ 2          | Verwijder tot 3 ontwikkelingskaarten uit de rij en vul aan vanuit de stapel.                                                       | Reserveer 1 kaart uit de nieuwe rij: alleen jij mag deze kopen tot het einde van de generatie, met 2 geld korting. |

## Publieke Werken — vaste P-bestemming
TESTBASELINE — Betaal 1 P en besteed één hoofdactie: ontvang 1 VP en 3 materialen en verlaag het onderhoud van de gemeenschapspot deze generatie met 3 geld. Deze bordactie is altijd beschikbaar, herhaalbaar en niet geblokkeerd na gebruik door een familie.

Publieke Werken geeft geen missiepositie, legitimiteit of missiebijdrage. Onderhoud daalt nooit onder nul. De persoonlijke opbrengst blijft geldig als verdere onderhoudsverlaging niets oplevert; onbenutte verlaging wordt geen geld. Vergelijk de waarde in tests met de bijzondere P-plaatsen en P-personen (Bijlage D).

**Onderloop**

Wanneer de gemeenschapspot het onderhoud niet dekt, loopt infrastructuur onder (§13). Ondergelopen tegels zijn onbruikbaar: acties, aankopen en toegang vervallen tot herstel.

Het volledige huidige infrastructuuroverzicht staat in Bijlage A. Alle gewone L3/L4-koopvoorwaarden zijn aangepast naar T6/T9. De bestaande lagere voorwaarden voor P-acties blijven expliciete uitzonderingen. Thematische D-voorwaarden en ketentriggers worden apart geaudit; zij worden niet automatisch verdubbeld.

**Variabele opstelling (vastgesteld):** er zijn per level meer ontworpen tegels dan plekken; per spel wordt een selectie gebruikt, zodat geen twee spellen hetzelfde zijn. Drie tegels liggen als **anker** standaard in elk spel op Level 1: de **Scheepswerf** (toegang tot Deep Space), het **Pompstation** (bescherming tegen het Noodprotocol) en de **Engineering Bay** (startpunt van de wapenwedloop). Vaste ankers geven spelers zekerheid om tactieken op te bouwen; de wisselende rest zorgt voor variatie.

**OPEN:** *De keuze van de twee extra ankertegels (Pompstation en Engineering Bay) is een voorstel — eenvoudig om te wisselen voor bijv. het Extractieplatform als een economisch anker gewenst is.*

---

## Bron: `regels/10-upgrades-technologiefiches-en-enginekaarten.md`

### 10. Upgrades, technologiefiches en enginekaarten

## T1–T9 — toegang en technische actiecompressie
| **Niveau** | **Rol**           | **Werkbonus**                                                                               |
|------------|-------------------|---------------------------------------------------------------------------------------------|
| T1         | Toegang           | Level 1-infrastructuur; startniveau.                                                        |
| T2         | Prototyping       | 1× per generatie: koop één technologiefiche als technische subactie.                        |
| T3         | Toegang           | Level 2; Reach 2 als ook D≥2.                                                               |
| T4         | Stille stap       | Geen vaste spoorbonus; mag voor kaart- en infrastructuurvoorwaarden worden gebruikt.        |
| T5         | Systeemintegratie | 1× per generatie: koop één legale technische aankoop als subactie.                          |
| T6         | Toegang           | Level 3; Reach 3 als ook D≥4.                                                               |
| T7         | Stille stap       | Geen vaste spoorbonus; toegang tot sterkere technologische personen/systemen mogelijk.      |
| T8         | Automatisering    | 2× per generatie: technische aankopen als subactie; beide mogen in dezelfde beurt of keten. |
| T9         | Toptechnologie    | Level 4 en toegang tot de zwaarste technologische systemen en kaarten.                      |

De hoogste bereikte compressieversie vervangt de lagere: T2–T4 één fiche-subactie, T5–T7 één brede technische subactie, T8–T9 twee brede subacties totaal per generatie. Op T8 mogen beide in dezelfde beurt of keten. Reeds gebruikte subacties tellen mee bij een verhoging binnen de generatie; een nieuwe drempel is geen automatische verversing.

Een brede technische subactie koopt een upgrade, technologiefiche of enginekaart via een legale infrastructuur. Alle geld-, materiaal-, voorraad-, activerings- en toegangsvoorwaarden blijven gelden. Zij vervangt de hoofdactiekost van die aankoop; zij koopt, lanceert of beweegt geen schip. De hoofdactie en expliciete ketentriggers leveren de verdere context.

OPEN — Leg bij de timingcontrole vast waar de subactie precies binnen een lopend effect mag worden ingevoegd; gebruik voorlopig de ketenvolgorde: eerst het lopende effect volledig afhandelen, daarna een volgende aankoop of trigger. T4 en T7 hoeven geen gedrukte bonus te hebben. T9 opent Level 4; het geeft niet vanzelf een derde subactie.

Infrastructuur is de toegangspoort tot onderstaande drie aanschafsoorten. Normaal worden zij als open hoofdactie gekocht; T of een expliciet kaart-/factie-effect kan die aankoop als subactie toestaan.

| **Type**             | **Vorm**                          | **Werking**                                                                                                                                                                                                     | **Schaarste en limieten**                                                                                                                                         | **Prijsbaseline**                                                                       |
|----------------------|-----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| **Upgrade**          | Losse kaart naast het familiebord | Permanent en vlootbreed                                                                                                                                                                                         | Voorraad: N − level (min. 1). Max 3 per speler (uitz. 4 via kaart). Zelfde upgrade niet twee keer per speler. First-come: max 1 verkoop per upgrade per biedfase. | L1 ≈ 9 geldwaarde (9 geld, 1 populatie of equivalent); richtwaarden L2–L4: 16 / 20 / 28 |
| **Technologiefiche** | Rond fiche op een schip           | Eenmalig gebruik. Wordt bij plaatsing van het schip op de grid aan dat schip gekoppeld; keert na gebruik terug naar de algemene voorraad. Ongebruikt blijft het fiche op het schip bij terugkeer naar de basis. | Onbeperkte activaties; alleen begrensd door de fysieke voorraad. Max 2 per schip (3 met upgrade). Zelfde tech niet twee keer op één schip.                        | ≈ 4 geld (L1); richtwaarden L2–L4: 8 / 12 / 16                                          |
| **Enginekaart**      | Losse kaart naast het familiebord | Permanent en globaal — niet scheepsgebonden (economie, kaarten, facties)                                                                                                                                        | Zelfde regels als upgrades: voorraad N − level (min. 1), first-come per biedfase.                                                                                 | Richtwaarden: 8 / 16 / 20 / 28                                                          |

- **Progressief principe:** verschijnt hetzelfde infrastructuurtype op meerdere levels, dan blijft de upgrade gelijk maar wordt het technologiefiche per level sterker (bijv. Phase Navigator: 1 → 2 → 3).

- **Stapelen:** gelijksoortige upgrades stapelen (bijv. +1 slagkracht op L1 én L2 = +2 vlootbreed).

- **Enginekaarten genereren nooit direct inkomen** — uitsluitend indirecte voordelen zoals kortingen of hogere opbrengsten elders.

- **Onderloop:** bij een ondergelopen tegel kan niets worden aangeschaft; reeds verkregen upgrades en enginekaarten en reeds geplaatste techs blijven actief.

- **Productienotitie:** de doos bevat per upgrade 1 reserve-exemplaar bovenop de voorraadformule, uitsluitend bereikbaar via kaarteffecten die 'buiten de voorraad om' leveren.

TESTBASELINE — Prijzen L3/L4 van 20/28 voor upgrades en engines komen uit het eerdere koopkrachtmodel. Ze zijn nog niet gevalideerd tegen T1–T9, ketens, I-Incentives en de nieuwe P-bestedingen (§15).

---

## Bron: `regels/11-deep-space.md`

### 11. Deep Space

**GEWIJZIGD:** *Reach en Movement zijn gesplitst (v19, 7-8-2026, corrigeert 6-7-2026): Reach bepaalt uitsluitend de laagtoegang; Movement is het losstaande stappenbudget (basis 2 per schip) waarmee een schip over het grid beweegt. Samen met het claimsysteem met drie lagen en de hyperlane-/decks-mechaniek (juni 2026) vervangt dit definitief het hex-grid met zones, vrije beweging en audittokens uit A2 (27-4-2026); A2 vervalt als leidend document.*

Deep Space combineert drie strategische lagen: **vlootbeheer** (hoeveel schepen en hoe sterk), **routing via hyperlanes** (waar kun je langs) en **Reach als bewegingsmaximum** (in welke laag je je schepen mag bewegen). Alle schepen staan **open zichtbaar** op het bord. Conflicten worden direct in de biedfase opgelost; hemellichamen keren uit in de statusfase.

**Het grid**

Het grid bestaat uit drie **rijen (lagen)**. Europa dockt op de **volledige onderrand**: elk vakje in laag 1 is een instappunt voor lanceringen.

| **Laag**                       | **Vakjes** | **Hemellichamen**          | **Karakter**                                                                                              |
|--------------------------------|------------|----------------------------|-----------------------------------------------------------------------------------------------------------|
| **Laag 1 — Veilige Haven**     | 3          | 3 (altijd vol bij opzet)   | Neutraal gebied: geen conflict, geen blokkades. Claims zijn exclusief, eerst gearriverd speler wint claim |
| **Laag 2 — Strategische Zone** | N + 2      | max N + 2 (worden ontdekt) | Gedeelde aanwezigheid niet mogelijk.                                                                      |
| **Laag 3 — De Wilde Grens**    | N + 5      | max N + 5 (worden ontdekt) | Grootste beloningen, chokepoints, hoog risico.                                                            |

N = aantal spelers. Bij 4 spelers: 3 + 6 + 9 = 18 vakjes.

**Reach — het bewegingsmaximum**

- Reach bepaalt de hoogste laag waarin een schip mag bewegen, eindigen of vechten.

- Reach 1 vanaf de start; Reach 2 bij T ≥ 3 én D ≥ 2; Reach 3 bij T ≥ 6 én D ≥ 4. Dit is de huidige werkstructuur. Drempels gelden zodra de sporen ze halen; er is geen afzonderlijke ontgrendelactie. Lagere lagen blijven toegankelijk.

Movement **— het bewegingsbudget**

- **Elk schip heeft basis-Movement 2.** Eén bewegingsactie verplaatst een schip, of een groep schepen die vanaf hetzelfde vertrekpunt samen naar dezelfde bestemming reist, maximaal Movement stappen via actieve hyperlanes. Bij een lancering geldt de basis als vertrekpunt en telt het instapvakje op de onderrand als stap 1. Movement-verhogingen (upgrades, technologiefiches, invloedkaart-onderkanten, factie-abilities) tellen op bij de basis; voor een groep geldt het Movement van het langzaamste schip.

**Hyperlanes en routing**

- Elk vakje heeft maximaal **8 verbindingen**: links, rechts, boven, onder en de vier diagonalen.

- Elke hemellichaamkaart toont visueel welke hyperlanes actief zijn: **laag 1 altijd alle 8**, **laag 2: 5–8**, **laag 3: 1–8** — daar ontstaan chokepoints en geïsoleerde knooppunten.

- Twee vakjes zijn alleen verbonden als **beide kaarten** een aansluitende hyperlane tonen. Kaarten worden random gelegd: elk spel een uniek netwerk.

- **Lege vakjes** gebruiken de standaard-hyperlanes van het grid (alle 8 open): erlangs bewegen en erop eindigen mag, claimen niet. Een ontdekking op een leeg vakje kan een bestaande route afsluiten.

| **Laag** | **Actieve hyperlanes per kaart**                      |
|----------|-------------------------------------------------------|
| Laag 1   | Altijd alle 8 — volledig verbonden                    |
| Laag 2   | 5 tot 8 — redelijk toegankelijk, enige variatie       |
| Laag 3   | 1 tot 8 — sterk wisselend, echte chokepoints mogelijk |

**Bewegen, ontdekken en lanceren**

- **Bewegen (open actie):** verplaats één schip, of een groep schepen die vanaf hetzelfde vertrekpunt samen naar dezelfde bestemming reist, maximaal movement stappen via actieve hyperlanes. De basis geldt als vertrekpunt voor lanceringen; het instapvakje op de onderrand telt als stap 1.

- **Ontdekken:** eindigt je beweging op een leeg vakje, dan mag je als onderdeel van dezelfde actie de bovenste kaart van het laagdeck van die rij trekken en het hemellichaam daar plaatsen. Je schip is direct aanwezig.

- **Blokkades:** een tegel met vijandelijke schepen kan niet worden gepasseerd — behalve in laag 1, en behalve met de tech Whisperdrive. Je mag er wél je beweging eindigen om aan te vallen.

- **Einde generatie:** alle schepen keren terug naar de basis.

**Vloot en schepen**

- Een schip kost 4 geld + 2 materialen en wordt normaal gekocht via de Scheepswerf (§9). Basisslagkracht 3. D geeft vlootcapaciteit volgens de tabel hieronder, geen gratis schepen. Basis en grid tellen samen. Het absolute maximum is vijf, ook bij tijdelijke bonussen. Na afloop van een tijdelijke bonus worden bestaande schepen niet vernietigd; zolang de vloot boven de geldende capaciteit zit, kunnen er geen schepen bij.

- Een basisschip kan twee hits dragen en wordt vernietigd zodra het zijn derde hit ontvangt. Bij een verloren conflict krijgt elk betrokken verliezend schip één hit. Overlevenden trekken terug volgens de onderstaande procedure; zij mogen later dezelfde generatie opnieuw bewegen en vechten. Alle resterende hits verdwijnen bij de generatiewisseling.

- Na een claim keert het schip terug naar de basis en blijft het vlootlid tot het wordt vernietigd door een speler of event.

| **D-niveau**    | **1** | **2** | **3** | **4** | **5** | **6** | **7** | **8** | **9** | **10** |
|-----------------|-------|-------|-------|-------|-------|-------|-------|-------|-------|--------|
| Vlootcapaciteit | 1     | 2     | 2     | 3     | 3     | 3     | 4     | 4     | 4     | 5      |

D3/D5/D6/D8/D9 hoeven geen eigen spoorbonus te hebben. Thematische personen en infrastructuur kunnen er toegangseisen aan ontlenen; die kaartvoorwaarden worden nog herijkt. Er geldt geen maximum van twee claims per generatie.

**GEWIJZIGD:** *Schepen vervoeren geen populatie meer en lanceren kost geen populatie (wijzigt A2 §7 en Primaire Middelen §2.1). Claimen gebeurt volledig met schepen.*

**Conflict**

- Conflict ontstaat **direct in de biedfase** zodra schepen van meerdere spelers op dezelfde tegel staan (laag 2 en 3).

- **Slagkracht per schip = basis 3 + vlootbrede upgrades + geactiveerde techs.** Totale slagkracht = de som van de ingezette schepen. Voorbeeld: twee schepen met de vlootupgrade Verstevigde Romp: 4 + 4 = 8.

- De hoogste totale slagkracht wint. Bij gelijkspel wint de verdediger, tenzij een expliciet effect dit doorbreekt. Ieder verliezend schip ontvangt één hit; vernietig eerst schepen die daardoor hun vernietigingsgrens bereiken. Handel daarna de terugtocht van de overlevenden af.

- Doorbraak: wint de aanvaller, dan mag hij na volledige afhandeling van de terugtochtcascade met de resterende stappen van dezelfde bewegingsactie doorreizen of blijven. Aanwezigheid legt een claimpositie vast; de gewone opbrengst volgt pas in de statusfase.

## Terugtocht en nieuwe conflicten
De overlevende schepen van een verliezende familie blijven als vloot bijeen, tenzij een effect splitsing toestaat. De verliezer kiest een positie in de direct lagere laag: 3 → 2 of 2 → 1. Verlies stuurt een vloot niet automatisch naar de basis.

Staat daar een andere familie in een conflictlaag, dan begint onmiddellijk een nieuw conflict. De terugtrekkende vloot is aanvaller, de aanwezige vloot verdediger. De nieuwe verliezer krijgt hits en trekt opnieuw een laag terug.

De normale neerwaartse cascade eindigt in laag 1, waar geen combat plaatsvindt. Daarna wordt de oorspronkelijke actie hervat. Schepen blijven op de grid tot de normale generatiewisseling, een claimterugkeer of een expliciet kaarteffect.

OPEN — Nog vastleggen welke lagere posities bereikbaar zijn: via actieve hyperlanes, via aangrenzing of via een noodroute wanneer geen verbinding bestaat. Geen automatische basisvlucht invoeren als oplossing.

## Combat als eigen kaartvenster
TESTPROCEDURE — Open vóór de definitieve slagkrachtvergelijking een combatvenster. Betrokken families spelen passende invloedskaarten en geldige persoons-/systeemeffecten. Handel ieder effect volledig af vóór het volgende. Passen mag; na een nieuw effect van een ander mag een speler opnieuw reageren. Wanneer alle gerechtigden achtereenvolgens passen, sluit het venster. Iedere nieuwe botsing opent een nieuw venster.

Er geldt geen algemene limiet van één kaart per conflict of op de totale cascade. Handverbruik is een beoogde prijs. Expliciete kaarten mogen extra schade, directe vernietiging, achtervolging, splitsing, derde partijen en afwijkende terugtochtrichtingen toestaan. De basisregel blijft neerwaarts; kaartteksten mogen die doorbreken. Concrete voorrang tussen tegenstrijdige effecten moet nog worden geschreven.

Voorbeeld: A verslaat B in laag 3. B neemt hits en trekt naar C in laag 2. B valt C daar direct aan; verliest B, dan krijgt B opnieuw hits en trekt verder naar laag 1. Wint B, dan trekt C terug. Pas daarna vervolgt A de oorspronkelijke actie.

## Ketens als ontwerprichtlijn
Een hoofdactie kan via volledig afgehandelde effecten en expliciete triggers vervolgacties openen. Kosten, voorwaarden en bestaande gebruiksrechten blijven gelden, tenzij een kaart ze doorbreekt. Ketens hoeven niet kort te zijn; meet eerst de investering, interactie, beurtduur en mogelijke herhaling. Voeg alleen een rem toe voor een concreet vastgesteld probleem. Militaire personen en tactische kaartconcepten staan in Bijlage D.

**Claimen en opbrengst**

- Wie bij aanvang van de **statusfase** als enige met schepen op een hemellichaam ligt, claimt het: de opbrengst wordt uitgekeerd en het hemellichaam verdwijnt van het bord — **in alle lagen**; het vakje wordt weer leeg (alle 8 hyperlanes open) en het structurele inkomen vloeit naar de pot. Niet-geclaimde hemellichamen blijven liggen. De laag-1-rij zelf blijft het hele spel de vaste instaprand; omdat er geen laag-1-deck is, wordt laag 1 gaandeweg een open doorgangszone.

- Hemellichamen zijn de **primaire bron van persoonlijk inkomen en ontwikkelingstokens** (alle sporen behalve populatie).

**De hemellichamen-decks**

Elke ontdekking (via ontdekkingstocht, event- of ontwikkelingskaart) trekt de bovenste kaart van het laagdeck. Decks bevatten ook non-kaarten — geen hemellichaam maar een ander effect — wat ontdekken zelf al een risico/beloning-keuze maakt.

| **Deck**        | **Hemellichaam-kaarten** | **Non-kaarten** | **Non-kaart effect**                                                    |
|-----------------|--------------------------|-----------------|-------------------------------------------------------------------------|
| **Laag 2 deck** | 90%                      | 10%             | Voegt een ontwikkelingskaart of event toe aan de tijdlijn, of is blanco |
| **Laag 3 deck** | 70%                      | 30%             | Voegt een ontwikkelingskaart of event toe aan de tijdlijn, of is blanco |

Alle getrokken kaarten zijn direct openbaar — volledige informatie voor iedereen. Een hemellichaamkaart toont links de bonus voor de winnende speler en rechts het structurele inkomen dat naar de gemeenschapspot gaat bij inname.

**Opbrengst per laag**

| **Laag**   | **Opbrengst winnende speler**                                                                                               | **Opbrengst gemeenschapspot** | **Verdwijnt na inname?**                           |
|------------|-----------------------------------------------------------------------------------------------------------------------------|-------------------------------|----------------------------------------------------|
| **Laag 1** | Materialen, óf een ontwikkelingstoken (T/D/G naar keuze), óf direct geld                                                    | Geen — te dichtbij Europa     | Ja — het vakje wordt leeg (alle 8 hyperlanes open) |
| **Laag 2** | Combinatie geld + materialen, of specifieke ontwikkeling (bijv. beschikbare tech)                                           | Structureel inkomen           | Ja                                                 |
| **Laag 3** | Combinatie van inkomen + familiebordontwikkeling + unieke actiebonus (bijv. extra factiebieding, extra infrastructuuractie) | Structureel inkomen           | Ja                                                 |

- **Alleen aanwezigheid** van een schip bij aanvang van de statusfase triggert de opbrengst — het aantal schepen op het hemellichaam heeft geen invloed op de beloning zelf (wel op wie een eventueel conflict wint).

- Richting: sommige hemellichaamkaarten bevatten **VP** — deze kaarten leveren dan minder overige resources (§2).

- Geclaimde hemellichamen in laag 2 en 3 dragen structureel bij aan de gemeenschapspot (startpunt: 2 geld).

---

## Bron: `regels/12-gemeenschapspot.md`

### 12. Gemeenschapspot

De gemeenschapspot is de collectieve schatkist van de kolonie; de stand is altijd publiek zichtbaar.

**Inkomsten**

- **Eventkaarten** — de primaire bron; ontwerpdoel is dekking van 80–90% van de onderhoudskosten.

- **Hemellichamen** — structurele bijdrage bij claims in laag 2 en 3; volledige restwaarde bij het verdwijnen van hemellichamen.

- **Rendabele infrastructuur** — maximaal 20% van de tegels sluist een deel van activatiekosten door.

- **Spelers** — missiekaart-bijdragen, afkoop van ontwikkelingskaarten (afkoopgeld vloeit in de pot, §14) en ruil (1× per biedfase; invloed die de pot ingaat, gaat verloren).

**Uitgaven (onderhoud per statusfase)**

| **Kostenpost**      | **Berekening**               | **Voorbeeld (4 spelers, start)** |
|---------------------|------------------------------|----------------------------------|
| **Factieonderhoud** | 5 geld vast per generatie    | 5 geld                           |
| **Populatie**       | 1 geld per populatie (basis) | 8 geld                           |
| **Infrastructuur**  | 1 geld per level per tegel   | 3 ankertegels L1 = 3 geld        |

**GEWIJZIGD:** *Infrastructuuronderhoud volgt het Noodprotocol-document (1 geld per level per tegel) en vervangt de oudere formule uit het Economisch Fundament (3 geld + 1 materiaal per tegel).*

**Ruilkoersen met de pot (vastgesteld 6-7-2026)**

Ruilen is een open actie, maximaal 1× per biedfase en **maximaal 3 conversies per actie** (vastgesteld 6-7-2026). Principe: **de pot rekent altijd een marge** — ruilen is een noodventiel, geen verdienmodel.

| **Ruil**                      | **Koers**                                                                       |
|-------------------------------|---------------------------------------------------------------------------------|
| Materiaal verkopen aan de pot | 1 materiaal → 2 geld (tabelwaarde)                                              |
| Materiaal kopen van de pot    | 3 geld → 1 materiaal (1 geld opslag)                                            |
| Invloed inleveren             | 1 invloed → 2 geld óf 1 materiaal (onder tabelwaarde; de invloed gaat verloren) |
| Invloed kopen                 | Niet mogelijk — invloed is nergens te koop                                      |

---

## Bron: `regels/13-het-noodprotocol.md`

### 13. Het Noodprotocol

Het Noodprotocol activeert in statusfase stap 6 wanneer de pot het verschuldigde onderhoud niet volledig dekt, na inkomsten en toepasselijke onderhoudsverlagingen. De ernst volgt de omvang van het tekort:

- **Niveau 1 — Spanning:** een beperkt aantal tegels valt potentieel uit.

- **Niveau 2 — Crisis:** meerdere tegels vallen uit.

- **Niveau 3 — Catastrofe:** een groot deel valt uit. Valt tweemaal opeenvolgend 100% uit, dan is Europa collectief verloren.

**Beslissingsvolgorde**

Spelers kiezen om beurten welke tegel gespaard blijft: **1e** hoogste bijdragescore (missiekaart-linkerkant), **2e** hoogste invloed in het Technisch Gilde, **3e** invloedsontwikkelingsspoor. Wie geen positie heeft, mag daarna tegen onderhoudskosten + 1 (betaald aan de winnaar van het Technisch Gilde) specifieke tegels in werking houden. Elke tegel mag worden beschermd — ook die van een concurrent; bescherming is een politiek instrument.

Uitgevallen infrastructuur is onbruikbaar tot herstel (volledige potdekking in een volgende statusfase, of een herstelactie in de biedfase). **Herstel kost altijd meer dan voorkomen.**

---

## Bron: `regels/14-ontwikkelingskaarten-eventdeck-en-invloedkaarten.md`

### 14. Ontwikkelingskaarten, eventdeck en invloedkaarten

**Ontwikkelingskaarten**

Ontwikkelingskaarten zijn personen die normaal één generatie impact hebben. Rij van 9 open kaarten; kopen of afkopen als open actie; gekochte en afgekochte kaarten worden direct vervangen. Expliciete blijvende effecten blijven bestaan zoals de kaart vermeldt. Personen mogen regels doorbreken, evenals expliciet ontworpen invloedskaarten. Personen en de Kolonistenraad zijn naast de vaste basis de P-bronnen.

**Kaartanatomie**

- Kop — persoonsnaam, categorie-icoon en koopprijs: geld, P of een expliciete keuze daartussen. P-exclusieve personen worden in Bijlage D verder ontworpen.

- **Voorwaarde (optioneel)** — een spoordrempel (bijv. T ≥ 3): de gating van zware kaarten. Zo escaleren kaarten organisch mee met het spel, zonder aparte decks per generatiefase.

- **Effect** — het unieke, regelbrekende voordeel: direct bij aankoop en/of geldig deze generatie.

- Tokens (optioneel) — G/T/D/I-ontwikkeling; bij kolonisten afzonderlijk tijdelijke P of een verhoging van de vaste voorraad tot maximaal 3.

- **Afkoopstrip** — de afkoopprijs en de kleine afkoopbonus.

- **Leesbaarheidsregel:** van de drie inhoudsvelden (effect, tokens, blijvend voordeel) zijn er maximaal twee gevuld — elke kaart blijft in één oogopslag leesbaar.

**Kopen en afkopen**

- **Kopen:** betaal de koopprijs — het geld gaat naar de bank. Prijsbanden (baseline): klein 3–4, middel 5–7, groot 8–10. Kaarten met populatietokens zitten in de hoogste band (1 populatie = 9 geldwaarde).

- **Afkopen:** betaal koopprijs − 2 (minimum 2), verwijder de kaart uit de rij en ontvang de afkoopbonus. **Afkoopgeld gaat naar de gemeenschapspot** — thematisch betaalt de kolonie het personage om te vertrekken.

- **De afkoopbonus** is klein (±1–2 geldwaarde) en thematisch het spiegelbeeld van de kaart: de piraat uitleveren geeft invloed, de magnaat ontmaskeren geeft geld.

- **Gating werkt asymmetrisch:** een kaart met een spoorvoorwaarde die je niet haalt kun je niet kopen, maar wél afkopen — denial blijft altijd beschikbaar.

- **Reserveren (generieke definitie):** de kaart gaat opzij bij de speler met een marker en de rij wordt direct aangevuld. Alleen de reserverende speler mag de kaart deze generatie nog kopen, tegen de vermelde korting. Een gereserveerde kaart ligt niet in de rij en triggert dus géén vervaleffect — arresteren is daarmee de derde manier om een dreiging te neutraliseren. Niet-gekochte reserveringen verlopen aan het einde van de generatie zonder verval.

- **Gezamenlijk afkopen** is bewust géén basisregel (Europa vermijdt expliciete onderhandelmechanieken); het kan later als Europa-wet worden geïntroduceerd via de Kolonistenraad of een Politicus-kaart.

**Deckdoorvoer**

Verlopen rijkaarten (statusfase stap 3), verlopen gekochte kaarten en verlopen reserveringen gaan naar de aflegstapel van het ontwikkelingsdeck. Afgekochte kaarten gaan definitief uit het spel: de dreiging is afgewend en keert niet terug. Is de trekstapel leeg op een moment dat de rij moet worden aangevuld, dan wordt de aflegstapel geschud tot nieuwe trekstapel. Kaarten die zo opnieuw verschijnen zijn reguliere kaarten; hun vervalstrip geldt opnieuw.

**Het vervaleffect (vastgesteld 6-7-2026)**

Elke kaart in de rij kent drie uitkomsten: **gekocht** (koper krijgt het effect), **afgekocht** (kaart verwijderd, kleine bonus, dreiging afgewend) of **genegeerd**. Bij circa **30% van het deck** heeft genegeerd een gevolg: het vervaleffect — negatief (een dreiging manifesteert zich) of positief (een geschenk aan de kolonie), dwars door alle acht categorieën heen.

- **Trigger:** statusfase stap 3 — voor elke kaart met een vervalstrip die dan nog in de rij ligt. Dit vult het haakje in dat al sinds A1 bestond ('niet gebruikte ontwikkelingskaarten worden geactiveerd als dit vereist is').

- Kopen, afkopen of reserveren haalt een dreiging uit de rij en voorkomt daarmee haar verval. Afkopen verwijdert de kaart definitief; reserveren alleen voor deze generatie. Dit behoudt het collectieve dilemma: wie betaalt om de dreiging af te wenden?

- **Op de kaart:** een vervalstrip naast de afkoopstrip; deze telt niet mee voor de max-2-regel van de inhoudsvelden.

- **Vervalratio: 30% van het deck (vastgesteld 6-7-2026).** Rekensom: bij 4 spelers × 7 acties passeren ±20 kaarten door de rij van 9 per generatie, waarvan er ±9 aan het einde blijven liggen. Bij 30% vervalkaarten in het deck geeft dat **2–3 vervaleffecten per generatie** — elk een gebeurtenis waar spelers samen op reageren, niet achtergrondruis. Hoger verschuift de rij van markt naar brandweerkazerne.

**De acht categorieën**

| **Categorie**           | **Raakt**        | **Voorbeeldeffect**                                                                                                              | **Prijsband** | **Afkoopbonus** |
|-------------------------|------------------|----------------------------------------------------------------------------------------------------------------------------------|---------------|-----------------|
| **Kolonisten**          | Populatie        | +1 tijdelijke of structurele populatie — de enige P-bron naast de Kolonistenraad                                                 | 8–10          | 1 geld          |
| **Ingenieurs**          | Upgrades & techs | Brengt een vlootbrede upgrade mee (buiten voorraad en blokkering om), of plaatst gratis een basistech op een schip               | 6–9           | 1 tech-token    |
| **Kapiteins & Piraten** | Deep Space       | Leg een hemellichaam over een bestaand niet-geactiveerd systeem, mét schip; blokkade-brekers, verwilderende kapers, premiejagers | 5–8           | 1 invloed       |
| **Diplomaten**          | Facties          | +1 biedingstier op één factie (2e telt als 1e); tiebreak-winst; gratis factie-ability                                            | 5–7           | 1 invloed       |
| **Politici**            | Wetten & bestuur | Brengt een Europa-wet mee; Noodprotocol-manipulatie; missiekaart-interactie                                                      | 5–8           | 2 geld          |
| **Magnaten**            | Economie         | Een unieke infrastructuur die beter is dan de standaardtegels én waar de eigenaar aan verdient — de kaart mág die regel breken   | 6–9           | 1 materiaal     |
| **Wetenschappers**      | Sporen           | 2–3 tokens naar keuze; tijdelijke drempelverlaging (koop alsof T + 1)                                                            | 4–6           | 1 tech-token    |
| **Commandanten**        | Combat           | Vlootbrede slagkracht deze generatie; gratis doorbraak; verdedigingsbonus                                                        | 4–7           | 1 materiaal     |

Deck-baseline: circa 52 kaarten. Bijlage C bevat daadwerkelijk 51 ontwerpen: Kolonisten 6, Ingenieurs 7, Kapiteins & Piraten 7, Diplomaten 6, Politici 6, Magnaten 7, Wetenschappers 6 en Commandanten 6. De nieuwe P- en combatpersonen uit Bijlage D zijn voorstellen buiten deze telling.

OPEN — Alle acht categorieën hebben kaartontwerpen. De wetsprocedure is nu vastgesteld, maar Politici met eigen stemrondes of specifieke wetten blijven GEPARKEERD totdat zij aan §19 zijn aangepast. Meerdere andere kaarten vragen nog afstemming op de nieuwe sporen, combat en P. Zie §18.

**Eventdeck**

7 kaarten per generatie op de tijdlijn; per ronde schuift de lijn op en vloeit de waarde van de actieve kaart in de pot. Het deck is de economische ruggengraat van de kolonie en escaleert over drie generatiefasen.

OPEN — Het eventdeck moet nog concreet worden samengesteld, inclusief eventuele Corporatiekaarten. Oud referentiepunt bij 4 spelers: circa 13–15 geld per generatie tegen 16 startonderhoud. Herbereken de gewenste druk met Publieke Werken, nieuwe P-bestedingen, claims en langere sporen; dit is nog geen gevalideerde nieuwe dekkingsnorm.

## I — Incentives
GEWIJZIGD — Het I-spoor maakt gewenste bordacties aantrekkelijk voor andere families. De speler plaatst een openbare Incentivemarkering, legt eigen geld in en bepaalt welke andere families mogen meedoen. Deelname is vrijwillig; een Incentive neemt geen actie of kans van een andere speler over.

| **Onderdeel** | **Huidige regel**                                                                                                                                                                            |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Plaatsen      | Gratis, op ieder moment tijdens je eigen beurt, in elke fase; ook tijdens de statusfase. Geen eerste-beurtregel, passende hoofdactie of afwachten van eerdere vervulling vereist.            |
| Doel          | Eén specifieke actie op het gezamenlijke bord: infrastructuur, openbare personenrij, missie links/rechts, factie of Deep Space. Geen actie op een persoonlijke kaart van een andere familie. |
| Deelnemers    | De plaatser wijst één, meerdere of alle andere families aan. Alleen die families kunnen het contract innen; deelname is vrijwillig.                                                          |
| Inzet         | Minstens 1 geld. Inzet 0 is verboden. Een bovengrens is nog niet vastgesteld.                                                                                                                |
| Vervullen     | Een toegelaten familie voert de gevraagde actie uit volgens de normale kosten en voorwaarden en krijgt de inzet plus de kaartbonus. Basis: inzet +2, dus inzet 3 betaalt 5.                  |
| Risico        | Bij niet vervullen is de plaatser zijn inzet kwijt. De plaatser krijgt niet automatisch een extra beloning; zijn winst is de uitgelokte bordactie.                                           |
| Capaciteit    | Een maximum per generatie en tegelijk open. Afhandelen geeft geen nieuw plaatsingsrecht boven het generatiemaximum. Meerdere toegestane Incentives mogen tegelijk liggen.                    |
| Voorraad      | Openbare markeringen, geen persoonlijke handkaarten en geen schaarste. Een gebrek aan fysieke kaarten beperkt het systeem niet.                                                              |

## I-groei en afhandeling
| **Incentivedrempel** | **Maximum per generatie en tegelijk open** | **Beste beschikbare kwaliteit** |
|----------------------|--------------------------------------------|---------------------------------|
| 1                    | 1                                          | Inzet +2                        |
| 2                    | 2                                          | Inzet +3                        |
| 3                    | 3                                          | Inzet +4                        |
| 4                    | 4                                          | Inzet +5                        |

Iedere bereikte drempel vervangt de lagere kwaliteit: een familie hoeft geen slechtere bonuskwaliteit te gebruiken. De markeringen zijn publiek en niet schaars. De vier drempels worden later over het beoogde I-spoor van maximaal ongeveer 10 verdeeld; dat is kalibratie van de spoorlengte, geen open vraag over bonuskwaliteit of capaciteit.

De besproken looptijd is één generatie. OPEN — Schrijf exact uit wanneer een contract vervalt, hoe plaatsingen in de statusfase meetellen en wanneer de plaatsingsrechten voor de nieuwe generatie resetten. Bewaak daarbij zowel het generatiemaximum als het maximum tegelijk open. Leg ook vast wie de bonus boven de inzet uitbetaalt, hoe meerdere Incentives op dezelfde actie afwikkelen en welk moment de bonuskwaliteit vastzet.

Factievoorbeeld: vraag een open bod van 5 op een aangewezen factie. Het plaatsen is de prestatie, niet de latere winst. Wetten kunnen thematisch een doel zijn; welke wetgevingshandeling telt en wanneer deze vervuld is, wordt bij het wettenontwerp bepaald. Dit is een expliciete vervolgnotitie.

## Invloedskaarten — afzonderlijke kaartsoort
GEWIJZIGD — De algemene pool uit v20 is vervallen. Invloedskaarten zijn afzonderlijke kaarten voor directe of regelbrekende effecten; zij zijn niet de openbare Incentivemarkeringen. De oude bovenkant-naar-pool, N+2-poolcapaciteit en pooloverloopregels zijn niet meer actief.

Bewaarde ontwerpgrondslag: een resource-effect, een effect op een passend spelmoment en een tactisch Deep Space/combat-effect zijn mogelijke kaartfuncties. De oude verplichte anatomie met drie gebruikslagen en betaling van de onderkant moeten opnieuw worden vastgesteld zonder pool. De handverdeling volgt de vaste procedure hieronder. Gewone spelmomenten gebruiken voorlopig hoogstens één passende kaart; combat gebruikt het vrije venster van §11.

## Bestaande effecten om te herontwerpen
Tijdlijn verschuiven (schuif de actieve eventkaart 1 positie terug) — beloont met +1 geldontwikkelingstoken (Econoom). Spelmoment: bij het kopen of afkopen van een ontwikkelingskaart.

Noodherstel (herstel direct 1 ondergelopen infrastructuurtegel, zonder de normale voorwaarde) — beloont met +1 techontwikkelingstoken (Engineer). Spelmoment: bij een infrastructuuractie (activeren, aanschaf of reparatie).

Nieuwe Grens (ontdek een hemellichaam en leg het open op het bord; niemand claimt het) — beloont met +1 Deep Space-token (Expansionist). Spelmoment: bij een beweeg-, lancerings- of ontdekkingsactie.

Wetsblokkade — GEPARKEERD HERONTWERP. De oude werking verwees naar tijdelijke wetten en is niet actief. Een eventuele nieuwe versie wordt pas ontworpen samen met Juridisch Vetorecht, Politici en wet-Incentives; zij mag de basisprocedure van §19 niet stilzwijgend doorbreken.

Barometerimpuls (vul een linkerkant-missiepositie zonder VP toe te kennen aan de speler zelf) — beloont met +1 legitimiteitstoken (Institutionalist). Spelmoment: bij een missiekaart-bijdrage.

Deze vijf effectteksten zijn behouden als herontwerpvoorraad, niet als alsnog speelbare pool. Voorbeelden voor tactische effecten: Movement, slagkracht, schade, routecontrole en terugtocht. Timing, kosten, afleggen, hergebruik en eventuele plaatsingslimieten moeten op de nieuwe kaartvorm worden geschreven.

Handprocedure: iedere familie start met 2 invloedskaarten. Iedere generatie trekt zij 1 kaart, plus eventuele extra kaarten door speciale effecten. Kaarten mogen worden bewaard. Aan het einde van de generatie, tijdens de voorbereiding van de volgende fase, geldt een handlimiet van 5; overtollige kaarten worden afgelegd. Er is geen openbare invloedskaartenpool of markt en dus ook geen aparte verversregel. Denktank, Gilde, Koerier Renn en Koeriersdienst blijven mogelijke extra trekbronnen. Incentives worden niet uit dit deck getrokken.

---

## Bron: `regels/15-economisch-fundament-en-koopkrachtmodel.md`

### 15. Economisch fundament en koopkrachtmodel

Het koopkrachtmodel van 6 juli 2026 is een historische betaalbaarheidstoets. Startkapitaal en prijsreferenties blijven bruikbare baselines, maar de uitkomsten zijn niet opnieuw doorgerekend voor v21. De oude zevenvelds-G-curve is vervangen; T-compressie, D1–D10, Incentives en Publieke Werken veranderen de vergelijking.

**Startkapitaal en startposities**

Start: 18 geld + 2 materialen, vaste en beschikbare P 2; G/I op 0, T/D op 1. De 22 geldwaarde aan geld en materiaal dekt een ambitieus openingsplan met ongeveer één wens te weinig. P komt daar als activeringsmiddel bij. De drie ankertegels liggen vanaf de opzet op het bord.

**Het geldontwikkelingsspoor (cumulatief)**

GEWIJZIGD — Elk G-ontwikkelingstoken verhoogt het spoor één stap. Inkomen wordt rechtstreeks uit deze tabel gelezen; de oude formule voor de waarde van het zoveelste token vervalt.

| **G-niveau** | **0** | **1** | **2** | **3** | **4** | **5** | **6** | **7** | **8** | **9** |
|--------------|-------|-------|-------|-------|-------|-------|-------|-------|-------|-------|
| Inkomen      | 0     | 1     | 2     | 4     | 6     | 9     | 12    | 14    | 16    | 18    |

G6 aan het einde van generatie 3 is een moeilijk maar realistisch doel: inkomen 12 is dan inzetbaar in generatie 4 en 5. G9 geeft maximaal 18 (2 × 9). De top vlakt af met stappen van 2. Geld geeft geen extra hoofdacties en omzeilt de limiet van twee persoonlijke infrastructuuraankopen niet.

**Hemellichaam-opbrengsten (ordegrootte, aan de winnende speler)**

| **Laag**   | **Opbrengst speler** | **Extra**                                   |
|------------|----------------------|---------------------------------------------|
| **Laag 1** | ≈ 3–4 geldwaarde     | —                                           |
| **Laag 2** | ≈ 6–8 geldwaarde     | +2 geld naar de pot                         |
| **Laag 3** | ≈ 10–14 geldwaarde   | +2 geld naar de pot, plus unieke actiebonus |

Eén schip (8 geldwaarde) verdient zich daarmee terug in 2–3 laag-1-claims of één laag-2-claim plus een restje; laag 3 is de enige plek waar Deep Space écht rijk maakt.

**Prijsreferentie**

| **Investering**                        | **Kosten**            | **Geldwaarde** |
|----------------------------------------|-----------------------|----------------|
| **Winnende factiebieding (richtpunt)** | ± 4–5 geld            | 4–5            |
| **Infrastructuur L1 / L2 / L3 / L4**   | 4 / 8 / 12 / 16 gw    | 4–16           |
| **Technologiefiche L1–L4**             | 4 / 8 / 12 / 16 geld  | 4–16           |
| **Upgrade L1–L4**                      | 9 / 16 / 20 / 28      | 9–28           |
| **Enginekaart L1–L4**                  | 8 / 16 / 20 / 28      | 8–28           |
| **Schip**                              | 4 geld + 2 materialen | 8              |
| **Ontwikkelingskaart**                 | 3–10 geld             | 3–10           |
| **Missiebijdrage links (1e/2e/3e)**    | 12 / 8 / 4 geld       | 4 geld per VP  |
| **Populatie (referentiewaarde)**       | —                     | 9              |
| **1 VP (zuivere ankerwaarde)**         | —                     | 9              |

Historische routebudgetten — alleen vergelijkingsbron, niet gevalideerd voor v21

| **Route**                                                | **Gen 1** | **Gen 2** | **Gen 3** | **Motor**                                                                                                           |
|----------------------------------------------------------|-----------|-----------|-----------|---------------------------------------------------------------------------------------------------------------------|
| **Econoom (geldspoor, Corporatie, economische kaarten)** | 22        | ±16       | ±22       | Spoor naar 5–6 tokens → 9–12 inkomen per statusfase; vanaf gen 3 stabiel rijk                                       |
| **Expansionist (schepen, claims)**                       | 22        | ±13       | ±16       | Gen 1–2 is een bewust investeringsdal; vanaf Reach 2 kantelt het: 2 schepen × laag-2-claims = 12–16 per generatie   |
| **Institutionalist (missie links, facties)**             | 22        | ±7        | ±8        | Geen geldmotor — de motor is legitimiteit (§8): structurele invloed, stemmingsdominantie en exclusieve kaarttoegang |

Eerdere modelbevindingen — opnieuw toetsen

- De oude Institutionalist-begroting gebruikte legitimiteit als hoofdopbrengst. Het nieuwe I-incentivesysteem is hierin nog niet geprijsd; gebruik deze routebudgetten niet als bewijs dat I, G en D nu in balans zijn.

- **De top van de markt is verlaagd naar 20 / 28** (was 24 / 32), zodat L3/L4-upgrades en -engines binnen vijf generaties realistisch bereikbaar zijn voor een sterke econoom — elitair, niet onhaalbaar.

- **Het Deep Space-investeringsdal (gen 1–2) is bedoeld ontwerp:** twee generaties bouwen, daarna het hoogste variabele inkomen van het spel.

- **Eventdeck-specificatie:** start ±13–15 geld per generatie (80–90% van 16 geld onderhoud), meegroeiend met elke gekochte tegel (§14).

**Dekkingsrekensom (4 spelers, eerste generatie)**

Onderhoud: 5 (facties) + 8 (populatie) + 3 (drie ankertegels L1) = **16 geld**. Eventdeck-doel: ±13–15 geld. Het bewuste tekort van ±1–3 geld dwingt spelersbijdragen af — via de missiekaart, afkoop van ontwikkelingskaarten, hemellichaam-claims of directe ruil. Dit tekort is een kernmechaniek, geen balansfout.

OPEN — Herbereken pas gericht na de inhoudelijke afronding en enkele proefrondes. Meet totale ontwikkeling per bron, betaalbaarheid op het relevante moment, actiegebruik, claims, Incentive-investeringen en P-bestedingen. Een generalist moet bruikbare keuzes behouden zonder iedere specialist op zijn eigen piek te evenaren.

## Streefprofielen voor de audit
| **Spoor**  | **Gewenst verloop voor een duidelijke specialist**                                                                  |
|------------|---------------------------------------------------------------------------------------------------------------------|
| G          | G6 einde generatie 3; inkomen 12 nog circa twee generaties bruikbaar; maximum G9/18.                                |
| T          | T3 einde generatie 1; T5 einde 2; T8 einde 3 of vroeg 4; T9 normaal einde 4.                                        |
| D          | D2 einde generatie 1; D4 einde 2; D7 einde 3; D10 normaal einde 4.                                                  |
| I          | Vanaf vroege specialisatie bruikbaar; kwaliteit en plaatsingen groeien met I, geen kalenderpoort vanaf generatie 3. |
| Generalist | Rond generatie 3 als testprofiel G3–4, T3–5 en D2–4. Kwaliteit, timing en handinzet moeten lokale kansen geven.     |

Deze profielen zijn meetdoelen, geen automatische kalendergroei. Solari blijft voorlopig 7 geld, T≥3 en +3 G, zonder P-kost. Vergelijk zijn werkelijke investering en opbrengst met de andere routes voordat de kaart wordt herprijsd. Vier of vijf gelijktijdige claims zijn een economisch auditpunt; een kunstmatige claimlimiet is niet ingevoerd.

---

## Bron: `regels/16-systeemafbakening-wat-geeft-wat.md`

### 16. Systeemafbakening — wat geeft wat

Deze matrix bakent de bestaande bronnen af. P is beschikbare of vaste voorraad, geen lange ontwikkelladder. Expliciete kaarttriggers kunnen ketens maken; de matrix is geen verbod op de in v21 gekozen regelbrekende kaartontwerpen. Telgen zijn geen huidig ontwerpwerk; open familiebord- en VP-ontwerpen staan in §18.

| **Geeft het…**                  | **Infrastructuur**         | **Hemellichamen**      | **Ontw.kaarten**   | **Facties** | **Telgen** | **Missiekaarten**            |
|---------------------------------|----------------------------|------------------------|--------------------|-------------|------------|------------------------------|
| **Acties in de biedfase**       | Ja                         | Soms: expliciete bonus | Soms               | Ja          | Open       | Ja: bijdrage / rechtse actie |
| **Persoonlijk inkomen**         | Nee (wel indirect)         | Ja                     | Soms               | Corporatie  | Open       | Nee                          |
| **Inkomen gemeenschapspot**     | Max 20%                    | Ja                     | Soms               | Nee         | Nee        | Ja (bijdragen)               |
| **Ontwikkelingstokens**         | Ja — aan de koper          | Ja (behalve P)         | Ja; P als voorraad | Soms        | Soms       | Soms (rechts / legitimiteit) |
| **Upgrades / fiches / engines** | Ja — toegangspoort         | Nee                    | Soms               | Nee         | Nee        | Soms (rechts)                |
| **Deep Space Reach**            | Indirect: T/D-ontwikkeling | Nee                    | Soms               | Nee         | Nee        | Nee                          |
| **Permanente familie-effecten** | Nee                        | Nee                    | Soms               | Nee         | Ja         | Nee                          |
| **VP**                          | Nee                        | Open                   | Soms               | Open        | Nee        | Ja (links)                   |

**GEWIJZIGD:** *Ten opzichte van de Systeemduiding (juni 2026): infrastructuur geeft wél ontwikkelingstokens (aan de koper), en missiekaarten zijn als zesde mechaniek toegevoegd.*

---

## Bron: `regels/bijlage-c-ontwikkelingskaarten.md`

### Bijlage C — Ontwikkelingskaarten

Concrete kaarten per categorie, ontworpen binnen het koopkrachtmodel (§15) en de kaartanatomie (§14). Afkoopprijs = koopprijs − 2; afkoopgeld naar de gemeenschapspot. Alle prijzen zijn baselines. GEWIJZIGD — T/P-basisregels en de gemarkeerde auditpunten van v21 gaan voor oudere toelichtingen. De 51 bestaande personen zijn behouden; nieuwe kaartvoorstellen staan apart in Bijlage D.

**Kolonisten (vastgesteld 6-7-2026) — de enige P-bron naast de Kolonistenraad**

| **Kaart**                      | **Prijs** | **Voorwaarde**   | **Effect**                                                                                                                                                             | **Tokens**             | **Afkoop → bonus**            |
|--------------------------------|-----------|------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------|-------------------------------|
| **Contractarbeiders**          | 8         | —                | +1 tijdelijke populatie, direct                                                                                                                                        | +1 geldontwikkeling    | 6 → 1 geld                    |
| **Verstekelingen**             | 8         | —                | +1 tijdelijke P. Het oude veilige-grenseffect vervalt zolang overbevolkingsstraffen geparkeerd zijn; herontwerp nodig. VERVAL: de pot betaalt 2 geld opsporingskosten. | —                      | 6 → 2 geld (uitleveren loont) |
| **Pioniersfamilie**            | 9         | —                | Verhoog je vaste P-voorraad met 1, tot maximaal 3. Geen extra verhoging als de basis al 3 is.                                                                          | —                      | 7 → 1 geld                    |
| **Cryo-transport 'Aurora'**    | 10        | —                | +2 tijdelijke P, direct. Geen overbevolkingsstraf. VERVAL (positief): de pot ontvangt 3 geld.                                                                          | —                      | 8 → 1 geld                    |
| **Raadsdelegatie**             | 10        | —                | Verhoog je vaste P-voorraad met 1, tot maximaal 3.                                                                                                                     | +1 invloedontwikkeling | 8 → 1 geld                    |
| **Gouverneur van de Instroom** | 10        | Legitimiteit ≥ 2 | Direct +1 tijdelijke P. Het oude veilige-grenseffect is geparkeerd; prijs/extra effect opnieuw ontwerpen.                                                              | —                      | 8 → 1 geld                    |

V21 — Structurele P betekent vaste voorraad, maximaal 3; tijdelijke P mag daar gedurende de generatie boven komen en wordt bij reset verwijderd. Verstekelingen en Gouverneur verliezen voorlopig hun veilige-grensvoordeel en moeten worden herontworpen; Aurora blijft een dubbele tijdelijke instroom. Prijzen blijven herkenbare oude baselines. Potonderhoud telt de vaste populatiebasis (§12); de afstemming met nieuwe P-effecten blijft een testpunt.

**Ingenieurs (vastgesteld 6-7-2026) — upgrades, techs en infrastructuur**

| **Kaart**               | **Prijs**  | **Voorwaarde** | **Effect**                                                                                                                                                                                                                                                                                                                                                      | **Tokens**          | **Afkoop → bonus** |
|-------------------------|------------|----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------|--------------------|
| **Werktuigkundige**     | 6          | —              | Plaats direct 1 L1-technologiefiche gratis op een schip naar keuze — ook als dat schip al op de grid staat                                                                                                                                                                                                                                                      | —                   | 4 → 1 tech-token   |
| **Wapensmid**           | 7          | —              | Plaats direct 2 L1-technologiefiches gratis op je schepen, binnen de normale limieten                                                                                                                                                                                                                                                                           | —                   | 5 → 1 tech-token   |
| **Chef-Werktuigbouw**   | 9 of 1 pop | —              | Ontvang direct 1 Level 1-upgrade naar keuze — buiten de voorraad en de first-come blokkering om; telt mee voor je maximum van 3                                                                                                                                                                                                                                 | —                   | 7 → 1 tech-token   |
| **Systeemarchitect**    | 8          | T ≥ 3          | Ontvang direct 1 Level 2-upgrade naar keuze voor 8 geld (i.p.v. 16) — buiten voorraad en blokkering om                                                                                                                                                                                                                                                          | —                   | 6 → 1 tech-token   |
| **Hoofd Onderhoud**     | 6          | —              | Deze generatie kosten jouw infrastructuuractivaties 2 geld minder (minimum 0). VERVAL (positief): routineonderhoud — het potonderhoud daalt deze statusfase met 2                                                                                                                                                                                               | +1 techontwikkeling | 4 → 1 tech-token   |
| **Prototype-Navigator** | 9          | T ≥ 3          | Jouw Reach geldt deze generatie als +1 (maximum 3)                                                                                                                                                                                                                                                                                                              | —                   | 7 → 1 tech-token   |
| **De Tinkerer**         | 8          | T ≥ 3          | Kies 1 bestaande L1/L2-tegel; leg de Tinkerwerkplaats ernaast (buiten de plekkenformule): zelfde actie, activering 1 goedkoper, voor iedereen — maar elke activering door een ander levert jou 1 geld op (permanent; markeer met factietoken). VERVAL: de Tinkerer gaat freelancen — volgende generatie kost Noodreparatie van het Technisch Gilde 2 geld extra | —                   | 6 → 1 tech-token   |

*Ontwerpnotities: prijzen = geleverde waarde + kleine premie voor de regelbreking (Systeemarchitect komt totaal op exact de L2-upgradeprijs; de winst is het omzeilen van voorraad, blokkering en infrastructuurvereiste). De Denktank-grens is bewaakt: kaarten omzeilen de blokkering eenmalig, de factie herhaalbaar. Chef-Werktuigbouw spiegelt de upgradebetaalregel (9 geld of 1 populatie). De T ≥ 3-gating loopt synchroon met het koopkrachtmodel: zware kaarten worden relevant rond generatie 2, precies wanneer het budget ze kan dragen.*

**Kapiteins & Piraten (vastgesteld 6-7-2026) — Deep Space-voordelen, gevechtsvoordelen en verwildering**

| **Kaart**            | **Prijs** | **Voorwaarde** | **Gekocht / Verval**                                                                                                                                                                                                                                                                       | **Piratenschip** | **Afkoop → bonus** |
|----------------------|-----------|----------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------|--------------------|
| **Kapitein Voss**    | 8         | D ≥ 2          | Leg een laag-2 hemellichaam over een bestaand, niet-geactiveerd systeem en plaats er direct 1 schip uit je voorraad op                                                                                                                                                                     | —                | 6 → 1 invloed      |
| **Commodore Rhea**   | 7         | —              | Deze generatie wint jouw vloot gelijke standen óók als aanvaller                                                                                                                                                                                                                           | —                | 5 → 1 invloed      |
| **Smokkelaarsloods** | 7         | —              | Deze generatie passeren jouw schepen blokkades zonder te vechten                                                                                                                                                                                                                           | —                | 5 → 1 invloed      |
| **Bergingskapitein** | 5         | —              | Deze generatie: elk vernietigd schip (van elke speler) levert jou 1 materiaal                                                                                                                                                                                                              | —                | 3 → 1 materiaal    |
| **De Zwarte Kaper**  | 7         | —              | Gekocht: 1× per biedfase krijgt één gevecht van jou +2 slagkracht. VERVAL: verwildert — trek de bovenste laag-2 kaart, leg op het lege laag-2-vakje het dichtst bij het midden (bij gelijke afstand: het linker) mét piratenschip                                                          | Slagkracht 5     | 5 → 1 invloed      |
| **Premiejager Onyx** | 6         | —              | Gekocht: arresteer 1 kaart uit de rij — verwijder, vervang en reserveer; alleen jij mag hem later deze generatie kopen met 2 geld korting. VERVAL: legt de infrastructuur Bountyhunter HQ neer (L1, gemeenschappelijk, buiten de plekkenformule): actie — arresteer 1 kaart voor 3 invloed | —                | 4 → 1 invloed      |

Piratenschip (baseline): slagkracht 5, blokkeert zijn tegel voor iedereen, verdedigt tegen elke aanvaller en wint gelijkspel als verdediger. Wie het verslaat, claimt het hemellichaam eronder direct — dreiging én prijs in één. Het piratenschip verdwijnt aan het einde van de generatie. Spelersschepen keren bij de reset terug naar hun basis en blijven in bezit.

Politici — Senator Voran; nog vijf ontwerpen staan verderop. Alle zes toetsen aan het uit te werken wettensysteem.

| **Kaart**         | **Prijs** | **Voorwaarde** | **Gekocht / Verval**                                                                                                    | **Afkoop → bonus**                                               |
|-------------------|-----------|----------------|-------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| **Senator Voran** | 6         | —              | Gekocht: +2 legitimiteitstokens. GEPARKEERD HERONTWERP: de oude vervalstemming over Exploratiebeperking is niet actief. | 4 → 2 geld (verder niets — soms is afkopen puur schadebeperking) |

**Diplomaten (vastgesteld 6-7-2026) — factie-manipulatie zonder het gesloten bieden aan te tasten**

| **Kaart**                     | **Prijs** | **Voorwaarde**   | **Gekocht / Verval**                                                                                                                                                                                                  | **Afkoop → bonus** |
|-------------------------------|-----------|------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Gezant Mira**               | 6         | —                | Bij de komende factieresolutie: +1 biedingstier op één factie naar keuze, mits je daar 2e of 3e staat (2e telt als 1e, 3e als 2e)                                                                                     | 4 → 1 invloed      |
| **Protocolchef**              | 6         | —                | 1× deze generatie: plaats twee muntjes in één biedactie (te valideren — vervangt de geschrapte Fluisteraar)                                                                                                           | 4 → 1 invloed      |
| **Consul Baret**              | 6         | —                | Bij de komende resolutie: ontvang de basis ability van één factie naar keuze waarin je níét in de top 3 eindigde (actief in de volgende biedfase)                                                                     | 4 → 1 invloed      |
| **Dubbelagent**               | 7         | —                | Na onthulling, vóór factieresolutie: verplaats één van je eigen geplaatste muntjes naar een andere factie. VERVAL — informatielek: volgende generatie wordt de eerste gesloten bieding van elke speler open geplaatst | 5 → 1 invloed      |
| **Ceremoniemeester**          | 5         | —                | +3 invloed bij elke gelijke stand deze generatie (facties, Deep Space, of elders)                                                                                                                                     | 3 → 1 invloed      |
| **Ambassadeur van Ganymedes** | 7         | Legitimiteit ≥ 2 | +2 invloed (resource) én +1 invloedontwikkelingstoken. VERVAL (positief): Ganymedes bemiddelt tóch — de missiebarometer stijgt met 3                                                                                  | 5 → 1 invloed      |

**Magnaten (vastgesteld 6-7-2026) — Economie**

| **Kaart**               | **Prijs** | **Vw.** | **Gekocht / Verval**                                                                                                                                                                                                                                                                                                                                                                  | **Afkoop → bonus** |
|-------------------------|-----------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Handelsmagnaat Kesh** | 7         | —       | Ontvang direct 1 L1-enginekaart naar keuze voor 4 i.p.v. 8 geld — buiten voorraad en blokkering om                                                                                                                                                                                                                                                                                    | 5 → 1 materiaal    |
| **Marktspeculant**      | 4         | —       | Verkoop deze generatie tot 3 materialen aan de pot voor 3 geld elk (i.p.v. 2); deze verkopen kosten geen ruilactie                                                                                                                                                                                                                                                                    | 2 → 1 geld         |
| **Investeerder Solari** | 7         | T ≥ 3   | Gekocht: +3 geldontwikkelingstokens. VERVAL (positief): schenking — de pot ontvangt 4 geld                                                                                                                                                                                                                                                                                            | 5 → 1 geld         |
| **Monopolist Vance**    | 7         | —       | Deze generatie zijn jouw ruilacties margevrij en onbeperkt in volume: materialen kopen voor 2 (i.p.v. 3), invloed inleveren voor 3 (i.p.v. 2), geen conversielimiet. De actielimiet (1 ruilactie per biedfase) blijft gelden                                                                                                                                                          | 5 → 1 geld         |
| **Tycoon Vashti**       | 9         | —       | Gekocht: legt de infrastructuur Vashti Fabriek neer (L2, gemeenschappelijk, buiten de plekkenformule) — actie: koop 1 schip voor 3 geld + 1 materiaal; voor iedereen bruikbaar, maar elke activering door een ander levert jou 1 geld op (permanent, factietoken). VERVAL: het Technisch Gilde reageert op de concurrentie — hun Herstructurering kost deze generatie 1 invloed extra | 7 → 1 materiaal    |
| **Handelsraad-lid**     | 6         | —       | Gekocht: deze generatie een 2e ruilactie met de pot toegestaan. VERVAL: overproductie — de pot verliest 4 geld                                                                                                                                                                                                                                                                        | 4 → 1 geld         |
| **Koerier Renn**        | 9         | —       | Gekocht: legt de infrastructuur Koeriersdienst neer (Level 1, persoonlijk gebonden — buiten de plekkenformule). Standaardregel §9 (1× per biedfase, first-come, door elke speler te gebruiken): betaal 2 geld → trek 1 extra invloedkaart (§14). De volledige 2 geld gaat naar jou als plaatser (permanent, factietoken).                                                             | 7 → 1 invloed      |

**Wetenschappers (vastgesteld 6-7-2026) — Ontwikkelingssporen**

| **Kaart**                    | **Prijs** | **Vw.** | **Gekocht / Verval**                                                                                                                                        | **Afkoop → bonus** |
|------------------------------|-----------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Dr. Yuen**                 | 5         | —       | 2 non-populatietokens naar keuze                                                                                                                            | 3 → 1 tech-token   |
| **Kwantumfysicus Aldric**    | 5         | —       | 1 techtoken + 1 D-token                                                                                                                                     | 3 → 1 tech-token   |
| **Xenobioloog Petra**        | 4         | —       | 1 non-populatietoken naar keuze + 1 invloed (resource)                                                                                                      | 2 → 1 invloed      |
| **Onderzoeksdirecteur Holm** | 6         | T ≥ 2   | Deze generatie geldt elke koopvoorwaarde voor ontwikkelingskaarten en technologiefiches als 1 lager (minimum 0) — infrastructuur en Reach blijven ongemoeid | 4 → 1 tech-token   |
| **Astrofysica Chen**         | 5         | —       | Gekocht: 2 non-populatietokens naar keuze. VERVAL (positief): doorbraak gepubliceerd — elke speler zónder T ≥ 3 ontvangt 1 tech-token                       | 3 → 1 tech-token   |
| **Laboratoriumhoofd Dietz**  | 8         | T ≥ 3   | Gekocht: 3 non-populatietokens naar keuze (max 2 op hetzelfde spoor). VERVAL: budget ingetrokken — het potonderhoud stijgt deze statusfase met 2            | 6 → 1 tech-token   |

**Commandanten (vastgesteld 6-7-2026) — Combat**

| **Kaart**                  | **Prijs** | **Vw.** | **Gekocht / Verval**                                                                                                                              | **Afkoop → bonus** |
|----------------------------|-----------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Kapitein-Generaal Osei** | 6         | —       | Deze generatie: +1 slagkracht vlootbreed                                                                                                          | 4 → 1 materiaal    |
| **Squadron Leader Vray**   | 5         | —       | Deze generatie: +2 slagkracht bij verdediging                                                                                                     | 3 → 1 materiaal    |
| **Wapeningenieur Baas**    | 6         | T ≥ 2   | Plaats gratis 1 L2-technologiefiche op een schip                                                                                                  | 4 → 1 tech-token   |
| **Admiraal Thessaly**      | 7         | D ≥ 2   | Gekocht: deze generatie +2 gezamenlijke slagkracht bij 2+ eigen schepen. VERVAL (positief): afgedankt materieel verkocht — de pot ontvangt 3 geld | 5 → 1 materiaal    |
| **Kolonel Reyk**           | 7         | —       | Gekocht: 1× deze generatie +6 slagkracht in één conflict. VERVAL: muiterij — verlies 1 schip naar keuze uit je vloot (indien aanwezig)            | 5 → 1 invloed      |
| **Veteraan Kade**          | 7         | —       | 1× deze generatie: jouw schepen kunnen bij een verloren conflict niet worden vernietigd — ze keren terug naar de basis                            | 5 → 1 materiaal    |

**Politici — vervolg (vastgesteld 6-7-2026)**

| **Kaart**              | **Prijs** | **Voorwaarde**   | **Gekocht / Verval**                                                                                                                                                                                                                                     | **Afkoop → bonus** |
|------------------------|-----------|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Magistraat Corwin**  | 6         | —                | GEPARKEERD HERONTWERP — de oude directe stemronde buiten Europa Verenigd is niet actief totdat Politici aan §19 zijn aangepast.                                                                                                                          | 4 → 1 invloed      |
| **Propagandist Ilva**  | 5         | —                | +1 legitimiteitstoken + 1 invloed (resource)                                                                                                                                                                                                             | 3 → 1 invloed      |
| **Rechter Sebe**       | 7         | Legitimiteit ≥ 1 | Blokkeer voor deze generatie de vervalstrip van 1 kaart in de rij — kies de kaart direct bij aankoop en markeer deze                                                                                                                                     | 5 → 1 invloed      |
| **Senator Malbrec**    | 6         | —                | Gekocht: +2 legitimiteitstokens. GEPARKEERD HERONTWERP: de oude vervalstemming over Verplichte Quarantaine is niet actief.                                                                                                                               | 4 → 1 invloed      |
| **Crisismanager Dahl** | 7         | —                | Gekocht: deze generatie mag jij als eerste kiezen bij het Noodprotocol, ongeacht bijdragescore. VERVAL: geen coördinatie — deze statusfase mag niemand infrastructuur beschermen die hij zelf niet gebruikt (geen populatie op staan, niet zelf gekocht) | 5 → 1 invloed      |

**Kapiteins & Piraten — vervolg (vastgesteld 6-7-2026)**

| **Kaart**             | **Prijs** | **Vw.** | **Gekocht / Verval**                                                                                                                                                                                                                                                                                                | **Afkoop → bonus** |
|-----------------------|-----------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|
| **Verkenner Solveig** | 8         | D ≥ 3   | Gekocht: trek 2 laag-3-kaarten, kies er 1 en plaats hem op een leeg vakje naar keuze in laag 3; plaats direct 1 schip uit je voorraad op dit hemellichaam. VERVAL: trek de bovenste laag-3-kaart en plaats deze op het lege laag-3-vakje het dichtst bij het midden (bij gelijke afstand: het linker), zonder schip | 6 → 1 invloed      |

---

## Bron: `regels/bijlage-d-nieuwe-personen-en-ketenontwerpen.md`

### Bijlage D — Nieuwe personen en ketenontwerpen

BESLOTEN RICHTING / VOORSTELLEN — Meer krachtige P-bestedingen en militaire ketens ontwerpen. Ontwikkelingskaarten stellen altijd personen voor. Onderstaande voorstellen zijn geen extra definitief vastgestelde kaarten in het deck van 51; prijzen, voorwaarden, afkoop en triggers worden nog afgerond.

## Personen uitsluitend voor P — eerste testontwerpen
| **Persoon**            | **Voorstel bij aanschaf voor 1 P**                                                                                           |
|------------------------|------------------------------------------------------------------------------------------------------------------------------|
| Vakbondsleider         | Voer twee verschillende beschikbare infrastructuuracties uit zonder hun activeringskosten in geld te betalen.                |
| Bouwcoördinator        | Bouw één infrastructuur buiten de statusfase tegen normale kosten; activeer die direct zonder activeringskosten in geld.     |
| Expeditieleider        | Koop één schip tegen normale kosten; voer daarna een bewegingsactie uit waaraan dat schip mag deelnemen.                     |
| Crisisorganisator      | Herstel één ondergelopen infrastructuur en activeer die direct zonder activeringskosten in geld.                             |
| Volksvertegenwoordiger | Richting: bevolking mobiliseren voor een wetgevingshandeling. Exact effect volgt uit de wetten; geen automatische stemwinst. |

Deze voorstellen gebruiken de normale ontwikkelingskaartactie. Overige voorwaarden en kosten in P blijven gelden. Ketentriggers mogen aansluiten. Bouwcoördinator vraagt nog een expliciete afspraak over de persoonlijke bouwcap; de aankoop en afkoop van P-exclusieve personen vragen eigen volledige kaarttekst.

## Militaire personen als ketenmotor
| **Persoonsconcept**                  | **Mogelijke regelbreuk**                                                                    | **Ketenrol**                                            |
|--------------------------------------|---------------------------------------------------------------------------------------------|---------------------------------------------------------|
| Admiraal — de Omsingelaar            | Na een overwinning mag deze persoon de terugtochtpositie beïnvloeden of bepalen.            | Routecontrole en voorbereide cascades.                  |
| Kapitein — de Achtervolger           | Een eigen schip kan een terugtrekkende vloot volgen en deelnemen aan het volgende conflict. | Maakt één aanval tot een vervolgingsketen.              |
| Artilleriecommandant — de Genadeloze | Een overwinning kan extra hits of gerichte vernietiging veroorzaken.                        | Genadeslag; verlies mag materieel bitter zijn.          |
| Vlootnavigator — de Onberekenbare    | Een vloot mag een ongebruikelijke terugtochtrichting of laag kiezen.                        | Breekt de voorspelbare neerwaartse cascade.             |
| Tactisch coördinator                 | Het spelen van een combatkaart opent of verbetert een volgende kaartactie.                  | Persoon als connector; hand als brandstof.              |
| Veldingenieur                        | Reparatie, hitverplaatsing of heractivering tijdens een cascade.                            | Defensieve keten en hergebruik van beschadigde schepen. |

## Tactische invloedskaarten — vrije ontwerpruimte
| **Effectfamilie**          | **Vrije ontwerpruimte**                                                                                  |
|----------------------------|----------------------------------------------------------------------------------------------------------|
| Afgesneden vluchtroute     | Maak één terugtochtpositie ontoegankelijk of wijs een route aan.                                         |
| Vuur tijdens de terugtocht | Verdeel extra hits over terugtrekkende schepen.                                                          |
| Chaotische terugtocht      | Splits een vloot over meerdere posities en open meerdere conflictsituaties.                              |
| Noodsprong                 | Stuur een vloot zijwaarts, omhoog of naar een anders verboden positie.                                   |
| Geen kwartier              | Vernietig een schip onder de op de kaart genoemde voorwaarden, ook als het voor het conflict gezond was. |
| Interventie                | Laat een derde partij, reservevloot of persoon in het combatvenster ingrijpen.                           |
| Herhaling                  | Haal een gespeelde combatkaart terug of speel een volgende kaart direct.                                 |

De persoon geeft de bevoegdheid of trigger, de tactische kaart levert het eenmalige effect. Controleer volgorde, kosten, bereik en mogelijkheden voor tegenreacties per ontwerp. Een gezond schip mag door een expliciete kaartcombinatie worden vernietigd; kaarten mogen de normale neerwaartse terugtocht doorbreken. Geen algemene veiligheidslimiet toevoegen voordat het concrete ontwerp is getest.

---

## Bron: `regels/19-permanente-wetten.md` (alleen wetkaart 6, De veiligheidsdoctrine)

WETKAART 6 \| COMBAT, VLOOTCAPACITEIT, INVLOED EN GEMEENSCHAPSPOT

## De veiligheidsdoctrine

Beschermt Europa zich door terughoudendheid, gereguleerd geweld of militarisering?

Linkerpositie Demilitarisering

**Effect.** Aanvallende spelersschepen hebben -1 slagkracht per schip, tot minimaal nul.

**Voordeel.** Onderlinge agressie wordt ontmoedigd.

**Nadeel.** Ook offensieve operaties tegen piraten en andere bedreigingen worden moeilijker.

**Voorlopige stemmodifier.** +2

Middenpositie Inzetregels

**Effect.** Bij het openen van ieder conflict besteedt de aanvaller naar keuze 1 losse invloed of betaalt hij 3 geld aan de gemeenschapspot. De gekozen inzet is vóór de uitslag betaald en keert nooit terug.

**Voordeel.** Geweld blijft mogelijk, maar krijgt een politieke of collectieve prijs.

**Nadeel.** Iedere offensieve operatie vraagt een extra middel.

**Voorlopige stemmodifier.** +1

Rechterpositie Gemilitariseerde grens

**Effect.** Alle spelersschepen krijgen +1 slagkracht. De vlootcapaciteit uit het D-spoor stijgt met 2 en het absolute vlootmaximum wordt 7. Tijdens onderhoud betaalt de gemeenschapspot 2 extra geld per schip dat de families gezamenlijk bezitten.

**Voordeel.** Europa beschikt over grotere en krachtigere vloten.

**Nadeel.** Militarisering legt een zeer zware structurele last op de gemeenschapspot.

**Voorlopige stemmodifier.** +2


---

## Bron: `data/infrastructuur.csv` (alle infrastructuurtegels met upgrades, techs en engines; vervangt Bijlage A)

```csv
id,level,soort,naam,aanschaf,koopvoorwaarde,ontw_token,upgrade,technologiefiche,enginekaart,voorwaarde,systeembreed_effect,persoonlijke_winst,aanschaf_voorwaarde,actie
IN-engineering-bay-l1,1,tegel,Engineering Bay,2 geld + 1 mat.,T ≥ 1 D ≥ 1,1 Tech,Railgun-sloten +1 slagkracht vlootbreed 9 geld,RCS Stuwers Win gelijkspel als aanvaller 4 geld,—,,,,,
IN-interjovian-motion-systems-l1,1,tegel,InterJovian Motion Systems,2 geld + 1 mat.,T ≥ 1 D ≥ 1,1 Deep Space,Snelle Reactieprotocollen Elke bewegingsactie krijgt +1 stap (vlootbreed) 9 geld,Phase Navigator L1 Beweeg via 1 niet-bestaande hyperlane-verbinding (eenmalig) 4 geld,—,,,,,
IN-sensorpost-l1,1,tegel,Sensorpost,2 geld + 1 mat.,T ≥ 1 D ≥ 1,1 Tech,Gevechtscoördinatie AI +1 gezamenlijke slagkracht bij 2+ eigen schepen 9 geld,Decoy Suite +2 slagkracht bij solo-verdediging 4 geld,—,,,,,
IN-constructiewerf-l1,1,tegel,Constructiewerf,2 geld + 1 mat.,T ≥ 1,1 Deep Space,—,—,Efficiënte Aandrijving Schepen bouwen kost 1 geld minder (permanent) 8 geld,,,,,
IN-extractieplatform-l1,1,tegel,Extractieplatform,2 geld + 1 mat.,T ≥ 1,1 Deep Space,—,Mijnbouwlaser +1 materiaal op het hemellichaam van dit schip 4 geld,Industriële Extractie Eerste claim per generatie geeft +1 materiaal extra 8 geld,,,,,
IN-datacentrum-l1,1,tegel,Datacentrum,2 geld + 1 mat.,T ≥ 1,1 Tech,—,—,Predictive Analysis Bekijk de bovenste ontwikkelingskaart vóór aankoop 8 geld,,,,,
IN-diplomatiek-kantoor-l1,1,tegel,Diplomatiek Kantoor,2 geld + 1 mat.,T ≥ 1,1 Invloed,—,—,Onderhandelingsmandaat +1 invloed bij gelijke stand op 1 factie naar keuze per biedfase 8 geld,,,,,
IN-mediastation-l1,1,tegel,Mediastation,2 geld + 1 mat.,T ≥ 1,1 Invloed,—,—,Propaganda-array Betaal 1 geld minder bij afkopen ontwikkelingskaart 8 geld,,,,,
IN-wapendepot-l2,2,tegel,Wapendepot,4 geld + 2 mat.,T ≥ 3 D ≥ 2,1 Tech,Verstevigde Romp +1 slagkracht vlootbreed (stapelt met L1) 16 geld,Whisperdrive Wordt niet tegengehouden door blokkades (eenmalig) 8 geld,—,,,,,
IN-interjovian-motion-systems-l2,2,tegel,InterJovian Motion Systems,4 geld + 2 mat.,T ≥ 3 D ≥ 2,1 Deep Space,Snelle Reactieprotocollen Elke bewegingsactie krijgt +1 stap (vlootbreed) 16 geld,Phase Navigator L2 Beweeg via 2 niet-bestaande hyperlane-verbindingen (eenmalig) 8 geld,—,,,,,
IN-schildfaciliteit-l2,2,tegel,Schildfaciliteit,4 geld + 2 mat.,T ≥ 3 D ≥ 2,1 Tech,Reactive Armor Negeert eerste +2 vijandelijke bonus-slagkracht (vlootbreed) 16 geld,Schildgenerator Telt als 2 schepen bij gelijkspel-verdediging 8 geld,—,,,,,
IN-raffinaderij-l2,2,tegel,Raffinaderij,4 geld + 2 mat.,T ≥ 3,1 Deep Space,—,—,Deep Space Raffinage Hemellichamen in laag 2 geven jou +1 extra opbrengst 16 geld,,,,,
IN-inlichtingendienst-l2,2,tegel,Inlichtingendienst,4 geld + 2 mat.,T ≥ 3,1 Invloed,—,—,Signaalonderschepping Bekijk de gesloten biedingen van 1 tegenstander op 1 factie (einde biedfase) 16 geld,,,,,
IN-interjovian-motion-systems-l3,3,tegel,InterJovian Motion Systems,6 geld + 3 mat.,T ≥ 6 D ≥ 3,1 Deep Space,Snelle Reactieprotocollen Elke bewegingsactie krijgt +1 stap (vlootbreed) 20 geld,Phase Navigator L3 Beweeg via 3 niet-bestaande hyperlane-verbindingen (eenmalig) 12 geld,—,,,,,
IN-wapenarsenaal-l3,3,tegel,Wapenarsenaal,6 geld + 3 mat.,T ≥ 6 D ≥ 3,1 Tech,Verstevigde Romp +1 slagkracht vlootbreed (3e stapellaag) 20 geld,Torpedobay +3 slagkracht tijdens deze combat (eenmalig) 12 geld,—,,,,,
IN-hooggerechtshof-l3,3,tegel,Hooggerechtshof,6 geld + 3 mat.,T ≥ 6,1 Invloed,—,—,Juridisch Vetorecht Blokkeer of forceer 1× per generatie een permanente wet (Kolonistenraad) 20 geld,,,,,
IN-commandocentrum-l4,4,tegel,Commandocentrum,8 geld + 4 mat.,T ≥ 9 D ≥ 3,1 Tech + 1 Deep Space,Gevechtscoördinatie AI II +2 gezamenlijke slagkracht bij 2+ eigen schepen 28 geld,EMP Burst Annuleer alle technologiefiches van 1 vijandelijk schip (eenmalig) 16 geld,Strategisch Commando Bij elke activatie mag 1 extra schip gratis mee 16 geld,,,,,
IN-het-conglomeraat-l4,4,tegel,Het Conglomeraat,8 geld + 4 mat.,T ≥ 9,1 Invloed + 1 Tech,—,Fabricator Unit Ontvang 2 geld bij succesvolle claim (eenmalig) 16 geld,"Monopolie-positie Schepen −1 geld, hemellichamen +1 opbrengst, afkopen ontwikkelingskaart −2 geld 28 geld",,,,,
IN-pompstation-l1,1,P-tegel,Pompstation,,,,,,,T ≥ 1,Kies 1 infrastructuurtegel; kan deze generatie niet onderlopen.,Voer direct gratis de actie van die tegel uit.,,
IN-diepteboorstation-l1,1,P-tegel,Diepteboorstation,,,,,,,"T ≥ 1, D ≥ 1","Kies een laagdeck (laag ≤ jouw Reach), trek de bovenste kaart en plaats het hemellichaam op een leeg vakje naar keuze in die laag.","Plaats direct 1 schip uit je voorraad op dit hemellichaam — buiten de normale beweging om, niet blokkeerbaar.",,
IN-scheepswerf-l1,1,standaard actietegel,Scheepswerf,,,T ≥ 1,,,,,,,2 geld + 1 mat. \,1 Deep Space
IN-onderhoudscorps-l2,2,P-tegel,Onderhoudscorps,,,,,,,T ≥ 2,Verlaag de onderhoudskosten van de gemeenschapspot deze generatie met 4 geld.,Ontvang 2 non-populatietokens naar keuze. Geeft géén bijdragescore of missiepositie.,,
IN-rekruteringscentrum-l2,2,P-tegel,Rekruteringscentrum,,,,,,,T ≥ 2,Verwijder tot 3 ontwikkelingskaarten uit de rij en vul aan vanuit de stapel.,"Reserveer 1 kaart uit de nieuwe rij: alleen jij mag deze kopen tot einde generatie, met 2 geld korting.",,
```

---

## Bron: `data/facties.csv`, `data/wetkaarten.csv` en `data/missiekaarten.csv` (ID's)

```csv
id,naam,hoofdspoor,nevensporen,status,bron
FA-corporatie,De Corporatie,Geld,Invloed,concept-v22,§7
FA-denktank,De Denktank,Technologie,Invloed & Deep Space,concept-v22,§7
FA-kolonistenraad,De Kolonistenraad,Populatie,Invloed,concept-v22,§7
FA-prospecteerders,De Prospecteerders,Deep Space,Technologie & Geld,concept-v22,§7
FA-technisch-gilde,Het Technisch Gilde,Invloed,Technologie & Populatie,concept-v22,§7

id,nummer,naam,thema,status,bron
WK-01,1,Verdeling van de koloniale welvaart,"Geldspoor, inkomen en gemeenschapspot",concept-v22,§19.2
WK-02,2,Handvest voor infrastructuur,"Infrastructuur, activering, aanschaf en onderhoud",concept-v22,§19.2
WK-03,3,Handvest voor buitenaardse claims,"Deep space, claims, missiebarometer en gemeenschapspot",concept-v22,§19.2
WK-04,4,Het kennisstatuut,"Technologiespoor, upgrades, technologiefiches en enginekaarten",concept-v22,§19.2
WK-05,5,Het koloniale arbeidsstatuut,"Populatie, tijdelijke p, invloed en gemeenschapspot",concept-v22,§19.2
WK-06,6,De veiligheidsdoctrine,"Combat, vlootcapaciteit, invloed en gemeenschapspot",concept-v22,§19.2
WK-07,7,De wet op de gemeenschappelijke opdracht,"Missiekaart, missiebarometer, legitimiteit en gemeenschapspot",concept-v22,§19.2
WK-08,8,Het bestuursstatuut,"Factiebiedingen, factieresolutie en invloed",concept-v22,§19.2
WK-09,9,Het migratiestatuut,"Ontwikkelingskaarten, tijdelijke p, invloed en gemeenschapspot",concept-v22,§19.2
WK-10,10,De wet op koloniale productie,"Infrastructuuraanschaf, toegang en gemeenschapspot",concept-v22,§19.2
WK-11,11,De wet op geautomatiseerde exploitatie,"Deep space, populatie, laagdecks en gemeenschapspot",concept-v22,§19.2

id,naam,focus_archetype,versneller_1,versneller_2,status
MI-het-ganymedes-akkoord,Het Ganymedes-Akkoord,Geld — Econoom,Exportcontract — 4 geld: ontvang direct 3 materialen,Investeringsfonds — 5 geld: +2 geldontwikkelingstokens,concept-v22
MI-het-congres-van-europa,Het Congres van Europa,Invloed — Institutionalist / Diplomaat,Lobbyist — 4 geld: +1 invloed én +1 invloedontwikkelingstoken,Achterkamerpolitiek — 5 geld: win deze generatie alle gelijke standen bij de factieresolutie,concept-v22
MI-de-grote-rekrutering,De Grote Rekrutering,"Ontwikkelingskaarten — archetype vervalt (Opportunist geschrapt, §17)","Headhunter — 4 geld: reserveer 1 kaart uit de rij; alleen jij mag deze kopen tot einde generatie, met 2 geld korting",Talentscout — 3 geld: bekijk de bovenste 3 kaarten van de ontwikkelingsstapel en leg ze terug in zelfgekozen volgorde,concept-v22
```
