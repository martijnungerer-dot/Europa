# Kaarttaal

**Stand:** 27-12-2026. **Concept, nog geen besluit.** Wijzigt niets in `data/` of `regels/`.

Martijn vindt de kaartteksten te lang, te omslachtig en niet zakelijk genoeg. Dit document legt vast hoe we een kaart beschrijven. Codex en Claude herschreven los van elkaar dezelfde vijftien kaarten. De regels en teksten hieronder zijn daaruit samengevoegd door Claude.

## Wat al vaststaat

- `data/ontwikkelingskaarten.csv` en `regels/` bepalen wat een kaart doet. Een kortere tekst verandert het effect niet.
- De kleur van het vak zegt al of een effect meteen, deze generatie of blijvend werkt. Dat hoeft niet in de tekst.
- Voor het verval staat op de kaart al wie het treft. Ook dat hoeft niet in de tekst.
- Geld, materiaal, invloed, aanval, verdediging en schip staan als symbool in de tekst.
- Een uitzondering die zelden speelt, hoort in `regels/` en niet op de kaart.

## Schrijfregels (voorstel)

1. **Begin met de handeling:** plaats, kies, betaal, trek, reserveer, leg af. Geen verhaal en geen verklaring.
2. **Krijgen en verliezen in getal en symbool:** "+1 invloed", "−2 geld".
3. **Herhaal het vak niet.** Kleur zegt hoe lang, de rand zegt dat het voor iedereen is, het verval toont wie het treft.
4. **Noem het spelmoment alleen als het ertoe doet:** "Komende factieresolutie:", "je volgende gridactie".
5. **Houd de keuze compleet.** Wat je mag kiezen, wat elke optie kost of oplevert en welke grens telt, staat op de kaart.
6. **Een woord per handeling.** Reserveren, afleggen en uit het spel verwijderen zijn drie verschillende dingen.
7. **Een instructie per zin,** hoogstens drie zinnen per vak. Werkt een effect op een ander moment, dan krijgt het een eigen vak.
8. **Afhandeling en zeldzame gevallen staan in `regels/`:** gelijke stand, schudden, opruimen, geen geldig doel.
9. **"Aan de pot" blijft staan.** Zonder die woorden gaat het geld naar de bank (§14).

Regel 5 en 6 komen van Codex, regel 2 en 9 van Claude; de rest hadden beide.

## Uit Martijns eigen teksten (27-12-2026)

Martijn liep de proefkaarten zelf door op de pagina "Kaarten doorlopen". Deze regels volgen uit zijn opmerkingen en gaan voor de schrijfregels hierboven.

- **Plaatst een kaart iets, dan zegt de kaart alleen dat.** Wat het geplaatste doet, staat op de tegel of het fiche zelf.
- **Het tapsymbool** vervangt "1×": gebruik de kaart en draai hem om.
- **Een eenmalig voordeel voor een schip is een technologiefiche,** geen kaart die je bewaart.
- **Uitzonderingen gaan naar `regels/`,** ook als ze iets kosten (Vray, Onyx, Voran).
- **Geen vaktaal die uitleg vraagt,** zoals "koopvoorwaarde".

### Zijn opmerkingen verwerkt, nog door hem na te kijken

| Kaart | Tekst |
|---|---|
| **De Tinkerer** | Plaats de Tinkerwerkplaats naast een L1- of L2-tegel. / Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra. |
| **Tycoon Vashti** | Plaats de Vashti Fabriek. / −2 geld |
| **Koerier Renn** | Plaats de Koeriersdienst op L1. / +1 invloedskaart |
| **Onderzoeksdirecteur Holm** | Ontwikkelingskaarten en technologiefiches vragen 1 ontwikkeling minder (T ≥ 3 wordt T ≥ 2). / −1 invloed |
| **Veteraan Kade** | [tapsymbool]: verplaats 1 vloot van de grid naar de basis. / Plaats een Noodschild-fiche op 1 schip zonder technologie. |

