# Plan: wetten op de tijdlijn

GEKOZEN door Martijn (29-12-2026, keuzepagina): alle tien keuzes volgens het advies, en vier zwaardere wetten. De regels en data zijn aangepast; `regels/19-permanente-wetten.md` is leidend. Dit document bewaart de onderbouwing. Ook de twee invloedskaarten, de regelmotor en het digitale bord zijn aangepast. Nog te doen: Corwin en Malbrec (bij de spooropbouw).

## In het kort

De winnaar van de Kolonistenraad trekt drie wetten van een gesloten stapel en kiest er één. Die wet ligt in de volgende generatie op de tijdlijn, tussen vier eventkaarten. Wordt de wet actief, dan stemt de tafel. De uitslag geeft de pot geld en de wet geldt meteen.

De statusfase wordt een stap korter. De pot blijft even krap als nu, als een wet gemiddeld bijna 4 geld oplevert.

## Wat Martijn heeft gezegd

- De winnaar van de Kolonistenraad kiest uit drie wetten van een gesloten stapel. De andere twee worden teruggeschud.
- De gekozen wet komt bij vier kaarten op de volgende tijdlijn. Er komt dus één eventkaart minder in het spel.
- Uit de stemming moet waarschijnlijk iets komen dat effect heeft op de pot.
- Er komen manieren om een wet weg te halen (veel voorwaarden) en om opnieuw te stemmen over een geldende wet (minder voorwaarden): met invloedskaarten, ontwikkelingskaarten en een special op een familiebord.
- Geldende wetten houden hun plek.

Al het andere hieronder is een voorstel van Claude.

## Zo werkt het

1. **Kiezen (statusfase stap 9).** Bij het klaarleggen van de nieuwe tijdlijn trekt de winnaar van de Kolonistenraad drie wetten en bekijkt ze geheim. Eén kiest hij; de andere twee schudt hij terug.
2. **Op de tijdlijn.** De gekozen wet wordt open tussen de vier eventkaarten geschud. Iedereen ziet dus vanaf het begin van de generatie wanneer de stemming komt, en kan ervoor sparen.
3. **Stemmen (einde van de ronde).** Is de wet aan de beurt, dan kiest elke familie tegelijk en gesloten links, midden of rechts, met losse invloed en legitimiteit erbij. Tellen en gelijkspel blijven zoals in §19.1. Wie de wet op de tijdlijn bracht, heeft +1 stemkracht en beslist bij gelijkspel.
4. **De pot.** De aangenomen variant geeft het bedrag op de kaart aan de pot.
5. **De wet geldt** direct, tot het einde van het spel of tot iemand haar weghaalt.

**Bijzondere gevallen**

- **Generatie 1** heeft vijf eventkaarten en geen wet. Er zijn dus hooguit vier gewone stemmingen per spel, in generatie 2 tot en met 5.
- **Niemand won de Kolonistenraad:** dan liggen er vijf eventkaarten, volgens de tabel van nu.
- **Generatie 5:** de winnaar van de Kolonistenraad krijgt alleen nog zijn 2 VP, want er komt geen tijdlijn meer.
- **De wet schuift voorbij ronde 5,** bijvoorbeeld door een Corporatiekaart. Dan stemt de tafel in statusfase stap 5, vóór het onderhoud, net als bij andere restkaarten.
- **"Deze generatie" in een wettekst** telt de hele generatie, ook de rondes vóór de stemming. Wie de Universele burgerdienst ziet liggen, kan er dus rekening mee houden.

**De tijdlijn.** Steeds valt een kaart uit de laagste fase weg:

| Generatie | Nu | Straks | Eventgeld nu | Eventgeld straks |
|---|---|---|---|---|
| 1 | 5 fase I | 5 fase I | 14 | 14 |
| 2 | 3 fase I, 2 fase II | 2 fase I, 2 fase II + wet | 16 | 13 |
| 3 | 1 fase I, 3 fase II, 1 fase III | 3 fase II, 1 fase III + wet | 19 | 16 |
| 4 | 3 fase II, 2 fase III | 2 fase II, 2 fase III + wet | 21 | 17 |
| 5 | 1 fase II, 4 fase III | 4 fase III + wet | 23 | 19 |

In een partij komen er 21 in plaats van 25 eventkaarten langs, en gemiddeld 8 tot 9 grote gebeurtenissen in plaats van 10.

## Wat de pot krijgt

Zonder vervanging mist de pot 3 tot 4 geld per generatie. Voorstel: elke variant krijgt een eigen bedrag. **Hoe meer een wet de pot daarna kost, hoe meer zij nu geeft.** De tafel kiest dus tussen geld nu en een goede wet later.

| Wat de wet de pot daarna per generatie doet | Bedrag bij de stemming |
|---|---|
| Kost ongeveer 4 of meer | 6 |
| Kost 1 of 2 | 5 |
| Bijna niets | 4 |
| Geeft 1 of 2 | 3 |
| Geeft 3 of meer | 2 |

