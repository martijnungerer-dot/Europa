# 11. Deep Space

**GEWIJZIGD (31-10 t/m 9-11-2026):** *Deze paragraaf is herschreven voor de nieuwe beurtstructuur en het systeem van vloten (voorstel en onderbouwing: `ontwerp/voorstel-beurtstructuur-en-vloten.md` en `ontwerp/aanpassingen-kaarten-vloten.md`). Vervallen zijn: schepen met slagkracht 3 en hits, de vlootcapaciteit van 1–5 schepen op het D-spoor, Reach via D alleen, Movement 2 per schip, bewegen als hoofdactie, het vrije combatvenster en het verdwijnen van hemellichamen in laag 1. In de plaats komen: de Dokring, schepen met aanval en verdediging, vloten van maximaal 3 schepen, het aantal vloten via I + D, snelheid per vloot, de gridactie, het nieuwe gevecht en de Safe Haven.*

Deep Space combineert drie strategische lagen: **vlootbeheer** (hoeveel vloten en welke schepen), **routing via hyperlanes** (waar kun je langs) en **Reach** (in welke laag je mag komen). Alle vloten staan **open zichtbaar** op het bord. Gevechten worden direct in de biedfase afgehandeld; een hemellichaam geeft een bonus zodra je er aankomt, en in de statusfase VP aan wie het bezet houdt.

## Het grid

**GEWIJZIGD (15-12-2026, Martijn via chat):** *het grid is drie vakjes breed en de lagen liggen boven elkaar, elk met een eigen aantal rijen. Eerder was elke laag één rij naast elkaar, met N + 2 en N + 5 vakjes. Het aantal vakjes hangt niet meer van het aantal spelers af; het maximale aantal hemellichamen per laag wel.*

Het grid is **drie vakjes breed en zes rijen diep**. De drie **lagen** liggen boven elkaar, gezien vanaf Europa:

| **Laag** | **Rijen × vakjes** | **Hemellichamen** | **Karakter** |
|---|---|---|---|
| **Laag 1 — De Dokring** | 1 × 3 = 3 | 3, gelegd bij de opzet; ze blijven het hele spel liggen | Neutraal: geen gevechten, geen blokkades. Vloten van alle spelers mogen samen op één vak staan. Wie in een generatie het eerst aankomt, krijgt de bonus. |
| **Laag 2 — Strategische Zone** | 2 × 3 = 6 | max N + 2, hooguit 6 (worden ontdekt) | Vloten van verschillende spelers kunnen niet samen op één vak staan. |
| **Laag 3 — De Wilde Grens** | 3 × 3 = 9 | max N + 5, hooguit 9 (worden ontdekt) | Grootste beloningen, chokepoints, hoog risico. |

N = aantal spelers. Het grid heeft **altijd 3 + 6 + 9 = 18 vakjes**, bij elk aantal spelers. De Dokring ligt het dichtst bij Europa; daarboven liggen de twee rijen van laag 2 en daarboven de drie rijen van laag 3. Wie naar de achterste rij van laag 3 wil, moet dus door alle rijen heen.

**Niet elk vakje krijgt een hemellichaam.** Het maximum per laag hangt af van het aantal spelers: bij 3 spelers liggen er tegelijk hooguit 5 hemellichamen in laag 2 en 8 in laag 3, bij 4 spelers 6 en 9 (het hele grid). TESTBASELINE (15-12-2026) — Ligt het maximum van een laag er al, dan kan in die laag niet meer worden ontdekt. Hemellichamen en Safe Havens in laag 2 en 3 blijven namelijk liggen (zie Claimen, bezet houden en opbrengst, en Safe Havens). Safe Havens tellen mee voor het maximum.

**De Dokring.** De Dokring heeft een eigen deck van 5 kaarten. Bij de opzet worden er 3 getrokken en op de drie vakjes gelegd; zij blijven het hele spel liggen. Zo start elk spel een beetje anders, maar biedt het wel houvast. Een Safe Haven kan onder de drie zijn, maar hoeft niet (zie Safe Haven).

**Geen basis meer.** GEWIJZIGD (2-1-2027, Martijn via chat). Schepen wachten nergens: een nieuw schip ligt meteen in de Dokring, op een vakje naar keuze. Waar een kaart "naar de basis" zei, staat nu "naar de Dokring". *Eerder had elke familie een basis naast het grid, waaruit een vloot eerst naar de Dokring werd gelanceerd.*

## Reach — tot welke laag je komt

- Reach bepaalt de hoogste laag waarin een vloot mag bewegen, eindigen of vechten. Reach 2 geeft toegang tot beide rijen van laag 2, Reach 3 tot alle drie de rijen van laag 3.
- **Reach is geen beweging.** Reach zegt in welke laag een vloot mag komen; de snelheid zegt hoeveel stappen zij per beweging zet. Een laag heeft meerdere rijen, dus een vloot met snelheid 1 heeft meerdere bewegingen nodig om door een laag heen te komen.
- **Reach 1** vanaf de start; **Reach 2 bij T ≥ 3 én D ≥ 2**; **Reach 3 bij T ≥ 6 én D ≥ 4**. Drempels gelden zodra de sporen ze halen. Lagere lagen blijven toegankelijk.

## Schepen en vloten

**Schepen.** Elk schip heeft een **aanval** en een **verdediging**, genoteerd als aanval-verdediging.

| Schip | Aanval-verdediging | Eis | Prijs op de Scheepswerf |
|---|---|---|---|
| Aanvaller | **2-1** | geen | 2 geld + 1 materiaal |
| Verdediger | **1-2** | geen | 2 geld + 1 materiaal |
| Elite | **2-3** | D ≥ 3 | 4 geld + 1 materiaal |

GEWIJZIGD (2-1-2027, Martijn via keuzekaart): de elite is een 2-3 en vraagt D ≥ 3. *Eerder een 2-2 zonder eis.* De eis geldt bij elke aankoop, ook in de Vashti Fabriek en bij Het Eerste Konvooi (uitwerking van Claude). Zakt je D later, dan houd je het schip. Een schip dat een kaart je geeft, heeft deze eis niet. TESTBASELINE.

Bijzondere schepen (zoals 3-1, 1-3, 2-2 en de brute schepen **4-3** en **3-4**) komen alleen via kaarten. De brute schepen zijn alleen via de ontwikkelingslijn te krijgen (prijsband 11–13, §14). Schepen kosten geen onderhoud.

**Vloten.** Schepen staan altijd in een **vloot** van maximaal **3 schepen**.