### Dezelfde lijn op andere kaarten, voorstel van Claude

| Kaart | Nieuwe tekst | Waarom |
|---|---|---|
| **Kapitein-Generaal Osei** | Verval: Plaats een Richtlaser-fiche op 1 schip zonder technologie. | Net als bij Kade: een eenmalig voordeel wordt een fiche. Richtlaser is een nieuw fiche en een voorstel. |
| **Protocolchef** | Effect: [tapsymbool]: plaats in één biedactie 2 munten, op 2 facties. Betaal beide. | Het tapsymbool in plaats van '1×', net als bij Kade. |
| **Senator Malbrec** | Verval: Je volgende ontdekking kost 1 materiaal. | De uitzondering (geen materiaal) staat in de regels, net als bij Vray. |
| **Rechter Sebe** | Effect: Ratten slaan jouw familie over. | Waar de rat daarna heen gaat, staat in de regels. |
| **Verstekelingen** | Verval: 5 geld → 1 tijdelijke populatie. Of geef door naar links: daar 1 geld goedkoper. | Doorgeven naar links, net als Martijn bij het Handelsraad-lid schreef. Nu gaat het nog in beurtvolgorde. |
| **Handelsmagnaat Kesh** | Effect: +1 enginekaart L1 naar keuze | 'Ook buiten de voorraad' staat in de regels. |
| **Chef Werktuigbouw** | Effect: +1 upgrade L1 naar keuze | 'Ook buiten de voorraad' staat in de regels. |
| **Systeemarchitect** | Effect: +1 upgrade L2 naar keuze | 'Ook buiten de voorraad' staat in de regels. |

### Tekst op wat je plaatst, voorstel

| Onderdeel | Tekst |
|---|---|
| Tinkerwerkplaats | Zelfde actie, 1 geld goedkoper. Gebruikt een ander hem: eigenaar +1 geld. |
| Vashti Fabriek | Koop tot 3 schepen voor 1 vloot, elk 1 geld goedkoper. Per aankoop door een ander: eigenaar +1 geld. |
| Koeriersdienst | 1× per biedfase: betaal 2 geld aan de eigenaar en trek 1 invloedskaart. De eigenaar betaalt niets. |
| Fiche Noodschild (nieuw) | Eenmalig: negeer 1 schade. |
| Fiche Richtlaser (nieuw) | Eenmalig: +1 aanval in één gevechtsronde. |

### Teksten die ook het effect veranderen

`data/` en `regels/` volgen pas als Martijn dit bevestigt.

- **Veteraan Kade:** haalt een vloot terug en redt geen schip meer dat zou sneuvelen.
- **Handelsraad-lid:** gaat naar links in plaats van naar een familie naar keuze. De Verstekelingen gaan nu in beurtvolgorde.
- **Noodschild en Richtlaser:** nieuwe fiches; ze bestaan nog niet in `data/infrastructuur.csv`.
- **Magistraat Corwin:** wacht op de herschreven wetregels (§19).

## Voorgestelde teksten

