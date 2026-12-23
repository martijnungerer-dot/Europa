# Designsysteem Europa, eerste versie

**Status:** voorstel van Claude (20-12-2026), op verzoek van Martijn. Geen besluit. **GEWIJZIGD (20-12-2026, Martijn via chat):** geen donkere weergave, ook niet op het scherm; Barlow en de nieuwe familiekleuren zijn akkoord. Wijzigt niets in `regels/` of `data/`.
**Afgeleid uit:** `ontwerp/digitaal-bord/mockup.html` (tweede opzet, met schuiven tussen hoofdbord en grid) en `ontwerp/digitaal-bord/voorstel.md`.
**Voorbeeldblad:** `ontwerp/digitaal-bord/designsysteem.html`. Open het in een browser; het laat alle kleuren, iconen, kaarten en toestanden uit dit document zien.

## Waarvoor dit is

Eén set afspraken over hoe Europa eruitziet en hoe je het bedient, zodat de mockup, de echte schermlaag (React, stap 1 van het voorstel) en later de printbestanden van het fysieke spel hetzelfde spel laten zien. De beeldstijl is van Europa zelf: licht als het ijs, met de oceaan eronder als diepte. Van Dire Wolf nemen we alleen de opbouw van het scherm en de bediening over, niet het uiterlijk.

Vier uitgangspunten:

1. **Betekenis eerst.** Een kleur, icoon of rand betekent overal hetzelfde. Goud betekent altijd "dit kan als hoofdactie", nooit iets anders.
2. **Nooit alleen kleur.** Elke betekenis heeft ook een vorm of icoon. Dat helpt bij kleurenblindheid en is nodig op papier, waar een gloed niet bestaat.
3. **Digitaal en fysiek gelijk.** Een kaart heeft op het scherm en op papier dezelfde opbouw en dezelfde kleuren. Wat op het scherm een gloed is (een toestand), is op tafel een fiche of een markering.
4. **Licht en rustig bord, duidelijke signalen.** Het bord zelf is licht en gedempt; een donkere weergave is er niet (Martijn: "onaantrekkelijk om mee te spelen"). Alleen wat je nu kunt doen of wat net veranderde, valt op.

## 1. Kleuren

De kleuren vallen in drie groepen. Een kleur uit de ene groep wordt nooit gebruikt voor een betekenis uit een andere groep.

### 1a. Ondergrond (het ijs)

| Naam | Waarde | Gebruik |
|---|---|---|
| `tafel` | `#e9eef2` | Achtergrond van het scherm, lichtgrijs ijs |
| `paneel` | `#f6f8fa` | Stroken en panelen (families, missie, tijdlijn) |
| `kaart` | `#ffffff` | Kaarten en tegels |
| `lijn` | `#c7d3dd` | Randen en scheidingen |
| `tekst` | `#14202c` | Gewone tekst (contrast 16,5:1 op `kaart`) |
| `gedempt` | `#5b6f80` | Bijzaken: categorie, uitleg, labels (5,2:1) |
| `ijs` | `#1f6f99` | Aanwijzen, focus, koppen in vensters, open hyperlanes (5,5:1) |

### 1b. Signaalkleuren (wat er gebeurt)

| Naam | Waarde | Betekenis | Vorm erbij |
|---|---|---|---|
| `hoofdactie` | `#a8740f` (goud), vlak `#f6e7c4` | Dit kun je als hoofdactie doen; ook geld en de pot | Rand met lichte goudrand eromheen en ruitje ◆ in de hoek |
| `gridactie` | `#11806f` (groenblauw), vlak `#cdeee8` | Dit kun je als gridactie doen | Rand met lichte rand eromheen en driehoekje ▲ in de hoek |
| `gevaar` | `#c0462f` (rood), vlak `#f6d9d3` | Verval, aanval, iets gaat verloren | Strip met schuine streep of gekruiste zwaarden |
| `geschenk` | `#2c7f48` (groen) | Geschenk bij verval, iets komt erbij | Strip met plusteken |
| `safe haven` | `#6a5bc0` (violet) | Safe Haven op het grid | Schildje |

