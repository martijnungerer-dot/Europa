# Digitaal bord op twee schermen

Gemaakt naar het prototype van Martijn (23-12-2026). Open `bord.html` in een browser; internet is niet nodig. Het is een klikbaar ontwerp, nog geen spel: er is geen regelmotor en er zijn geen beurten.

| Bestand | Wat het is |
|---|---|
| `bord.html` | Het bord, automatisch gemaakt. Niet met de hand wijzigen |
| `bron/bord.bron.html` | Opmaak en gedrag; hier wijzig je het bord |
| `bron/prototype-martijn.html` | Het originele prototype, ongewijzigd |
| `bron/tailwind.css` | Opmaakregels, gemaakt uit de bron |
| `maak_bord.py` | Vult de bron met `data/`, de iconen, letters en portretten |

## Opnieuw maken

- Na een wijziging in `data/`, `iconen/` of `kaarten/portretten/`: `python3 maak_bord.py`.
- Na een wijziging in de bron eerst, in deze map: `echo "@tailwind base;@tailwind components;@tailwind utilities;" | npx tailwindcss@3.4.19 -i - --content bron/bord.bron.html -o bron/tailwind.css --minify`, daarna het script.

Een nieuw portret verschijnt vanzelf op het bord zodra het als `<kaart-ID>.jpg` in `kaarten/portretten/` staat.

## Wat anders is dan in het prototype

De opbouw, kleuren en bediening zijn gelijk gebleven. Alleen de inhoud volgt nu `regels/` en `data/`:

| Onderdeel | Prototype | Nu | Waarom |
|---|---|---|---|
| Markt | 6 kaarten | schuivende lijn van 9: 3 kleine om te bekijken, 6 te koop | zie "Loopt vooruit op de regels" |
| Missie | drempel 24, bijdrage 2 geld | drempel 28 bij 5 spelers; 12, 8, 4 en 4 geld | §8 |
| Eventkaarten | verzonnen effecten, "potonderhoud" | effecten uit `data/`, waarde gaat naar de pot | §14 |
| Facties | verzonnen beloningen | beloningen uit §7, bod is geheim | §6, §7 |
| Infrastructuur | deels verzonnen tegels en prijzen | tegels uit `data/`: 9 op L1, 6 op L2, 3 op L3, 2 op L4 | §9 |
| Afkopen | pot +3 | het hele afkoopbedrag naar de pot, bonus naar de speler | §12, §14 |
| Sporen | alle tot 9 | D en I tot 10 | §3 |
| Families | andere rollen en effecten | uit `data/familieborden.csv` | §4 |
| Laagdecks | alleen hemellichamen | ook de non-kaarten | §11 |
| Vloten | overal te plaatsen, één per vakje | vlootlimiet, Reach, samen in de Dokring | §11 |
| Draaien | altijd | alleen bij het leggen | §11 |

De stand op het bord (geld, sporen, vloten, wie wat bouwde) is een voorbeeld met 5 spelers. L3 en L4 hebben bij 5 spelers een plek meer dan er tegels in `data/` staan.

## Loopt vooruit op de regels

De markt is een schuivende lijn (akkoord van Martijn via chat, 23-12-2026). Dit staat nog **niet** in `regels/` of `data/`; het regelvoorstel wordt apart uitgewerkt.

- Plek 1 tot en met 3: klein, alleen bekijken. Plek 4 tot en met 9: kopen of afkopen. Op plek 8 en 9 kost kopen 1 geld minder.
- "Schuif de lijn" (rechtsboven de markt) speelt het einde van een ronde na: alles schuift een plek op en de kaart op plek 9 valt eraf. Het verval dat daarbij hoort, is nog in bespreking en zit er niet in.
- Nog niet bevestigd: na kopen of afkopen schuiven de kaarten erachter door en komt er op plek 1 een nieuwe bij. Het bord doet dit al.
- De tijdlijn gebruikt de bestaande eventkaarten uit `data/`.

## Uiterlijk

Het uiterlijk volgt het prototype zo precies mogelijk (wens van Martijn, 23-12-2026): dezelfde acht letterdiktes, de grote koepel over facties en infrastructuur, de lage factiestrook, doorzichtige vakken. Wijzig het uiterlijk niet zonder zijn akkoord. De kopband van een ontwikkelingskaart toont symbool, naam en prijs, zonder het woord voor de specialisatie (zijn keuze, 23-12-2026). Bewuste uitzonderingen: getekende symbolen in plaats van emoji, een wit vlak achter de tegenstanders op Deep Space en een dichter tekstvlak over een portret, alle drie voor de leesbaarheid.

## Familiebord

Een klik op je huisnaam in de balk onderaan opent je familiebord (keuze van Martijn, 23-12-2026): je middelen, je eenmalige effect en je vier sporen met wat elke stap oplevert. Het venster toont de stand van de balk; aanpassen doe je in de balk zelf. Reach staat op het Deep Space-spoor (D2, D4) en op het Technologiespoor (T3, T6), omdat je beide nodig hebt (§11). Beurt en statusfase staan hier bewust niet op; die horen op de player aid. De schepen van een vloot staan er ook niet op.

## Balk van het eigen huis

Ingedeeld op verzoek van Martijn (24-12-2026): huisnaam en VP, middelen met de familie-eigenschap, de vier sporen onder elkaar, de hand met invloedskaarten rechtop als tabbladen (25-12: geen waaier; slepen om te ordenen), twee stapels voor enginekaarten en gekochte personen, en de knoppen "Beurt beëindigen" en "Ongedaan maken".

- De hand en de enginekaarten zijn voorbeelden: de invloedskaarten zijn nog niet uitgeschreven (§14). Een gekochte persoon verschijnt wel echt bij "Enginekaarten en meer".
- Ongedaan maken gaat stap voor stap terug, tot het moment waarop er nieuwe informatie kwam (een kaart van een stapel) of de beurt is beëindigd.
- "Beurt beëindigen" doet verder nog niets: het bord kent geen beurten.

## Uitleg bij symbolen

Blijf je ruim een halve seconde boven een symbool hangen, dan verschijnt wat het betekent (wens van Martijn, 26-12-2026). De teksten staan in de lijst `UITLEG` in `bron/bord.bron.html`, per naam van het icoon. Een nieuw icoon in `iconen/` krijgt daar een regel bij; zonder regel verschijnt er niets. Voor iets wat geen icoon is (een prijs, een spoorletter) zet je `data-uitleg="..."` op het element.

## Wat nog niet werkt

Kaarteffecten, gevechten, beurten en de statusfase. Middelen en sporen zijn vrij aan te passen, decks vrij te trekken en tegels vrij te bouwen, om uit te proberen. Voor de wetagenda is nog geen plek.