| Kaart | | Codex | Advies |
|---|---|---|---|
| **Raadsdelegatie** | Effect | +1 vaste populatie +1 invloedontwikkeling max. 3 vaste populatie | +1 vaste populatie +1 invloedontwikkeling max. 3 vaste populatie |
| | Verval | Betaal 1 geld aan het einde van elke ronde. Wegsturen kost 1 hoofdactie. | −1 geld per ronde Wegsturen: 1 hoofdactie. |
| **De Tinkerer** | Effect | Plaats de Tinkerwerkplaats naast een L1- of L2-tegel. Iedereen kan daar dezelfde actie voor 1 geld minder activeren. Krijg 1 geld per activering door een ander. | Plaats de Tinkerwerkplaats naast een L1- of L2-tegel: zelfde actie, 1 geld goedkoper. Gebruikt een ander hem: +1 geld. |
| | Verval | Betaal 2 geld extra voor je volgende upgrade, technologiefiche of enginekaart. | Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra. |
| **Kapitein Voss** | Effect | Plaats het eerste hemellichaam uit de laag 2-stapel in laag 2, over een ander hemellichaam of op een leeg vak binnen het laagmaximum. Kies een vak zonder vloot. Plaats er je schip 3 aanval 4 verdediging als vloot, ook boven je vlootlimiet. | +1 schip 3 aanval 4 verdediging Plaats het eerste hemellichaam uit de laag 2-stapel: op een leeg vakje in laag 2 of over een ander, zonder vloot. Zet dit schip erop. |
| | Verval | Sla je volgende gridactie over. | Sla je volgende gridactie over. |
| **De Zwarte Kaper** | Effect | +2 aanval 1× per biedfase in één gevechtsronde | +2 aanval 1× per biedfase, in één gevechtsronde |
| | Verval | Leg de bovenste laag 2-kaart met een schip 4 aanval 3 verdediging op een leeg vak in laag 2. Is er geen plaats voor een kaart, zet dan alleen het schip op een vak zonder vloot in laag 2. | Leg de bovenste laag 2-kaart op een leeg vakje in laag 2, met schip 4 aanval 3 verdediging. |
| **Premiejager Onyx** | Effect | Reserveer 1 ontwikkelingskaart van plek 4 t/m 9 met 2 geld korting. | Reserveer 1 ontwikkelingskaart van plek 4 t/m 9. Je koopt hem 2 geld goedkoper. |
| | Verval | Leg de Politicus of Magnaat op de hoogste plek van de lijn af, zonder diens verval. | Leg de laatste Politicus of Magnaat van de lijn af, zonder verval. |
| **Senator Voran** | Effect | +2 legitimiteit | +2 legitimiteit |
| | Verval | Betaal eenmalig 2 geld aan de pot zodra een eigen vloot vanuit een lagere laag in laag 2 of 3 komt. | Je volgende vloot die van een lagere laag naar laag 2 of 3 gaat: −2 geld aan de pot. |
| **Gezant Mira** | Effect | Tel bij de komende factieresolutie bij één factie één plaats hoger als je daar 2e of 3e staat. | Komende factieresolutie: kies 1 factie waar je 2e of 3e staat. Je telt daar één plaats hoger. |
| | Verval | +1 invloed | +1 invloed |
| **Consul Baret** | Effect | Krijg bij de komende factieresolutie de basisvaardigheid van één factie waar je buiten de top 3 eindigt. | Komende factieresolutie: krijg de basis ability van 1 factie waar je buiten de top 3 eindigt. |
| | Verval | +1 invloed | +1 invloed |
| **Tycoon Vashti** | Effect | Plaats de Vashti Fabriek. Iedereen kan er als gridactie tot 3 schepen voor één vloot kopen. Geef 1 geld korting per aankoop. Krijg 1 geld per aankoop door een ander. | Plaats de Vashti Fabriek: een tweede Scheepswerf, 1 geld goedkoper per aankoop. Koopt een ander er: +1 geld. |
| | Verval | −2 geld | −2 geld |
| **Handelsraad-lid** | Effect | Je mag een tweede ruilactie met de pot doen. | +1 ruilactie met de pot |
| | Verval | Houd de kaart, betaal 4 geld en ontvang het geld erop. Of leg 2 geld op de kaart en geef die door aan een familie die haar nog niet heeft gehad. | Betaal 4 geld en krijg het geld op deze kaart. Of leg er 2 geld op en geef hem door aan wie hem nog niet had. |
| **Koerier Renn** | Effect | Plaats de Koeriersdienst (L1). Per biedfase mag één speler jou 2 geld betalen om 1 invloedskaart te trekken. Voor jou is het gebruik gratis. | Plaats de Koeriersdienst (L1). 1× per biedfase trekt één speler 1 invloedskaart. Een ander betaalt jou 2 geld, jij niets. |
| | Verval | +1 invloedskaart | +1 invloedskaart |
| **Onderzoeksdirecteur Holm** | Effect | Je koopvoorwaarden voor ontwikkelingskaarten en technologiefiche zijn 1 lager (min. 0). | Je koopvoorwaarden voor ontwikkelingskaarten en technologiefiche zijn 1 lager. |
| | Verval | −1 invloed | −1 invloed |
| **Squadron Leader Vray** | Effect | Je verdedigende vloot negeert 1 schade per gevechtsronde. | Je verdedigende vloot negeert 1 schade per gevechtsronde. |
| | Verval | Geef 1 eigen schip naar keuze 1 schade. Betaal in plaats daarvan 2 geld als het schip zou sneuvelen of als je geen schip hebt. | Geef 1 eigen schip 1 schade. Zou het sneuvelen of heb je geen schip: −2 geld. |
| **Veteraan Kade** | Effect | Red 1× een eigen schip dat zou sneuvelen. Zet zijn schade op verdediging − 1. Breng de vloot terug naar de basis. | Red 1× een schip dat zou sneuvelen. De vloot gaat terug naar de basis. |
| | Verval | Je mag één keer 1 schade negeren. | Negeer 1× 1 schade. |
| **Magistraat Corwin** | Effect | Vervang één open wetkaart door de bovenste kaart van de stapel. / +2 stemkracht bij een wetstemming. | Vervang 1 open wetkaart door de bovenste van de stapel. / +2 stemkracht bij een wetstemming. |
| | Verval | Bekijk de bovenste wetkaart. Laat die liggen of leg die onderop. | Bekijk de bovenste wetkaart. Laat hem liggen of leg hem onderop. |