Op een licht bord werkt een gloed slecht; daarom is "kan" een gekleurde rand met een lichte band in dezelfde kleur eromheen. Contrast op wit: goud 4,1:1, groenblauw 4,8:1, rood 5,1:1, groen 5,0:1. Ruim genoeg voor randen en iconen; gewone tekst blijft `tekst`.

### 1c. Identiteitskleuren (van wie het is)

**Families** zijn verzadigd: het zijn de kleuren van de speler, op het scherm én straks op de vloten en fiches.

| Familie | Richting | Nu in mockup | Voorstel | Symbool |
|---|---|---|---|---|
| Huis Halden | Ingenieur | blauw `#5fa8d3` | blauw `#2f86c0` | passer |
| Huis Orsini | Econoom | goud `#d9a441` | **roze `#cc4790`** | weegschaal |
| Huis Marek | Expansionist | rood `#d8705f` | **oranje `#d9661a`** | komeet |
| Huis Lindqvist | Institutionalist | paars `#9c87d8` | paars `#7a62c8` | zuil |
| Huis Sarra | Diplomaat | (niet in mockup) | **grafiet `#3b4450`** | duif |

Alle familiekleuren zijn iets dieper gemaakt, zodat ze op een licht bord goed opvallen. Sarra werd in de eerste versie wit; op een licht bord valt wit weg, daarom grafiet (op tafel: zwarte speelstukken).

Waarom twee families een andere kleur krijgen: in de mockup lijkt Orsini (goud) op het signaal "hoofdactie" en Marek (rood) op "verval en aanval". Een gouden rand om de kaart van Orsini zou je dan lezen als "dit kan". Blauw, paars, roze, grafiet (zwart) en oranje zijn ook gangbare kleuren voor speelstukken, dus het fysieke spel kan dezelfde set gebruiken.

**Facties** zijn gedempt, zodat ze nooit met een familie of een signaal worden verward. Ze verschijnen als een band bovenaan de factiekaart en als klein merk op kaarten die bij een factie horen.

| Factie | Waarde | Symbool |
|---|---|---|
| De Corporatie | `#c2ad62` | geslepen diamant (Martijn, 22-12) |
| De Denktank | `#7fa9c9` | lamp |
| De Kolonistenraad | `#8db38a` | drie poppetjes, één vooraan (Martijn, 22-12) |
| De Prospecteerders | `#c98f6b` | kompas |
| Het Technisch Gilde | `#a99bc4` | moersleutel |

**Lagen van het grid** (GEWIJZIGD 21-12-2026, Martijn koos optie C uit de schetsen in `beeldverhaal/`): hoe verder van Europa, hoe donkerder. Dokring `#dbe5f0` (licht en ijzig, dezelfde kleur als de buitenrand van het bord; Martijn 23-12-2026), Strategische Zone `#5a6aa6`, Wilde Grens `#1b2150` (diep nachtblauw). De kaarten op het grid blijven wit en leesbaar. Dit is de enige plek waar het bord donker wordt; de diepte laat ook zien hoe ver een actie reikt.

**Ontwikkelingskaarten** krijgen een gekleurde kopband per spoor (besluit 21-12-2026); de tekstvlakken zijn bijna wit. Acht specialisaties, vijf kleuren, onderscheiden door een symbool:

| Spoor | Kopband licht / donker | Specialisaties |
|---|---|---|
| Geld (G) | `#f3e7bd` / `#7d6110` | Magnaten |
| Technologie (T) | `#d6ebf4` / `#1d6a8c` | Ingenieurs, Wetenschappers |
| Deep Space (D) | `#dde1f4` / `#34408a` | Kapiteins & Piraten, Commandanten |
| Invloed (I) | `#f0dbe5` / `#86365e` | Politici, Diplomaten |
| Populatie (P) | `#dcedd8` / `#3a6e34` | Kolonisten |

De kaarttinten zijn lichter dan de familiekleuren en hebben altijd een symbool, zodat blauw en paars niet met Halden en Lindqvist worden verward.

**Beeldverhaal per module** (besluiten 21-12-2026): zie `beeldverhaal/` en `DESIGN-START.md`. Kort: de kolonie onder het ijs als dunne koepellijnen achter de kaarten (facties onder één grote koepel, infrastructuur in kleine koepels), een ijslaag als buitenrand met een zachte overgang, het familiebord als eigen koepel (homestead) en de missie als bouwproject van het ijs naar het doel (een poort alleen bij missies die naar buiten gaan; akkoord 23-12-2026).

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

