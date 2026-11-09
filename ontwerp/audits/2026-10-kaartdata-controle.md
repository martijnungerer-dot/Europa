# Controle van de kaartdata — oktober 2026

Auteur: ChatGPT · controledatum: 11 oktober 2026 · broncommit: `27cf3b40a46b02de4a465bfc1e39cd2fab3ce5b2`.

Taak: [Controle van de kaartdata](https://airtable.com/app5Sgf7yOaYxfD6p/tblfoK5ZpdfInCBJz/recKY8xgQsYw1yrZE). **Auditrapport, geen wijzigingsbesluit.** Alleen dit nieuwe bestand wordt toegevoegd. ID's, data, regels en andere overdrachten blijven ongewijzigd.

## Uitkomst en werkwijze

Alle vijf CSV-bestanden zijn gelezen en met een CSV-parser gecontroleerd op kolombreedte, aantallen, lege en dubbele ID's. Bijlage A is per HTML-tabelcel en Markdown-rij vergeleken, Bijlagen B/C per kaart en veld; opmaak, witruimte en Markdown-escapes zijn genormaliseerd. De Scheepswerf is apart gelezen omdat zijn broncel een ge-escapete verticale streep bevat. De 113 Componenten-records zijn via twee Airtable-pagina's gelezen, inclusief Auditpunt en Notities. `regels/` bepaalt de regels, `data/` de kaartinhoud; een verschil is een te beoordelen synchronisatieprobleem, geen reden om automatisch een van beide te overschrijven.

| Bestand | Records | Vergelijkingsbron | Uitkomst |
| --- | ---: | --- | --- |
| `data/infrastructuur.csv` | 23 (11/7/3/2 per level) | Bijlage A | 18 gewone tegels en 4 P-tegels komen in de aanwezige inhoudsvelden overeen. Scheepswerf heeft een verschoven invoer. |
| `data/missiekaarten.csv` | 3 | Bijlage B, §8 | Namen, focus en beide versnellers komen overeen. Het gedeelde chassis is niet opgenomen in de CSV. |
| `data/ontwikkelingskaarten.csv` | 51 | Bijlage C, §14/§18D | Alle namen en prijzen komen overeen; 38 effectteksten ontbreken, 6 echte toegangsvoorwaarden ontbreken, afkoopstrips ontbreken voor alle 51. Senator Voran staat in de verkeerde categorie. |
| `data/facties.csv` | 5 | §7 (geen eigen bijlage A–C) | Namen en hoofd-/nevensporen komen overeen; het bestand is een identiteitsoverzicht, geen volledige factieregelset. |
| `data/wetkaarten.csv` | 11 | §19.2 (geen eigen bijlage A–C) | Namen en thema's komen overeen; volledige wetsteksten ontbreken bewust volgens `data/README.md`. |

Alle 93 CSV-records hebben een uniek, niet-leeg ID, met de juiste bestandsprefix; geen dubbele namen binnen een bestand, behalve het bedoelde InterJovian Motion Systems op drie levels. Alle rijen hebben de verwachte kolombreedte: correcte CSV-syntaxis voorkomt hier dus niet de inhoudelijke Scheepswerf-fout. Geen ontbrekende kaartnamen tegenover A/B/C gevonden. `concept-v22` betekent niet dat een kaart al volledig of speelbaar is.

## Concrete data-afwijkingen

### Scheepswerf: kolomverschuiving en ontbrekende actie

Bestand: `data/infrastructuur.csv`; ID: `IN-scheepswerf-l1`; bron: Bijlage A, standaard actietegel L1.

| Veld | CSV nu | Bijlage A / suggestie voor latere correctie |
| --- | --- | --- |
| `aanschaf` | leeg | `2 geld + 1 mat.` |
| `koopvoorwaarde` | leeg | `T ≥ 1` |
| `ontw_token` | `T ≥ 1` | `1 Deep Space` |
| `aanschaf_voorwaarde` | `2 geld + 1 mat. \` | Splits aanschaf en voorwaarde in de bestaande kolommen; verwijder het achtergebleven Markdown-escape in een aparte correctietaak. |
| `actie` | `1 Deep Space` | `Koop 1 schip (4 geld + 2 materialen). Elke speler mag deze tegel één keer per biedfase activeren — per-speler-limiet in plaats van first-come.` |

Dit is meer dan ontbrekende tekst: een printer of importeur kan T-toegang als ontwikkelingstoken en een token als actie interpreteren. Suggestie: herstel deze ene rij na akkoord en controleer de kaartuitvoer handmatig.

### Ontwikkelingskaarten: ontbrekende effectteksten

Bestand voor **elke onderstaande rij**: `data/ontwikkelingskaarten.csv`. Veld `effect` is leeg; onderstaande broninhoud staat wel in Bijlage C. Suggestie per ID: neem deze inhoud in een afzonderlijke correctietaak over, inclusief VERVAL en GEPARKEERD-markeringen; open regels eerst besluiten. Gekochte effecten en verval kunnen voor een toekomstige digitale structuur afzonderlijke velden krijgen, zonder nieuwe werking te verzinnen.

| ID | Ontbrekende broninhoud / te beoordelen aanvulling |
| --- | --- |
| `OK-kapitein-voss` | Leg een laag-2 hemellichaam over een bestaand, niet-geactiveerd systeem en plaats er direct 1 schip uit je voorraad op |
| `OK-commodore-rhea` | Deze generatie wint jouw vloot gelijke standen óók als aanvaller |
| `OK-smokkelaarsloods` | Deze generatie passeren jouw schepen blokkades zonder te vechten |
| `OK-bergingskapitein` | Deze generatie: elk vernietigd schip (van elke speler) levert jou 1 materiaal |
| `OK-de-zwarte-kaper` | Gekocht: 1× per biedfase krijgt één gevecht van jou +2 slagkracht. VERVAL: verwildert — trek de bovenste laag-2 kaart, leg op het lege laag-2-vakje het dichtst bij het midden (bij gelijke afstand: het linker) mét piratenschip |
| `OK-premiejager-onyx` | Gekocht: arresteer 1 kaart uit de rij — verwijder, vervang en reserveer; alleen jij mag hem later deze generatie kopen met 2 geld korting. VERVAL: legt de infrastructuur Bountyhunter HQ neer (L1, gemeenschappelijk, buiten de plekkenformule): actie — arresteer 1 kaart voor 3 invloed |
| `OK-senator-voran` | Gekocht: +2 legitimiteitstokens. GEPARKEERD HERONTWERP: de oude vervalstemming over Exploratiebeperking is niet actief. |
| `OK-gezant-mira` | Bij de komende factieresolutie: +1 biedingstier op één factie naar keuze, mits je daar 2e of 3e staat (2e telt als 1e, 3e als 2e) |
| `OK-protocolchef` | 1× deze generatie: plaats twee muntjes in één biedactie (te valideren — vervangt de geschrapte Fluisteraar) |
| `OK-consul-baret` | Bij de komende resolutie: ontvang de basis ability van één factie naar keuze waarin je níét in de top 3 eindigde (actief in de volgende biedfase) |
| `OK-dubbelagent` | Na onthulling, vóór factieresolutie: verplaats één van je eigen geplaatste muntjes naar een andere factie. VERVAL — informatielek: volgende generatie wordt de eerste gesloten bieding van elke speler open geplaatst |
| `OK-ceremoniemeester` | +3 invloed bij elke gelijke stand deze generatie (facties, Deep Space, of elders) |
| `OK-ambassadeur-van-ganymedes` | +2 invloed (resource) én +1 invloedontwikkelingstoken. VERVAL (positief): Ganymedes bemiddelt tóch — de missiebarometer stijgt met 3 |
| `OK-handelsmagnaat-kesh` | Ontvang direct 1 L1-enginekaart naar keuze voor 4 i.p.v. 8 geld — buiten voorraad en blokkering om |
| `OK-marktspeculant` | Verkoop deze generatie tot 3 materialen aan de pot voor 3 geld elk (i.p.v. 2); deze verkopen kosten geen ruilactie |
| `OK-investeerder-solari` | Gekocht: +3 geldontwikkelingstokens. VERVAL (positief): schenking — de pot ontvangt 4 geld |
| `OK-monopolist-vance` | Deze generatie zijn jouw ruilacties margevrij en onbeperkt in volume: materialen kopen voor 2 (i.p.v. 3), invloed inleveren voor 3 (i.p.v. 2), geen conversielimiet. De actielimiet (1 ruilactie per biedfase) blijft gelden |
| `OK-tycoon-vashti` | Gekocht: legt de infrastructuur Vashti Fabriek neer (L2, gemeenschappelijk, buiten de plekkenformule) — actie: koop 1 schip voor 3 geld + 1 materiaal; voor iedereen bruikbaar, maar elke activering door een ander levert jou 1 geld op (permanent, factietoken). VERVAL: het Technisch Gilde reageert op de concurrentie — hun Herstructurering kost deze generatie 1 invloed extra |
| `OK-handelsraad-lid` | Gekocht: deze generatie een 2e ruilactie met de pot toegestaan. VERVAL: overproductie — de pot verliest 4 geld |
| `OK-koerier-renn` | Gekocht: legt de infrastructuur Koeriersdienst neer (Level 1, persoonlijk gebonden — buiten de plekkenformule). Standaardregel §9 (1× per biedfase, first-come, door elke speler te gebruiken): betaal 2 geld → trek 1 extra invloedkaart (§14). De volledige 2 geld gaat naar jou als plaatser (permanent, factietoken). |
| `OK-dr-yuen` | 2 non-populatietokens naar keuze |
| `OK-kwantumfysicus-aldric` | 1 techtoken + 1 D-token |
| `OK-xenobioloog-petra` | 1 non-populatietoken naar keuze + 1 invloed (resource) |
| `OK-onderzoeksdirecteur-holm` | Deze generatie geldt elke koopvoorwaarde voor ontwikkelingskaarten en technologiefiches als 1 lager (minimum 0) — infrastructuur en Reach blijven ongemoeid |
| `OK-astrofysica-chen` | Gekocht: 2 non-populatietokens naar keuze. VERVAL (positief): doorbraak gepubliceerd — elke speler zónder T ≥ 3 ontvangt 1 tech-token |
| `OK-laboratoriumhoofd-dietz` | Gekocht: 3 non-populatietokens naar keuze (max 2 op hetzelfde spoor). VERVAL: budget ingetrokken — het potonderhoud stijgt deze statusfase met 2 |
| `OK-kapitein-generaal-osei` | Deze generatie: +1 slagkracht vlootbreed |
| `OK-squadron-leader-vray` | Deze generatie: +2 slagkracht bij verdediging |
| `OK-wapeningenieur-baas` | Plaats gratis 1 L2-technologiefiche op een schip |
| `OK-admiraal-thessaly` | Gekocht: deze generatie +2 gezamenlijke slagkracht bij 2+ eigen schepen. VERVAL (positief): afgedankt materieel verkocht — de pot ontvangt 3 geld |
| `OK-kolonel-reyk` | Gekocht: 1× deze generatie +6 slagkracht in één conflict. VERVAL: muiterij — verlies 1 schip naar keuze uit je vloot (indien aanwezig) |
| `OK-veteraan-kade` | 1× deze generatie: jouw schepen kunnen bij een verloren conflict niet worden vernietigd — ze keren terug naar de basis |
| `OK-magistraat-corwin` | GEPARKEERD HERONTWERP — de oude directe stemronde buiten Europa Verenigd is niet actief totdat Politici aan §19 zijn aangepast. |
| `OK-propagandist-ilva` | +1 legitimiteitstoken + 1 invloed (resource) |
| `OK-rechter-sebe` | Blokkeer voor deze generatie de vervalstrip van 1 kaart in de rij — kies de kaart direct bij aankoop en markeer deze |
| `OK-senator-malbrec` | Gekocht: +2 legitimiteitstokens. GEPARKEERD HERONTWERP: de oude vervalstemming over Verplichte Quarantaine is niet actief. |
| `OK-crisismanager-dahl` | Gekocht: deze generatie mag jij als eerste kiezen bij het Noodprotocol, ongeacht bijdragescore. VERVAL: geen coördinatie — deze statusfase mag niemand infrastructuur beschermen die hij zelf niet gebruikt (geen populatie op staan, niet zelf gekocht) |
| `OK-verkenner-solveig` | Gekocht: trek 2 laag-3-kaarten, kies er 1 en plaats hem op een leeg vakje naar keuze in laag 3; plaats direct 1 schip uit je voorraad op dit hemellichaam. VERVAL: trek de bovenste laag-3-kaart en plaats deze op het lege laag-3-vakje het dichtst bij het midden (bij gelijke afstand: het linker), zonder schip |

### Ontbrekende voorwaarden en categorie

Bestand: `data/ontwikkelingskaarten.csv`. Onderstaande toegangsvoorwaarden zijn leeg in de CSV; dit laat zonder correctie aankopen toe die de bijlage uitsluit. Suggestie per rij: na akkoord de bronvoorwaarde opnemen; de D-eisen blijven inhoudelijke auditpunten.

| ID | Voorwaarde in Bijlage C |
| --- | --- |
| `OK-investeerder-solari` | T ≥ 3 |
| `OK-onderzoeksdirecteur-holm` | T ≥ 2 |
| `OK-laboratoriumhoofd-dietz` | T ≥ 3 |
| `OK-wapeningenieur-baas` | T ≥ 2 |
| `OK-admiraal-thessaly` | D ≥ 2 |
| `OK-verkenner-solveig` | D ≥ 3 |

Voor de overige 14 lege voorwaarden (Magnaten, Wetenschappers en Commandanten zonder drempel) vermeldt Bijlage C `—`. Dat is geen bewezen spelafwijking: leeg en `—` kunnen beide “geen voorwaarde” betekenen. Suggestie: kies één representatie voor alle kaarten en documenteer die bij een latere schemawijziging.

`OK-senator-voran`: `categorie` is `Kapiteins & Piraten`, maar Bijlage C plaatst hem expliciet onder Politici. Suggestie: categorie naar Politici na akkoord, ID behouden. De CSV telt daardoor nu 8 Kapiteins & Piraten en 5 Politici; de bron telt 7 en 6. De andere categorieaantallen kloppen (6 Kolonisten, 7 Ingenieurs, 6 Diplomaten, 7 Magnaten, 6 Wetenschappers, 6 Commandanten).

### Afkoopstrips ontbreken in het CSV-schema

Bestand voor elke onderstaande rij: `data/ontwikkelingskaarten.csv`. Het schema heeft geen afkoopprijs of afkoopbonus; ook bij de 13 ingevulde effectteksten ontbreekt deze inhoud. Een koopprijs laat de gebruikelijke afkoopprijs grotendeels afleiden, maar nooit de kaartgebonden bonus. Suggestie per ID: voeg de hieronder genoemde strip toe in een afzonderlijke schemataak. Voor Chef-Werktuigbouw eerst de P-afkoopvraag sluiten. Dit rapport kiest geen nieuw schema.

| ID | Afkoopprijs → bonus volgens Bijlage C |
| --- | --- |
| `OK-contractarbeiders` | 6 → 1 geld |
| `OK-verstekelingen` | 6 → 2 geld (uitleveren loont) |
| `OK-pioniersfamilie` | 7 → 1 geld |
| `OK-cryo-transport-aurora` | 8 → 1 geld |
| `OK-raadsdelegatie` | 8 → 1 geld |
| `OK-gouverneur-van-de-instroom` | 8 → 1 geld |
| `OK-werktuigkundige` | 4 → 1 tech-token |
| `OK-wapensmid` | 5 → 1 tech-token |
| `OK-chef-werktuigbouw` | 7 → 1 tech-token |
| `OK-systeemarchitect` | 6 → 1 tech-token |
| `OK-hoofd-onderhoud` | 4 → 1 tech-token |
| `OK-prototype-navigator` | 7 → 1 tech-token |
| `OK-de-tinkerer` | 6 → 1 tech-token |
| `OK-kapitein-voss` | 6 → 1 invloed |
| `OK-commodore-rhea` | 5 → 1 invloed |
| `OK-smokkelaarsloods` | 5 → 1 invloed |
| `OK-bergingskapitein` | 3 → 1 materiaal |
| `OK-de-zwarte-kaper` | 5 → 1 invloed |
| `OK-premiejager-onyx` | 4 → 1 invloed |
| `OK-senator-voran` | 4 → 2 geld (verder niets — soms is afkopen puur schadebeperking) |
| `OK-gezant-mira` | 4 → 1 invloed |
| `OK-protocolchef` | 4 → 1 invloed |
| `OK-consul-baret` | 4 → 1 invloed |
| `OK-dubbelagent` | 5 → 1 invloed |
| `OK-ceremoniemeester` | 3 → 1 invloed |
| `OK-ambassadeur-van-ganymedes` | 5 → 1 invloed |
| `OK-handelsmagnaat-kesh` | 5 → 1 materiaal |
| `OK-marktspeculant` | 2 → 1 geld |
| `OK-investeerder-solari` | 5 → 1 geld |
| `OK-monopolist-vance` | 5 → 1 geld |
| `OK-tycoon-vashti` | 7 → 1 materiaal |
| `OK-handelsraad-lid` | 4 → 1 geld |
| `OK-koerier-renn` | 7 → 1 invloed |
| `OK-dr-yuen` | 3 → 1 tech-token |
| `OK-kwantumfysicus-aldric` | 3 → 1 tech-token |
| `OK-xenobioloog-petra` | 2 → 1 invloed |
| `OK-onderzoeksdirecteur-holm` | 4 → 1 tech-token |
| `OK-astrofysica-chen` | 3 → 1 tech-token |
| `OK-laboratoriumhoofd-dietz` | 6 → 1 tech-token |
| `OK-kapitein-generaal-osei` | 4 → 1 materiaal |
| `OK-squadron-leader-vray` | 3 → 1 materiaal |
| `OK-wapeningenieur-baas` | 4 → 1 tech-token |
| `OK-admiraal-thessaly` | 5 → 1 materiaal |
| `OK-kolonel-reyk` | 5 → 1 invloed |
| `OK-veteraan-kade` | 5 → 1 materiaal |
| `OK-magistraat-corwin` | 4 → 1 invloed |
| `OK-propagandist-ilva` | 3 → 1 invloed |
| `OK-rechter-sebe` | 5 → 1 invloed |
| `OK-senator-malbrec` | 4 → 1 invloed |
| `OK-crisismanager-dahl` | 5 → 1 invloed |
| `OK-verkenner-solveig` | 6 → 1 invloed |

### Ontbrekende gedeelde werking en catalogusgrenzen

| Bestand / ID's | Verschil of beperking | Suggestie |
| --- | --- | --- |
| `data/missiekaarten.csv`: `MI-het-ganymedes-akkoord`, `MI-het-congres-van-europa`, `MI-de-grote-rekrutering` | Bijlage B bevat een gedeeld chassis dat de CSV niet bewaart: N−1 bijdrageposities, 12/8/4 geld voor 3/2/1 VP bij vier spelers, legitimiteit, barometerdrempel 24, bonus +1 VP en missiegeld naar pot. De individuele versnellers kloppen. | Bewaar het chassis eenmaal in een expliciete template of datarepresentatie vóór print/digitale uitvoering; geen drie los uiteenlopende kopieën. |
| `data/infrastructuur.csv`: `IN-pompstation-l1`, `IN-diepteboorstation-l1`, `IN-onderhoudscorps-l2`, `IN-rekruteringscentrum-l2` | De P-tegeleffecten komen overeen; de generieke activeringsprijs 1 P staat niet in een eigen CSV-veld (L1-bronkop en §9). | Laat printer/importeur de P-prijs expliciet uit het gedeelde tegeltype halen; leg vast dat dit generieke metadata is. |
| `data/infrastructuur.csv`: alle IN-ID's | Geen afzonderlijke voorraadvelden voor upgrades/enginekaarten/techs; A noemt N−level (min. 1), maar §18B vraagt nog fiches en concrete aantallen. | Scheid de 23 tegelontwerpen van de concrete geselecteerde set en itemvoorraad; één Componenten-aantal per tegel is niet automatisch upgradevoorraad. |
| `data/wetkaarten.csv`: `WK-01` t/m `WK-11` | Alleen nummer, naam en thema, geen varianten, modifiers of effecten. Dit is bewust beschreven in data/README, geen onbedoelde extractiefout. | Gebruik voorlopig §19.2 bij iedere kaartweergave; volledige export pas in een eigen taak. Overlap WK-02/WK-10 blijft een testvraag. |
| `data/facties.csv`: `FA-corporatie`, `FA-denktank`, `FA-kolonistenraad`, `FA-prospecteerders`, `FA-technisch-gilde` | Alleen identiteit/sporen, geen rangbeloningen of abilities uit §7. | Markeer dit bestand als catalogus; gebruik §7 tot een aparte volledige export is goedgekeurd. |
| `data/` (nog geen ID's) | Geen event-, hemellichaam- of invloedskaartenbestanden. Componenten en §18B bevestigen dat die sets nog ontworpen moeten worden. | Nieuwe kaarten pas na selectie door Martijn toevoegen; ontbreken is ontwerpwerk, geen bestaande ID's vervangen. |

## Open kaartteksten uit §18D en Componenten

Onderstaande punten zijn **open ontwerp/procedure/balans**, ook wanneer CSV en bijlage identiek zijn. Geen automatische correcties. Bestand en ID staan per bevinding, met een concreet voorstel voor de vervolgvraag.

| Bestand | ID | Bevinding | Suggestie / vraag voor Martijn |
| --- | --- | --- | --- |
| `data/infrastructuur.csv` | `IN-interjovian-motion-systems-l3`, `IN-wapenarsenaal-l3`, `IN-hooggerechtshof-l3`, `IN-commandocentrum-l4`, `IN-het-conglomeraat-l4` | T6/T9 is al verwerkt, zowel A als CSV. Alleen IJMS L3, Wapenarsenaal en Commandocentrum hebben D3; Hooggerechtshof/Conglomeraat niet. | T-audit afvinken; D3 niet blind verdubbelen. Kies per militaire tegel D4 of een thematische drempel, gezien Reach 3 op T6 én D4 (§11). |
| `data/infrastructuur.csv` | `IN-schildfaciliteit-l2` (Schildgenerator) | “Telt als 2 schepen bij gelijkspel-verdediging” vertelt niet of slagkracht, aantal schepen of alleen een tiebreak verandert. | Schrijf een gelijkspel met één schip tegen twee uit, inclusief RCS/Rhea/Ceremoniemeester; bepaal één effectvolgorde. |
| `data/infrastructuur.csv` | `IN-raffinaderij-l2`, `IN-het-conglomeraat-l4` | “+1 opbrengst” noemt geen resource, eenmalige claim/persoonlijke beloning versus blijvend potinkomen of multipliciteit. | Benoem ontvanger, resource en claimmoment; controleer combinatie met Mijnbouwlaser en Industriële Extractie. |
| `data/infrastructuur.csv` | `IN-commandocentrum-l4` | Strategisch Commando: “Bij elke activatie mag 1 extra schip gratis mee” heeft geen bepaald actietype, bereik of capaciteitstoets. A/CSV noemen 16 geld tegenover generieke L4-enginewaarde 28. | Definieer of dit een bewegingsactie betreft en welke kosten vervallen; behoud D-capaciteit tenzij expliciet doorbroken. Bevestig of 16 een bedoelde uitzondering is, geen bewezen typefout. |
| `data/infrastructuur.csv` | `IN-hooggerechtshof-l3` | Juridisch Vetorecht is in A/CSV als concreet effect vermeld, maar §18A/F en §19 parkeren het. | Markeer het engine-item GEPARKEERD vóór testgebruik; forceer geen permanente wet buiten §19. |
| `data/infrastructuur.csv` | `IN-pompstation-l1` | “Gratis de actie” zegt niet of P-kosten van een andere tegel vervallen. | Schrijf geldkosten en P-kosten afzonderlijk; toets Pompstation → Onderhoudscorps. |
| `data/infrastructuur.csv` | `IN-engineering-bay-l1`, `IN-interjovian-motion-systems-l1`, `IN-interjovian-motion-systems-l2`, `IN-interjovian-motion-systems-l3`, `IN-wapendepot-l2`, `IN-wapenarsenaal-l3` | RCS doorbreekt gelijkspel; identieke Reactieprotocollen en Romp-bonussen vragen stapelingsafspraken (§18C). | Bevestig cumulatief of vervangen, vlootbreed of per schip, en prioriteit tegenover persoonsbonussen. |
| `data/ontwikkelingskaarten.csv` | `OK-kapitein-voss`, `OK-admiraal-thessaly`, `OK-verkenner-solveig` | Voss D2 staat in CSV; Thessaly D2 en Solveig D3 ontbreken. Alle drie eisen moeten volgens §18D op de nieuwe ladder worden getoetst; Solveig bereikt laag 3 onder normale Reach-3-toegang. | Herstel ontbrekende brontekst na akkoord; beslis apart of plaatsing een expliciete Reach-uitzondering is of D4/T6 vereist. Behandel non-kaarten/leeg vakje/geen schip in voorraad expliciet. |
| `data/ontwikkelingskaarten.csv` | `OK-veteraan-kade` | Effect ontbreekt; bron maakt Kade een uitzondering die vernietiging voorkomt en naar basis terugkeert. | Bepaal wanneer Kade gekozen wordt tegenover derde hit en extra schade. Geen algemene basisvlucht toevoegen aan §11. |
| `data/ontwikkelingskaarten.csv` | `OK-kolonel-reyk`, `OK-commodore-rhea`, `OK-ceremoniemeester` | Effecten ontbreken; +6 conflict, aanvallersgelijkspel en “+3 invloed bij elke gelijke stand” kunnen concurreren met RCS/defenderdefault. | Test Rhea versus Schildgenerator en twee Rhea-vloten; benoem toepassingsgebied van invloed bij combat in plaats van het als slagkracht te lezen. |
| `data/ontwikkelingskaarten.csv` | `OK-protocolchef` | Bron laat twee muntjes in één biedactie toe zonder dezelfde/verschillende factie en betaalprocedure vast te leggen. | Specificeer bestemmingen en totale betaling; toets aan alleen factiebieden uit BESLUITEN.md. |
| `data/ontwikkelingskaarten.csv` | `OK-chef-werktuigbouw` | Koop 9 geld of 1 P; afkoopstrip zegt 7 geld maar legt de relatie tot P niet vast. | Bevestig expliciet: afkopen uitsluitend 7 geld of een andere P-regel? Geen P-omrekening uit de waardeanker afleiden. |
| `data/ontwikkelingskaarten.csv` | `OK-systeemarchitect`, `OK-handelsmagnaat-kesh` | “Ontvang ... voor 8/4” plus kaartprijs kan dubbel of inbegrepen gelezen worden. Ingenieursnotitie zegt bij Systeemarchitect totaal 16. | Schrijf totaal: kaart kopen voor 8 + upgrade betalen voor 8; bevestig voor Kesh of 7+4 bedoeld is. |
| `data/ontwikkelingskaarten.csv` | `OK-koerier-renn` | Effect ontbreekt; bron noemt handtrekking via persoonlijke gebonden maar door iedereen bruikbare Koeriersdienst. | Benoem beheerder, first-come-markering, opbrengst bij eigen gebruik en reset; extra trekkaarten volgen handlimiet 5 op generatiewisseling. |
| `data/ontwikkelingskaarten.csv` | `OK-investeerder-solari`, `OK-dr-yuen`, `OK-kwantumfysicus-aldric`, `OK-xenobioloog-petra`, `OK-astrofysica-chen`, `OK-laboratoriumhoofd-dietz` | Groeitokens ontbreken als effecten; Solari-prijs 7 klopt maar T3/+3 G ontbreken. Componenten vraagt reële aanvoer te meten. | Eerst complete brondata herstellen; daarna per generatie aankoopkosten, tokens, factiebeloningen en infrastructuur loggen. Uit deze catalogus volgt nog geen balansuitspraak. |
| `data/ontwikkelingskaarten.csv` | `OK-pioniersfamilie`, `OK-raadsdelegatie` | Cap vaste P=3 is al correct overgenomen. | Behouden; toets aankoop op basis 3 en afzonderlijke tijdelijke P-reset. |
| `data/ontwikkelingskaarten.csv` | `OK-verstekelingen`, `OK-gouverneur-van-de-instroom` | Veilige-grenseffect is correct vervallen/geparkeerd; kaartwaarde moet opnieuw ontworpen, niet slechts geïmporteerd. | Bewaar tijdelijke P en huidige marker; leg herontwerp apart voor, geen nieuwe overbevolkingsstraf. |
| `data/ontwikkelingskaarten.csv` | `OK-senator-voran`, `OK-magistraat-corwin`, `OK-propagandist-ilva`, `OK-rechter-sebe`, `OK-senator-malbrec`, `OK-crisismanager-dahl` | Componenten waarschuwt alle zes Politici voor §19-afstemming. Bijlage C parkeert concreet Corwin en de oude vervalstemmingen Voran/Malbrec; Ilva/Sebe/Dahl hebben andere effecten. | Geen blanket verwijdering van alle Politici. Behoud onderscheid tussen geparkeerd deel en actief kandidaat-effect; toets Dahl aan Noodprotocol en Sebe aan stap-3-verval. |

## Volledige dekking van de Airtable-auditpunten

Alle niet-lege Auditpunt-velden uit de 113 records staan hieronder, inclusief punten zonder CSV-ID. Zo blijven ook materiaal- en deckvragen zichtbaar; hun opname is geen opdracht om die onderdelen nu te wijzigen.

| Component | CSV-ID / bereik | Auditpunt (letterlijk) | Behandeling / suggestie |
| --- | --- | --- | --- |
| Het Conglomeraat | `IN-het-conglomeraat-l4` | Effecttaal: wat betekent '+1 opbrengst'? Voorwaarde naar T9 (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Kapitein Voss | `OK-kapitein-voss` | D-eis toetsen aan de nieuwe D-ladder (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wapenarsenaal | `IN-wapenarsenaal-l3` | Voorwaarde naar T6; eventuele D3-voorwaarde auditen, niet blind verdubbelen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Commodore Rhea | `OK-commodore-rhea` | Effectvoorrang toetsen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Hemellichaamkaarten (laagdecks) | nog geen ID | Laagdecks bestaan vooral als verhoudingen en opbrengstbanden; concrete kaarten, aantallen, opbrengsten en non-kaarten maken. | Nog geen CSV-ID; §11/18B: verhoudingen staan, concrete set/non-kaarten ontbreken. Ontwerp apart. |
| Crisismanager Dahl | `OK-crisismanager-dahl` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Biedteller (per speler) | nog geen ID | Voorstel: draaischijf of schuif 0–35, mogelijk geïntegreerd in de voet van de biedkoker. | Geen kaartdata-afwijking: fysiek hulpmiddel/voorstel buiten A–C/CSV-scope; bevestigen en praktisch testen in eigen taak. |
| Kwantumfysicus Aldric | `OK-kwantumfysicus-aldric` | Meenemen in meting reële tokenaanvoer (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Senator Voran | `OK-senator-voran` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Pompstation | `IN-pompstation-l1` | Gratisactie: vervalt een andere P-kost daarmee? (§18C). Keuze als ankertegel is een voorstel (§9). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Rechter Sebe | `OK-rechter-sebe` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Protocolchef | `OK-protocolchef` | Kaarttekst: mogen twee munten op dezelfde factie? (§18D) | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Astrofysica Chen | `OK-astrofysica-chen` | Meenemen in meting reële tokenaanvoer (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Chef-Werktuigbouw | `OK-chef-werktuigbouw` | P-prijs: wat is de afkoopprijs bij een P-prijs? (§18D) | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 1 — Geldspoor, inkomen en gemeenschapspot | `WK-01` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Verkenner Solveig | `OK-verkenner-solveig` | D-eis toetsen aan de nieuwe D-ladder (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Engineering Bay | `IN-engineering-bay-l1` | Keuze als ankertegel is een voorstel (§9). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 11 — Deep Space, populatie, laagdecks en gemeenschapspot | `WK-11` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Biedkoker (per speler) | nog geen ID | Testpunten: handtoegang onder de kap, schachtdiameter (fiche plat laten vallen), afscherming naar buren, zesde kamer ja/nee. | Geen kaartdata-afwijking: fysiek hulpmiddel/voorstel buiten A–C/CSV-scope; bevestigen en praktisch testen in eigen taak. |
| Dr. Yuen | `OK-dr-yuen` | Meenemen in meting reële tokenaanvoer (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Magistraat Corwin | `OK-magistraat-corwin` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Eventkaarten (incl. Corporatie-eventkaarten) | nog geen ID | Concrete kaarten, aantallen en escalatie nog samenstellen. Onderhoudsdruk herberekenen; oude referentie is geen gevalideerde norm. | Nog geen CSV-ID; §5/14/18B: concrete deckset en escalatie ontbreken. Herbereken inkomsten/onderhoud. |
| Kolonel Reyk | `OK-kolonel-reyk` | Effectvoorrang toetsen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Biedfiches 1/3/5 in spelerskleur | nog geen ID | Voorstel (nog te bevestigen): waardefiches, geen geld; 15 of 20 mm, keuze open. Werken samen met een biedteller 0–35 per speler. | Geen kaartdata-afwijking: fysiek hulpmiddel/voorstel buiten A–C/CSV-scope; bevestigen en praktisch testen in eigen taak. |
| De Grote Rekrutering | `MI-de-grote-rekrutering` | Archetypelabel vervallen (Opportunist geschrapt). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Xenobioloog Petra | `OK-xenobioloog-petra` | Meenemen in meting reële tokenaanvoer (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Koerier Renn | `OK-koerier-renn` | Aansluiten op de nieuwe handverdeling van invloedskaarten (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Invloedskaarten — concrete kaartset | nog geen ID | Handprocedure staat (start 2, +1 per generatie, limiet 5). Vijf bestaande effecten zijn herontwerpvoorraad; tactische combatkaarten (Bijlage D) zijn vrije ontwerpruimte. | Nog geen CSV-ID; §14-handprocedure staat, vijf oude effecten zijn herontwerpvoorraad. Combatvoorstellen uit D apart reviewen. |
| Wetkaart 5 — Populatie, tijdelijke P, invloed en gemeenschapspot | `WK-05` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Investeerder Solari | `OK-investeerder-solari` | Behouden (7 geld, T3, +3 G); reële tokenaanvoer meten samen met andere groeibronnen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 7 — Missiekaart, missiebarometer, legitimiteit en gemeenschapspot | `WK-07` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Propagandist Ilva | `OK-propagandist-ilva` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 10 — Infrastructuuraanschaf, toegang en gemeenschapspot | `WK-10` | Overlap met wetkaart 2 beoordelen; bedragen en stemmodifiers testen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Wetkaart 2 — Infrastructuur, activering, aanschaf en onderhoud | `WK-02` | Overlap met wetkaart 10 beoordelen; bedragen en stemmodifiers testen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Gouverneur van de Instroom | `OK-gouverneur-van-de-instroom` | Veilige-grenseffect vervallen; kaart moet waarde terugkrijgen via herontwerp (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Hooggerechtshof | `IN-hooggerechtshof-l3` | Voorwaarde naar T6; eventuele D3-voorwaarde auditen, niet blind verdubbelen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Commandocentrum | `IN-commandocentrum-l4` | Voorwaarde naar T9; eventuele D3-voorwaarde auditen, niet blind verdubbelen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Upgrades, technologiefiches en enginekaarten | nog geen ID | Fiches en voorraadaantallen uitwerken; L3/L4-prijzen 20/28 zijn niet gevalideerd (TESTBASELINE). | Items zitten als tekst in IN-rijen; §10/18B: voorraad en L3/L4-baselines nog toetsen, geen prijswijziging nu. |
| Laboratoriumhoofd Dietz | `OK-laboratoriumhoofd-dietz` | Meenemen in meting reële tokenaanvoer (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 9 — Ontwikkelingskaarten, tijdelijke P, invloed en gemeenschapspot | `WK-09` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Wetkaart 3 — Deep Space, claims, missiebarometer en gemeenschapspot | `WK-03` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Pioniersfamilie | `OK-pioniersfamilie` | Begrensd op vaste P-basis 3 (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Veteraan Kade | `OK-veteraan-kade` | Expliciete uitzondering op terugtocht/hits; geen algemene basisvlucht (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Verstekelingen | `OK-verstekelingen` | Veilige-grenseffect vervallen; kaart moet waarde terugkrijgen via herontwerp (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| InterJovian Motion Systems (L3) | `IN-interjovian-motion-systems-l3` | Voorwaarde naar T6; eventuele D3-voorwaarde auditen, niet blind verdubbelen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Raadsdelegatie | `OK-raadsdelegatie` | Begrensd op vaste P-basis 3 (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 6 — Combat, vlootcapaciteit, invloed en gemeenschapspot | `WK-06` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Admiraal Thessaly | `OK-admiraal-thessaly` | D-eis toetsen aan de nieuwe D-ladder (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Wetkaart 8 — Factiebiedingen, factieresolutie en invloed | `WK-08` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Wetkaart 4 — Technologiespoor, upgrades, fiches en engines | `WK-04` | Bedragen en stemmodifiers testen; kaarttekst aanscherpen (§18A). | §19.2-bron aanwezig; bedragen/modifiers en overlap WK-02/WK-10 testen, catalogus bevat geen volledige teksten. |
| Senator Malbrec | `OK-senator-malbrec` | Politici met eigen stemrondes of specifieke wetten zijn geparkeerd tot ze zijn afgestemd op §19 (§14). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Raffinaderij | `IN-raffinaderij-l2` | Effecttaal: wat betekent '+1 opbrengst'? (§18D) | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |
| Ceremoniemeester | `OK-ceremoniemeester` | Effectvoorrang toetsen (§18D). | Zie concrete afwijkingen/open kaartteksten hierboven; geen correctie in deze audit. |

## Review en vervolg

Eerst datacompleetheid: Scheepswerf, 38 effecten, 6 toegangsvoorwaarden, Senator-categorie en 51 afkoopstrips. Daarna open procedures/tekstprecisie; pas daarna groei en balans meten (§18E). Voorstel voor Martijn: maak aparte correctie- en ontwerptaken met acceptatiecriteria; neem deze audit niet als stilzwijgende toestemming om brondata te wijzigen.

Open vragen: welke P-afkoopregel geldt; welke D-toegang is bedoeld; welke gelijkspelvolgorde geldt; wat omvat +1 opbrengst en Strategisch Commando; hoe moet geparkeerde inhoud op de testkaarten zichtbaar zijn? De audit kan die keuzes signaleren, niet beslissen. Geen playtest of balansvalidatie uitgevoerd.