## Eerst besluiten

- **De Zwarte Kaper, duur:** de kaart zegt "1× per biedfase", maar nergens staat of de bonus één generatie of blijvend geldt.
- **De Zwarte Kaper, 4-3:** in de kooptabel van Bijlage C staat 4-3 bij de tokens; in `data/` is dat veld leeg. Het schip hoort volgens de tekst alleen bij het verval.

## Bijlage: de vijftien kaarten voor de herschrijving

"Volledig" is de tekst in `data/`. "Nu" is de kaarttekst van voor deze herschrijving. De woorden geld, materiaal, invloed, aanval, verdediging en schip zijn daar symbolen.

### Raadsdelegatie

- **Effect, volledig:** Verhoog je vaste P-voorraad met 1, tot maximaal 3. Tokens: +1 invloedontwikkeling.
- **Effect, nu:** +1 vast +1 I hoogstens 3 vaste populatie
- **Verval, volledig** (zoekt: G vooraan): Ze trekken bij je in. Je betaalt vanzelf 1 geld aan het einde van elke ronde. Wegsturen kost een hoofdactie.
- **Verval, nu:** Ze trekken bij je in: −1 geld per ronde. Wegsturen kost een hoofdactie.

### De Tinkerer

- **Effect, volledig:** Kies 1 bestaande L1/L2-tegel; leg de Tinkerwerkplaats ernaast (buiten de plekkenformule): zelfde actie, activering 1 goedkoper, voor iedereen — maar elke activering door een ander levert jou 1 geld op (permanent; markeer met factietoken).
- **Effect, nu:** Leg de Tinkerwerkplaats naast een L1- of L2-tegel: zelfde actie voor iedereen, 1 geld goedkoper. Activeert een ander hem, dan krijg jij 1 geld.
- **Verval, volledig** (zoekt: T vooraan): Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra.
- **Verval, nu:** Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra.

### Kapitein Voss

- **Effect, volledig:** Trek laag-2-kaarten tot je een hemellichaam hebt; schud de andere getrokken kaarten terug. Leg het in laag 2 over een hemellichaam of op een leeg vakje, waar geen vloot staat. Een leeg vakje mag alleen als het maximum van laag 2 (§11) nog niet is bereikt. Verwijder een bedekt hemellichaam uit het spel. Schip: 3-4. Voss plaatst die 3-4 als vloot op het nieuwe hemellichaam, ook als je al aan je vlootlimiet zit (daarna §11, schepen boven de limiet)
- **Effect, nu:** +1 schip 3 aanval 4 verdediging Leg een laag 2-hemellichaam over een ander of op een leeg vakje in laag 2, waar geen vloot staat. Zet dit schip erop, ook boven je vlootlimiet.
- **Verval, volledig** (zoekt: D vooraan): Je volgende gridactie vervalt.
- **Verval, nu:** Je volgende gridactie vervalt.