Alle iconen zijn eenvoudige lijntekeningen op een raster van 24 bij 24, met een lijndikte van 2. Ze werken op 14 px op het scherm en op 4 mm op papier. De geldende tekeningen staan in `iconen/`; het voorbeeldblad (`designsysteem.html`) toont voor geld, invloed, legitimiteit en technologie nog de oude.

**Middelen** staan in een **rondje**, zoals een munt of fiche:

| Middel | Icoon | Kleur |
|---|---|---|
| Geld | planeet met twee banden, als munt (besluit 22-12-2026) | goud |
| Materialen | blok (kubus) | grijsblauw |
| Populatie (P) | poppetje | tekstkleur (donker) |
| Invloed | golven (besluit 22-12-2026) | wijnrood |
| Legitimiteit | rozet (besluit 22-12-2026) | ijsblauw |
| VP | ster met vijf punten | goud |

**Sporen** (G, T, D, I) staan in een **zeshoek**, zoals de ontwikkelingstokens:

| Spoor | Icoon in de zeshoek |
|---|---|
| G, geld | munt |
| T, technologie | chip (besluit 22-12-2026) |
| D, Deep Space | planeet met ring |
| I, invloed | golven (besluit 22-12-2026) |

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
| **Ontwikkelingskaart** | staand, 63 × 88 mm | ① kopband in de spoorkleur met het symbool van de specialisatie, naam, voorwaarde (bijv. T ≥ 3) en prijs in een gouden munt; ② staand, fotorealistisch portret over de hele kaart; ③ factiemerk rechtsboven op het portret; ④ in een bijna wit vlak over het portret: effect en tokens; ⑤ links de afkoopstrook in symbolen (prijs min 2 → bonus), rechts een vervalstrip in rood met schuine streep of een geschenkstrip in groen met plus. Geen strip als de kaart geen verval heeft. |
| **Eventkaart** | liggend, 88 × 63 mm | ① deck (Fase I, II, III); ② naam; rechts groot de waarde in een gouden munt met een pijl naar de pot; ④ effect, als het er een is. De actieve kaart op de tijdlijn heeft een gouden rand. |
| **Factie** | staand, 63 × 88 mm | Brede band in de factiekleur met symbool en naam; daaronder de assen (bijv. "Technologie en invloed"); dan de beloningen per plaats (1e, 2e, 3e) als drie regels; onderaan de biedmunten 1, 3 en 5. |
| **Infrastructuurtegel** | vierkant, 50 × 50 mm | Links een verticale strook met het level (L1 tot L4); ② naam; ③ bouwprijs en voorwaarde; ④ actie (met de activeringsprijs in een P- of geldicoon) of effect voor de kolonie; ⑤ factiemerk en het token dat bouwen oplevert. Een tegel die nog niet gebouwd is, staat op 55 % dekking. Eigenaar: een rondje in de familiekleur rechtsboven. |
| **Hemellichaam en Safe Haven** | liggend, 88 × 63 mm | Midden de naam; aan de randen en hoeken acht hyperlane-merken (open = blauwe streep, dicht = geen streep); de opbrengst voor de winnaar met een sterretje-icoon, de VP in een ster, het potinkomen met een kom-icoon. Een Safe Haven heeft een violet schildje en de ruil-, verval- en afkooptekst. |
| **Familiebord** | liggend, A5 (210 × 148 mm) | Kop in de familiekleur met symbool, naam en richting; links de middelen (rondjes); midden de vier sporen als rijen zeshoeken met gouden drempels (niveau 4, 6, 8 en de top); rechts de vlootplekken, het eenmalige effect (met een vakje voor "gebruikt") en de VP-teller. Achtergrond: de eigen koepel van de familie (homestead), met een vlaggetje in de familiekleur. |

