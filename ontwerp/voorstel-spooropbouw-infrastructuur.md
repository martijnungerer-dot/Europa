# Voorstel: sporen opbouwen met infrastructuur

VOORSTEL (29-12-2026), nog geen besluit. Aanleiding: Martijn wil dat sporen vooral met infrastructuur worden opgebouwd en dat minstens 30%, misschien 40%, van de personages bij afkopen niets oplevert. Regels en data zijn niet veranderd. Vervangt bij akkoord het besluit van 27-12-2026 dat bijna elke afkoop 5 geld kost en een spoorstap geeft.

## Wat er nu gebeurt

Alle 56 personages geven bij afkopen een spoorstap, meestal voor 5 geld. Een tegel van level 1, 2 of 3 geeft er ook maar één, voor 4, 8 of 12 geldwaarde. Vanaf level 2 is afkopen dus de goedkoopste weg. Bovendien geeft geen tegel van level 1 of 2 een stap op het geldspoor.

Schatting per familie over een hele partij (`ontwerp/rekenmodellen/spooropbouw.py`, 4 families):

| **Bron** | **Nu** | **Voorstel** |
|---|---|---|
| Facties | 10,2 | 7,9 |
| Infrastructuur | 3,5 | 7,2 |
| Afkopen | 2,8 | 1,2 |
| Personages kopen, hemellichamen, missie en overig | 6,4 | 6,3 |
| **Totaal** | **22,9** | **22,6** |

De spoor-VP aan het einde blijven ook gelijk (8,3 nu, 8,1 straks). Kopen families veel meer af (de helft van 0,5 kaart per beurt), dan komt nu 6,2 van de 25,6 stappen uit afkopen; in het voorstel ongeveer 1,8. Bouwen families minder (ongeveer 13 van de 15 vrije plekken), dan gaan de tegels van 2,4 naar 4,8 stappen.

**Grenzen van het model.** Het is geen spelsimulatie. Hoe vaak families kopen, afkopen, bouwen en claimen zijn aannames, in beide kolommen dezelfde. In het voorstel zoekt iedereen bij het afkopen gericht naar de goedkope spoorkaarten; dat is de ongunstige kant.

## Tegels

**Regel:** wie een tegel koopt, krijgt evenveel stappen als het level (keuze van Martijn, 29-12-2026). Meer dan 2 op hetzelfde spoor mag, en extremen en onbalans mogen ook. Elke stap kost zo 4 geldwaarde. Prijzen, voorwaarden en het maximum van 2 tegels per generatie blijven gelijk. De ankertegels (Engineering Bay, Pompstation, Scheepswerf) liggen er vanaf de opzet en geven dus normaal niemand iets.

| **Tegel** | **Level** | **Nu voor de koper** | **Voorstel en keuze Martijn** | **Extremer voorstel** |
|---|---|---|---|---|
| Engineering Bay | 1 | 1 Tech | 1 Tech |  |
| InterJovian Motion Systems | 1 | 1 Deep Space | 1 Deep Space |  |
| Sensorpost | 1 | 1 Tech | 1 Tech |  |
| Constructiewerf | 1 | 1 Deep Space | 1 Deep Space |  |
| Extractieplatform | 1 | 1 Deep Space | 1 Geld |  |
| Datacentrum | 1 | 1 Tech | 1 Tech |  |
| Diplomatiek Kantoor | 1 | 1 Invloed | 1 Invloed |  |
| Mediastation | 1 | 1 Invloed | 1 Invloed |  |
| Pompstation | 1 | — | 1 Tech |  |
| Diepteboorstation | 1 | — | 1 Geld |  |
| Scheepswerf | 1 | 1 Deep Space | 1 Deep Space |  |
| Wapendepot | 2 | 1 Tech | 1 Tech + 1 Deep Space |  |
| InterJovian Motion Systems | 2 | 1 Deep Space | 2 Deep Space |  |
| Schildfaciliteit | 2 | 1 Tech | 2 Tech |  |
| Raffinaderij | 2 | 1 Deep Space | 1 Geld + 1 Deep Space |  |
| Inlichtingendienst | 2 | 1 Invloed | 1 Invloed + 1 Tech |  |
| Onderhoudscorps | 2 | — | 1 Tech + 1 Geld |  |
| Rekruteringscentrum | 2 | — | 2 Invloed | 1 naar keuze |
| InterJovian Motion Systems | 3 | 1 Deep Space | 2 Deep Space + 1 Tech | 3 Deep Space |
| Wapenarsenaal | 3 | 1 Tech | 2 Tech + 1 Deep Space |  |
| Hooggerechtshof | 3 | 1 Invloed | 2 Invloed + 1 Geld | 3 Invloed |
| Academie | 3 | 1 Geld | 3 Tech |  |
| Kelpkoepel | 3 | 1 Geld | 3 Geld |  |
| Commandocentrum | 4 | 2 Invloed | 3 Deep Space + 1 Invloed |  |
| Het Conglomeraat | 4 | 2 Geld | 2 Geld + 2 Invloed | 3 Geld + 1 Invloed |
| Getijdencentrale | 4 | 1 Geld + 1 Invloed | 2 Geld + 1 Deep Space + 1 Invloed | 3 naar keuze |
| De Grote Sluis | 4 | 1 Deep Space + 1 Geld | 2 Deep Space + 2 Geld |  |

