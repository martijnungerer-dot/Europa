# Voorstel: sporen opbouwen met infrastructuur

VOORSTEL (29-12-2026), nog geen besluit. Aanleiding: Martijn wil dat sporen vooral met infrastructuur worden opgebouwd en dat minstens 30%, misschien 40%, van de personages bij afkopen niets oplevert. Regels en data zijn niet veranderd. Vervangt bij akkoord het besluit van 27-12-2026 dat bijna elke afkoop 5 geld kost en een spoorstap geeft.

## Wat er nu gebeurt

Alle 56 personages geven bij afkopen een spoorstap, meestal voor 5 geld. Een tegel van level 1, 2 of 3 geeft er ook maar één, voor 4, 8 of 12 geldwaarde. Vanaf level 2 is afkopen dus de goedkoopste weg. Bovendien geeft geen tegel van level 1 of 2 een stap op het geldspoor.

Schatting per familie over een hele partij (`ontwerp/rekenmodellen/spooropbouw.py`, 4 families):

| **Bron** | **Nu** | **Voorstel** |
|---|---|---|
| Facties | 10,2 | 9,9 |
| Infrastructuur | 3,5 | 7,1 |
| Afkopen | 2,8 | 1,2 |
| Personages kopen | 2,2 | 2,1 |
| Hemellichamen | 2,6 | 2,6 |
| Missie en overig | 1,6 | 1,6 |
| **Totaal** | **22,9** | **24,5** |

Kopen families veel meer af (de helft van 0,5 kaart per beurt), dan is het nu 6,2 stappen uit afkopen en straks 1,9; het totaal gaat dan van 25,6 naar 24,9. Bouwen families minder (ongeveer 13 van de 15 vrije plekken), dan gaan de tegels van 2,4 naar 4,8 stappen.

De facties blijven de grootste bron, ook na dit voorstel. Dat is een aparte vraag aan Martijn.

**Grenzen van het model.** Het is geen spelsimulatie. Hoe vaak families kopen, afkopen, bouwen en claimen zijn aannames, in beide kolommen dezelfde. In het voorstel zoekt iedereen bij het afkopen gericht naar de goedkope spoorkaarten; dat is de ongunstige kant.

## Tegels

**Regel:** wie een tegel koopt, krijgt evenveel stappen als het level, met hooguit 2 op hetzelfde spoor. Elke stap kost zo 4 geldwaarde. Prijzen, voorwaarden en het maximum van 2 tegels per generatie blijven gelijk. De ankertegels (Engineering Bay, Pompstation, Scheepswerf) liggen er vanaf de opzet en geven dus normaal niemand iets.

| **Tegel** | **Level** | **Nu voor de koper** | **Voorstel** |
|---|---|---|---|
| Engineering Bay | 1 | 1 Tech | 1 Tech |
| InterJovian Motion Systems | 1 | 1 Deep Space | 1 Deep Space |
| Sensorpost | 1 | 1 Tech | 1 Tech |
| Constructiewerf | 1 | 1 Deep Space | 1 Deep Space |
| Extractieplatform | 1 | 1 Deep Space | 1 Geld |
| Datacentrum | 1 | 1 Tech | 1 Tech |
| Diplomatiek Kantoor | 1 | 1 Invloed | 1 Invloed |
| Mediastation | 1 | 1 Invloed | 1 Invloed |
| Pompstation | 1 | — | 1 Tech |
| Diepteboorstation | 1 | — | 1 Deep Space |
| Scheepswerf | 1 | 1 Deep Space | 1 Deep Space |
| Wapendepot | 2 | 1 Tech | 1 Tech + 1 Deep Space |
| InterJovian Motion Systems | 2 | 1 Deep Space | 2 Deep Space |
| Schildfaciliteit | 2 | 1 Tech | 2 Tech |
| Raffinaderij | 2 | 1 Deep Space | 1 Geld + 1 Deep Space |
| Inlichtingendienst | 2 | 1 Invloed | 1 Invloed + 1 Tech |
| Onderhoudscorps | 2 | — | 1 Tech + 1 Geld |
| Rekruteringscentrum | 2 | — | 2 Invloed |
| InterJovian Motion Systems | 3 | 1 Deep Space | 2 Deep Space + 1 Tech |
| Wapenarsenaal | 3 | 1 Tech | 2 Tech + 1 Deep Space |
| Hooggerechtshof | 3 | 1 Invloed | 2 Invloed + 1 Geld |
| Academie | 3 | 1 Geld | 2 Tech + 1 Invloed |
| Kelpkoepel | 3 | 1 Geld | 2 Geld + 1 Invloed |
| Commandocentrum | 4 | 2 Invloed | 2 Deep Space + 2 Invloed |
| Het Conglomeraat | 4 | 2 Geld | 2 Geld + 2 Invloed |
| Getijdencentrale | 4 | 1 Geld + 1 Invloed | 2 Geld + 1 Deep Space + 1 Invloed |
| De Grote Sluis | 4 | 1 Deep Space + 1 Geld | 2 Deep Space + 1 Geld + 1 Tech |