| Wet | Links | Midden | Rechts |
|---|---|---|---|
| 1. Koloniale welvaart | Progressieve herverdeling 4 | Koloniale reservebijdrage 2 | Burgerdividend 6 |
| 2. Infrastructuur | Publieke exploitatie 3 | Gebruikersbijdrage 3 | Deregulering van de bouw 6 (was 5 vóór de zwaardere tekst) |
| 3. Buitenaardse claims | Gemeenschappelijk erfgoed 3 | Exploratievergunningen 3 | Eerste claimdoctrine 5 |
| 4. Kennisstatuut | Open protocollen 4 | Publieke certificering 4 | Patentrechten 4 |
| 5. Arbeidsstatuut | Universele burgerdienst 2 | Vrijwillige arbeidsreserve 4 | Vrije arbeidsmarkt 4 |
| 6. Veiligheidsdoctrine | Demilitarisering 4 | Inzetregels 3 | Gemilitariseerde grens 6 |
| 7. Gemeenschappelijke opdracht | Collectieve plicht 3 | Gedeelde verantwoordelijkheid 4 | Vrijwillig initiatief 2 |
| 8. Bestuursstatuut | Coalitiebestuur 4 | Consultatierecht 4 | Mandaat van de winnaar 4 |
| 9. Migratiestatuut | Open vestigingsbeleid 5 | Gereguleerde toelating 4 | Immigratiestop 3 |
| 10. Koloniale productie | Gemeenschappelijke productie 3 | Gereguleerde aanbesteding 3 | Beschermde concessies 4 |
| 11. Geautomatiseerde exploitatie | Menselijke arbeid voorop 4 | Gereguleerde automatisering 2 | Volledige robotisering 4 |

Gemiddelde kans per generatie dat de pot tekortkomt (`ontwerp/rekenmodellen/wetten-tijdlijn.py`):

| | Rustig bouwen | Veel bouwen |
|---|---|---|
| Nu | 13% | 31% |
| Wet op de tijdlijn, zonder geld | 24% | 45% |
| Vast 4 geld per stemming | 12% | 30% |
| Bedrag per variant, met lichte wetten | 13% | 30% |
| **Zoals gekozen: bedrag per variant, met de vier zwaardere wetten** | **14%** | **30%** |

Het model gaat uit van 4 families, 2 geld per missievakje en per afkoop, een winnaar van de Kolonistenraad in elke generatie en willekeurig aangenomen varianten. Rampen, ruil, bezettingsgeld en verlaging van het onderhoud tellen niet mee. Het is dus een vergelijking, geen voorspelling.

## Opnieuw stemmen en weghalen

**Herstemming.** Wijs een geldende wet aan. Aan het einde van deze ronde, na de tijdlijn, stemt de tafel opnieuw over de drie varianten. De nieuwe uitslag vervangt de oude.

- Tellen gaat zoals bij een gewone stemming. Wie de herstemming begon, beslist bij gelijkspel.
- De pot krijgt niets.
- Alleen de familie met de grootste steun achter de winnende variant krijgt VP: 1. Zo kan de tafel er geen puntenmachine van maken.
- Over dezelfde wet hooguit één herstemming per generatie.

**Weghalen.** De wet stopt meteen en de kaart gaat uit het spel. Er wordt niet gestemd en de pot houdt het geld van de stemming.

| Waar | Wat | Voorstel | Wat het vervangt |
|---|---|---|---|
| Ontwikkelingskaart Magistraat Corwin | Herstemming | 6 geld, geen voorwaarde; +2 stemkracht bij wetstemmingen deze generatie. Verval blijft: bekijk de bovenste wetkaart, laat liggen of leg onderop | Een wetkaart in de rij vervangen |
| Ontwikkelingskaart Senator Malbrec | Weghalen | 8 geld, I ≥ 4, en lever 2 legitimiteit in. Verval blijft | 6 geld voor 2 legitimiteit; dat doet Senator Voran ook al precies zo |
| Invloedskaart Herstemming | Herstemming | Betaal 2 invloed, in je eigen beurt in de biedfase | Het tweede kaartontwerp met Onder vier ogen (IK-14) |
| Invloedskaart Nietig verklaard (topeffect) | Weghalen | I ≥ 6 en een Politicus in je huis; lever 2 legitimiteit in | Het tweede kaartontwerp met Ongeluk in de luchtsluis (IK-16) |
| Huis Sarra (Diplomaat) | Herstemming | Eén keer per spel, gratis, in je eigen beurt vanaf generatie 3 | +1 stemkracht bij één wetstemming |

Onder vier ogen en Ongeluk in de luchtsluis staan nu elk op twee kaartontwerpen. Ze verdwijnen dus niet, maar komen half zo vaak voor.