- **Diepteboorstation, Onderhoudscorps, Rekruteringscentrum en Pompstation** hebben in `data/` nog geen aanschafprijs. Voorstel: de gewone prijs van hun level, net als de Kelpkoepel en De Grote Sluis.
- **Bouwen met de pot (§9):** de winnaar van het Technisch Gilde krijgt geen stappen (keuze van Martijn, 29-12-2026: het Gilde hoort bij de kolonie, niet bij een familie).
- **Koloniebank (nieuw, level 1):** 2 geld + 1 materiaal, T ≥ 1, 1 Geld voor de koper. Actie: betaal 5 geld en een hoofdactie, zet 1 stap op het geldspoor. Naar het voorbeeld van Martijn; de getallen zijn van Claude. Met de bank ligt er in 83% van de partijen een geldtegel van level 1, zonder in 63%.

### Alle combinaties

Er zijn 69 combinaties met vaste stappen en 3 met stappen naar keuze; naar keuze geeft één stap minder dan het level. Berekend met `ontwerp/rekenmodellen/spoorcombinaties.py`. Waarde = extra inkomen plus 9 geld per spoor-VP, voor de familie waar de tegel het best past. Wat een spoor je onderweg laat doen, telt niet mee; daarvoor staat erbij hoeveel drempels je minstens een generatie eerder haalt. Het is een schatting.

- **Geld** is het meest waard, vooral vroeg: op level 1 bijna drie keer zoveel als een ander spoor.
- **Technologie** vervalt op level 4 helemaal, want kopen kan pas bij T9 (De Grote Sluis: T7). Op level 3 vervalt van 3 technologie gemiddeld 1,8 stap, maar de koper kan er wel eerder level 4 mee bereiken.
- **Naar keuze** is met één stap minder nog steeds beter dan elke combinatie zonder geld.
- Het extremere voorstel voor vijf tegels verandert het totaal niet: 22,2 stappen per familie, tegen 22,4 zonder.

**Level 1: 4 combinaties**

| **Stappen** | **Waarde** | **Geld** | **VP** | **Vervallen stappen** | **Drempels eerder** |
|---|---|---|---|---|---|
| 1 Geld | 12 | 7,4 | 0,5 | 0,1 | 0,0 |
| 1 Tech | 4 | 0,0 | 0,5 | 0,3 | 1,3 |
| 1 Invloed | 4 | 0,0 | 0,4 | 0,1 | 1,0 |
| 1 Deep Space | 4 | 0,0 | 0,4 | 0,1 | 1,4 |

**Level 2: 11 combinaties**

| **Stappen** | **Waarde** | **Geld** | **VP** | **Vervallen stappen** | **Drempels eerder** |
|---|---|---|---|---|---|
| 2 Geld | 20 | 11,0 | 1,0 | 0,2 | 0,0 |
| 1 Geld + 1 Tech | 14 | 5,1 | 1,0 | 0,4 | 0,8 |
| 1 Geld + 1 Invloed | 13 | 5,1 | 0,9 | 0,3 | 0,8 |
| 1 Geld + 1 Deep Space | 13 | 5,1 | 0,9 | 0,2 | 0,9 |
| 1 naar keuze | 11 | 3,1 | 0,9 | 0,0 | 0,4 |
| 1 Tech + 1 Invloed | 8 | 0,0 | 0,9 | 0,4 | 1,6 |
| 2 Deep Space | 8 | 0,0 | 0,9 | 0,3 | 1,5 |
| 2 Tech | 8 | 0,0 | 0,9 | 0,7 | 1,2 |
| 1 Tech + 1 Deep Space | 8 | 0,0 | 0,9 | 0,3 | 1,6 |
| 2 Invloed | 8 | 0,0 | 0,8 | 0,3 | 1,4 |
| 1 Deep Space + 1 Invloed | 7 | 0,0 | 0,8 | 0,1 | 1,5 |

**Level 3: 21 combinaties**