### De Zwarte Kaper

- **Effect, volledig:** 1× per biedfase +2 aanval in één gevechtsronde.
- **Effect, nu:** +2 aanval 1× per biedfase, in één gevechtsronde
- **Verval, volledig** (zoekt: I vooraan kiest): Trek de bovenste laag-2-kaart. De speler die vooraan staat op het I-spoor (bij gelijke stand wie het eerst komt in de beurtvolgorde; losse invloed telt niet mee) legt die op een leeg vakje naar keuze in laag 2, mét piratenschip. Is er in laag 2 geen plaats meer voor een kaart, trek dan geen kaart: die speler plaatst het piratenschip op een vakje naar keuze in laag 2 waar geen vloot staat. Piratenschip: 4-3.
- **Verval, nu:** legt de bovenste laag 2-kaart op een leeg vakje, met een piratenschip 4-3.

### Premiejager Onyx

- **Effect, volledig:** Reserveer 1 kaart van plek 4 t/m 9 van de ontwikkelingslijn; alleen jij mag hem later deze generatie kopen, met 2 geld korting
- **Effect, nu:** Leg een kaart van plek 4 t/m 9 van de lijn apart. Alleen jij mag hem kopen, voor 2 geld minder.
- **Verval, volledig** (zoekt: laatste Politicus of Magnaat op de lijn): Dat personage gaat naar de aflegstapel, zonder eigen verval. Ligt er geen op de lijn, dan mist Onyx.
- **Verval, nu:** De laatste Politicus of Magnaat op de lijn gaat weg, zonder verval.

### Senator Voran

- **Effect, volledig:** +2 legitimiteitstokens.
- **Effect, nu:** +2 legitimiteit
- **Verval, volledig** (zoekt: D vooraan): De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt, betaal je 2 geld aan de pot.
- **Verval, nu:** De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt: −2 geld aan de pot.

### Gezant Mira

- **Effect, volledig:** Bij de komende factieresolutie: +1 biedingstier op één factie naar keuze, mits je daar 2e of 3e staat (2e telt als 1e, 3e als 2e)
- **Effect, nu:** Kies bij de komende factieresolutie één factie waar je 2e of 3e staat. Je telt daar één plaats hoger.
- **Verval, volledig** (zoekt: I achteraan): Krijg 1 losse invloed.
- **Verval, nu:** +1 invloed

### Consul Baret

- **Effect, volledig:** Bij de komende resolutie: ontvang de basis ability van één factie naar keuze waarin je níét in de top 3 eindigde (actief in de volgende biedfase)
- **Effect, nu:** Kies bij de komende factieresolutie een factie waar je niet in de top 3 staat. Je krijgt haar basis ability in de volgende biedfase.
- **Verval, volledig** (zoekt: I vooraan): Hij fluistert de machtigste iets in. Krijg 1 losse invloed.
- **Verval, nu:** +1 invloed

### Tycoon Vashti

- **Effect, volledig:** Legt de Vashti Fabriek neer, een tweede Scheepswerf met het icoontje van de eigenaar (gemeenschappelijk, buiten de plekkenformule). Iedereen mag er als gridactie tot 3 schepen voor één vloot kopen, met 1 geld korting per aankoop; koopt een andere speler er, dan krijgt de eigenaar 1 geld (permanent, factietoken).
- **Effect, nu:** Leg de Vashti Fabriek neer: een tweede Scheepswerf voor iedereen, 1 geld goedkoper per aankoop. Koopt een ander er, dan krijg jij 1 geld.
- **Verval, volledig** (zoekt: G vooraan): Verlies 2 geld aan weggelopen klanten.
- **Verval, nu:** −2 geld

