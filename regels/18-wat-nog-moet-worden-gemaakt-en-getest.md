# 18. Wat nog moet worden gemaakt en getest

Auditbasis: de achttien bestaande hoofdstukken en Bijlagen A–D van iteratie 21, plus de in §19 geïntegreerde wetsprocedure en elf testkaarten. De hoofdsporen en de wetsprocedure hoeven niet opnieuw vanaf nul; resterend werk is ontwerpafstemming, procedure en balans.

## A. Wetten — geïntegreerd, nu gericht testen

AFGEROND VOOR DE HUIDIGE ONTWERPFASE — §19 legt de fundamentele werking en elf testkaarten vast. Nog te doen: bedragen en stemmodifiers testen, overlap tussen de twee infrastructuurwetten beoordelen en de kaartteksten aanscherpen. GEPARKEERD: tijdelijke wetten, Vrienden in het Volk, Juridisch Vetorecht, Wetsblokkade, Politici, wet-Incentives en Volksvertegenwoordiger.

## B. Ontwerpwerk naast de wetten
| **Prioriteit** | **Nog te maken**                       | **Concreet resultaat / afhankelijkheid**                                                                                                                                                                       |
|----------------|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 1              | Vijf familieborden                     | TESTBASELINE (15-12-2026): vijf borden met een kleine startbonus en één eenmalig effect in `data/familieborden.csv` (§4). Nog te doen: bordlay-out met fysieke voorraden, gebruiksmarkeringen en capaciteit; na playtesting beoordelen of verdere asymmetrie nodig is. Telgen horen niet bij de huidige planning. |
| 2              | Personen en ketencomponenten           | P-exclusieve personen plus militaire personen/kaarten uit Bijlage D uitwerken. Bestaande 51 kaarten gericht herzien; geen compleet nieuw deck nodig.                                                           |
| 3              | Event- en hemellichamendecks           | Hemellichamendecks: TESTBASELINE (15-12-2026), 37 kaarten in `data/hemellichamen.csv`. Eventdeck: TESTBASELINE (15-12-2026), drie fasedecks plus 4 Corporatiekaarten (38 kaarten) in `data/eventkaarten.csv`, meegroeiend van ±14 naar ±23 geld per generatie (§14). Nog te doen: beide decks meten in playtest en simulatie. |
| 4              | Missies en puntentelling               | TESTBASELINE (15-12-2026): 6 missiekaarten (3 nieuwe: Expansionist, Ingenieur, Diplomaat) voor 5 generaties zonder herhaling (Bijlage B). VP-bronnen en eindtelling: TESTBASELINE (15-12-2026) in §2; VP per route meten in de playtest. |
| 5              | Infrastructuurselectie en materiaalset | Bijlage A heeft 11 L1-, 7 L2-, 3 L3- en 2 L4-ontwerpen. Voor variabele selectie op L3/L4 ontbreken alternatieven. Werk hogere D-toegang, ketentriggers, fiches en voorraadaantallen uit.                       |
| 6              | Spelersaantal en speelmateriaal        | Officieel bereik kiezen; 4 spelers als testkern. Daarna grid, infrastructuurplekken, factierangen, missies, P en doosinhoud voor andere aantallen toetsen.                                                     |

AFGEROND VOOR DE HUIDIGE ONTWERPFASE — De Incentivekwaliteit en capaciteit zijn vastgesteld op vier drempels: 1/+2, 2/+3, 3/+4 en 4/+5. Een contract wordt afgehandeld zodra één aangewezen familie de gevraagde bordactie uitvoert. Ook de basisprocedure voor invloedskaarten staat: start 2, trek 1 per generatie plus effecten, bewaren tot maximaal 5 en overtollige kaarten afleggen bij de generatievoorbereiding. Alleen specifieke timingrandgevallen en de concrete kaartset blijven voor later.

Catalogustelling Bijlage A: 8 gewone L1-tegels + 2 P-tegels + Scheepswerf = 11; L2: 5 gewone + 2 P-tegels = 7; L3: 3; L4: 2. Totaal 23 ontwerpen. Bij vier spelers worden voor L3/L4 alle beschikbare ontwerpen gebruikt: voor werkelijke variabele selectie op die levels ontbreken alternatieven.

## C. Procedures sluiten vóór een volledige testpartij
I en bestaande politieke middelen: binnen wetten zijn de rollen nu gescheiden — I is open stemkracht, losse invloed is gesloten inzet en legitimiteit kan +3 stemkracht leveren of structureel naar I worden geconverteerd. Buiten wetten blijven de bestaande toepassingen gelden totdat een afzonderlijke systeemaudit ze gericht wijzigt. Incentives blijven de eigen hoofdmechaniek van I.

Incentives: open factiebod 5 inpassen in het gesloten all-pay-bieden; tellen en afhandelen bij plaatsingen in de statusfase; overlap van meerdere Incentives op één actie. De kernvervulling is gesloten: zodra één aangewezen familie de gevraagde bordactie uitvoert, wordt het contract afgehandeld.