| **Stappen** | **Waarde** | **Geld** | **VP** | **Vervallen stappen** | **Drempels eerder** |
|---|---|---|---|---|---|
| 3 Geld | 23 | 9,5 | 1,5 | 0,4 | 0,0 |
| 2 Geld + 1 Deep Space | 19 | 6,3 | 1,4 | 0,2 | 0,7 |
| 2 Geld + 1 Invloed | 19 | 6,3 | 1,4 | 0,5 | 0,6 |
| 2 naar keuze | 18 | 4,5 | 1,5 | 0,0 | 0,6 |
| 2 Geld + 1 Tech | 18 | 6,3 | 1,3 | 0,8 | 0,3 |
| 1 Geld + 2 Deep Space | 15 | 3,0 | 1,4 | 0,1 | 1,2 |
| 1 Geld + 1 Deep Space + 1 Invloed | 14 | 3,0 | 1,3 | 0,3 | 1,3 |
| 1 Geld + 2 Invloed | 14 | 2,6 | 1,3 | 0,6 | 1,0 |
| 1 Geld + 1 Tech + 1 Invloed | 14 | 2,6 | 1,3 | 0,8 | 0,9 |
| 1 Geld + 2 Tech | 14 | 2,6 | 1,3 | 1,2 | 0,6 |
| 1 Geld + 1 Tech + 1 Deep Space | 14 | 2,6 | 1,3 | 0,6 | 0,9 |
| 3 Deep Space | 12 | 0,0 | 1,4 | 0,1 | 1,6 |
| 3 Invloed | 12 | 0,0 | 1,4 | 0,1 | 1,4 |
| 2 Deep Space + 1 Invloed | 12 | 0,0 | 1,3 | 0,2 | 1,7 |
| 1 Deep Space + 2 Invloed | 12 | 0,0 | 1,3 | 0,1 | 1,7 |
| 1 Tech + 2 Deep Space | 12 | 0,0 | 1,3 | 0,5 | 1,4 |
| 2 Tech + 1 Invloed | 11 | 0,0 | 1,2 | 1,2 | 1,2 |
| 1 Tech + 1 Deep Space + 1 Invloed | 11 | 0,0 | 1,2 | 0,6 | 1,5 |
| 1 Tech + 2 Invloed | 11 | 0,0 | 1,2 | 0,9 | 1,3 |
| 2 Tech + 1 Deep Space | 11 | 0,0 | 1,2 | 1,0 | 1,2 |
| 3 Tech | 9 | 0,0 | 1,0 | 1,8 | 0,9 |

**Level 4: 36 combinaties**