**Aantal vloten.** Het aantal vloten dat een familie mag hebben, hangt aan **I én D**:

| Vloot | Voorwaarde |
|---|---|
| 1 | vanaf de start |
| 2 | I ≥ 3 én D ≥ 2 |
| 3 | I ≥ 6 én D ≥ 4 |
| 4 | I ≥ 8 én D ≥ 7 |
| 5 | I ≥ 10 én D ≥ 10 |

Het absolute maximum is 5 vloten (15 schepen), ook met tijdelijke effecten. D alleen geeft geen Reach en geen vloten; de overige D-niveaus zijn stille stappen die kaarten en tegels als voorwaarde kunnen gebruiken.

**Boven de vlootlimiet.** GEWIJZIGD (2-1-2027, Martijn via chat). Heb je meer vloten dan je mag hebben, ook in de Dokring, dan vernietig je meteen schepen naar keuze tot het klopt. Vloten op hetzelfde vakje van de Dokring voeg je eerst samen, als dat past. Dat vernietigen duur is, is de bedoeling. Kopen boven je limiet kan niet. Alleen een kaart of tegel die zelf zegt dat een vloot boven de limiet mag (Kapitein Voss, Verkenner Solveig, het Diepteboorstation), breekt deze regel. Zolang je erboven zit, vorm je geen nieuwe vloot. *Eerder gingen schepen zonder plaats naar de Scheepswerf, waar je ze later gratis terughaalde.*

**Techs en upgrades.** Een schip draagt **hooguit 1 technologiefiche**; een vloot dus hooguit 3. Techs blijven eenmalig (§10). In plaats van een tech kan een schip een verdedigingswerk meenemen (zie Verdedigingswerk). Upgrades gelden voor **elke vloot als geheel**, of die nu 1, 2 of 3 schepen heeft: "+1 aanval" geeft de vloot één keer +1. Een verdedigingsbonus voor een vloot werkt als **"de vloot negeert X schade per gevechtsronde"**. Verstevigde Romp laat altijd minstens 1 schade door als de tegenstander schade doet; reken die upgrade eerst, daarna pas andere effecten die schade negeren (GEWIJZIGD 27-12-2026, Martijn via chat; de volgorde is een uitwerking van Claude).

## De gridactie

In elke beurt doet een speler naast zijn hoofdactie **één gridactie** (§6). De gridactie is niet verplicht. De speler kiest of hij eerst de hoofdactie of eerst de gridactie doet. Een gridactie is één van de volgende:

- **Vliegen:** verplaats één vloot tot haar snelheid in stappen.
- **Nog een bonus pakken waar je al ligt:** kies nog een bonus op een hemellichaam in laag 2 of 3 waar je al een schip hebt (zie Een bonus kiezen). Dit heet activeren. GEWIJZIGD (31-12-2026, Martijn via chat).
- **Schepen kopen:** koop bij de Scheepswerf tot 3 schepen voor één vloot (§9), en eventueel verdedigingswerken (zie Verdedigingswerk). De schepen komen altijd in de **Dokring**, ongeacht Reach, op een vakje naar keuze of in een eigen vloot daar. Kopen is geen aankomen: je krijgt er geen bonus voor. Er is geen limiet per biedfase.

**Vaste volgorde.** TOEGEVOEGD (2-1-2027, Martijn via chat). Elke gridactie gaat zo:

1. **Kies één ding:** vliegen, nog een bonus pakken waar je al ligt, of schepen kopen.
2. **Vlieg.** Onderweg mag je schepen achterlaten en oppikken.
3. **Stop en kijk.** Leeg vakje: ontdek een kaart. Vijand: gevecht.
4. **Krijg wat er ligt:** één bonus, of de extra hoofdactie van een Safe Haven.
5. **Klaar.**

GEWIJZIGD (28-12-2026, Martijn via de keuzepagina): *"Vloot wisselen" is geen gridactie meer. Schepen gaan nu van vloot naar vloot door te bewegen (zie Schepen achterlaten en oppikken).*

**Eigen vloten op één vak.** In laag 2 en 3 zijn je schepen op één vakje altijd samen **één vloot** van hooguit 3. In de Dokring mogen eigen vloten ook los naast elkaar staan.

## Snelheid en bewegen

- **Snelheid geldt per vloot. De basissnelheid is 1.** Snelheidsupgrades (Snelle Reactieprotocollen, InterJovian level 1 tot en met 3) geven elk +1 voor al je vloten en stapelen: met alle drie is de snelheid maximaal 4. Tijdelijke bonussen (bijvoorbeeld de Prospecteerders) komen daar bovenop.
- Een vloot beweegt via actieve hyperlanes. Elk vakje heeft maximaal **8 verbindingen**: links, rechts, boven, onder en de vier diagonalen. Dat geldt binnen een laag en over de grens tussen twee lagen: de bovenste rij van een laag grenst aan de onderste rij van de volgende.
- Elke hemellichaamkaart toont welke hyperlanes actief zijn: **Dokring altijd alle 8**, **laag 2: 5–8**, **laag 3: 1–8**. Twee vakjes zijn alleen verbonden als **beide kaarten** een aansluitende hyperlane tonen. **Lege vakjes** hebben alle 8 open: je mag erdoorheen vliegen.
- **Eigen vloten en fiches houden je niet tegen.** Je vliegt langs je eigen vloten en langs een hemellichaam waar alleen een fiche of verdedigingswerk van een ander ligt. Eindig je bij een verdedigingswerk van een ander, dan vecht je wel (zie Verdedigingswerk).
- **Alleen waar je eindigt, gebeurt iets.** Vlieg je langs een hemellichaam, dan krijg je geen bonus. Vlieg je langs een Safe Haven, dan krijg je geen extra hoofdactie. Vlieg je langs een leeg vakje, dan ontdek je niets.
- **Geen vloot op een leeg vakje.** GEWIJZIGD (27-12-2026, Martijn via chat): *eerder mocht een vloot op een leeg vakje eindigen en daar blijven staan.* Je beweging mag alleen op een leeg vakje eindigen als je daar een kaart ontdekt. Is het maximum van de laag bereikt of het laagdeck leeg, dan vlieg je er alleen doorheen.
- **Ontdekken:** eindigt je beweging op een leeg vakje, dan trek je als onderdeel van dezelfde gridactie de bovenste kaart van het laagdeck van die rij en leg je haar daar. Je vloot is direct aanwezig en je kiest er als eerste een bonus.
- **Non-kaart getrokken.** GEWIJZIGD (27-12-2026, Martijn via chat): *eerder bleef de vloot op het lege vakje staan.* Handel eerst de non-kaart af. Daarna gaat je vloot meteen naar een **aangrenzend vakje met een hemellichaam** naar keuze: terug of juist verder. Ligt daar een vloot van een ander, dan volgt een gevecht. De uitwerking hieronder is van Claude. TESTBASELINE.
  - Deze stap is gratis en kan ook als je snelheid op is. Hyperlanes en Reach gelden gewoon, en een vakje met een eigen vloot mag als jullie samen hooguit 3 schepen zijn. Daarna is de beweging voorbij.
  - Een vakje in de **Dokring** en een **Safe Haven** tellen mee. Daar wordt niet gevochten. Een Safe Haven geeft de extra hoofdactie en een hemellichaam een bonus, behalve als je beweging daar begon.
  - Ligt er een **piratenschip** op het hemellichaam, dan vecht je daartegen.
  - Is er geen vakje waar je heen kunt, dan gaat de vloot terug naar waar haar beweging begon.
  - Legt een vallend personage intussen een kaart op het vakje, dan blijft je vloot daar.
