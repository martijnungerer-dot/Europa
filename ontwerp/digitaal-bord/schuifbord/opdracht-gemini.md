# Opdracht voor Gemini: het bord van Europa, om zelf mee te schuiven

Dit bestand heeft twee delen. Deel 1 is voor jou, Martijn: wat je klaarzet. Deel 2 plak je in Gemini.

## Deel 1. Wat je klaarzet

### Met toegang tot de repo (aanbevolen)

Alles wat Gemini nodig heeft staat in deze map, `ontwerp/digitaal-bord/schuifbord/`. Je hoeft geen losse bestanden mee te geven. Zeg tegen Gemini:

> Lees `ontwerp/digitaal-bord/schuifbord/opdracht-gemini.md` en voer deel 2 uit.

| Bestand in deze map | Waarvoor |
|---|---|
| `indeling.json` | Alle 85 stukken met naam, kaartformaat, plek en grootte in millimeter. Dit is de laatste indeling. |
| `voorbeeld-indeling.png` | Een schermbeeld van die indeling. |
| `beeld/` | De beelden van kaarten, tegels, facties en het huis. |
| `index.html` | Het schuifbord van Claude, als werkend voorbeeld van slepen, draaien en vergroten. |

Verder in de repo, om te lezen: `data/` (alle kaarten), `regels/`, `ontwerp/digitaal-bord/designsysteem.md` (kleuren en formaten), `ontwerp/digitaal-bord/kaartstijl/` (meer beelden) en `PROJECT-CONTEXT.md` (de stand van zaken).

Lezen is genoeg. Mag Gemini ook schrijven, dan gelden `GEMINI.md` en `WERKAFSPRAKEN.md`: een eigen branch `gemini/...`, een pull request, nooit naar `main`.

### Zonder toegang tot de repo

Geef dan `indeling.json`, `voorbeeld-indeling.png` en de map `beeld` los mee. Kan Gemini geen map of zipbestand aan, laat de beelden dan weg: het bord toont gekleurde vakken met de naam, en de beelden verschijnen zodra het bestand naast de map `beeld` staat.

### Skills

Er zijn twee skills die passen. Beide bestaan, maar ze zijn geschreven voor andere assistenten. Ik heb niet kunnen testen of ze in Gemini goed werken; het formaat (een map met `SKILL.md`) is hetzelfde als wat Gemini gebruikt.

- **game-ui-frontend** uit `github.com/openai/plugins`: spelscherm, het midden vrijhouden, leesbare lagen.
- **board-game-ui** uit `github.com/fil512/upship`: digitale bordspellen, slepen en neerleggen, beurten.

Hoe je ze toevoegt, hangt af van waar je Gemini gebruikt.

- **Gemini-app (web, Mac of telefoon):** download de map van de skill van GitHub. Ga in de app naar Customize, dan Skills, dan Create, dan Upload, en kies de map of het zipbestand met `SKILL.md`. In de chat roep je een skill aan met `/` en de naam. De app haalt skills niet zelf van GitHub. Skills met scripts die internet nodig hebben werken daar niet.
- **Antigravity of Gemini CLI:** zet de map van de skill in `.agents/skills/` in je projectmap. Het kan ook met `npx skills add https://github.com/openai/plugins --skill game-ui-frontend` en `npx skills add https://github.com/fil512/upship --skill board-game-ui`. De skill wordt vanzelf gebruikt als de taak past, of met `/` en de naam. Hier kan Gemini ook de repo en de map met beelden direct lezen, dus dit is de betrouwbaarste weg voor een bord met echte beelden.

Zonder skills werkt de opdracht ook. Gemini moet dan zelf melden dat hij ze niet had.

### Besloten en nog open

Besloten door jou op 30 december: er liggen 6 ontwikkelingskaarten open, allemaal te koop, en de laatste 3 krijgen 1 geld korting. Dat staat als vaste afspraak in de opdracht.

Nog open, en zo staat het ook in de opdracht: het formaat van de infrastructuurtegels, mini-European of Magic.

De indeling in `indeling.json` is de beginstand van het schuifbord met jouw wijzigingen van 29 december erin: zes open ontwikkelingskaarten, Publieke Werken linksboven en de pot rechts van de tijdlijn. Je had verder weinig verschoven.

---

## Deel 2. De opdracht (plak dit in Gemini)

Je helpt mij met het digitale bord van mijn bordspel **Europa**. Europa is een strategiespel voor vier families in een kolonie onder het ijs van de maan Europa, met een tweede speelveld in de ruimte (Deep Space). Ik ben de ontwerper. Ik heb geen technische achtergrond, dus schrijf je uitleg in gewoon Nederlands.

### Wat ik wil

Bouw één werkend bord als één HTML-bestand, waarop ik **zelf kan schuiven**. Het gaat nu om de indeling, niet om de spelregels. Er hoeft niets gespeeld te kunnen worden.

Gebruik de skills `game-ui-frontend` en `board-game-ui` als je ze hebt, voor de opbouw van het scherm en voor het slepen. Heb je ze niet, of past een advies eruit niet bij deze opdracht, zeg dat dan in je toelichting en ga door.

### Wat je van mij krijgt

- `indeling.json`: elk stuk met `naam`, `soort` (het kaartformaat), `x_mm`, `y_mm`, `breed_mm`, `hoog_mm`, `ligt` (op het bord, in de voorraad, of apart) en `beeld` (bestandsnaam, als er een beeld is). Dit is mijn laatste indeling en jouw vertrekpunt.
- `voorbeeld-indeling.png`: hoe die indeling eruitziet.
- De map `beeld`: de beelden bij de stukken.
- `index.html` (het schuifbord): een eerdere versie, als voorbeeld van de bediening. Je mag het beter doen, maar wat daar kan, moet bij jou ook kunnen.

