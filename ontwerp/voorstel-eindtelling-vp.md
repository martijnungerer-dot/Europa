# Voorstel: eindtelling en overwinningspunten (VP)

**Status:** verwerkt als TESTBASELINE in `regels/02` (15-12-2026). Dit document blijft de onderbouwing.
**Datum:** 14-12-2026. **Auteur:** Claude. **Hoort bij:** Open procedure 6 (eindtelling/VP).
**Rekenmodel:** `ontwerp/rekenmodellen/vp-model.py` (alleen standaardbibliotheek; `python3 vp-model.py --tafels 20000 --seed 1`).

Martijn: "dit zal nog wel 100x worden aangepast". Dit voorstel is dus een eerste, doorgerekend startpunt. De latere Monte Carlo-simulatie (ROADMAP fase 6) vervangt het model.

## 1. Eisen

1. Per definitie spannend: een tafel van vier moet dicht bij elkaar eindigen.
2. Meerdere winnende tactieken: op het bord (missies en sporen), via politiek en via het Deep Space-grid.
3. Haalbaar binnen de doelen van `regels/02`: winnende eindscore 30–40 VP, ongeveer 10 VP per generatie, missies ongeveer een derde van een winnende score.

## 2. Voorstel (v1)

| Bron | VP | Wanneer |
|---|---|---|
| Missies (bestaand) | 3/2/1 VP op de linkerzijde, barometerbonus +1 per gevulde linkerplek | statusfase stap 8 (ongewijzigd) |
| Publieke Werken (bestaand, TESTBASELINE) | 1 VP per actie | direct (ongewijzigd) |
| **Deep Space** | hemellichaam laag 2: **1 VP** (op ca. 80% van de kaarten); laag 3: **3 VP**; Dokring: 0 VP | bij het claimen; de VP blijven bij de claimer tot de eindtelling |
| **Politiek** | **+2 VP** voor elke speler op de winnende variant van de stemronde; **+2 VP** voor de initiatiefnemer (winnaar Kolonistenraad) | direct na de stemronde |
| **Sporen** (familiebord) | G, T, D, I: bij niveau 4 **1 VP**, bij 6 **2 VP**, bij 8 **3 VP**; op de top (G9, T9, D10, I10) **4 VP**. Niet cumulatief per spoor: het hoogste bereikte niveau telt | alleen bij de eindtelling |
| Facties | 0 VP (zie open punt 3) | n.v.t. |

**Eindtelling:** na generatie 5 (na statusfase en Noodprotocol) tellen alleen de sporen mee. Alle andere VP liggen al open op tafel. De uitkomst: hoogste totaal wint. Gelijkspel: meeste VP uit politiek, daarna hoogste totaal van de sporen, daarna positie in de volgorde van generatie 5 (laagste invloed wint, zoals de beurtvolgorderegel).

Waarom sporen alleen aan het eind: het houdt een deel van de stand gevoelsmatig in beweging (spelers zien elkaars sporen wel, maar de optelling van drempels is een eindverrassing) en het beloont een consistente opbouwstrategie.

## 3. Resultaten van het model (20.000 tafels, vier routes)

De routes zijn gemodelleerd als: **Econoom** (geld/missies), **Expansionist** (vloten en Deep Space), **Institutionalist** (politiek en Publieke Werken), **Diplomaat** (invloed/stemmen). De eindniveaus en budgetten komen uit `regels/02` en §15 en zijn aannames.

| Route | Winpercentage | Gem. eindscore | Missie | Deep Space | Politiek | Publieke Werken | Sporen |
|---|---|---|---|---|---|---|---|
| Econoom | 34,6% | 26,2 | 8,3 | 1,1 | 5,0 | 6,9 | 4,8 |
| Expansionist | 24,4% | 24,5 | 0,4 | 10,8 | 5,1 | 2,3 | 5,9 |
| Institutionalist | 32,6% | 26,1 | 4,4 | 0,8 | 7,5 | 9,2 | 4,1 |
| Diplomaat | 8,5% | 21,5 | 1,2 | 1,0 | 9,8 | 4,6 | 4,8 |