- **Piratenschip op een leeg vakje.** Een piratenschip mag er wel liggen (Bijlage C), en je mag er eindigen om het aan te vallen. Win je en blijf je, dan ontdek je er een kaart. Kan dat niet, dan gaat je vloot door zoals bij een non-kaart.
- **Blokkades:** een vak met vijandelijke schepen kan niet worden gepasseerd, behalve in de Dokring, op een Safe Haven en met effecten zoals de Whisperdrive. Je mag er wel je beweging eindigen om aan te vallen.

## Schepen achterlaten en oppikken

**GEWIJZIGD (28-12-2026, Martijn via de keuzepagina):** *eerder kon je alleen schepen ruilen tussen twee vloten naast elkaar, als aparte gridactie.* TESTBASELINE.

Tijdens een beweging mag je op elk vakje waar je vloot komt, ook waar ze vertrekt:

- **Schepen achterlaten.** Ze vormen daar een eigen vloot. Dat mag op meer dan één vakje, zodat uit één vloot meer vloten ontstaan.
- **Eigen schepen oppikken.** Ze gaan bij de vloot en vliegen mee met de **stappen die de bewegende vloot nog over heeft**. Dat mag ook op meer dan één vakje, zodat drie vloten er één kunnen worden.

Daarbij geldt:

- **Hooguit 3 schepen.** Een vloot vliegt nooit met meer dan 3 schepen, en je mag alleen bij een eigen vloot eindigen als jullie samen hooguit 3 schepen zijn. In de Dokring mag je er wel los naast gaan staan.
- **Je vlootlimiet blijft gelden.** Stopt je beweging, ook voor een gevecht, dan heb je niet meer vloten dan je mag hebben. Lig je er met een kaart al boven, dan mogen het er niet meer worden.

De uitwerking hieronder is van Claude:

- Op een leeg vakje, of in laag 2 of 3 op een vakje met een vloot of verdedigingswerk van een ander, kun je niets achterlaten. Op een Safe Haven kan het wel.
- Schepen die je onderweg op een Safe Haven achterlaat, geven geen extra hoofdactie. Alleen de vloot die er haar beweging eindigt, doet dat.
- Er vliegt altijd minstens één schip van de bewegende vloot zelf verder. Je kunt de stappen dus niet doorgeven aan een andere vloot.
- Schade, technologiefiches en meegenomen verdedigingswerken blijven bij hun schip. Alleen een schip dat bij het begin van de beweging vertrekt, kan zijn technologiefiche ervoor inzetten.
- Win je een gevecht en reis je door, dan mag je op dat vakje ook schepen achterlaten.

**Voorbeeld.** Een vloot van 3 schepen met snelheid 2 vliegt van de Dokring naar laag 2. Op het eerste hemellichaam laat zij 1 schip achter, met de andere 2 vliegt zij door naar het volgende. Dat zijn nu twee vloten, dus dit kan vanaf I ≥ 3 en D ≥ 2.

## Gevechten

Een gevecht ontstaat **direct in de biedfase** zodra een vloot haar beweging eindigt op een vak in laag 2 of 3 waar een vloot van een andere speler staat. De bewegende vloot is de **aanvaller**. In de Dokring en op een Safe Haven wordt niet gevochten.

**Per gevechtsronde:**

1. **Inzetten.** GEWIJZIGD (2-1-2027, Martijn via chat). Alles wat je wilt inzetten, doe je op dit ene moment: invloedskaarten, technologiefiches en personages. Dat gaat om en om, één ding tegelijk en open, de aanvaller eerst, tot beide spelers na elkaar passen. Er is geen maximum. Alleen een kaart die zelf een ander moment noemt, zoals Veteraan Kade, houdt dat moment. *Eerder gold dit alleen voor invloedskaarten.*
2. Beide kanten tellen hun **aanval** op, inclusief upgrades en techs.
3. **Beide kanten doen tegelijk schade** gelijk aan hun totale aanval.
4. **De ontvanger verdeelt** de schade over zijn eigen schepen, tenzij een kaart of effect dat expliciet doorbreekt. **Geen overkill:** een schip krijgt geen schade meer zodra het genoeg heeft om te sneuvelen; de rest moet naar een ander schip, zolang er schepen zijn. De ontvanger kiest de volgorde. Schade die niemand meer kan krijgen, verdwijnt.
5. **Aan het einde van de ronde** sneuvelt elk schip met schade gelijk aan of hoger dan zijn **verdediging**.
6. Krijgt niemand schade, dan stopt het gevecht (zie hieronder). **Doodt de aanvaller geen enkel schip, dan trekt hij terug.** Anders zegt eerst de aanvaller of hij terugtrekt; **trekt hij terug, dan eindigt het gevecht** en blijft de verdediger staan. Blijft de aanvaller, dan zegt de verdediger of hij terugtrekt. Trekt niemand terug, dan volgt een nieuwe ronde.

**Niemand raakt iemand.** GEWIJZIGD (2-1-2027, Martijn via chat). Krijgt in een gevechtsronde geen enkel schip schade, dan houdt de verdediger stand en trekt de aanvaller terug volgens de gewone regels (zie Terugtocht), ook als iemand Afgesneden vluchtroute speelde. Is er geen weg terug, dan gaat hij naar de **dichtstbijzijnde open tegel**, en anders naar de Dokring. Anders zou het gevecht nooit stoppen.