### Vaste afspraken voor het bord

1. **Echte kaartformaten, één schaal.** Elk stuk heeft de verhouding van de echte kaart, en alle stukken staan op dezelfde schaal. Zo herken ik op het scherm wat op tafel ligt.
   - Magic-formaat, 63 × 88 mm: ontwikkelingskaarten staand; missie, wetten, gebeurtenissen en facties liggend.
   - Mini-European, 44 × 68 mm: hemellichamen en infrastructuur liggend; invloedskaarten en enginekaarten staand.
   - Familiebord: A5 liggend, 210 × 148 mm.
   - Eén scherm is 1440 × 900 pixels. Teken die rand als stippellijn, zodat ik zie wat op één scherm past.
2. **De tijdlijn heeft vijf open kaarten:** vier gebeurtenissen en één wet. De wet ligt op de plek van een gebeurtenis en is precies even groot.
3. **Infrastructuur heeft 18 plekken** bij vier spelers: laag 1 als twee rijen van vier, daaronder laag 2 met vijf, laag 3 met drie en laag 4 met twee. De overige tegels liggen in een vak "Voorraad".
4. **Twee lege vakken:** naast de ontwikkelingslijn een vak voor vervallen ontwikkelingskaarten, naast de tijdlijn een vak voor afgehandelde gebeurtenissen.
5. **De ontwikkelingslijn heeft zes open kaarten**, allemaal te koop. De laatste drie, de kaarten die het eerst van de lijn vallen, kosten 1 geld minder. Maak dat zichtbaar met een label "1 geld korting" boven die drie plekken. De labels zijn losse stukken.
6. **Deep Space** ligt naast de kolonie: drie lagen (Wilde Grens 3 × 3, Strategische Zone 3 × 2, Dokring 3 × 1), elk vak zo groot als één hemellichaamkaart, die het vak helemaal vult.
7. **Stijl:** donker glas, koperen randen, rustig. De beelden doen het werk; de achtergrond blijft diffuus. Het is de 23e eeuw onder het ijs, geen Star Wars. Maak een eigen ontwerp en neem niet het uiterlijk van een bestaand spel over.

### Nog niet besloten

Behandel dit als open. Bouw het zo dat ik het zelf kan uitproberen, en leg het niet vast.

- Of infrastructuur mini-European of Magic-formaat wordt. Laat één tegel met veel tekst (het Commandocentrum) in beide formaten zien.

### Wat ik met het bord moet kunnen

- Elk stuk verslepen, draaien, kleiner en groter maken, naar voren of naar achteren leggen en weghalen. Weggehaalde stukken kan ik terugleggen.
- Meer stukken tegelijk kiezen en samen verplaatsen. Dat mist nu.
- In- en uitzoomen op het hele bord, en een stuk groot bekijken zodat de tekst leesbaar is.
- Ongedaan maken, en terug naar de beginstand na een tweede klik ter bevestiging.
- Mijn indeling blijft bewaard in de browser. Ik kan haar **opslaan als bestand** en later weer **inladen**, in dezelfde opbouw als `indeling.json`. Dat is belangrijk: dat bestand geef ik terug aan Claude.
- Het werkt met muis, met aanraken en met het toetsenbord (pijltjes verplaatsen, plus en min vergroten).
- Ontbreekt een beeld, toon dan een gekleurd vak met de naam van het stuk. Het bord zoekt beelden in een map `beeld` naast het HTML-bestand.

### Wat je niet doet

- Geen spelregels inbouwen en geen kaarten, namen of teksten verzinnen. Wat niet in `indeling.json` staat, voeg je niet toe. Mis je iets, vraag het of noem het in je toelichting.
- Geen stukken weglaten of samenvoegen omdat het krap wordt. Als iets niet past of onleesbaar wordt, is dat juist wat ik wil weten.
- Alle tekst op het bord in het Nederlands.

### Als je in de repo werkt

Lees eerst `GEMINI.md` en `WERKAFSPRAKEN.md`. Dit is een opdracht van Martijn zelf. Werk op de branch `gemini/schuifbord` en zet je werk in een nieuwe map `ontwerp/digitaal-bord/schuifbord-gemini/` (`bord.html` en `toelichting.md`). Gebruik de beelden uit `ontwerp/digitaal-bord/schuifbord/beeld/` met een relatief pad en kopieer ze niet. Verander niets in `regels/`, `data/`, `digitaal/` of in deze map. Open een pull request en merge niet zelf.

Let op: `main` loopt op een paar punten achter op deze opdracht. Bij verschil gaan deze opdracht en `indeling.json` voor, maar pas de regels en het speelbare bord niet aan.

- De regels, de regelmotor en het speelbare bord (`digitaal/bord`) hebben nog 9 open ontwikkelingskaarten en korting op 2 plekken. Besloten is: 6 open, korting op de laatste 3.
- Wetten op de tijdlijn (4 gebeurtenissen plus 1 wet) staat nog in een open pull request (PR 101). Op `main` staat nog de wetagenda met stemming.
- De Koloniebank en de vernieuwde tegelteksten staan nog in een open pull request (PR 100).

### Wat je oplevert

1. Het bord als één HTML-bestand, zonder externe bibliotheken of internetverbinding.
2. Een toelichting als **Markdown-bestand (.md)**, niet als tekst in de chat, met:
   - welke skills je hebt gebruikt en wat je daaruit hebt toegepast;
   - waar je bent afgeweken van `indeling.json` en waarom;
   - wat op deze schaal niet op één scherm past of niet leesbaar is, met maten;
   - twee of drie voorstellen voor een betere indeling, elk in een paar zinnen, zonder ze al door te voeren;
   - vragen aan mij.