**Draaien van hemellichamen (§11, twee standen).** Omdat een kaart een halve slag kan liggen, staat de naam twee keer, één keer op zijn kop, zoals bij een speelkaart. De opbrengst voor de winnaar en het potinkomen staan niet links en rechts maar met hun eigen icoon (ster en kom), zodat ze in beide standen goed te lezen zijn. Digitaal draait het spel alleen de hyperlane-merken mee; de tekst blijft rechtop. Een gedraaide kaart krijgt een klein pijltje ↻ in de hoek.

## 5. Toestanden

Elke toestand heeft een vast uiterlijk op het scherm en een vaste tegenhanger op tafel.

| Toestand | Op het scherm | Op tafel |
|---|---|---|
| **Gewoon** | Kaart met `lijn`-rand | Kaart ligt open |
| **Aangewezen** | Rand in `ijs`, korte uitleg ernaast | n.v.t. |
| **Kan** | Rand met lichte band in goud (hoofdactie) of groenblauw (gridactie), met ◆ of ▲ in de hoek | n.v.t. (de spelers zien het zelf) |
| **Kan niet** | Gewoon; pas gedimd (40 %) zodra je een actie gekozen hebt en dit daar niet bij past | n.v.t. |
| **Gekozen** | Gevulde rand in de actiekleur, iets opgetild (schaduw), rest gedimd | Je wijst het aan of legt je hand erop |
| **Bezet** | Rondje of vlag in de familiekleur met het familiesymbool | Fiche of vloot in de familiekleur erop |
| **Gebruikt** | 45 % dekking en een vinkje; de kaart blijft op zijn plek | Kaart gedraaid (een kwartslag) of een gebruiktfiche erop |
| **Afgedekt** | Achterkant met een lichtblauwe arcering en een slotje; alleen het aantal is zichtbaar | Kaart dicht of achter het afdekscherm |
| **Aanval** | Rode rand met lichte band en gekruiste zwaarden | n.v.t. |
| **Nieuw** | Korte lichte groenblauwe flits (1,2 s) bij iets wat net op het bord kwam | n.v.t. |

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

**GEWIJZIGD (23-12-2026):** het prototype van Martijn in `tweeschermen/` vervangt deze indeling, en ook "dubbelklikken = doen" uit §6: de knop in het vergrote venster voert de actie uit. De tekst hieronder beschrijft de vorige opzet.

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
- **Druk:** dezelfde lichte opbouw als op het scherm, met dezelfde kleuren. Een gloed of rand op het scherm wordt op tafel een fiche of markering (zie Toestanden).
- **Snijrand** 3 mm rondom; tekst minstens 4 mm van de snijlijn.
- **Fiches:** middelen rond (munten, 20 mm), ontwikkelingstokens zeshoekig (20 mm), vloten in de familiekleur.

## Besloten en open (20-12-2026)

Martijn via chat:
- **Licht, geen donker.** Ook het scherm wordt licht; verwerkt in dit document en het voorbeeldblad.
- **Familiekleuren:** akkoord met roze voor Orsini en oranje voor Marek. Sarra wordt grafiet in plaats van wit, omdat wit wegvalt op een licht bord.
- **Lettertype:** Barlow, akkoord.
- **Familiesymbolen:** akkoord (passer, weegschaal, komeet, zuil, duif).

Factiesymbolen (22-12-2026):
- **De Kolonistenraad:** drie poppetjes, waarvan één vooraan (keuze van Martijn). Vervangt de koepel, die nu het beeld van de hele kolonie is.
- **De Corporatie:** een geslepen diamant: platte bovenkant, facetten, punt naar beneden (keuze van Martijn). De silhouet verschilt van het platte ruitje voor de hoofdactie. Eerder overwogen: een muntteken in bitcoinstijl.
- **Het Technisch Gilde:** moersleutel, opnieuw getekend als één dichte vorm (akkoord van Martijn).
- Denktank (lamp) en Prospecteerders (kompas): akkoord van Martijn op 23-12-2026.

## Wat dit niet is

Geen definitief grafisch ontwerp en geen illustraties. Het voorbeeldblad gebruikt alleen vormen, kleuren en eenvoudige iconen. Het startpunt voor verder ontwerpwerk (ook in Elyx) is `DESIGN-START.md`. Na akkoord passen we de mockup hierop aan en wordt dit de basis voor de schermlaag in stap 1.