### Handelsraad-lid

- **Effect, volledig:** Deze generatie een 2e ruilactie met de pot toegestaan.
- **Effect, nu:** Je mag een tweede ruilactie met de pot doen.
- **Verval, volledig** (zoekt: G vooraan): Een lading die niemand wil. Kies: houd hem en betaal 4 geld, of leg 2 geld op de kaart en stuur hem naar een familie die hem nog niet had. Wie hem houdt, krijgt het geld dat erop ligt.
- **Verval, nu:** −4 geld Of leg er 2 geld op en stuur hem naar wie hem nog niet had. Wie hem houdt, krijgt wat erop ligt.

### Koerier Renn

- **Effect, volledig:** Legt de infrastructuur Koeriersdienst neer (Level 1, buiten de plekkenformule, permanent, factietoken). 1× per biedfase, first-come, door elke speler te gebruiken: betaal 2 geld aan de eigenaar → trek 1 invloedskaart (§14). De eigenaar betaalt niets. De handlimiet van 5 geldt pas in statusfase stap 9.
- **Effect, nu:** Leg de Koeriersdienst (L1) neer. 1× per biedfase betaalt iemand jou 2 geld en trekt 1 invloedskaart. Zelf betaal je niets.
- **Verval, volledig** (zoekt: G achteraan): Krijg 1 invloedskaart.
- **Verval, nu:** +1 invloedskaart

### Onderzoeksdirecteur Holm

- **Effect, volledig:** Deze generatie geldt elke koopvoorwaarde voor ontwikkelingskaarten en technologiefiches als 1 lager (minimum 0) — infrastructuur en Reach blijven ongemoeid
- **Effect, nu:** Koopvoorwaarden van ontwikkelingskaarten en technologiefiches zijn 1 lager.
- **Verval, volledig** (zoekt: T vooraan): Verlies 1 losse invloed.
- **Verval, nu:** −1 invloed

### Squadron Leader Vray

- **Effect, volledig:** Deze generatie: als verdediger negeert je vloot 1 schade per gevechtsronde
- **Effect, nu:** Als verdediger negeert je vloot 1 schade in elke gevechtsronde.
- **Verval, volledig** (zoekt: D vooraan): Eén schip naar jouw keuze krijgt 1 schade. Zou het sneuvelen of heb je geen schip, betaal dan 2 geld.
- **Verval, nu:** Eén schip krijgt 1 schade. Zou het sneuvelen of heb je geen schip? Dan −2 geld.

### Veteraan Kade

- **Effect, volledig:** 1× deze generatie: zou een schip van jou sneuvelen, dan overleeft het met 1 schade minder dan zijn verdediging en keert de vloot terug naar de basis. Overige schade die niet naar andere schepen kan, vangt Kade op; die verdwijnt
- **Effect, nu:** 1×: zou een schip sneuvelen, dan overleeft het en gaat de vloot terug naar de basis. Schade die geen ander schip kan opvangen, verdwijnt.
- **Verval, volledig** (zoekt: D achteraan): Hij komt bij je liggen. Zet hem één keer in: negeer 1 schade.
- **Verval, nu:** Hij komt bij je. Zet hem 1× in: negeer 1 schade.

### Magistraat Corwin

- **Effect, volledig:** Vervang direct één van de drie openliggende wetkaarten door de bovenste wetkaart van de stapel. Bij een wetstemming in deze generatie heb je +2 stemkracht.
- **Effect, nu:** Vervang 1 van de 3 open wetkaarten door de bovenste van de stapel. / +2 stemkracht bij een wetstemming.
- **Verval, volledig** (zoekt: I achteraan): Bekijk de bovenste wetkaart. Laat hem liggen of leg hem onderop.
- **Verval, nu:** Bekijk de bovenste wetkaart. Laat hem liggen of leg hem onderop.
