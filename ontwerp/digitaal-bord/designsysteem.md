# Designsysteem Europa, eerste versie

**Status:** voorstel van Claude (20-12-2026), op verzoek van Martijn. Geen besluit. Wijzigt niets in `regels/` of `data/`.
**Afgeleid uit:** `ontwerp/digitaal-bord/mockup.html` (tweede opzet, met schuiven tussen hoofdbord en grid) en `ontwerp/digitaal-bord/voorstel.md`.
**Voorbeeldblad:** `ontwerp/digitaal-bord/designsysteem.html`. Open het in een browser; het laat alle kleuren, iconen, kaarten en toestanden uit dit document zien.

## Waarvoor dit is

Eén set afspraken over hoe Europa eruitziet en hoe je het bedient, zodat de mockup, de echte schermlaag (React, stap 1 van het voorstel) en later de printbestanden van het fysieke spel hetzelfde spel laten zien. De beeldstijl is van Europa zelf: ijs, lineae en de oceaan eronder. Van Dire Wolf nemen we alleen de opbouw van het scherm en de bediening over, niet het uiterlijk.

Vier uitgangspunten:

1. **Betekenis eerst.** Een kleur, icoon of rand betekent overal hetzelfde. Goud betekent altijd "dit kan als hoofdactie", nooit iets anders.
2. **Nooit alleen kleur.** Elke betekenis heeft ook een vorm of icoon. Dat helpt bij kleurenblindheid en is nodig op papier, waar een gloed niet bestaat.
3. **Digitaal en fysiek gelijk.** Een kaart heeft op het scherm en op papier dezelfde opbouw. Wat op het scherm een gloed is (een toestand), is op tafel een fiche of een markering.
4. **Rustig bord, duidelijke signalen.** Het bord zelf is donker en gedempt. Alleen wat je nu kunt doen of wat net veranderde, valt op.

## 1. Kleuren

De kleuren vallen in drie groepen. Een kleur uit de ene groep wordt nooit gebruikt voor een betekenis uit een andere groep.

### 1a. Ondergrond (het ijs)

| Naam | Waarde | Gebruik |
|---|---|---|
| `nacht` | `#0a1017` | Achtergrond van het scherm |
| `paneel` | `#111a25` | Stroken en panelen (families, missie, tijdlijn) |
| `kaart` | `#162231` | Kaarten en tegels |
| `lijn` | `#26394d` | Randen en scheidingen |
| `tekst` | `#dce8f1` | Gewone tekst (contrast 15:1 op `nacht`) |
| `gedempt` | `#8198ab` | Bijzaken: categorie, uitleg, labels (6,4:1) |
| `ijs` | `#9fd3e6` | Aanwijzen, focus, koppen in vensters (11,8:1) |

### 1b. Signaalkleuren (wat er gebeurt)

| Naam | Waarde | Betekenis | Vorm erbij |
|---|---|---|---|
| `hoofdactie` | `#e3b55a` (goud) | Dit kun je als hoofdactie doen; ook geld en de pot | Gloed met ruitje ◆ in de hoek |
| `gridactie` | `#4ec9b4` (groenblauw) | Dit kun je als gridactie doen | Gloed met driehoekje ▲ in de hoek |
| `gevaar` | `#e27d6c` (rood) | Verval, aanval, iets gaat verloren | Strip met schuine streep of gekruiste zwaarden |
| `geschenk` | `#7ecb8f` (groen) | Geschenk bij verval, iets komt erbij | Strip met plusteken |
| `safe haven` | `#8a7bd0` (violet) | Safe Haven op het grid | Schildje |

Contrast op `nacht`: goud 10:1, groenblauw 9,4:1, rood 6,7:1, groen 9,8:1. Alle signaalkleuren zijn dus ook leesbaar als tekst.

### 1c. Identiteitskleuren (van wie het is)

**Families** zijn verzadigd: het zijn de kleuren van de speler, op het scherm én straks op de vloten en fiches.

| Familie | Richting | Nu in mockup | Voorstel | Symbool |
|---|---|---|---|---|
| Huis Halden | Ingenieur | blauw `#5fa8d3` | blauw `#5fa8d3` (blijft) | passer |
| Huis Orsini | Econoom | goud `#d9a441` | **roze `#e06fae`** | weegschaal |
| Huis Marek | Expansionist | rood `#d8705f` | **oranje `#ef8a3a`** | komeet |
| Huis Lindqvist | Institutionalist | paars `#9c87d8` | paars `#9c87d8` (blijft) | zuil |
| Huis Sarra | Diplomaat | (niet in mockup) | **wit `#e6ebef`** | duif |