**Wet 11 rechts** (Volledige robotisering) stopt kaarten in de decks van laag 2 en 3. Vervalt die wet, zoek dan de twee kaarten Uitgeputte sector op, haal ze eruit en schud de decks.

## De vier zwaardere wetten

Gekozen door Martijn op de keuzepagina. De andere varianten blijven licht.

| Variant | Was | Is | Gevolg voor de pot |
|---|---|---|---|
| Progressieve herverdeling | 2 geld van de hoogste naar de laagste G | 4 geld | Geen |
| Deregulering van de bouw | Bouwen 1 goedkoper, onderhoud 2 hoger | Bouwen 2 goedkoper, onderhoud 4 hoger | 4 per generatie; geeft bij de stemming 6 in plaats van 5 |
| Coalitiebestuur | De winnaar geeft 1 invloed aan de 2e plaats | De winnaar geeft een van zijn beloningen weg | Geen |
| Volledige robotisering | 1 geld extra per claim, 1 Uitgeputte sector per laag | 3 geld extra per claim, 2 per laag | Geen |

Open: houden Deregulering (+2) en Robotisering (+1) hun stembonus? Vraag `wt-bonus` op de keuzepagina.

## Welke besluiten vervallen

| Besluit van 27 en 28-12 | Wordt |
|---|---|
| Vijf wetten op volgorde vanaf het begin, met zichtbare namen | Gesloten stapel van elf; de winnaar van de Kolonistenraad trekt er drie |
| De winnaar legt een wet bovenaan de rij | Hij kiest de wet voor de volgende tijdlijn |
| Elke generatie een stemming, ook zonder winnaar | Geen winnaar, dan geen wet |
| Stemmen in statusfase stap 7c | Stemmen aan het einde van een ronde; stap 7c vervalt |
| Een wet geldt vanaf de volgende generatie | Zij geldt direct |
| Generatie 5 stemt alleen om de VP | Generatie 5 stemt over een wet die nog dezelfde generatie werkt |
| Een aangenomen wet blijft altijd gelden | Zij kan opnieuw in stemming komen of verdwijnen |

## Wat blijft

- Alle elf wetteksten met links, midden en rechts, en de stembonussen.
- Tegelijk en gesloten stemmen, de manier van tellen, en Hooggerechtshof na het onthullen.
- 2 VP voor wie op de winnende variant stemde, 1 VP voor de grootste steun, en altijd 2 VP voor de winnaar van de Kolonistenraad.
- Wetten maken de pot niet blijvend rijker. Het geld bij de stemming vervangt alleen de eventkaart.
- De plek van geldende wetten: linksboven bij de families op het digitale bord, met een marker op het aangenomen deel. De stapel met komende wetten daarboven verdwijnt.
- De invloedskaart Motie van orde: 2 stemkracht extra na het onthullen.

**Even zwaar als nu.** Omdat een wet direct geldt, liggen er in elke generatie evenveel wetten op tafel als onder de huidige regels: één in generatie 2 en vier in generatie 5, als elke generatie iemand de Kolonistenraad wint.

## Waar je op moet letten

- **De Diplomaat verliest punten.** Er is één gewone stemming minder. In ons puntenmodel daalt zijn winstkans met ongeveer 4 tot 5 procentpunt. Herstemmingen en het nieuwe huiseffect geven iets terug, maar hoeveel is niet doorgerekend. Meten in de testpartij.
- **De Volksraadpleging.** De versneller geeft +1 stemkracht bij de eerstvolgende stemming "in deze generatie". Is de wet dan al geweest, dan is dat niets waard. Gekozen door Martijn (verwerkt 30-12-2026): die drie woorden zijn geschrapt.
- **Zwaardere wetten** worden minder riskant, want de tafel kan ze terugdraaien. Welke wetten een zwaardere kant krijgen, kan daarom nu worden gekozen. Een wet die daardoor de pot meer kost, krijgt een hoger bedrag volgens de tabel hierboven.
- **Losse invloed** is in de biedfase ook nodig voor andere dingen. Een stemming in ronde 1 zal goedkoper zijn dan een in ronde 5.

## Volgorde na akkoord

1. Regels: §2, §4, §5, §7, §12, §14, §18, §19, Bijlage B en C, en `BESLUITEN.md`.
2. Data: potbedragen bij de wetkaarten, `familieborden.csv`, `ontwikkelingskaarten.csv` en `missiekaarten.csv`. De twee invloedskaarten pas nadat PR 96 is samengevoegd.
3. Definitieve tekst van Corwin en Malbrec naar de nalooppagina voor alle ontwikkelingskaarten en infrastructuur. Geen enkele tegel verandert.
4. Kaartbeeld: wetkaarten krijgen het formaat van een eventkaart, met drie varianten en hun bedragen.
5. Digitaal bord: de wet op de tijdlijn, de stapel met komende wetten weg.
6. Regelmotor: stemmen aan het einde van een ronde. De motor kent nog geen wetten, dus er hoeft niets te worden teruggebouwd.
