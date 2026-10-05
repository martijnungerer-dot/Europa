# 11. Deep Space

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