Waarom twee families een andere kleur krijgen: in de mockup lijkt Orsini (goud) op het signaal "hoofdactie" en Marek (rood) op "verval en aanval". Een gouden rand om de kaart van Orsini zou je dan lezen als "dit kan". Blauw, paars, roze, wit en oranje zijn ook gangbare kleuren voor speelstukken, dus het fysieke spel kan dezelfde set gebruiken.

**Facties** zijn gedempt, zodat ze nooit met een familie of een signaal worden verward. Ze verschijnen als een band bovenaan de factiekaart en als klein merk op kaarten die bij een factie horen.

| Factie | Waarde | Symbool |
|---|---|---|
| De Corporatie | `#c2ad62` | ruit |
| De Denktank | `#7fa9c9` | lamp |
| De Kolonistenraad | `#8db38a` | koepel |
| De Prospecteerders | `#c98f6b` | kompas |
| Het Technisch Gilde | `#a99bc4` | moersleutel |

**Lagen van het grid** hebben een eigen tint op de laagstrook, van licht naar diep: Dokring `#3d5a50`, Strategische Zone `#2c4560`, Wilde Grens `#3a2f55`.

## 2. Letters

| Rol | Lettertype | Schermmaat | Printmaat (kaart 63 × 88 mm) |
|---|---|---|---|
| Titel venster | Barlow Semi Condensed, 600 | 22 px | n.v.t. |
| Kaartnaam | Barlow Semi Condensed, 600 | 13 px (op het bord), 22 px (vergroot) | 9 pt |
| Kop in venster, strooklabel | Barlow Semi Condensed, 600, hoofdletters, spatiëring 0,06 em | 11 px | 6,5 pt |
| Gewone tekst | Barlow, 400 | 13 px | 7 pt |
| Kleine tekst (uitleg, categorie) | Barlow, 400 | 11 px | 6,5 pt (minimum) |
| Getallen (prijs, VP, pot) | Barlow Semi Condensed, 700, gelijke cijferbreedte | 13 tot 30 px | 10 tot 14 pt |

- Beide lettertypes zijn gratis (SIL Open Font License), dus ook vrij te gebruiken voor het gedrukte spel. Zonder internet valt het scherm terug op de systeemletter, zoals de mockup nu.
- Getallen staan altijd met gelijke cijferbreedte, zodat kolommen niet verspringen als een bedrag verandert.
- Nooit kleiner dan 11 px op het scherm of 6,5 pt op papier.

## 3. Iconen

Alle iconen zijn eenvoudige lijntekeningen op een raster van 24 bij 24, met een lijndikte van 2. Ze werken op 14 px op het scherm en op 4 mm op papier. Het voorbeeldblad bevat ze als SVG.

**Middelen** staan in een **rondje**, zoals een munt of fiche:

| Middel | Icoon | Kleur |
|---|---|---|
| Geld | munt met verticale streep | goud |
| Materialen | blok (kubus) | grijsblauw |
| Populatie (P) | poppetje | wit |
| Invloed | zegel met drie stralen | paars-ijs |
| Legitimiteit | schild | ijs |
| VP | ster met vijf punten | wit op goud |

**Sporen** (G, T, D, I) staan in een **zeshoek**, zoals de ontwikkelingstokens:

| Spoor | Icoon in de zeshoek |
|---|---|
| G, geld | munt |
| T, technologie | tandwiel |
| D, Deep Space | planeet met ring |
| I, invloed | zegel |

De regel is eenvoudig: rond is iets dat je uitgeeft, zeshoek is iets dat je ontwikkelt. Zo zie je meteen het verschil tussen "+1 invloed" en "+1 I-token".

**Overige iconen:** hoofdactie (ruitje), gridactie (driehoekje), vloot (pijlpunt), aanval en verdediging (zwaard en schild, als "3-4"), snelheid (dubbele chevron), hyperlane (streep vanuit de rand), pot (kom), deck (stapel), slot (afgedekt), vinkje (gebruikt), oog (openbaar), half oog (geheim).

## 4. Opbouw per kaarttype

Alle kaarten volgen dezelfde vijf zones. Niet elke kaart gebruikt ze allemaal.

```
┌──────────────────────────┐
│ ① kop: soort · factie    │  klein, gedempt; factiemerk rechts
│ ② naam            prijs  │  naam links, prijs of waarde in een munt rechts
│ ③ voorwaarde             │  zeshoek-iconen, bijv. ⬡T ≥ 3
│ ④ effect                 │  de tekst die je bij kopen krijgt
│ ⑤ voet: strips           │  afkopen · verval of geschenk · tokens
└──────────────────────────┘
```

