# Europa design: startpunt

**Voor wie:** Martijn, en iedere AI die aan het ontwerp van Europa werkt, ook de agent in Elyx.
**Stand:** 22-12-2026. Alles hieronder is een voorstel in `ontwerp/`; besluiten van Martijn staan erbij met datum. Leidend voor de spelregels blijft `regels/`, voor de kaartinhoud `data/`.

**Lees eerst:** `WERKAFSPRAKEN.md` (hoe we werken), daarna `visuele-context.md` (wat Europa wil uitstralen) en dan dit bestand.

## 1. Waar alles staat

| Bestand | Wat het is |
|---|---|
| `ontwerp/digitaal-bord/visuele-context.md` | Het grote plaatje: het verhaal, wat Martijn wil, wat nog schuurt, en een korte briefing om mee te geven |
| `ontwerp/digitaal-bord/designsysteem.md` | De afspraken: kleuren, letters, iconen, opbouw per kaarttype, toestanden, bediening, schermindeling, fysiek spel |
| `ontwerp/digitaal-bord/designsysteem.html` | Voorbeeldblad van het designsysteem; open in een browser |
| `ontwerp/digitaal-bord/designsysteem-tokens.json` | Dezelfde kleuren, letters en maten als gegevens, voor tools en code |
| `ontwerp/digitaal-bord/beeldverhaal/` | Overzichtstekening (0), vier schetsen van het beeldverhaal per module en een kaart in drie versies (5), een proefportret op de kaart (6), de kaart met de nieuwe kopband (7), de gekozen kaartopbouw (8) en die kaart met een fotorealistisch portret (9), als PNG, met de bron in `bron/` |
| `ontwerp/digitaal-bord/portretten-proefopdracht.md` | Vaste mal en vijf proefprompts voor de portretten, om in Google Flow te plakken |
| `ontwerp/digitaal-bord/kaarttekst-in-symbolen.md` | De gekozen symbolen (in `iconen/`) en hoe alle 51 kaarten ze gebruiken |
| `ontwerp/digitaal-bord/kaarten/` | Alle ontwikkelingskaarten, automatisch gemaakt uit `data/` |
| `ontwerp/digitaal-bord/tweeschermen/` | **Het digitale bord zoals Martijn het wil (23-12-2026):** Kolonie links, Deep Space rechts. `bord.html` openen in een browser; uitleg in `README.md` |
| `ontwerp/digitaal-bord/mockup.html` | VERVALLEN (23-12-2026): de tweede opzet van de mockup, vervangen door `tweeschermen/`. Blijft staan ter vergelijking |
| `ontwerp/digitaal-bord/voorstel.md` | Techniek en opbouw van het digitale bord (regelmotor, hot seat, ongedaan maken) |
| `BESLUITEN.md` | Alle genomen besluiten |
| `data/*.csv` | Kaartinhoud: namen, prijzen, effecten. ID's veranderen nooit |
| `regels/` | De spelregels per paragraaf |

## 2. Wat besloten is

**Stijl**
- Eigen Europa-stijl. "Dire Wolf" (Dune: Imperium, Root digitaal) slaat alleen op de opbouw en bediening van het scherm, niet op het uiterlijk (15-12).
- **Licht, geen donker.** Scherm en papier zijn precies hetzelfde. Een donkere weergave bestaat niet (20 en 21-12).
- **Lettertype Barlow** (koppen in Barlow Semi Condensed). Gratis, ook voor drukwerk (20-12).
- **Nooit alleen kleur:** elke betekenis heeft ook een vorm of symbool.

**Kleuren** (precieze waarden in `designsysteem-tokens.json`)
- Signalen: goud = kan als hoofdactie, groenblauw = kan als gridactie, rood = verval en aanval, groen = geschenk, violet = Safe Haven.
- Families: Halden blauw (passer), Orsini roze (weegschaal), Marek oranje (komeet), Lindqvist paars (zuil), Sarra grafiet (duif) (20-12).
- Facties: gedempte kleuren, als band op de factiekaart en als klein merk.
- Ontwikkelingskaarten: kopband in de kleur van hun spoor; vijf kleuren voor acht specialisaties (21-12).
- Grid: hoe verder van Europa, hoe donkerder (Dokring licht, Wilde Grens nachtblauw), optie C (21-12).

**Beeldverhaal per module** (21-12, schetsen in `beeldverhaal/`)
- Hoofdbord: boven de markt op het lichte ijs (tijdlijn, pot, ontwikkelingskaarten); onder de kolonie onder water. De facties liggen onder één grote koepel, de infrastructuur in kleine koepels per level. De koepels zijn dunne lijnen achter de kaarten, niet prominent.
- Buitenrand van het bord: een ijslaag met een zachte overgang, geen harde rand.
- Familiebord: de eigen koepel van de familie onder water (homestead), met een vlaggetje in de familiekleur.
- Missie: een bouwproject. Eén opbouw voor alle missies: links het ijs, rechts het doel, met de bijdragen als stappen. De poort alleen bij missies die naar buiten gaan (Martijn, 23-12).
- Grid: klassieke deep space-kleuren, oplopend in diepte per laag.

