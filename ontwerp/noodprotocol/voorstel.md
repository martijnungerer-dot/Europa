# Voorstel: het Noodprotocol sluitend maken

Auteur: Claude · 14-12-2026 · basis: `main` (6941a82).
Taak: [Noodprotocol uitwerken tot programmeerbaar voorstel](https://airtable.com/app5Sgf7yOaYxfD6p/tblfoK5ZpdfInCBJz/rec3AhmpSFILHSBrT).

**Verwerkt als TESTBASELINE in §13 (15-12-2026), aanbeveling A op alle vragen; zie `BESLUITEN.md`.** Oorspronkelijk: **VOORSTEL — geen besluit.** Niets in `regels/` of `data/` is gewijzigd. **Alle getallen hieronder zijn aannames** tot de Monte Carlo-simulatie uit `digitaal/ROADMAP.md` (fase 6) ze vervangt. Het potmodel in `potmodel.py` toetst alleen ordegroottes.

Bronnen: `context.md` (in deze map), `regels/05` stap 6, `regels/08`, `regels/09`, `regels/12`, `regels/13`, `regels/15`, `regels/18`, `regels/19`, Bijlage C (Crisismanager Dahl, Hoofd Onderhoud, Dietz).

---

## 1. Wat nu geldt en wat open is (tien regels)

1. Het Noodprotocol activeert in statusstap 6 als de pot het onderhoud niet dekt, na inkomsten (stap 4–5) en onderhoudsverlagingen.
2. Onderhoud = 5 (facties) + 1 per vaste P + 1 per level per tegel; bij de start 16. Nieuwe tegels kosten pas de generatie erna onderhoud.
3. Het eventdeck dekt bewust 80–90% (±14 geld uit 5 kaarten); het tekort van ±1–3 is een kernmechaniek.
4. Drie niveaus (Spanning, Crisis, Catastrofe) bestaan alleen als naam; **drempels en omvang van de uitval zijn open**.
5. Volgorde van kiezen: 1e hoogste bijdragescore, 2e hoogste invloed in het Technisch Gilde, 3e I-spoor; **hoe "kiezen welke tegel gespaard blijft" precies werkt, is open**.
6. Wie geen positie heeft, mag tegels beschermen voor "onderhoud + 1" aan de Gilde-winnaar; **wat dat kost en wat als de Gilde-winnaar zelf beschermt, is open**.
7. Uitgevallen tegels zijn onbruikbaar tot herstel (volledige potdekking later, of een herstelactie); **herstelprijs en -moment zijn open**; vast staat alleen "herstel kost meer dan voorkomen".
8. Twee keer op rij 100% uitval is collectief verlies; **wat "100%" is en wat er bij bijna-verlies gebeurt, is open**.
9. **Open is hoe verlagingen** (Publieke Werken −3, Onderhoudscorps −4, Hoofd Onderhoud −2, wetten) **en claimgeld/restwaarde** in de dekkingsberekening tellen, en wat eenmalig of blijvend is.
10. **Open is of ±14 eventgeld** na de overgang naar 5 kaarten en de nieuwe sporen nog klopt (zie §2: alleen in generatie 1–2).

---

## 2. Model van de pot

Script: `potmodel.py` (alleen standaardbibliotheek); uitvoer: `potmodel-uitvoer.txt`. Draai met `python3 ontwerp/noodprotocol/potmodel.py`.

### Aannames

| Onderdeel | Aanname | Bron |
|---|---|---|
| Spelers, generaties | 4 spelers, 5 generaties | opdracht |
| Factieonderhoud | 5 per generatie | §12 |
| Populatie | 1 per vaste P; tafel start op 8, max 12 (vaste voorraad max 3) | §4, §12 |
| Infrastructuur | 1 per level per actieve tegel; start 3 ankers L1; plekken L1 8, L2 5, L3 3, L4 2 | §9 |
| Eventkaart | waarde 1–5, gemiddeld 2,85; 5 kaarten = 14,2 per generatie | §5, §15 (aanname over de spreiding) |
| Deck A "vast" | elke generatie hetzelfde gemiddelde | — |
| Deck B "meegroeiend" | elke generatie 15% zwaarder (14 → 23) | eigen vertaling van "meegroeiend", §15 |
| Claims laag 2/3 | 2 geld naar de pot, eenmalig per claim | §11, §15 |
| Rendabele infrastructuur | 1 geld per rendabele tegel; 20% van de tegels | §9, §12 |
| Missiebijdragen | al het missiegeld gaat naar de pot | §12; ook zo gelezen in `ontwerp/voorstellen/` |
| Pot | overschot blijft staan naar de volgende generatie; collectieve aanschaf (stap 7b) is **niet** gemodelleerd | aanname |

### Speelstijlen (de hele tafel speelt zo)

| Stijl | Tegels gekocht per generatie (levels) | Vaste P tafel | Missiegeld per gen. | Verlaging per gen. |
|---|---|---|---|---|
| Veel investeren | 4×L1 · L1+3×L2 · 2×L2+2×L3 · L3+2×L4 | 8 → 12 | 4 | 0, vanaf gen 3: 4 (Onderhoudscorps) |
| Weinig investeren | 2×L1 · 2×L1 · L1+L2 · L2 | 8 | 20 (twee linkervakjes) | 3 (één keer Publieke Werken) |
| Generalist | 3×L1 · L1+2×L2 · L1+L2+L3 · L2+L3 | 8 → 10 | 12 (eerste vakje) | 0, vanaf gen 2: 3 |

### Uitkomst: onderhoud, eventinkomsten en structureel tekort (deck A, verwachtingswaarden)

*Structureel tekort* = bruto onderhoud − (events + claims + rendabel), dus vóór vrijwillige bijdragen en verlagingen.

| Gen | Veel inv.: onderhoud / tekort | Weinig inv.: onderhoud / tekort | Generalist: onderhoud / tekort | Events |
|---|---|---|---|---|
| 1 | 16 / 1,8 | 16 / 1,8 | 16 / 1,8 | 14,2 |
| 2 | 21 / 3,8 | 18 / 2,8 | 19 / 1,8 | 14,2 |
| 3 | 29 / 8,8 | 20 / 2,8 | 25 / 7,8 | 14,2 |
| 4 | 40 / 16,8 | 23 / 5,8 | 32 / 11,8 | 14,2 |
| 5 | 52 / 26,8 | 25 / 6,8 | 37 / 16,8 | 14,2 |

Met deck B (meegroeiend) daalt het structurele tekort in generatie 5 naar 18,2 / −1,8 / 8,2.

### Uitkomst: hoe vaak gaat het Noodprotocol af? (Monte Carlo, 4000 partijen, voorgestelde regels uit §3)

| Stijl, deck | Bijdragen zoals aangenomen | Bijdragen gehalveerd | Geen bijdragen |
|---|---|---|---|
| Veel investeren, A | 37% van de generaties · verlies 0% | 65% · 0,2% | 78% · 6,0% |
| Veel investeren, B | 15% · 0% | 46% · 0,4% | 60% · 4,2% |
| Weinig investeren, A | 0% · 0% | 0% · 0% | 29% · 0,1% |
| Generalist, A | 0% · 0% | 7% · 0% | 66% · 0,0% |
| Generalist, B | 0% · 0% | 0% · 0% | 40% · 0,1% |

### Wat het model laat zien

1. **Het tekort van ±1–3 klopt alleen in generatie 1–2.** Daarna groeit het onderhoud harder dan een vast eventdeck: structureel tekort 7–27 in generatie 5. Dat is open punt 7 uit de context; het hoort bij de taak *Eventdeck ontwerpen*, niet hier. Gevolg voor dit voorstel: **de omvang van de uitval moet meeschalen met het tekort in geld**, niet vastliggen per niveau.
2. **Missiegeld is veel groter dan het tekort.** Eén eerste linkerbijdrage (12) dekt het hele vroege tekort. Tafels die bijdragen, krijgen het Noodprotocol vrijwel nooit; de druk zit bij tafels die alles in de eigen motor stoppen. Dat is precies de bedoelde keuze: investeren of de kolonie dragen.
3. **Collectief verlies blijft een vangnet**: alleen bij een tafel die niets bijdraagt en maximaal bouwt loopt het op tot ±6% van de partijen. Spannend, niet frustrerend.
4. **Beperkingen:** het model kiest uitval met een vaste regel en laat beschermen weg (spelers redden in het echt dus meer). Het model laat de pot onbeperkt oplopen omdat collectieve aanschaf (stap 7b) niet is gemodelleerd. In het echt loopt een vol potje leeg in collectieve tegels, die later weer onderhoud kosten.

---

## 3. Voorstellen

Elk onderdeel: de aanbeveling, de toets (samenwerking zonder kingmaker · spannend maar niet frustrerend · uitleg aan tafel) en twee alternatieven.

### 3.1 Dekkingsberekening, verlagingen en restwaarde

**Aanbeveling:**
- *Verschuldigd* = max(0; 5 + vaste P van alle families + Σ level van **actieve** tegels + verhogingen − verlagingen).
- Verhogingen en verlagingen (wetten, Publieke Werken, Onderhoudscorps, Hoofd Onderhoud, Dietz) tellen allemaal op één hoop en verminderen het totaal; onderhoud daalt nooit onder 0 en onbenutte verlaging wordt geen geld (bevestigt §9).
- *Beschikbaar* = de pot na stap 5. Alle inkomsten van deze generatie (events, missiegeld, afkoop, ruil, claimgeld uit stap 4, rendabele tegels uit stap 5) zitten er dan al in.
- **Claimgeld en restwaarde zijn één getal:** elk hemellichaam in laag 2 en 3 draagt een *potwaarde* (startpunt 2). Die gaat **eenmalig** naar de pot in stap 4, op het moment dat het hemellichaam van het bord gaat. Er is geen blijvend potinkomen per geclaimd hemellichaam en geen aparte restwaarde. Dokringclaims leveren de pot niets.
- **Uitgevallen tegels kosten geen onderhoud** zolang ze uitgevallen zijn. Dat remt een verliesspiraal.

*Tekort* = verschuldigd − beschikbaar. Is het tekort 0 of minder, dan betaalt de pot en is er geen Noodprotocol.

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | Elke verlaging telt even zwaar, wie hem ook levert; geen speler krijgt er macht door. |
| Spannend, niet frustrerend | De stand is publiek: iedereen ziet vóór stap 6 hoe groot het tekort wordt. Geen verrassingen. |
| Uitleg aan tafel | "Tel het onderhoud, trek de verlagingen af, vergelijk met de pot." Eén rekensom. |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: blijvend potinkomen | Elk geclaimd hemellichaam geeft elke generatie +2 aan de pot (marker op het bord). | Extra administratie; in het model krijgt een expansietafel tot +8–18 per generatie en verdwijnt de druk. |
| C: verlagingen alleen op tegelonderhoud | Verlagingen mogen factie- en populatieonderhoud niet verlagen. | Twee soorten onderhoud uitleggen; Publieke Werken wordt zwakker zonder duidelijke reden. |

### 3.2 Tekortdrempels per niveau

**Aanbeveling (A):**

| Niveau | Wanneer | Gevolg naast de uitval |
|---|---|---|
| 1 Spanning | tekort 1–3 | geen |
| 2 Crisis | tekort 4 of meer, en de pot kan nog minstens één tegel betalen | geen; kaarten mogen naar "Crisis of erger" verwijzen |
| 3 Catastrofe | tekort ≥ het onderhoud van alle actieve tegels samen (de pot betaalt geen enkele tegel) | alle actieve tegels vallen uit; telt mee voor collectief verlies (§3.6) |

De niveaus zijn vooral een **label**: de omvang van de uitval volgt het tekort in geld (§3.3). Zo hoeft niemand een tabel te onthouden, en schaalt de regel vanzelf mee als het onderhoud groeit van 16 naar 50.

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | Elk geld dat in de pot gaat, verkleint direct en zichtbaar de schade. |
| Spannend, niet frustrerend | Spanning (1–3) is de bedoelde band; Catastrofe kan alleen bij een tafel die echt niets draagt. |
| Uitleg aan tafel | "1 tot 3 is Spanning; kan de pot geen enkele tegel betalen, dan is het Catastrofe; daartussen Crisis." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: relatief | Spanning ≤ 25% van het tegelonderhoud, Crisis ≤ 75%, Catastrofe daarboven. | Schaalt mooi, maar vraagt een deling aan tafel. |
| C: vaste getallen | 1–3 / 4–8 / 9+, met Catastrofe als vast getal. | Klopt in generatie 1, maar is in generatie 5 (tegelonderhoud 35) veel te mild en in generatie 2 te streng. |

### 3.3 Omvang van de uitval

**Aanbeveling (A): wat niet betaald kan worden, valt uit.** Er vallen tegels uit met samen **minstens zoveel levels als het tekort**. Tekort 3 = bijvoorbeeld drie L1-tegels, of één L3-tegel. De pot gaat naar 0.

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | Elke 1 geld in de pot redt 1 level. Bijdragen loont meetbaar. |
| Spannend, niet frustrerend | Een tekort van 2 kost twee levels, niet de helft van het bord. |
| Uitleg aan tafel | "Elk geld dat ontbreekt, kost één level infrastructuur." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: vast aantal tegels per niveau | Spanning 1 tegel, Crisis 3 tegels, Catastrofe alle. | Tekort 1 en tekort 3 doen even veel pijn; geen reden om de laatste geldstukken nog bij te dragen. |
| C: percentage per niveau | Spanning 25%, Crisis 50%, Catastrofe 100% van de tegels. | Afronden en tellen aan tafel; voelt willekeurig. |

### 3.4 Welke tegels uitvallen: de beslissingsvolgorde

**Aanbeveling (A): aanwijzen in beslissingsvolgorde.**

1. **Posities.** Elke familie krijgt hooguit één positie. 1e: hoogste bijdragescore (minstens één linkerbijdrage deze generatie; anders blijft de plek leeg). 2e: hoogste invloed in het Technisch Gilde (de Gilde-winnaar uit stap 2). 3e: hoogste I-spoor. Heeft een familie al een positie, dan gaat het criterium naar de volgende. Gelijk: de hoogste beurtvolgordepositie wint. Crisismanager Dahl zet zijn eigenaar op 1e; de anderen schuiven één plek op.
2. **Aanwijzen.** De posities wijzen om beurten (1e, 2e, 3e, 1e, …) één actieve tegel aan die uitvalt, tot de aangewezen levels samen het tekort halen. Je moet een tegel kiezen met een level **niet hoger dan het resterende tekort**; bestaat die niet, dan de tegel met het laagste level. Pompstation-tegels en tegels die een kaart beschermt, mogen niet worden aangewezen.
3. **Gespaard** blijven alle tegels die niet zijn aangewezen. Wie een positie heeft, bepaalt dus mee wat blijft draaien; dat is "kiezen welke tegel gespaard blijft", in een vorm die bij een klein tekort maar 1–3 keuzes vraagt.
4. Daarna volgt het beschermbod (§3.5).

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | De positie koop je met bijdragen; de levelregel beperkt hoeveel schade één keuze kan doen (je kunt bij tekort 1 geen L4 van een rivaal uitschakelen). |
| Spannend, niet frustrerend | Bij Spanning 1–3 keuzes, dus snel. Politiek: je kunt een tegel aanwijzen die vooral een rivaal gebruikt, maar alleen binnen het tekort. |
| Uitleg aan tafel | "Om beurten wijzen we een tegel aan die uitvalt, nooit groter dan wat nog ontbreekt." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: letterlijk sparen | Posities kiezen om beurten een tegel die gespaard blijft en die de pot betaalt, tot het potgeld op is; de rest valt uit. | In generatie 5 tot 15+ keuzes; erg traag aan tafel. |
| C: drie vrijbrieven + vaste regel | Elke positie maakt één tegel immuun; daarna vallen de overige tegels uit van hoogste naar laagste level tot het tekort is gehaald. | Snel en programmeerbaar, maar de vaste regel raakt vaak een L3/L4 en geeft grote overschrijding bij een klein tekort. |

### 3.5 Het beschermbod ("onderhoud + 1")

**Aanbeveling (A):**
- Na het aanwijzen mag **iedere familie**, in beurtvolgorde, een aangewezen tegel beschermen: betaal het **level aan de pot** en **1 geld aan de Gilde-winnaar**.
- Het level dekt het onderhoud van die tegel: de tegel blijft draaien en er hoeft geen vervangende tegel te worden aangewezen.
- Is de beschermer zelf de Gilde-winnaar, of is er geen Gilde-winnaar, dan gaat die 1 geld ook naar de pot.
- Ook tegels die vooral een concurrent gebruikt, mogen worden beschermd (politiek instrument). Het is een vaste prijs, geen veiling.
- Na het Noodprotocol wordt het betaalde geld voor de beschermde tegel direct als onderhoud betaald; de pot blijft daarna 0.

**De prijsladder (herstel kost altijd meer dan voorkomen):**

| Moment | Prijs per tegel | Naar |
|---|---|---|
| Voorkomen (vooraf in de pot, bijv. missie, ruil) | level | pot |
| Beschermen in stap 6 | level + 1 | level naar pot, 1 naar Gilde-winnaar |
| Herstellen na uitval | level + 2 | pot |

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | De Gilde-winnaar verdient hooguit een paar geld en kan niet aan zichzelf betalen. Beschermen redt een tegel zonder nieuwe slachtoffers. |
| Spannend, niet frustrerend | Wie geen positie heeft, kan altijd nog iets redden. |
| Uitleg aan tafel | "Beschermen: level aan de pot, plus 1 aan het Gilde." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: letterlijk | Level + 1 helemaal naar de Gilde-winnaar; alleen families zonder positie mogen. | Geld verdwijnt uit het collectief naar één speler; de Gilde-winnaar kan aan zichzelf betalen; families met een positie kunnen hun eigen keuze niet corrigeren. |
| C: alles naar de pot | Level + 1 helemaal naar de pot. | Eenvoudigst, maar het Technisch Gilde verliest zijn rol in het Noodprotocol. |

### 3.6 Herstel: prijs en moment

**Aanbeveling (A):**
- **Herstelprijs: level + 2**, altijd naar de pot.
- **In de biedfase:** herstellen is een **open actie** in de eigen beurt (geen hoofdactie): betaal level + 2 aan de pot; de tegel werkt direct. Kaarteffecten (Gilde-Reparatie, Noodherstel, Crisisorganisator) blijven werken zoals ze zijn geschreven.
- **In stap 6, als er geen tekort is:** na het onderhoud herstelt de pot uitgevallen tegels zolang het geld reikt, steeds voor level + 2. Volgorde: de posities wijzen om beurten aan, zoals in §3.4. Een herstelde tegel kost onderhoud vanaf de volgende generatie.

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | Herstelgeld gaat naar de pot en helpt iedereen bij het volgende onderhoud. |
| Spannend, niet frustrerend | Uitval duurt meestal één generatie; je zit niet het hele spel zonder je motor. |
| Uitleg aan tafel | "Herstellen kost level + 2, in de biedfase door een speler of in de statusfase door de pot." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: 2 × level + 1 | L1 3, L2 5, L3 7, L4 9. | Afschrikwekkender, maar een uitgevallen L4 is dan bijna een nieuwe tegel; kan frustreren. |
| C: alleen via de pot | Geen herstelactie voor spelers; alleen automatisch in stap 6. | Langzamer en minder spelerskeuze; de pot kan het vaak niet. |

### 3.7 Collectief verlies

**Aanbeveling (A):**
- **Catastrofe** = de pot kan geen enkele actieve tegel betalen (§3.2). Bescherming kan tegels redden, maar verandert het niveau niet: het niveau beoordeelt de kolonie, niet de reddingsactie.
- Na een Catastrofe ligt de **Noodtoestand-marker** open op het bord (publieke waarschuwing).
- Een generatie zonder tekort haalt de marker weg. Spanning of Crisis laat hem liggen maar is geen tweede Catastrofe.
- **Tweede Catastrofe terwijl de marker ligt:** Europa is collectief verloren; het spel eindigt direct en niemand wint.

Bijna-verlies: de marker maakt zichtbaar dat de volgende generatie de laatste kan zijn. Er komt geen extra regel bij; de bestaande middelen (missie, ruil, Publieke Werken, beschermen) zijn genoeg.

| Toets | Oordeel |
|---|---|
| Samenwerking, geen kingmaker | Verlies is voor iedereen; geen speler profiteert ervan. |
| Spannend, niet frustrerend | Model: alleen bij een tafel die niets bijdraagt (≤6%). Altijd één generatie waarschuwing. |
| Uitleg aan tafel | "Twee Catastrofes vlak na elkaar, en de kolonie is verloren." |

| Alternatief | Wat | Waarom niet |
|---|---|---|
| B: cumulatief | Drie Catastrofes in het hele spel, ook niet opeenvolgend. | Een vroeg ongeluk blijft het hele spel boven de tafel hangen. |
| C: na bescherming | Verlies alleen als ook na bescherming geen enkele tegel draait, twee keer op rij. | Eén speler voorkomt verlies al met 2 geld; de regel wordt tandeloos. |

---

## 4. Procedure voor de digitale versie

```
stap6(spel):
  verschuldigd = max(0, 5 + som(vaste_P) + som(level(t) for t in actief)
                        + verhogingen - verlagingen)
  tekort = verschuldigd - pot
  if tekort <= 0:
      pot -= verschuldigd
      herstel_uit_pot(spel)           # level + 2, posities wijzen om beurten aan
      noodtoestand = False
      return
  niveau = 3 if tekort >= som(level(t) for t in actief)
           else 1 if tekort <= 3 else 2
  pot = 0
  posities = bepaal_posities(spel)    # bijdrage, Gilde, I-spoor; Dahl eerst
  rest = min(tekort, som(level(t) for t in actief))
  aangewezen = []
  i = 0
  while rest > 0 and aanwijsbaar(actief):
      speler = posities[i % len(posities)]
      opties = [t for t in aanwijsbaar(actief) if level(t) <= rest]
              or [laagste_level(aanwijsbaar(actief))]
      t = speler.kies(opties); aangewezen.append(t); rest -= level(t); i += 1
  for speler in beurtvolgorde:        # beschermbod, vaste prijs
      for t in speler.kies_bescherming(aangewezen):
          betaal(speler, pot, level(t)); betaal(speler, gilde_of_pot, 1)
          aangewezen.remove(t)
  zet_uitgevallen(aangewezen)
  if niveau == 3:
      if noodtoestand: einde_spel(collectief_verloren)
      noodtoestand = True
```

Lege posities (niemand heeft bijgedragen) worden overgeslagen. Zijn er helemaal geen posities, dan wijst de familie met de hoogste beurtvolgordepositie aan. Dat is een terugvalregel voor de code; aan tafel komt het vrijwel nooit voor.

---

## 5. Raakt

- `regels/13` (hele paragraaf herschrijven), `regels/05` stap 6 (verwijzing en herstel uit de pot), `regels/09` (Onderloop: herstel als open actie), `regels/11` en `regels/12` (potwaarde eenmalig; "restwaarde" en "structureel" samenvoegen), `regels/15` (dekkingsrekensom: tekort alleen in generatie 1–2), `regels/18` (punt Noodprotocol en claims afvinken), `regels/02` (verwijzing collectief verlies).
- Bijlage C: Crisismanager Dahl (positie 1 past al), Politici "Noodprotocol-manipulatie" (nog niet concreet; kan op niveaus en aanwijzen verwijzen).
- `data/`: geen ID's veranderen. Eventueel een kolom *potwaarde* bij de hemellichamen zodra die in `data/` komen.

## 6. Vragen voor Martijn (antwoord "ok" = alle aanbevelingen)

1. **Uitval:** tekort in geld = levels die uitvallen (A)? Of een vast aantal tegels per niveau (B)? *Aanbevolen: A.*
2. **Niveaus:** Spanning 1–3, Catastrofe als de pot geen enkele tegel betaalt, Crisis daartussen (A)? *Aanbevolen: A.*
3. **Kiezen:** posities wijzen om beurten aan wat **uitvalt** (A), in plaats van om beurten te sparen wat blijft (B)? *Aanbevolen: A; dezelfde machtsvolgorde, veel sneller.*
4. **Beschermen:** level naar de pot en 1 naar de Gilde-winnaar, iedereen mag (A)? *Aanbevolen: A.*
5. **Herstel:** level + 2, als open actie in de biedfase en automatisch uit de pot in stap 6 (A)? *Aanbevolen: A.*
6. **Verlies:** twee Catastrofes op rij, met een Noodtoestand-marker na de eerste (A)? *Aanbevolen: A.*
7. **Claims:** potwaarde 2 eenmalig, restwaarde is hetzelfde getal, geen blijvend potinkomen (A)? *Aanbevolen: A.*
8. **Uitgevallen tegels kosten geen onderhoud?** *Aanbevolen: ja.*
9. **Eventdeck:** het model laat zien dat een vast deck van ±14 vanaf generatie 3 ver achterblijft. Neem je dit mee naar de taak *Eventdeck ontwerpen* (doel: meegroeien naar ±20–23 in generatie 5)? *Aanbevolen: ja, daar beslissen, niet hier.*

## 7. Voor de tabel "Goede ideeën" (niet in dit voorstel verwerkt)

- **Niet al het missiegeld naar de pot.** Bijvoorbeeld alleen de linkerkant, of de helft. Het model laat zien dat missiegeld het tekort ruim overtreft; dit zou de druk langer houden.
- **Potplafond of verplichte collectieve aanschaf** boven een bepaald saldo, zodat een volle pot niet eindeloos oploopt.