- Een open tegel is een vakje met een kaart, dichter bij de Dokring, zonder vloot of verdedigingswerk van een ander en met plaats voor je schepen. Tel de vakjes; hyperlanes en snelheid doen er hier niet toe. Zijn er meer even dichtbij, dan kies je. (Uitwerking van Claude, goedgekeurd door Martijn op 2-1-2027.)
- Dit is geen aankomst: je krijgt geen bonus en geen extra hoofdactie. Schade uit eerdere rondes blijft liggen.

*Eerder ging de aanvaller terug naar het vakje waar hij vandaan kwam, of naar zijn basis (27-12-2026).*

Het gevecht eindigt als een kant geen schepen meer heeft of terugtrekt. **Sneuvelen beide vloten in dezelfde ronde, dan blijft het vak leeg** en heeft niemand er een claimpositie. Streefdoel: een gevecht duurt hooguit 2 rondes. TESTBASELINE — of dat lukt, moet uit playtesting blijken.

**Wie vecht mee.** GEWIJZIGD (28-12-2026, Martijn via de keuzepagina). Alleen de twee vloten op het vakje vechten, met een verdedigingswerk dat er staat. Een schip op een ander vakje vecht niet mee, tenzij een technologie, invloedskaart, ontwikkelingskaart of ander effect dat zegt.

**Een schip erbij tijdens het gevecht.** GEWIJZIGD (28-12-2026, Martijn via de keuzepagina). Voegt een effect tijdens een gevecht een schip toe, dan mag je vloot zolang het gevecht duurt groter zijn dan 3 schepen, tenzij het effect zelf plaats in de vloot vraagt (Dronehangar). Heb je na het gevecht nog meer dan 3 schepen, dan gaan er schepen naar jouw keuze kapot tot je er 3 hebt. Alleen een effect dat een schip laat bewegen, kan dat voorkomen; een gewone beweging of terugtocht niet.

**Voorbeeld.** De aanvaller heeft 2-1 en 2-3 (aanval 4); de verdediger heeft twee keer 1-2 (aanval 2). De verdediger krijgt 4 schade: beide 1-2's sneuvelen (2 + 2). De aanvaller krijgt 2 schade en legt die allebei op de 2-3: die overleeft met 2 schade. De aanvaller wint en verliest geen schip.

**Doorbraak:** wint de aanvaller, dan mag hij na afhandeling van een eventuele terugtochtcascade met de resterende stappen van dezelfde beweging doorreizen of blijven. Eindigt zijn beweging op een hemellichaam, dan kiest hij daar meteen een bonus; de inname volgt in de statusfase.

**Dodelijkheid.** Met alleen basisschepen is een gevecht hard en meestal na één ronde beslist. Dat is bedoeld; kaarten, techs en upgrades maken het werkbaarder.

## Terugtocht en nieuwe conflicten

**GEWIJZIGD (15 en 16-12-2026, Martijn via chat):** *terugtrekken volgt beweging, niet Reach, en gaat alleen via ontdekte vakjes. Eerder ging een terugtrekkende vloot naar een vak naar keuze in de direct lagere laag (besluit 14-12-2026); dat vervalt. Ook de versie van 15-12-2026 (altijd één stap, hyperlanes niet nodig) vervalt.*

BEVESTIGD (2-1-2027, Martijn via chat): aanvaller en verdediger volgen dezelfde regel. Ze gaan rij voor rij terug richting de Dokring, zo ver als hun snelheid toelaat. Zijn de stappen op, dan kunnen ze niet verder vluchten. Opzij of verder van de Dokring kan niet. Terug naar het vakje waar je vandaan kwam mag dus, als dat dichter bij de Dokring ligt.

De overlevende schepen van een terugtrekkende vloot blijven als vloot bijeen, tenzij een effect splitsing toestaat. Terugtrekken kost geen extra schip; schade die al op de schepen ligt, blijft liggen.

**Hoe ver.** De vloot trekt terug met **hooguit haar snelheid** in stappen. Elke stap gaat naar een aangrenzend vak in de **rij eronder**, de richting van de Dokring (recht of diagonaal). Dat vak kan in dezelfde laag liggen of in de laag eronder; vanaf de onderste rij van laag 2 komt de vloot in de Dokring. De terugtrekkende speler kiest de route en waar hij stopt. Hij mag bij een eigen vloot stoppen als zij samen hooguit 3 schepen zijn; onderweg achterlaten of oppikken kan niet.

**Alleen via ontdekte vakjes.** Elk vak op de route moet een kaart hebben, en elke stap volgt een actieve hyperlane tussen beide kaarten, zoals bij gewoon bewegen. Een leeg vakje is geen weg terug, ook al staan daar alle 8 hyperlanes open. De Dokring heeft altijd kaarten met alle 8 hyperlanes open.

**Geen weg terug: doorvechten.** Is er geen ontdekt vak in de rij eronder via een actieve hyperlane bereikbaar, dan kan de vloot niet terugtrekken en gaat het gevecht door. Dat geldt ook als de aanvaller geen schip heeft gedood en dus terug zou moeten trekken (stap 6). Krijgt daarbij niemand schade, dan stopt het gevecht (zie Gevechten, Niemand raakt iemand).

**Terugtrekken op een vijand.** Een vak met een vloot van een andere speler in laag 2 of 3 kan niet worden gepasseerd (blokkade). Eindigt de terugtocht daar, dan begint onmiddellijk een nieuw gevecht. De terugtrekkende vloot is aanvaller, de aanwezige vloot verdediger. In dat gevecht mag de vloot alleen verder terugtrekken met de **stappen die nog over zijn** van haar snelheid. Zijn die op, dan kan zij niet meer terugtrekken en wordt er gevochten **tot een kant geen schepen meer heeft**. De cascade eindigt uiterlijk in de Dokring, waar niet wordt gevochten. Daarna wordt de oorspronkelijke actie hervat.

## Schade en herstel

- Schade blijft op een schip liggen tot de volgende generatie en verdwijnt in statusfase stap 9. Schade wordt bijgehouden met **schademarkers** naast of onder het beschadigde schip, zodat zichtbaar blijft welk schip schade heeft, ook bij bewegen, achterlaten en oppikken.
- **Herstel in de Dokring:** GEWIJZIGD (2-1-2027, Martijn via chat). Al je beschadigde schepen die aan het begin van je beurt in de Dokring liggen, zijn meteen volledig hersteld. Dit kost niets. *Eerder herstelde een vloot in de basis één schip per beurt, en een schip op de Scheepswerf na één beurt.*
- Techs en ontwikkelingskaarten kunnen ook herstel geven.