| Kaarttype | Vorm (digitaal en fysiek) | Wat waar staat |
|---|---|---|
| **Ontwikkelingskaart** | staand, 63 × 88 mm | ① categorie en factiemerk; ② naam en prijs in een gouden munt; ③ voorwaarde (bijv. T ≥ 3); ④ effect en tokens; ⑤ links de afkoopstrook (prijs min 2 → bonus), rechts een vervalstrip in rood met schuine streep of een geschenkstrip in groen met plus. Geen strip als de kaart geen verval heeft. |
| **Eventkaart** | liggend, 88 × 63 mm | ① deck (Fase I, II, III); ② naam; rechts groot de waarde in een gouden munt met een pijl naar de pot; ④ effect, als het er een is. De actieve kaart op de tijdlijn heeft een gouden rand. |
| **Factie** | staand, 63 × 88 mm | Brede band in de factiekleur met symbool en naam; daaronder de assen (bijv. "Technologie en invloed"); dan de beloningen per plaats (1e, 2e, 3e) als drie regels; onderaan de biedmunten 1, 3 en 5. |
| **Infrastructuurtegel** | vierkant, 50 × 50 mm | Links een verticale strook met het level (L1 tot L4); ② naam; ③ bouwprijs en voorwaarde; ④ actie (met de activeringsprijs in een P- of geldicoon) of effect voor de kolonie; ⑤ factiemerk en het token dat bouwen oplevert. Een tegel die nog niet gebouwd is, staat op 55 % dekking. Eigenaar: een rondje in de familiekleur rechtsboven. |
| **Hemellichaam en Safe Haven** | liggend, 88 × 63 mm | Midden de naam; aan de randen en hoeken acht hyperlane-merken (open = ijsblauwe streep, dicht = geen streep); de opbrengst voor de winnaar met een sterretje-icoon, de VP in een ster, het potinkomen met een kom-icoon. Een Safe Haven heeft een violet schildje en de ruil-, verval- en afkooptekst. |
| **Familiebord** | liggend, A5 (210 × 148 mm) | Kop in de familiekleur met symbool, naam en richting; links de middelen (rondjes); midden de vier sporen als rijen zeshoeken met gouden drempels (niveau 4, 6, 8 en de top); rechts de vlootplekken, het eenmalige effect (met een vakje voor "gebruikt") en de VP-teller. |

**Draaien van hemellichamen (§11, twee standen).** Omdat een kaart een halve slag kan liggen, staat de naam twee keer, één keer op zijn kop, zoals bij een speelkaart. De opbrengst voor de winnaar en het potinkomen staan niet links en rechts maar met hun eigen icoon (ster en kom), zodat ze in beide standen goed te lezen zijn. Digitaal draait het spel alleen de hyperlane-merken mee; de tekst blijft rechtop. Een gedraaide kaart krijgt een klein pijltje ↻ in de hoek.

## 5. Toestanden

Elke toestand heeft een vast uiterlijk op het scherm en een vaste tegenhanger op tafel.

| Toestand | Op het scherm | Op tafel |
|---|---|---|
| **Gewoon** | Kaart met `lijn`-rand | Kaart ligt open |
| **Aangewezen** | Rand in `ijs`, korte uitleg ernaast | n.v.t. |
| **Kan** | Gloed in goud (hoofdactie) of groenblauw (gridactie), met ◆ of ▲ in de hoek | n.v.t. (de spelers zien het zelf) |
| **Kan niet** | Gewoon; pas gedimd (40 %) zodra je een actie gekozen hebt en dit daar niet bij past | n.v.t. |
| **Gekozen** | Gevulde rand in de actiekleur, iets opgetild (schaduw), rest gedimd | Je wijst het aan of legt je hand erop |
| **Bezet** | Rondje of vlag in de familiekleur met het familiesymbool | Fiche of vloot in de familiekleur erop |
| **Gebruikt** | 45 % dekking en een vinkje; de kaart blijft op zijn plek | Kaart gedraaid (een kwartslag) of een gebruiktfiche erop |
| **Afgedekt** | Achterkant met een ijs-arcering en een slotje; alleen het aantal is zichtbaar | Kaart dicht of achter het afdekscherm |
| **Aanval** | Rode gloed met gekruiste zwaarden | n.v.t. |
| **Nieuw** | Korte groenblauwe flits (1,2 s) bij iets wat net op het bord kwam | n.v.t. |

Toestanden kunnen samen voorkomen. De volgorde van voorrang is: afgedekt, gekozen, kan of aanval, gebruikt, bezet, gewoon. Bezet is een merk in de hoek en gaat daarom samen met elke andere toestand.

## 6. Bediening

Overal hetzelfde, op elk bord, elke kaart en elk venster:

| Handeling | Muis | Aanraken | Toetsenbord | Wat er gebeurt |
|---|---|---|---|---|
| **Uitleg** | aanwijzen | lang drukken | tab | Eén of twee regels: alleen wat het in het spel doet |
| **Vergroten** | klikken | tikken | enter | Kaart op een derde van het scherm, bord (missie, familiebord, logboek) op driekwart, met de volledige uitleg |
| **Doen** | dubbelklikken | dubbeltikken | enter in het vergrote venster | De actie wordt uitgevoerd; er is geen aparte zetknop |
| **Sluiten** | klik naast het venster | tik naast het venster | escape | Terug naar het bord |
| **Schuiven** | klik op de kleine weergave | vegen | pijltje links of rechts | Tussen hoofdbord en grid |

- **Bevestiging** vraagt het spel alleen als er nieuwe informatie vrijkomt: een kaart van een stapel, een ontdekt hemellichaam. Het venster zegt dan wat er niet terug kan.
- **Ongedaan maken** kan binnen je eigen beurt voor al het andere.
- **Teksten bij uitleg** beschrijven wat iets doet, niet hoe je het bedient. De bediening staat onderaan het vergrote venster in een gestippeld kader.
- **Beweging** is kort: 0,35 s voor schuiven, 0,7 s voor een kaart die van de tijdlijn naar de pot gaat, 1,2 s voor de flits. Niets beweegt zonder dat er iets veranderde.

## 7. Schermindeling

```
┌───────────── bovenbalk: generatie · ronde · opdrachtregel · speelhulp · logboek · instellingen ─────────────┐
├─ families: vier of vijf even grote bordjes; je eigen familie staat als laatste en is gemarkeerd ───────────┤
├─ missie: bijdragevakjes · barometer · versnellers ──────────────────────────────────────────────────────────┤
│                                                                                                             │
│   ◄ hoofdbord (links)                          │ kleine weergave │                     grid (rechts) ►      │
│   tijdlijn + pot · 9 ontwikkelingskaarten      │ van het andere  │   laag 3 · laag 2 · Dokring · bases      │
│   facties · infrastructuur L1 tot L4           │ bord            │   met het deck rechts van elke laag      │
│                                                                                                             │
├─ onderbalk: stand van hoofd- en gridactie │ invloedskaarten (hand, midden) │ ongedaan maken · beurt einde ─┤
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Eén bord tegelijk groot.** Het hoofdbord ligt links, het grid rechts. Je schuift ertussen; het andere bord blijft als kleine weergave in beeld.
- **Vaste plekken.** Families boven, hand onder, hulp rechtsboven. Niets verspringt als je van bord wisselt.
- **Beurtvenster** midden op het scherm aan het begin van een beurt, met "Sinds je vorige beurt" en de keuze op welk bord je begint.
- **Ruimte.** Tussenruimte 6 px tussen stroken, binnenrand 8 px, hoeken 8 px (panelen) en 7 px (kaarten). Het scherm is gemaakt voor minimaal 1180 px breed; smaller volgt later.

## 8. Fysiek spel

- **Formaten:** kaarten 63 × 88 mm (pokerformaat, passend in standaardhoesjes); hemellichamen en events liggend; infrastructuur 50 × 50 mm; familiebord A5.
- **Druk:** op papier wordt de donkere ondergrond een lichte variant (ijswit `#eef4f8` met donkere tekst), zodat het minder inkt kost en beter leesbaar is. Signaal-, familie- en factiekleuren blijven gelijk.
- **Snijrand** 3 mm rondom; tekst minstens 4 mm van de snijlijn.
- **Fiches:** middelen rond (munten, 20 mm), ontwikkelingstokens zeshoekig (20 mm), vloten in de familiekleur.

## Open vragen voor Martijn

1. **Familiekleuren.** Akkoord met Orsini roze en Marek oranje (in plaats van goud en rood), en Sarra wit? Zo botsen ze niet met de signalen voor hoofdactie en verval.
2. **Lettertype.** Barlow (gratis, ook voor druk) of liever iets met meer karakter voor de kaartnamen?
3. **Fysieke druk licht of donker.** Voorstel is licht voor druk en donker op het scherm, met dezelfde opbouw. Of wil je ook de kaarten donker?
4. **Symbolen per familie en factie** (passer, weegschaal, komeet, zuil, duif; ruit, lamp, koepel, kompas, moersleutel). Zijn dit de goede, of heb je zelf beelden in gedachten?

## Wat dit niet is

Geen definitief grafisch ontwerp en geen illustraties. Het voorbeeldblad gebruikt alleen vormen, kleuren en eenvoudige iconen. Na akkoord passen we de mockup hierop aan en wordt dit de basis voor de schermlaag in stap 1.