- **Diepteboorstation, Onderhoudscorps, Rekruteringscentrum en Pompstation** hebben in `data/` nog geen aanschafprijs. Voorstel: de gewone prijs van hun level, net als de Kelpkoepel en De Grote Sluis.
- **Bouwen met de pot (§9):** de winnaar van het Technisch Gilde krijgt per tegel 1 stap, op een van de sporen van die tegel. Anders krijgt hij tot 4 gratis stappen per tegel.
- **Koloniebank (nieuw, level 1):** 2 geld + 1 materiaal, T ≥ 1, 1 Geld voor de koper. Actie: betaal 5 geld en een hoofdactie, zet 1 stap op het geldspoor. Naar het voorbeeld van Martijn; de getallen zijn van Claude. Met de bank ligt er in 83% van de partijen een geldtegel van level 1, zonder in 63%.

## Afkopen

20 personages (36%) geven niets, 25 (45%) een klein effect en 11 (20%) een spoorstap.

- **Zonder opbrengst: 2 geld**, helemaal naar de pot. Alleen kaarten met rood verval: je betaalt voor bescherming.
- **Klein effect: 3 of 4 geld**, waarvan 2 naar de pot. Het effect is ongeveer 3 of 4 geld waard.
- **Spoorstap: meestal 5 geld.** De Zwarte Kaper (8), Petra (3) en de vier personages die met rood verval op het bord blijven (8 of 9) houden prijs en spoor, volgens eerdere besluiten.
- De pot krijgt per afkoop evenveel als nu. Kopen en verval veranderen niet. Elf personages geven nog steeds spoorstappen als je ze koopt.