## Ketens als ontwerprichtlijn

Een actie kan via volledig afgehandelde effecten en expliciete triggers vervolgacties openen. Kosten, voorwaarden en bestaande gebruiksrechten blijven gelden, tenzij een kaart ze doorbreekt. Ketens hoeven niet kort te zijn; meet eerst de investering, interactie, beurtduur en mogelijke herhaling. Voeg alleen een rem toe voor een concreet vastgesteld probleem. Militaire personen en tactische kaartconcepten staan in Bijlage D.

## Een bonus kiezen

**NIEUW (31-12-2026, Martijn via chat):** *eerder kreeg je bij een inname in de statusfase alles wat links op de kaart staat, en opnieuw geld in elke generatie dat je het hemellichaam bezet hield. Nu kies je bij aankomst één bonus. De bedragen en de uitwerking zijn een voorstel van Claude, akkoord van Martijn.* TESTBASELINE.

Links op een hemellichaamkaart staan **één tot drie bonussen**. Onder op de kaarten van laag 3 staat ook een **onderste balk**.

- **Aankomen.** Eindigt je beweging op een hemellichaam, dan kies je **meteen, in je eigen beurt**, één bonus waar nog geen fiche op ligt. Je krijgt hem direct en legt er een **neutraal fiche** op. In laag 2 en 3 is die bonus daarna voor iedereen op, voor de rest van het spel.
- **Nog een bonus pakken waar je al ligt (activeren).** Heb je in laag 2 of 3 al een schip op een hemellichaam, dan mag je als **gridactie** nog een bonus kiezen die vrij is. Er is geen maximum per familie: elke bonus kost je een gridactie.
- **Twee dezelfde bonussen** zijn twee aparte bonussen, elk met een eigen fiche.
- **Alles op.** Zijn alle bonussen gebruikt, dan geeft aankomen of activeren niets. Het hemellichaam geeft nog wel VP aan wie het bezet houdt.
- **In de Dokring** komen de bonussen **elke generatie terug**: haal de fiches daar in stap 9 weg. Alleen de eerste familie die er in een generatie aankomt, krijgt de bonus. Activeren kan er niet. Een vloot die er al ligt, moet eerst weg en opnieuw aankomen. De bonus is een **claim** voor kaarten, tegels en wetten die over een claim spreken.

**Wat telt als aankomen?**

| **Situatie** | **Bonus?** |
|---|---|
| Je ontdekt het hemellichaam | Ja, je kiest als eerste |
| Je wint er als aanvaller en blijft | Ja, na het gevecht |
| Je wint en reist door | Alleen waar je beweging eindigt |
| Je verslaat er een piratenschip en blijft | Ja |
| Er staat een verdedigingswerk van een ander | Pas als het kapot is en jij er nog ligt |
| Je wint er als verdediger | Nee; activeren mag later wel |
| Je trekt terug of wordt teruggestuurd, ook naar een hemellichaam | Nee |
| Je laat er onderweg schepen achter | Nee; activeren mag later wel |
| Je schip komt er via Kapitein Voss, Verkenner Solveig of het Diepteboorstation | Ja |
| Je beweging eindigt waar ze begon | Nee |
| Je koopt schepen, die in de Dokring komen | Nee, kopen is geen aankomen. Vliegt zo'n schip later naar een ander vakje in de Dokring, dan wel |

Wie na zijn keuze wordt weggejaagd, houdt de bonus.

**De onderste balk** is een extra bonus die **één keer per spel** uitkeert, in statusfase stap 4. Hij gaat naar de familie die er dan met een **schip** ligt, ook als dat niet de familie is die er het eerst was. Alleen een familiefiche is niet genoeg. Leg daarna een neutraal fiche op de balk: hij is op. Staat er dat je deze statusfase 1 infrastructuurtegel mag kopen (Diepkern Sponde en Moederader Megaclite), dan komt die aankoop **boven op** het maximum van 2 tegels per generatie (§5, stap 7a). Je betaalt gewoon de prijs.

## Claimen, bezet houden en opbrengst

**GEWIJZIGD (20-12-2026, Martijn via chat):** *hemellichamen in laag 2 en 3 verdwijnen niet meer na een claim, maar blijven liggen en leveren VP op zolang je ze bezet houdt (tot 31-12-2026 ook geld). Eerder verdween een geclaimd hemellichaam, werd het vakje weer leeg en keerde de claimende vloot terug naar de basis. Onderbouwing: `ontwerp/voorstel-hemellichamen-bezet-houden.md` (keuzes K1 tot K5, alle A).* TESTBASELINE.

- **Familiefiche.** GEWIJZIGD (27-12-2026, Martijn via chat): *eerder hield je een hemellichaam alleen bezet zolang je vloot er lag.* Een fiche in jouw familiekleur in het midden van een hemellichaam in laag 2 of 3 betekent dat jij het bezet houdt. Er ligt hooguit één familiefiche in het midden. Fiches aan de rand tellen niet als bezet; ze onthouden alleen wie de VP al kreeg. Waar de regels en kaarten zeggen dat je familiefiche er ligt, gaat het om het midden. Fiches zijn niet schaars. TESTBASELINE.
- **Inname.** Ligt in statusfase stap 4 jouw vloot op een hemellichaam in laag 2 of 3 waar jouw fiche nog niet ligt, dan neem je het in. Je krijgt de VP op de kaart; de pot krijgt de potwaarde (rechts op de kaart: geld of materialen). Leg je fiche in het midden; ligt daar een fiche van een ander, dan schuift dat naar de rand van de kaart. Een inname is een **claim** voor kaarten, tegels en wetten die over een claim spreken.
- **VP bij inname, één keer per speler per kaart.** Bevestigd op 28-12-2026 (Martijn via de keuzepagina). Neem je een hemellichaam terug dat eerder van jou was, dan krijg je niet opnieuw de VP op de kaart. Houd je het daarna vast, dan krijg je wel weer elke generatie de VP voor bezit. Zo onthoud je dat: ligt jouw fiche bij je inname aan de rand, dan schuif je het terug naar het midden en krijg je geen VP. Een aparte marker is niet nodig. GEWIJZIGD (28-12-2026, Martijn via de keuzepagina): *eerder ging een verdrongen fiche terug naar de eigenaar.* TESTBASELINE.
- **Bezet houden.** Je fiche blijft liggen tot een ander het hemellichaam inneemt of het wordt bedekt. Je vloot hoeft er niet te blijven: vertrekt of sneuvelt zij, dan houd je het hemellichaam nog steeds bezet. Een fiche blokkeert niemand en verdedigt niet; een ander kan een onbewaakt hemellichaam dus zonder gevecht innemen, tenzij er een verdedigingswerk staat (zie Verdedigingswerk).
- **VP voor bezit.** GEWIJZIGD (31-12-2026, Martijn via chat): *eerder 2 geld in laag 2 en 4 geld in laag 3, plus de VP op de kaart.* Ligt jouw fiche er in stap 4 al en neemt niemand anders het hemellichaam in, dan krijg je de **VP per generatie die op de kaart staat: 1, 2 of 3**. Je krijgt geen geld. De pot krijgt **1 geld**. Dit is geen claim. Elk hemellichaam geeft zo per generatie aan hooguit één familie VP. Ook de vier kaarten zonder VP bij de eerste inname geven VP voor bezit. Dat het per kaart verschilt, is van Martijn; de verdeling is van Claude. TESTBASELINE.

  | **VP per generatie** | **Hemellichamen** |
  |---|---|
  | **3** | Handelsboei Himalia (laag 2), Stormoog Autonoe (laag 3) |
  | **2** | Kristalveld Carme, Zoutmeer Pasiphae, IJsvlok Kale (laag 2), Diepkern Sponde, IJsreus Kore (laag 3) |
  | **1** | de andere 13 |