| **Stappen** | **Waarde** | **Geld** | **VP** | **Vervallen stappen** | **Drempels eerder** |
|---|---|---|---|---|---|
| 4 Geld | 24 | 6,8 | 1,9 | 0,7 | 0,0 |
| 3 Geld + 1 Deep Space | 22 | 4,7 | 1,9 | 0,6 | 0,5 |
| 3 naar keuze | 22 | 3,9 | 2,0 | 0,1 | 0,6 |
| 3 Geld + 1 Invloed | 22 | 5,0 | 1,9 | 0,6 | 0,5 |
| 2 Geld + 2 Deep Space | 21 | 3,3 | 1,9 | 0,3 | 0,9 |
| 2 Geld + 1 Deep Space + 1 Invloed | 20 | 3,3 | 1,8 | 0,6 | 0,9 |
| 2 Geld + 2 Invloed | 19 | 3,2 | 1,8 | 0,6 | 1,0 |
| 1 Geld + 3 Deep Space | 19 | 1,7 | 1,9 | 0,2 | 1,3 |
| 3 Geld + 1 Tech | 18 | 5,0 | 1,5 | 1,4 | 0,0 |
| 1 Geld + 2 Deep Space + 1 Invloed | 18 | 1,7 | 1,8 | 0,5 | 1,4 |
| 1 Geld + 3 Invloed | 17 | 1,1 | 1,8 | 0,6 | 1,2 |
| 4 Invloed | 17 | 0,0 | 1,9 | 0,3 | 1,6 |
| 4 Deep Space | 16 | 0,0 | 1,8 | 0,3 | 1,6 |
| 1 Deep Space + 3 Invloed | 16 | 0,0 | 1,8 | 0,3 | 1,7 |
| 1 Geld + 1 Deep Space + 2 Invloed | 16 | 1,1 | 1,7 | 0,7 | 1,3 |
| 2 Geld + 1 Tech + 1 Deep Space | 16 | 3,3 | 1,4 | 1,3 | 0,5 |
| 3 Deep Space + 1 Invloed | 16 | 0,0 | 1,8 | 0,5 | 1,7 |
| 2 Deep Space + 2 Invloed | 16 | 0,0 | 1,7 | 0,5 | 1,7 |
| 2 Geld + 1 Tech + 1 Invloed | 16 | 3,3 | 1,4 | 1,6 | 0,4 |
| 1 Geld + 1 Tech + 2 Deep Space | 14 | 1,7 | 1,4 | 1,1 | 0,9 |
| 1 Geld + 1 Tech + 1 Deep Space + 1 Invloed | 13 | 1,7 | 1,3 | 1,4 | 0,9 |
| 1 Geld + 1 Tech + 2 Invloed | 13 | 1,5 | 1,3 | 1,5 | 1,0 |
| 1 Tech + 3 Invloed | 13 | 0,0 | 1,4 | 1,1 | 1,2 |
| 1 Tech + 3 Deep Space | 13 | 0,0 | 1,4 | 1,1 | 1,3 |
| 2 Geld + 2 Tech | 12 | 3,3 | 1,0 | 2,3 | 0,0 |
| 1 Tech + 1 Deep Space + 2 Invloed | 12 | 0,0 | 1,3 | 1,2 | 1,3 |
| 1 Tech + 2 Deep Space + 1 Invloed | 12 | 0,0 | 1,3 | 1,4 | 1,3 |
| 1 Geld + 2 Tech + 1 Deep Space | 10 | 1,7 | 0,9 | 2,1 | 0,5 |
| 1 Geld + 2 Tech + 1 Invloed | 9 | 1,7 | 0,9 | 2,4 | 0,4 |
| 2 Tech + 2 Deep Space | 8 | 0,0 | 0,9 | 2,1 | 0,8 |
| 2 Tech + 2 Invloed | 8 | 0,0 | 0,9 | 2,0 | 0,9 |
| 2 Tech + 1 Deep Space + 1 Invloed | 8 | 0,0 | 0,9 | 2,2 | 0,9 |
| 1 Geld + 3 Tech | 6 | 1,7 | 0,5 | 3,1 | 0,0 |
| 3 Tech + 1 Invloed | 4 | 0,0 | 0,5 | 3,0 | 0,5 |
| 3 Tech + 1 Deep Space | 4 | 0,0 | 0,4 | 3,0 | 0,5 |
| 4 Tech | 0 | 0,0 | 0,0 | 4,0 | 0,0 |

## Facties

Martijn wil de facties van ongeveer 10 naar ongeveer 8 stappen brengen (29-12-2026, projectchat). Hoe, is een voorstel van Claude:

| **Variant** | **Facties** | **Totaal** | **Haalt T6** |
|---|---|---|---|
| Nu, met de nieuwe tegels en afkopen | 9,9 | 24,5 | 89% |
| **Denktank 1 Tech + 1 Invloed (was 2 + 1) en Corporatie 1 Geld (was 2), ook op de 2e plaats (advies)** | 7,9 | 22,6 | 82% |
| Denktank idem, 2e plaats alleen 1 Tech; Corporatie alleen op de 2e plaats 1 Geld | 8,6 | 23,2 | 82% |
| Gilde geen Tech, Prospecteerders alleen 1 Deep Space | 8,5 | 22,8 | 71% |

In het advies eindigt het geldspoor gemiddeld op 5,1 (nu 5,8). De actie van de Koloniebank zit niet in het model en kan dat opvangen. Alle andere beloningen van de facties blijven gelijk.

## Afkopen

20 personages (36%) geven niets, 25 (45%) een klein effect en 11 (20%) een spoorstap.

- **Zonder opbrengst: 2 geld**, helemaal naar de pot. Alleen kaarten met rood verval: je betaalt voor bescherming.
- **Klein effect: 3 of 4 geld**, waarvan 2 naar de pot. Het effect is ongeveer 3 of 4 geld waard.
- **Spoorstap: meestal 5 geld.** De Zwarte Kaper (8), Petra (3) en de vier personages die met rood verval op het bord blijven (8 of 9) houden prijs en spoor, volgens eerdere besluiten.
- De pot krijgt per afkoop evenveel als nu. Kopen verandert niet, het verval alleen bij de kaarten hieronder. Elf personages geven nog steeds spoorstappen als je ze koopt.

De tabel hieronder is het voorstel. Wat Martijn op 29-12 op de keuzepagina anders koos (Kolonisten, Ingenieurs, Kapiteins & Piraten), is er nog niet in verwerkt.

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
| Handelsmagnaat Kesh | Magnaten | 5 → 1 T-token | 3 → je volgende aankoop op een tegel kost 4 geld minder | klein effect |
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
| Wapeningenieur Baas | Commandanten | 5 → 1 T-token | 3 → je volgende aankoop op een tegel kost 4 geld minder | klein effect |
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

