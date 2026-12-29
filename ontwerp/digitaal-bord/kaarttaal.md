# Kaarttaal

**Stand:** 27-12-2026. Zo schrijven we een ontwikkelingskaart. Martijn liep alle 51 kaarten zelf door; de regels hieronder volgen uit zijn teksten en keuzes. Codex en Claude schreven eerst los van elkaar vijftien proefkaarten.

`regels/` en `data/ontwikkelingskaarten.csv` bepalen wat een kaart precies doet. De kaart zelf is korter. De tekst op de kaart staat in `kaarten/kaartweergave.json`.

## Schrijfregels

1. **Begin met de handeling:** plaats, kies, betaal, trek, reserveer, leg af. Geen verhaal en geen verklaring.
2. **Krijgen en verliezen in getal en symbool:** "+1 invloed", "−2 geld".
3. **Herhaal het vak niet.** De kleur zegt hoe lang het werkt, de rand dat het ook anderen raakt, het verval toont wie het treft.
4. **Noem het spelmoment alleen als het ertoe doet:** "Factieresolutie:", "je volgende gridactie".
5. **Houd de keuze compleet.** Wat je mag kiezen, wat elke optie kost of oplevert en welke grens telt, staat op de kaart.
6. **Eén woord per handeling.** Reserveren, afleggen en uit het spel verwijderen zijn drie verschillende dingen.
7. **Eén instructie per zin,** hoogstens drie zinnen per vak. Werkt een effect op een ander moment, dan krijgt het een eigen vak.
8. **Uitzonderingen en zeldzame gevallen staan in `regels/`,** ook als ze iets kosten.
9. **"Aan de pot" blijft staan.** Zonder die woorden gaat het geld naar de bank (§14).
10. **Plaatst een kaart iets, dan zegt de kaart alleen dat.** Wat het doet, staat op de tegel of het fiche zelf (Bijlage C).
11. **Een eenmalig voordeel voor een schip is een technologiefiche,** geen kaart die je bewaart.
12. **Tapsymbool in plaats van "1×".** Duur en tapsymbool staan los van elkaar: in een wit vak is het effect daarna op, met een zandloper of oneindigteken werkt het 1× per ronde.
13. **Geen vaktaal die uitleg vraagt,** zoals "koopvoorwaarde". Niet "ratten" en "helden", maar rood en groen verval.
14. **Zet alles naast elkaar als het past.** Onder elkaar kost te veel ruimte.
15. **Geld is een munt met het getal erin.**

## Prijzen

- Afkopen kost meestal 5 geld en geeft een stap op een spoor. Afwijken mag: Petra kost 3, De Zwarte Kaper 8.
- Het spoor hoeft niet bij de categorie te passen, en prijzen hoeven niet gelijk te zijn. Asymmetrie hoort bij het spel.

## De kaarten

Symbolen staan hier als woord; [tap] is het tapsymbool. Een schuine streep scheidt twee vakken. Zonder "deze generatie" of "blijvend" werkt het effect meteen of één keer.