Combat: GEWIJZIGD (2-11-2026) — de gevechtsprocedure is herschreven in §11 (gelijktijdige schade, geen overkill, terugtrekken, één invloedskaart per ronde). Nog open: leg de legale terugtochtpositie vast wanneer geen lagere hyperlane bestaat. Schrijf voorrang, derde-partijdeelname en eventuele cycli uit met concrete kaarten. Beperk ketens niet op voorhand.

Populatie: structurele basisverhogingen zijn maximaal 3; tijdelijke P en reset zijn gesloten. TESTBASELINE (14-12-2026): Kolonistenraad-P komt in stap 9 na de reset, onderhoud geldt alleen over de vaste voorraad en een Pompstation-gratisactie scheldt een P-kost niet kwijt. Meten in de playtest.

Bouw/techniek: volgorde van subacties en triggers, extra bouwen via kaarten versus de cap van twee, upgrade-stapeling over levels en de uitzonderlijk lagere voorwaarden van P-infrastructuur helder houden.

Noodprotocol en claims: TESTBASELINE (15-12-2026) — tekortdrempels, omvang uitval, aanwijzen, beschermen, herstelprijs en collectief verlies staan in §13; claimgeld en restwaarde zijn één eenmalige potwaarde van 2 (§12). Meten in de playtest en de simulatie. Het potmodel liet zien dat een vast eventdeck van ±14 geld vanaf generatie 3 ver achterblijft bij het onderhoud; GEWIJZIGD (15-12-2026): het eventdeck groeit nu mee naar ±23 in generatie 5 (§14).

## D. Gerichte kaart- en tegelaudit
| **Onderdeel**            | **V21-behandeling / resterend werk**                                                                                                                                                                                                 |
|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| L3/L4-infrastructuur     | T5/T7 vervangen door T6/T9. D3-voorwaarden op bestaande zware tegels voorlopig behouden en gemarkeerd: kies na audit D4 of hogere thematische toegang, niet blind verdubbelen.                                                       |
| Solari en groeibronnen   | Solari 7 geld, T3, +3 G behouden. Meet met Denktank, Corporatie, infrastructuur, Aldric, Yuen, Petra, Chen en Dietz de reële tokenaanvoer en investeringen.                                                                          |
| Kolonisten               | Pioniersfamilie en Raadsdelegatie begrensd op vaste basis 3. Veilige-grenseffecten Verstekelingen/Gouverneur vervallen voorlopig; deze kaarten moeten hun waarde terugkrijgen via een passend herontwerp.                            |
| Militaire personen       | Voss, Thessaly en Solveig: D-eisen naar nieuwe ladder toetsen. Kade is een expliciete uitzondering op sneuvelen en terugtocht, geen algemene basisvlucht. Reyk, RCS Stuwers en Ceremoniemeester op effectvoorrang toetsen. Rhea: plaatsing van haar 4-3 in een vloot in de Dokring toetsen tegen de maximale vlootgrootte. Voss en Solveig: hun schip als vloot op het nieuwe hemellichaam in laag 2 of 3, boven de vlootlimiet, toetsen op de afhandeling volgens §11.             |
| Open kaartteksten        | Protocolchef: twee munten op dezelfde factie? P-kaarten: afkoopprijs bij een P-prijs. Koerier Renn: aansluiten op handverdeling. |
| Opbrengst- en effecttaal | Raffinage/Conglomeraat: wat is “+1 opbrengst”? Strategisch Commando: de extra gridactie na een gewonnen aanval (hooguit één keer per beurt) toetsen op ketens met RCS Stuwers. Deze teksten zijn nog geen volledig eenduidige uitvoerbare regels.                                                 |

## E. Tests en kalibratie — na het sluiten van de noodzakelijke procedures
Begin klein, vóór zware berekeningen: (1) groei G/T/D per generatie met huidige bronnen; (2) een technische keten inclusief kosten en blokkering; (3) een combatcascade met een specialist en generalist; (4) Incentives met verschillende inzetten en plaatsing in de statusfase; (5) P-keuzes tussen Publieke Werken en bijzondere personen/plaatsen. Log ook mislukte investeringen, wachttijd en onbenutte middelen.

Speel daarna een volledige partij met vier spelers. Meet de circa vier uur speelduur, vijf hoofdacties en vijf gridacties per generatie (ook het aantal extra hoofdacties via Safe Havens), de lengte van gevechten (streefdoel hooguit 2 rondes), inkomsten, onderhoud, claimfrequentie, VP per route en het moment waarop specialisatie echt loont. Herprijs en begrens alleen waar de metingen een concreet probleem laten zien. De oude budgettabellen zijn geen vervanging voor deze test.

## F. Bewust later of nog te kiezen
Escalerend ontwikkelingsdeck, Deep Ancestry Vault, Mozaïek Decreet, genetische identiteitsscore en telgen zijn bewaarde ideeën, geen vereisten voor de eerste complete kernversie. Telgen blijven onafhankelijk van familieborden en worden pas na playtesting opnieuw overwogen. Overbevolkingsstraffen, tijdelijke wetten, Vrienden in het Volk, Juridisch Vetorecht, Wetsblokkade en afwijkende Politici-stemrondes blijven geparkeerd. Er wordt nu geen algemene claimlimiet, combatkaartlimiet of Incentiveschaarste toegevoegd.