### Standaard: niets doen kost twee keer zoveel als afkopen

Martijn merkte op (29-12-2026) dat afkopen zonder opbrengst vaak evenveel kost als het verval zelf. Voorstel van Claude: afkopen zonder opbrengst blijft 2 geld, het verval van die kaarten wordt ongeveer 4 geld waard (1 materiaal telt als 2 geld, 1 losse invloed als 2 tot 3). Met de keuzes van Martijn tot nu toe blijven 16 van de 56 kaarten (29%) zonder opbrengst. In de simulatie van de ontwikkelingslijn (8.000 partijen, 51 personages) kost dit een familie gemiddeld ongeveer 3 geld extra over een hele partij. De Raadsdelegatie blijft gelijk: die kost al elke ronde 1 geld of een hoofdactie.

| **Personage** | **Verval nu** | **Voorstel** |
|---|---|---|
| Contractarbeiders | Je volgende infrastructuuractivatie kost 2 geld extra. | Je volgende infrastructuuractivatie kost 4 geld extra. |
| Bergingskapitein | Verlies 1 materiaal. | Verlies 2 materialen. |
| Senator Voran | De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt, betaal je 2 geld aan de pot. | De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt, betaal je 4 geld aan de pot. |
| Protocolchef | Verlies 2 geld aan een vormfout. | Verlies 4 geld aan een vormfout. |
| Dubbelagent | Je volgende factiebod leg je open neer. | Je volgende factiebod leg je open neer. Verlies ook 2 geld. |
| Ceremoniemeester | Het feest is bij jou. Verlies 2 geld. | Het feest is bij jou. Verlies 4 geld. |
| Marktspeculant | Verlies 3 geld. | Verlies 4 geld. |
| Monopolist Vance | Kies: betaal 3 geld of verlies 1 losse invloed. | Kies: betaal 4 geld of verlies 2 losse invloed. |
| Handelsraad-lid | Een lading die niemand wil. Kies: houd hem en betaal 4 geld, of leg 2 geld op de kaart en geef hem door naar links. Wie hem houdt, krijgt het geld dat erop ligt. | Een lading die niemand wil. Kies: houd hem en betaal 6 geld, of leg 4 geld op de kaart en geef hem door naar links. Wie hem houdt, krijgt het geld dat erop ligt. |
| Onderzoeksdirecteur Holm | Verlies 1 losse invloed. | Verlies 2 losse invloed. |
| Laboratoriumhoofd Dietz | Betaal 2 geld aan de pot. | Betaal 4 geld aan de pot. |
| Squadron Leader Vray | Eén schip naar jouw keuze krijgt 1 schade. Zou het sneuvelen of heb je geen schip, betaal dan 2 geld. | Twee schepen naar jouw keuze krijgen elk 1 schade. Kan dat niet zonder dat er een sneuvelt, betaal dan 4 geld. |
| Kolonel Reyk | Kies: betaal 3 geld soldij of verlies 1 schip naar jouw keuze. | Kies: betaal 4 geld soldij of verlies 1 schip naar jouw keuze. |
| Propagandist Ilva | Verlies 1 losse invloed. | Verlies 2 losse invloed. |
| Senator Malbrec | Je volgende ontdekking kost 1 materiaal. Heb je dat niet, dan mag je niet ontdekken. | Je volgende ontdekking kost 2 materialen. Heb je die niet, dan mag je niet ontdekken. |

## Wat meeverandert bij akkoord

- §7 (Denktank en Corporatie), §9 (stappen, bouwen met de pot), §14 (afkopen, kaartanatomie), §15 (prijs per stap), §16, Bijlage A en Bijlage C, `data/infrastructuur.csv`, `data/ontwikkelingskaarten.csv`, de regelmotor, de kaartbeelden en het bord.
- **Propaganda-array** (8 geld, 1 geld korting op afkopen), het afkoopdeel van **Monopolie-positie** en de invloedskaart **Doorgestreepte rekening** (4 geld korting, minimaal 2 betalen; PR 96) worden minder waard, omdat afkopen goedkoper wordt. Die hebben daarna een nieuwe tekst nodig.

## Te meten in de testpartij

- Hoeveel stappen elke familie per bron krijgt, en of de familie die vooroploopt op technologie uitloopt via level 3 en 4.
- Hoe vaak iemand een kaart zonder opbrengst afkoopt.

De keuzes staan per tegel en per kaart op de keuzepagina, onderwerp "Sporen via gebouwen".