| **Personage** | **Categorie** | **Nu** | **Voorstel** | **Soort** |
|---|---|---|---|---|
| Contractarbeiders | Kolonisten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Verstekelingen | Kolonisten | 5 → 1 I-token | 3 → 1 losse invloed | klein effect |
| Pioniersfamilie | Kolonisten | 5 → 1 D-token | 3 → 1 materiaal, en één vloot van jou is weer heel | klein effect |
| Cryo-transport 'Aurora' | Kolonisten | 5 → 1 D-token | 3 → 1 invloedskaart | klein effect |
| Raadsdelegatie | Kolonisten | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Gouverneur van de Instroom | Kolonisten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Werktuigkundige | Ingenieurs | 5 → 1 T-token | 2 → niets | zonder opbrengst |
| Wapensmid | Ingenieurs | 5 → 1 D-token | 4 → 2 materialen | klein effect |
| Chef-Werktuigbouw | Ingenieurs | 5 → 1 G-token | 3 → je volgende aankoop op een tegel kost 3 geld minder | klein effect |
| Systeemarchitect | Ingenieurs | 5 → 1 T-token | 5 → 1 T-token | spoorstap |
| Hoofd Onderhoud | Ingenieurs | 5 → 1 T-token | 3 → herstel gratis 1 ondergelopen tegel, of krijg 1 materiaal | klein effect |
| Prototype-Navigator | Ingenieurs | 5 → 1 D-token | 3 → één van je vloten heeft deze generatie +1 snelheid | klein effect |
| De Tinkerer | Ingenieurs | 5 → 1 T-token | 2 → niets | zonder opbrengst |
| Kapitein Voss | Kapiteins & Piraten | 5 → 1 D-token | 5 → 1 D-token | spoorstap |
| Commodore Rhea | Kapiteins & Piraten | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Smokkelaarsloods | Kapiteins & Piraten | 5 → 1 G-token | 4 → 2 materialen | klein effect |
| Bergingskapitein | Kapiteins & Piraten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| De Zwarte Kaper | Kapiteins & Piraten | 8 → 1 I-token | 8 → 1 I-token | spoorstap |
| Premiejager Onyx | Kapiteins & Piraten | 5 → 1 I-token | 3 → 1 invloedskaart | klein effect |
| Senator Voran | Politici | 5 → 1 D-token | 2 → niets | zonder opbrengst |
| Gezant Mira | Diplomaten | 5 → 1 I-token | 3 → 1 losse invloed | klein effect |
| Protocolchef | Diplomaten | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Consul Baret | Diplomaten | 5 → 1 G-token | 3 → 1 invloedskaart | klein effect |
| Dubbelagent | Diplomaten | 5 → 1 T-token | 2 → niets | zonder opbrengst |
| Ceremoniemeester | Diplomaten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Ambassadeur van Ganymedes | Diplomaten | 5 → 1 D-token | 3 → 1 invloedskaart | klein effect |
| Handelsmagnaat Kesh | Magnaten | 5 → 1 T-token | 3 → je volgende aankoop op een tegel kost 3 geld minder | klein effect |
| Marktspeculant | Magnaten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Investeerder Solari | Magnaten | 5 → 1 G-token | 5 → 1 G-token | spoorstap |
| Monopolist Vance | Magnaten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Tycoon Vashti | Magnaten | 5 → 1 D-token | 4 → 2 materialen | klein effect |
| Handelsraad-lid | Magnaten | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Koerier Renn | Magnaten | 5 → 1 I-token | 3 → 1 invloedskaart | klein effect |
| Dr. Yuen | Wetenschappers | 5 → 1 T-token | 3 → 1 losse invloed | klein effect |
| Kwantumfysicus Aldric | Wetenschappers | 5 → 1 D-token | 3 → bekijk de bovenste 3 ontwikkelingskaarten en leg ze terug in een volgorde naar keuze | klein effect |
| Xenobioloog Petra | Wetenschappers | 3 → 1 T-token | 3 → 1 T-token | spoorstap |
| Onderzoeksdirecteur Holm | Wetenschappers | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Astrofysica Chen | Wetenschappers | 5 → 1 D-token | 5 → 1 D-token | spoorstap |
| Laboratoriumhoofd Dietz | Wetenschappers | 5 → 1 T-token | 2 → niets | zonder opbrengst |
| Kapitein-Generaal Osei | Commandanten | 5 → 1 D-token | 4 → 2 materialen | klein effect |
| Squadron Leader Vray | Commandanten | 5 → 1 D-token | 2 → niets | zonder opbrengst |
| Wapeningenieur Baas | Commandanten | 5 → 1 T-token | 3 → je volgende aankoop op een tegel kost 3 geld minder | klein effect |
| Admiraal Thessaly | Commandanten | 5 → 1 D-token | 3 → één van je vloten heeft deze generatie +1 snelheid | klein effect |
| Kolonel Reyk | Commandanten | 5 → 1 G-token | 2 → niets | zonder opbrengst |
| Veteraan Kade | Commandanten | 5 → 1 I-token | 3 → één van je vloten heeft deze generatie +1 snelheid | klein effect |
| Magistraat Corwin | Politici | 5 → 1 I-token | 3 → 1 losse invloed | klein effect |
| Propagandist Ilva | Politici | 5 → 1 I-token | 2 → niets | zonder opbrengst |
| Rechter Sebe | Politici | 5 → 1 I-token | 5 → 1 I-token | spoorstap |
| Senator Malbrec | Politici | 5 → 1 T-token | 2 → niets | zonder opbrengst |
| Crisismanager Dahl | Politici | 5 → 1 T-token | 3 → kies 1 tegel; die kan deze generatie niet onderlopen | klein effect |
| Verkenner Solveig | Kapiteins & Piraten | 5 → 1 D-token | 3 → bekijk de bovenste 2 kaarten van laag 2 of 3 en leg ze terug in een volgorde naar keuze | klein effect |
| Ploegbaas Mei Tanaka | Kolonisten | 5 → 1 T-token | 4 → 2 materialen | klein effect |
| Sluismeester Kaan | Ingenieurs | 8 → 1 G-token | 8 → 1 G-token | spoorstap |
| Noor Haddad | Diplomaten | 9 → 1 T-token | 9 → 1 T-token | spoorstap |
| Livia Castellane | Magnaten | 8 → 1 D-token | 8 → 1 D-token | spoorstap |
| Amara Diallo | Politici | 8 → 1 I-token | 8 → 1 I-token | spoorstap |

## Wat meeverandert bij akkoord

- §9 (stappen, bouwen met de pot), §14 (afkopen, kaartanatomie), §15 (prijs per stap), §16, Bijlage A en Bijlage C, `data/infrastructuur.csv`, `data/ontwikkelingskaarten.csv`, de regelmotor, de kaartbeelden en het bord.
- **Propaganda-array** (8 geld, 1 geld korting op afkopen), het afkoopdeel van **Monopolie-positie** en de invloedskaart **Doorgestreepte rekening** (4 geld korting, minimaal 2 betalen; PR 96) worden minder waard, omdat afkopen goedkoper wordt. Die hebben daarna een nieuwe tekst nodig.

## Te meten in de testpartij

- Hoeveel stappen elke familie per bron krijgt, en of de familie die vooroploopt op technologie uitloopt via level 3 en 4.
- Hoe vaak iemand een kaart zonder opbrengst afkoopt.

De keuzes staan per tegel en per kaart op de keuzepagina, onderwerp "Sporen via gebouwen".