| Kaart | Effect | Verval |
|---|---|---|
| **Contractarbeiders** | +1 tijdelijke populatie +1 G-token | Je volgende infrastructuur-activatie kost 2 geld extra. |
| **Verstekelingen** | +1 tijdelijke populatie +2 materiaal | 5 geld → 1 tijdelijke populatie Of geef door naar links: daar 1 geld goedkoper. |
| **Pioniersfamilie** | +1 vaste populatie max. 3 vaste populatie | −1 materiaal |
| **Cryo-transport 'Aurora'** | +2 tijdelijke populatie geen straf voor overbevolking | +3 geld |
| **Raadsdelegatie** | +1 vaste populatie +1 I-token max. 3 vaste populatie | −1 geld per ronde Wegsturen: 1 hoofdactie. |
| **Gouverneur van de Instroom** | +1 tijdelijke populatie +1 invloed Volgende statusfase: +1 tijdelijke populatie | −2 geld en −1 materiaal |
| **Werktuigkundige** | Plaats L1-technologiefiche op een schip zonder technologie. | −2 geld |
| **Wapensmid** | Plaats gratis 2 L1-technologiefiche op 2 schepen zonder technologie. | −1 materiaal |
| **Chef-Werktuigbouw** | +1 upgrade L1 naar keuze | Je volgende infrastructuur-activatie kost 2 geld minder. |
| **Systeemarchitect** | +1 upgrade L2 naar keuze | −1 geld per ronde Wegsturen: 1 hoofdactie. |
| **Hoofd Onderhoud** | +1 T-token / Deze generatie: Je infrastructuur-activaties kosten 2 geld minder. | Haal alle schade van 1 vloot. |
| **Prototype-Navigator** | Deze generatie: +1 Reach (max. 3). | Leg de bovenste kaart van laag 2 of 3 op een leeg vakje in die laag. |
| **De Tinkerer** | Blijvend: Plaats de Tinkerwerkplaats naast een L1- of L2-tegel. | Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra. |
| **Kapitein Voss** | +1 schip 3 aanval 4 verdediging Plaats het eerste hemellichaam uit de laag 2-stapel op een vak zonder schip in laag 2. Dit schip vliegt er vanuit de Dokring heen. | Sla je volgende gridactie over. |
| **Commodore Rhea** | +1 schip 4 aanval 3 verdediging in een vloot naar keuze in de Dokring | −2 geld → pot |
| **Smokkelaarsloods** | Deze generatie: [tap] Eén vloot passeert één blokkade. | Je volgende gridactie: vloot +1 snelheid. |
| **Bergingskapitein** | Deze generatie: +1 materiaal [tap] Na combat: per gesneuveld schip. | −1 materiaal |
| **De Zwarte Kaper** | [tap] +2 aanval schip | Leg de bovenste laag 2-kaart op een leeg vakje in laag 2, met schip 4 aanval 3 verdediging. |
| **Premiejager Onyx** | Deze generatie: Reserveer 1 ontwikkelingskaart van plek 4 t/m 9. Je koopt hem 2 geld goedkoper. | Leg de laatste Politicus of Magnaat af. |
| **Senator Voran** | +2 legitimiteit | Je volgende vloot die naar laag 2 of 3 gaat: 2 geld aan de pot. |
| **Gezant Mira** | Deze generatie: Factieresolutie: kies een factie en plaats je marker 1 omhoog. | +1 invloed |
| **Protocolchef** | [tap]: plaats in één biedactie 2 munten, op 2 facties. Betaal beide. | −2 geld |
| **Consul Baret** | Deze generatie: Komende factieresolutie: krijg de basis ability van 1 factie waar je buiten de top 3 eindigt. | +1 invloed |
| **Dubbelagent** | [tap]: verplaats na de onthulling 1 eigen munt naar een andere factie. | Leg je volgende factiebod open neer. |
| **Ceremoniemeester** | Deze generatie: +3 invloed bij elke gelijke stand die invloed beslist | −2 geld |
| **Ambassadeur van Ganymedes** | +2 invloed +1 I-token +1 invloedskaart | +1 invloedskaart |
| **Handelsmagnaat Kesh** | +1 enginekaart L1 naar keuze | +2 geld |
| **Marktspeculant** | Deze generatie: 1 materiaal → 3 geld max. 3 aan de pot, kost geen ruilactie | −3 geld |
| **Investeerder Solari** | G-token G-token G-token | +3 geld |
| **Monopolist Vance** | Deze generatie: 2 geld → 1 materiaal / 1 invloed → 3 geld binnen je ruilactie, zonder limiet | −3 geld of −1 invloed |
| **Tycoon Vashti** | Blijvend: Plaats de Vashti Fabriek. | −2 geld |
| **Handelsraad-lid** | Deze generatie: +1 ruilactie | Betaal 4 geld en krijg het geld op de kaart. Of leg er 2 geld op en geef hem door naar links. |
| **Koerier Renn** | Blijvend: Plaats de Koeriersdienst op L1. | +1 invloedskaart |
| **Dr. Yuen** | token naar keuze token naar keuze | +1 invloed |
| **Kwantumfysicus Aldric** | T-token D-token | Bekijk de bovenste 2 ontwikkelingskaarten. |
| **Xenobioloog Petra** | token naar keuze +1 invloed | −2 geld |
| **Onderzoeksdirecteur Holm** | Deze generatie: Ontwikkelingskaarten en technologiefiche vragen 1 ontwikkeling minder (T ≥ 3 wordt T ≥ 2). | −1 invloed |
| **Astrofysica Chen** | token naar keuze token naar keuze | +1 T-token |
| **Laboratoriumhoofd Dietz** | token naar keuze token naar keuze token naar keuze max. 2 op hetzelfde spoor | −2 geld → pot |
| **Kapitein-Generaal Osei** | Deze generatie: +1 aanval voor elk van je vloten | Plaats een Richtlaser-technologiefiche op 1 schip zonder technologie. |
| **Squadron Leader Vray** | Deze generatie: Je verdedigende vloot negeert 1 schade per gevechtsronde. | Geef 1 van je schip 1 schade. |
| **Wapeningenieur Baas** | Plaats gratis 1 L2-technologiefiche op een schip zonder technologie. | +1 materiaal |
| **Admiraal Thessaly** | Deze generatie: [tap] +2 aanval voor één vloot met 3 schepen, in één gevechtsronde | +1 materiaal +1 geld |
| **Kolonel Reyk** | [tap] +2 aanval schip | −3 geld of −1 schip |
| **Veteraan Kade** | [tap] Combat: verplaats 1 schip van de grid naar de basis. | Plaats een Noodschild-technologiefiche op 1 schip zonder technologie. |
| **Magistraat Corwin** | Vervang 1 open wetkaart door de bovenste. / Deze generatie: +2 stemkracht bij een wetstemming. | Bekijk de bovenste wetkaart. Laat hem liggen of leg hem onderop. |
| **Propagandist Ilva** | +1 legitimiteit +1 invloed | −1 invloed |
| **Rechter Sebe** | Deze generatie: Rood verval slaat jouw familie over. | −2 geld → pot of −1 invloed |
| **Senator Malbrec** | +2 legitimiteit | Je volgende ontdekking kost 1 materiaal. |
| **Crisismanager Dahl** | Deze generatie: Kies als eerste bij het Noodprotocol. | Statusfase: bescherm geen tegels tegen onderlopen. |
| **Verkenner Solveig** | +1 schip 2 aanval 2 verdediging Trek 2 laag 3-kaarten. Leg er 1 op een leeg vakje in laag 3. Dit schip (RCS Stuwers) vliegt er vanuit de Dokring heen. | Leg de bovenste laag 3-kaart op een leeg vakje in laag 3. |
| **Ploegbaas Mei Tanaka** | Herstel gratis 1 ondergelopen tegel. Of krijg 2 materiaal. | Leg Mei op een tegel. Die sluit niet na gebruik. |
| **Sluismeester Kaan** | +1 T-token +1 materiaal | Kies level 1 of 2: gebruik kost daar 1 geld extra → pot. 1 blokje: +1 materiaal. |
| **Noor Haddad** | +1 legitimiteit +1 invloedskaart | Win hooguit 1 factie. Bij de rest: beloning van de 2e plaats. 3 blokjes: +1 legitimiteit. |
| **Livia Castellane** | [tap]: na de onthulling +2 op 1 eigen factiebod. | Leg Livia bij een factie: zij biedt daar 6. 2 blokjes: +1 invloedskaart. |
| **Amara Diallo** | [tap]: gebruik een tegel die al door een ander is gebruikt. | Leg Amara op een tegel: die is dicht. 2 blokjes van 2 families: de laatste gebruikt hem meteen, de andere +1 invloed. |

De laatste vijf kaarten zijn van 27-12-2026. Martijn koos ervoor ze toe te voegen; de teksten zijn van Claude. Een blokje leggen is een hoofdactie; na het laatste blokje gaat het personage weg (§14).

Magistraat Corwin houdt zijn oude effect tot de wetregels (§19) zijn herschreven. Martijn wil dan: "Wijs een wetkaart aan, initieer een nieuwe stemming."
