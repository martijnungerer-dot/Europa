# Kaarttaal

**Stand:** 27-12-2026. **Concept, nog geen besluit.** Wijzigt niets in `data/` of `regels/`.

Martijn vindt de kaartteksten te lang, te omslachtig en niet zakelijk genoeg. Dit document legt vast hoe we een kaart beschrijven. De schrijfregels volgen nadat Codex en Claude dezelfde vijftien kaarten hebben herschreven en Martijn heeft gekozen.

## Wat al vaststaat

- `data/ontwikkelingskaarten.csv` en `regels/` bepalen wat een kaart doet. Een kortere tekst verandert het effect niet.
- De kleur van het vak zegt al of een effect meteen, deze generatie of blijvend werkt. Dat hoeft niet in de tekst.
- Voor het verval staat op de kaart al wie het treft. Ook dat hoeft niet in de tekst.
- Geld, materiaal, invloed, aanval, verdediging en schip staan als symbool in de tekst.
- Een uitzondering die zelden speelt, hoort in `regels/` en niet op de kaart.

## Proef: vijftien kaarten

"Volledig" is de tekst in `data/`. "Nu" is wat op de kaart staat of als kaarttekst is voorgesteld. De woorden geld, materiaal, invloed, aanval, verdediging en schip zijn daar symbolen.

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