- **Piratenschip.** Zolang er een piratenschip op het hemellichaam ligt, keert het aan niemand uit: geen VP, geen onderste balk en niets voor de pot. Het fiche blijft liggen (Bijlage C).
- **Vloten blijven staan.** GEWIJZIGD (21-12-2026, Martijn via chat): *eerder keerden alle vloten in stap 9 terug naar de basis.* Vloten blijven aan het einde van de generatie staan waar ze zijn, ook op Safe Havens. In stap 9 mag elke speler elk van zijn vloten gratis naar een vakje in de Dokring naar keuze halen, zonder bonus (GEWIJZIGD 2-1-2027, Martijn via chat; *eerder naar de basis*). Een vloot die in de Dokring ligt, hoeft nergens heen (GEWIJZIGD (31-12-2026, Martijn via chat); *eerder keerde een vloot die daar claimde verplicht terug*). TESTBASELINE.
- **In de Dokring** kun je niets innemen of bezet houden: daar krijgt alleen de eerste die in een generatie aankomt een bonus (zie Een bonus kiezen). GEWIJZIGD (31-12-2026, Martijn via chat): *eerder claimde wie er het eerst lag pas in stap 4, en keerde die vloot terug naar de basis.*
- **Het grid loopt vol.** Omdat hemellichamen blijven liggen, wordt het maximum per laag (N + 2 en N + 5) in de loop van het spel bereikt; daarna kan in die laag niet meer worden ontdekt. Met minder dan 4 spelers blijft er dan in elke laag minstens één leeg vakje over, waar je alleen doorheen kunt vliegen; een vloot met snelheid 1 komt er dus niet langs. Het spel verschuift zo van verkennen naar veroveren. Een kaart die een route afsluit, blijft dat doen.
- Hemellichamen zijn de **primaire bron van persoonlijk inkomen en ontwikkelingstokens** (alle sporen behalve populatie).
- **Alleen aanwezigheid** telt: het aantal schepen heeft geen invloed op de bonus of de VP.

## Verdedigingswerk

**NIEUW (28-12-2026, Martijn via chat):** *een verdedigingswerk bewaakt een hemellichaam, ook als je vloot weg is. Van Martijn: het is een 1-3 die je plaatst, geen vloot; een schip neemt het mee in plaats van een tech; je koopt het op de Scheepswerf voor iets minder dan een schip. De precieze prijs en de verdere uitwerking zijn van Claude.* TESTBASELINE.

Een verdedigingswerk is een fiche met **1 aanval en 3 verdediging**. Het is geen vloot en geen schip.

- **Voorwaarde.** Je kunt pas een verdedigingswerk kopen als je de upgrade **Railgun-sloten** hebt (Engineering Bay, §10). Dat er een upgrade voor nodig is, is van Martijn (28-12-2026). Voor direct plaatsen is de upgrade niet nodig.
- **Kopen.** Op de Scheepswerf, voor **1 geld + 1 materiaal** per stuk (een schip kost minstens 2 geld + 1 materiaal). Dat doe je in de gridactie Schepen kopen, met of zonder nieuw schip erbij. Een gekocht verdedigingswerk leg je op een schip in de Dokring, of het ligt gesloten op je familiebord tot je dat doet, zoals een technologiefiche (§10). Het telt niet mee voor de 3 schepen per gridactie.
- **Meenemen.** Een schip draagt het **in plaats van een technologiefiche** (§10): een schip draagt één tech óf één verdedigingswerk, en ongebruikt blijft het op het schip liggen. Onderweg doet het niets. Sneuvelt het schip, dan ben je het kwijt.
- **Direct plaatsen.** Een wet, missie of kaart kan een verdedigingswerk ook meteen op een hemellichaam zetten, zonder schip, als dat er staat. Dat doet de wet Menselijke arbeid voorop, links (§19). De andere regels hier blijven gelden.
- **Plaatsen.** Je zet het neer op het hemellichaam in laag 2 of 3 waar het schip ligt: bij je inname in statusfase stap 4, of later in je beurt als jouw familiefiche er al ligt. Dat is gratis. Het schip kan daarna weer een tech dragen. Hooguit één per hemellichaam en twee geplaatst per familie. Niet in de Dokring en niet op een Safe Haven.
- **Vechten.** Eindigt een vloot van een ander haar beweging daar, dan volgt een gevecht volgens de gewone regels (zie Gevechten), ook als jouw vloot er niet ligt. Het verdedigingswerk doet 1 schade en gaat kapot bij 3 schade. Voor de aanvaller telt het als een schip dat hij kan doden. Een ander kan het hemellichaam pas innemen als het verdedigingswerk kapot is.
- **Samen met je vloot.** Ligt je vloot er ook, dan vechten ze samen en verdeel jij de schade over beide. Wat je vloot negeert, zoals met Verstevigde Romp, telt alleen voor haar eigen deel van de schade. Trekt je vloot terug, dan vecht het verdedigingswerk alleen door. Komt je vloot daarbij in een nieuw gevecht, dan speel je dat eerst uit.
- **Vast.** Eenmaal geplaatst kan het niet meer weg en niet terugtrekken. Upgrades en techs voor vloten en schepen gelden er niet voor. Het telt niet mee voor de 3 schepen in een vloot en niet voor je vlootlimiet.
- **Geen blokkade.** Anderen mogen er langs vliegen als er geen vloot ligt.
- **Niet te bedekken.** Een effect dat een kaart of piratenschip op een vakje zonder vloot legt, mag dit vakje niet kiezen.
- **Wanneer het weggaat.** Het blijft staan, ook in de volgende generaties, tot het in een gevecht kapotgaat. Dan gaat het terug naar de voorraad. Het telt niet als gesneuveld schip voor de Bergingskapitein. Schade verdwijnt in stap 9, zoals bij schepen.