**Bediening en scherm** (15 en 20-12)
- Aanwijzen = korte uitleg, klikken = vergroten, dubbelklikken = doen. Geen aparte zetknop.
- Bevestiging alleen bij nieuwe informatie (kaart van een stapel, ontdekking); de rest is binnen de beurt ongedaan te maken.
- GEWIJZIGD (23-12-2026, prototype van Martijn): Kolonie links en Deep Space rechts, met een smalle kijkstrook om te wisselen; tegenstanders in een zijkolom; eigen familie als balk onder de Kolonie; knoppen in het vergrote venster voeren de actie uit. Was: families als strook bovenaan, hand onderin, dubbelklikken = doen.

## 3. Nog open (geen besluit)

- **Factiesymbolen:** Kolonistenraad = drie poppetjes, één vooraan (Martijn, 22-12). Corporatie = geslepen diamant (Martijn, 22-12). Technisch Gilde = nieuwe moersleutel (Martijn, 22-12). Denktank = lamp en Prospecteerders = kompas (akkoord Martijn, 23-12).
- **Kleur van de buitenrand:** licht, in dezelfde kleur als de Dokring. De Dokring krijgt een ijzige achtergrond, zodat rand en Dokring in elkaar overlopen (Martijn, 23-12).
- **Generatieschip:** idee voor een missie (de poort wordt een schip). Staat in de Airtable-tabel "Goede ideeën" (akkoord Martijn, 23-12), niet in het ontwerp.
- **Plek voor de hand, beurt beëindigen, ongedaan maken en de wetagenda** op het nieuwe bord: staan niet in het prototype van Martijn.
- **Illustraties:** ontwikkelingskaarten krijgen een portret (Martijn, 22-12; zie `visuele-context.md` §3). De stijl is fotorealistisch; Martijn maakt ze met een beeld-AI uit foto's van familie, vrienden en andere mensen die mee willen doen (23-12).

## 4. Verder werken in Elyx

**Vervallen (22-12-2026):** Martijn heeft Elyx geprobeerd en gaat er niet mee verder. Het ontwerpwerk loopt via Claude. De tekst hieronder blijft staan ter informatie.

Elyx is een ontwerpprogramma dat ontwerpen als tekstbestanden (`.elyx`) in de repository bewaart. Wat hieronder staat komt uit de documentatie van Elyx en is nog niet getest met deze repository.

**Eenmalig op Windows**
1. Installeer [Git voor Windows](https://git-scm.com/download/win) als dat er nog niet is, en meld je één keer aan bij GitHub (bijvoorbeeld door de repository één keer te klonen; Git vraagt dan om in te loggen). Elyx gebruikt die aanmelding.
2. Installeer Elyx met de Windows-installer van [elyx.design](https://elyx.design).
3. Kies in Elyx **Open an Elyx project** > **Clone Repository…**, plak `https://github.com/martijnungerer-dot/Europa`, kies een map op je computer en klik op **Clone Repository**.
4. Elyx biedt aan het project in te richten (**Set Up Elyx**). Een agent leest dan de repository en zet de Elyx-bestanden klaar ([uitleg](https://elyx.design/docs/projects/creating-projects)).

**Let op bij het inrichten**
- Elyx maakt volgens de documentatie onder meer `elyx.json`, de mappen `controls`, `blocks`, `screens` en `resources`, `tokens/colors.elyx` en een `AGENTS.md`. Deze repository heeft al een `AGENTS.md` met de werkafspraken. Laat die staan; komt er Elyx-tekst bij, dan liever onderaan dan in plaats van.
- Werk op een eigen branch, bijvoorbeeld `martijn/elyx`, nooit op `main`. Na een sessie: een pull request, zoals bij al het andere werk.
- Elyx leest ook `AGENTS.md`; de werkafspraken gelden dus ook voor de agent in Elyx.

**Eerste opdracht voor de agent in Elyx (om te plakken)**

> Lees `WERKAFSPRAKEN.md` en `ontwerp/digitaal-bord/DESIGN-START.md`. Zet de kleuren, letters en maten uit `ontwerp/digitaal-bord/designsysteem-tokens.json` over naar Elyx-tokens. Bouw daarna de ontwikkelingskaart uit `designsysteem.md` §4 na als component, met de kopband per spoor uit het tokensbestand. Werk in het Nederlands, verander niets in `regels/` of `data/`, en vraag mij bij elke keuze die niet in deze bestanden staat.

**Handige volgorde daarna**, telkens één onderdeel: de kaarttypes uit §4 van het designsysteem, dan het familiebord, dan het hoofdbord met de koepels, dan het grid. Bij elk onderdeel eerst kijken naar de schets in `beeldverhaal/`.

## 5. Regels voor iedere AI die hier ontwerpt

- Alles in het Nederlands.
- Nooit committen of pushen naar `main`; werk op een branch en open een pull request.
- `regels/` en `data/` alleen wijzigen na akkoord van Martijn. Kaartnamen en waarden komen uit `data/`, niet verzinnen.
- Nieuwe ideeën gaan naar "Goede ideeën" in Airtable, niet direct in het ontwerp.
- Licht ontwerp; donker alleen in de diepere lagen van het grid.
- Martijn heeft geen ervaring met ontwerpen: leg keuzes eenvoudig uit, liefst met een plaatje, en stel één vraag tegelijk met een aanbeveling.