Winnende score gemiddeld **29,8 VP** (p10 25, p90 34). Het verschil tussen eerste en tweede is gemiddeld **3,7 VP**; in **43%** van de tafels ≤ 2 VP, in **68%** ≤ 4 VP.

### Gevoeligheid (zelfde model, één bron tegelijk uit of aangepast)

| Variant | Effect |
|---|---|
| Zonder Deep Space-VP | Expansionist wint nog maar 0,1%. Deep Space-VP is dus noodzakelijk voor die tactiek. |
| Zonder politiek-VP | Diplomaat 0,2%, Econoom 51%. Politiek-VP is noodzakelijk voor de politieke tactiek. |
| Zonder sporen-VP | Winnende score 24,9 (onder de doelstelling 30–40); marge blijft gelijk. |
| Zonder Publieke Werken | Econoom/Expansionist domineren; Institutionalist valt weg. |
| Sporen ×1,5 | Winnende score 29,3 maar publieke leider wint minder vaak: sporen tellen te zwaar. |
| Deep Space hoog (laag 3 = 4 VP) | Expansionist wint rond de 50%: te sterk. |
| Politiek ×1 (+1 i.p.v. +2) | Diplomaat ≈ 3%: politiek te zwak. |
| Institutionalist +50% geld | Wint 54%: de route reageert sterk op geldinkomen, dus de budgetten moeten in de playtest worden gemeten. |

De volledige set varianten staat in het script (`varianten()`).

## 4. Conclusie en zwakke plekken

- Drie tactieken (Econoom, Expansionist, Institutionalist) zitten bij ≈ 25–35% winkans. De vierde (Diplomaat, puur invloed en politiek) blijft op ≈ 8%. Dat kan een modelgrens zijn (Diplomaat heeft in het model weinig inkomen) of een echte hiaat: de tactiek "politiek" heeft nog geen eigen sterke VP-bron. Playtest moet dit beslissen.
- De score zit rond 30 VP, onderin het doel van 30–40. Wil Martijn 35, dan moet vooral de politieke bron omhoog (de stemronde levert nu ≈ 2 per speler).
- "Spannend" is hier gemeten als kleine marges. Het model laat zien dat de publieke leider na generatie 4 in ≈ 69% van de tafels wint; dat is te voorspelbaar om vrijblijvend te noemen. Geheim houden van politieke steun (losse invloed) en de sporen-eindtelling zijn de twee knoppen om dit te verlagen.
- Alle getallen zijn aannames in een eerste-orde model, geen simulatie van echte spelbeslissingen.

## 5. Antwoorden van Martijn (14-12-2026, via chat) en mijn keuzes

1. **Politiek-VP:** Martijn kan dit nu niet overzien en laat het oordeel aan Claude. Keuze: +2 VP voor iedere speler op de winnende variant én +2 VP voor de initiatiefnemer (zoals gemodelleerd). Een apart wetgevingsspoor is niet nodig zolang de Diplomaat-route met deze waarden niet verder achterblijft dan nu; dat toetst de playtest.
2. **Sporen-VP:** Martijn denkt aan een algemene scoretracker plus familiespecifieke scoretrackers. Uitwerking als voorstel: één gemeenschappelijke VP-tracker (alle openlijk verdiende VP) en op elk familiebord een spoorblok dat de drempel-VP per spoor toont. In v1 hebben alle families dezelfde drempels; familie-eigen drempels zijn een latere optie bij het ontwerp van de familieborden.
3. **Facties:** blijven op 0 VP; pas na de playtest heroverwegen.
4. **Hemellichamen-decks:** de VP-banden (laag 2: 0–1, laag 3: 3) gaan mee naar het ontwerp van de decks.

## 5b. Nog open

- Of de Diplomaat een sterkere eigen VP-bron nodig heeft (zie paragraaf 4).
- Of de eindscore naar 35 VP moet; dan eerst de politieke bron verhogen.

## 6. Wat dit voorstel niet doet

Het wijzigt geen `regels/` of `data/`. Pas na akkoord van Martijn gaan de VP-waarden als TESTBASELINE in `regels/02` en in de kaartdata.