## Kaarten op het grid: korte antwoorden

TOEGEVOEGD (2-1-2027, Martijn via keuzekaart). De gewone regels gelden; dit zijn de gevallen waar je over kunt twijfelen.

- **Decoy Suite.** Na het gevecht verdwijnt de schade die het schip dan te veel heeft. Het schip overleeft.
- **Korting op de Scheepswerf** geldt één keer per aankoop, niet per schip.
- **Verkenner Solveig.** Zijn de fiches RCS Stuwers op, dan komt haar schip zonder fiche.
- **Senator Voran.** Je betaalt alleen als je zelf vliegt, niet als een kaart of tegel je schip ergens neerzet.
- **Smokkelaarsloods.** De kaart draait vanzelf om zodra je vloot er zonder de kaart niet kan komen.
- **De Zwarte Kaper.** Is de getrokken kaart geen hemellichaam, dan komt het piratenschip op een vakje naar keuze in laag 2 zonder hemellichaam en zonder vloot.
- **Bergingskapitein** werkt ook na een gevecht van anderen.
- **Gemilitariseerde grens** geeft ook piratenschepen +1 aanval.
- **Slagorde** telt alleen de aanval op de schepen zelf, geen bonussen.
- **Vuur tijdens de terugtocht** gaat door schilden en Verstevigde Romp heen.
- **+1 snelheid van het afkopen.** Schepen die je afsplitst, verliezen hem. Na samenvoegen heeft de hele vloot hem.
- **Strategisch Commando** werkt niet als In de greep van Jupiter een vloot verplaatst.

## Safe Haven

Een Safe Haven is een bijzondere kaart op het grid. Elke Safe Haven-kaart heeft een eigen naam, met als ondertitel "Safe Haven".

- **Een hoofdactie in plaats van een claim.** Komt een vloot aan op een Safe Haven waar nog geen eigen vloot van die speler ligt, dan doet die speler **direct een extra hoofdactie**. De vloot moet haar beweging **elders zijn begonnen**. Een vloot die blijft liggen, krijgt in volgende beurten geen actie; om de actie opnieuw te krijgen, moet de vloot eerst weg en daarna terugkomen. Er is geen maximum per generatie. Trek je terug naar een Safe Haven, zet je er schepen neer met Havenrechten, of verplaats je ze met In de greep van Jupiter, dan krijg je geen extra hoofdactie (2-1-2027, Martijn via keuzekaart).
- **Ketens zijn toegestaan.** Levert de extra hoofdactie een extra gridactie op, dan mag die naar een volgende Safe Haven leiden.
- **Geen gevechten.** Vloten van verschillende spelers mogen er samen liggen; een vloot kan zich er verschuilen.
- **Geen blokkade.** GEWIJZIGD (27-12-2026, Martijn via chat). Vloten op een Safe Haven blokkeren niemand, zoals in de Dokring.
- **Piratenschip op een Safe Haven.** GEWIJZIGD (27-12-2026, Martijn via chat). Een piratenschip op een Safe Haven wacht daar en doet niets: vloten mogen er blijven en aankomen, er wordt niet gevochten, het blokkeert niet en de Safe Haven werkt gewoon door. *Eerder op deze dag: iedereen ging naar zijn basis en het werd een gewoon vakje.*
- **Vrijplaats voor handel.** Elke Safe Haven-kaart noemt **welke ruil** daar mag: bijvoorbeeld technologiefiches ruilen (1 tegen 1, zonder bijbetaling voor het levelverschil), resources ruilen of iets anders. Alleen **de actieve speler** mag een ruil voorstellen, met een speler wiens vloot op dezelfde Safe Haven ligt; **hooguit één bod per beurt**, en alleen de ruil die op de kaart staat. Zegt de ander nee, dan is het voorbij: je biedt die beurt niets anders aan (GEWIJZIGD 29-12-2026, Martijn via de keuzepagina). Ruilen kost geen hoofdactie of gridactie. **Beide spelers betalen** per ruil aan de gemeenschapspot: 1 geld in de Dokring, 2 in laag 2, 3 in laag 3, tenzij de kaart iets anders zegt (besluit 10-11-2026).
  - **Open bieden.** GEWIJZIGD (29-12-2026, Martijn via de keuzepagina). Jullie zien elkaars bod, maar passen het niet meer aan. Uitwerking van Claude bij invloedskaarten en bij fiches op het familiebord: jij laat zien wat je biedt, de ander laat zien wat hij teruggeeft of weigert, en daarna zeg jij ja of nee.
  - **Technologiefiches.** GEWIJZIGD (29-12-2026, Martijn via de keuzepagina). Alleen technologiefiches ruil je, geen upgrades of enginekaarten. Een fiche gaat van schip naar schip, of van familiebord naar familiebord. De schepen liggen op deze Safe Haven.
- **Laag 2 en 3:** Safe Havens zitten in de laagdecks en verschijnen gemiddeld **driekwart keer per generatie**. GEWIJZIGD (27-12-2026, Martijn via chat): *eerder verdween een Safe Haven in de generatie waarin hij was ontdekt, met verval als de tafel hem niet afkocht.* Een Safe Haven **blijft het hele spel liggen**. Er is **geen verval** en hij kan **niet worden afgekocht** (GEWIJZIGD 28-12-2026, Martijn via de keuzepagina). TESTBASELINE.
- **In de Dokring** blijft een Safe Haven ook het hele spel liggen.

## De hemellichamen-decks

Elke ontdekking (via een gridactie, een event- of een ontwikkelingskaart) trekt de bovenste kaart van het laagdeck. Decks bevatten ook non-kaarten — geen hemellichaam maar een ander effect — en Safe Havens.

TESTBASELINE (15-12-2026) — De kaarten staan in `data/hemellichamen.csv`; onderbouwing en rekensom in `ontwerp/voorstel-hemellichamen-decks.md`.

| **Deck** | **Kaarten** | **Hemellichamen** | **Safe Havens** | **Non-kaarten** |
|---|---|---|---|---|
| **Dokring** | 5, waarvan er bij de opzet 3 worden gelegd | 4 | 1 (permanent) | 0 |
| **Laag 2** | 20 | 14 (11 met 1 VP) | 4 | 2 |
| **Laag 3** | 12 | 6 (5 met 3 VP) | 2 | 4 |

Non-kaarten voegen een ontwikkelingskaart toe aan de ontwikkelingslijn of een event aan de tijdlijn, of zijn blanco. Een ontwikkelingskaart van een non-kaart komt op plek 1; de kaart op plek 6 valt dan meteen, met verval (§14, GEWIJZIGD 30-12-2026). Een event van een non-kaart komt direct achter de actieve eventkaart. Na een non-kaart blijft het vakje leeg en wordt er niet opnieuw getrokken; de vloot gaat meteen door naar een vakje ernaast (zie Snelheid en bewegen, Non-kaart getrokken). Het aandeel Safe Havens volgt uit het streefdoel van driekwart keer per generatie: met ongeveer 19 ontdekkingen per partij geeft deze samenstelling 0,73 per generatie.

- **Lege stapel:** wie zou moeten ontdekken, trekt niets, dus een vloot kan in die laag niet meer op een leeg vakje eindigen. Er wordt niet geschud.
- **"Trek 2, kies 1"** (zoals Verkenner Solveig en het Diepteboorstation): de niet-gekozen kaart gaat onder de stapel.
- **Verkenner Solveig.** GEWIJZIGD (27-12-2026, Martijn via chat). Kopen vraagt D ≥ 4 (was D ≥ 3). Zijn het twee non-kaarten, trek dan opnieuw. Leg de kaart op een leeg vakje zonder vloot. Kan dat niet of is het maximum van laag 3 bereikt, leg haar dan over een hemellichaam zonder vloot; de oude kaart gaat uit het spel. Kan ook dat niet, of ligt er geen bruikbare kaart meer in het deck, dan is Solveig niet te koop.
- **Meekomend schip.** GEWIJZIGD (29-12-2026, Martijn via de keuzepagina): *eerder stond het schip van Kapitein Voss en Verkenner Solveig meteen op het nieuwe hemellichaam.* Het schip start in de Dokring en vliegt er meteen heen. Dat is gratis en geen gridactie; afstand en Reach tellen niet. Er moet wel een vrije route zijn: actieve hyperlanes vanaf een vakje in de Dokring, zonder langs een vloot of piratenschip te komen dat de weg blokkeert (zie Snelheid en bewegen). De uitwerking hieronder is van Claude. TESTBASELINE.
  - Leg het hemellichaam op een vakje, en in een stand, waarbij er een vrije route is. Kan dat nergens, dan leg je het neer waar je wilt en blijft het schip als vloot in de Dokring, op een vakje naar keuze.
  - Onderweg gebeurt er niets: geen ontdekking, gevecht of extra hoofdactie, en je pikt geen schepen op.
- **Een hemellichaam bedekken.** TESTBASELINE (27-12-2026, Martijn via chat). Ligt er een familiefiche op een kaart die door Solveig, Kapitein Voss of het Diepteboorstation wordt bedekt, dan gaat dat terug naar de eigenaar. Dat geldt ook voor de fiches aan de rand: op de nieuwe kaart kan iedereen de VP weer krijgen. Neutrale fiches gaan ook weg: de nieuwe kaart begint met al haar bonussen en haar onderste balk.
- **Kaarten mogen worden gedraaid.** GEWIJZIGD (20-12-2026, Martijn via chat): *eerder lagen kaarten altijd rechtop.* Wie een hemellichaam of Safe Haven op het grid legt, kiest zelf hoe de kaart ligt en draait daarmee de hyperlanes mee. Er zijn **twee standen**: rechtop of een halve slag gedraaid. Dwars leggen kan niet. Een kaart mag op elk leeg vakje komen waar de ontdekking plaatsvindt, ook als dat vakje niet aan een ander hemellichaam grenst, en mag zo worden gelegd dat zij anderen de weg afsnijdt. N is de richting weg van de Dokring (de rij erboven), Z die van de Dokring (de rij eronder); de hyperlanes in `data/hemellichamen.csv` beschrijven de kaart in de rechte stand.
- **Opbrengst:** een bonus in laag 2 of 3 is ongeveer 4 tot 8 geldwaarde. Elke bonus met materialen geeft er sinds 2-1-2027 1 meer (Martijn via de keuzepagina), zodat materialen vooral uit Deep Space komen. De eerste inname geeft 1 VP in laag 2 (op 11 van de 14 kaarten) en 3 VP in laag 3 (op 5 van de 6). Elk hemellichaam in laag 2 en 3 geeft bij elke inname zijn potwaarde aan de pot: 2 geld of 1 materiaal, en Moederader Megaclite 2 materialen (§12; GEWIJZIGD 31-12-2026, Martijn via keuzekaart en chat).

Alle getrokken kaarten zijn direct openbaar. Een hemellichaamkaart toont links de bonussen waaruit je kiest, onderaan in laag 3 de onderste balk, en rechts de potwaarde die bij elke inname naar de gemeenschapspot gaat.

## Opbrengst per laag

| **Laag** | **Bonussen links** | **Opbrengst gemeenschapspot** | **Verdwijnt na inname?** |
|---|---|---|---|
| **Dokring** | Eén: materialen, óf een ontwikkelingstoken (T/D/G naar keuze), óf direct geld | Geen — te dicht bij Europa | Nee — blijft liggen; de bonus komt elke generatie terug |
| **Laag 2** | Twee of drie om uit te kiezen: geld, materialen, ontwikkeling, een technologiefiche, invloed of een schip | Potwaarde, bij elke inname | Nee — blijft liggen |
| **Laag 3** | Twee of drie om uit te kiezen, plus één keer de onderste balk (bijv. extra factiebieding, extra infrastructuuractie) | Potwaarde, bij elke inname | Nee — blijft liggen |

- Kaarten zonder VP bij de eerste inname hebben **drie bonussen** in plaats van twee (§2).
- Hemellichamen in laag 2 en 3 geven hun potwaarde (2 geld, 1 materiaal of 2 materialen) bij elke inname aan de gemeenschapspot, en 1 geld voor elke generatie dat iemand ze bezet houdt zonder dat een ander ze inneemt (TESTBASELINE 15-12-2026, §12 en §13; GEWIJZIGD 20 en 21-12-2026).
