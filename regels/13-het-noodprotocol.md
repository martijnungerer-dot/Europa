# 13. Het Noodprotocol

TESTBASELINE (15-12-2026) — Uitgewerkt volgens `ontwerp/noodprotocol/voorstel.md` (aanbeveling A op alle onderdelen). Alle getallen zijn startwaarden voor de playtest en de simulatie (`digitaal/ROADMAP.md`, fase 6). GEWIJZIGD — de oude tekst noemde de drie niveaus, de beslissingsvolgorde en het beschermen zonder drempels, omvang of prijzen; die zijn nu vastgelegd.

Het Noodprotocol activeert in statusfase stap 6 wanneer de pot het verschuldigde onderhoud niet volledig dekt. Uitgevallen tegels heten **ondergelopen** (§9): acties, aankopen en toegang vervallen tot herstel.

## Dekking: de rekensom

- **Verschuldigd** = 5 (facties) + 1 per vaste P van alle families + 1 per level van elke **actieve** tegel + verhogingen − verlagingen, met een minimum van 0.
- Alle verhogingen en verlagingen (wetten, Publieke Werken, Onderhoudscorps, Kelpkoepel, Hoofd Onderhoud, Dietz en andere kaarten) tellen op één hoop. Onderhoud daalt nooit onder 0; onbenutte verlaging wordt geen geld (§9).
- **Ondergelopen tegels kosten geen onderhoud** zolang ze ondergelopen zijn, ook als ze pas in statusfase stap 5 onderliepen door een restkaart (§14). Nieuwe tegels kosten pas de generatie na aanschaf onderhoud (§5), maar kunnen wel meteen onderlopen (2-1-2027, Martijn via de keuzepagina).
- **Beschikbaar** = het geld in de pot na stap 5; materialen tellen niet mee (GEWIJZIGD 31-12-2026, Martijn via keuzekaart en chat, §12). Alle inkomsten van deze generatie zitten er dan in: events, missiegeld, afkoop, ruil, de potwaarde in geld van ingenomen hemellichamen (stap 4) en rendabele infrastructuur (stap 5).
- **Tekort** = verschuldigd − beschikbaar. Is het tekort 0 of minder, dan betaalt de pot het onderhoud en is er geen Noodprotocol (zie *Herstel* voor wat er met het overschot kan gebeuren).

De stand is publiek: iedereen kan vóór stap 6 zien hoe groot het tekort wordt.

## Niveaus

| **Niveau** | **Wanneer** | **Gevolg naast de uitval** |
|---|---|---|
| **1 — Spanning** | tekort 1 tot 3, en geen Catastrofe | geen |
| **2 — Crisis** | tekort 4 of meer, en de pot kan nog minstens één actieve tegel betalen | geen; kaarten mogen naar "Crisis of erger" verwijzen |
| **3 — Catastrofe** | tekort is minstens het onderhoud van alle actieve tegels samen (de pot betaalt geen enkele tegel) | alle actieve tegels lopen onder; telt mee voor collectief verlies |

Catastrofe gaat altijd voor: kan de pot geen enkele actieve tegel betalen, dan is het Catastrofe, ook bij een tekort van 1 tot 3. De niveaus zijn verder vooral een label. Hoeveel er onderloopt, volgt uit het tekort in geld.

## Omvang van de uitval

**Elk geld dat ontbreekt, kost één level infrastructuur.** Er lopen tegels onder met samen minstens zoveel levels als het tekort (bij Catastrofe alle actieve tegels). Tekort 3 is bijvoorbeeld drie L1-tegels of één L3-tegel. De pot gaat naar 0.

## Beslissingsvolgorde: wie wijst aan wat onderloopt

1. **Posities.** Elke familie krijgt hooguit één positie.
   - **1e:** de hoogste bijdragescore (missiekaart-linkerkant, §8). Alleen een familie met minstens één linkerbijdrage in deze generatie komt in aanmerking; anders blijft de plek leeg.
   - **2e:** de hoogste invloed in het Technisch Gilde (de winnaar van het Technisch Gilde uit stap 2). De eindstand telt, na alle kaarten en effecten (§7, 2-1-2027, Martijn via de keuzepagina).
   - **3e:** het hoogste I-spoor.
   - Heeft een familie al een positie, dan gaat het criterium naar de volgende familie. Bij gelijkstand wint de hoogste positie in de beurtvolgorde.
   - Crisismanager Dahl zet zijn eigenaar op de 1e positie; de anderen schuiven één plek op. Had de eigenaar al een positie, dan vervalt die oude plek. Er zijn nooit meer dan drie posities: wie naar een 4e plek zou schuiven, verliest zijn positie.
2. **Aanwijzen.** De posities wijzen om beurten (1e, 2e, 3e, 1e, …) één actieve tegel aan die onderloopt, tot de aangewezen levels samen het tekort halen. Je moet een tegel kiezen met een level **niet hoger dan het resterende tekort**; bestaat die niet, dan de aanwijsbare tegel met het laagste level. Tegels die deze generatie niet kunnen onderlopen (Pompstation, kaarteffecten), mogen niet worden aangewezen. Zijn alle tegels die overblijven zo beschermd, dan vervalt de rest van het tekort (2-1-2027, Martijn via de keuzepagina). Lege posities worden overgeslagen.
3. **Gespaard** blijven alle tegels die niet zijn aangewezen.

Terugvalregel: heeft geen enkele familie een positie, dan wijst de familie met de hoogste positie in de beurtvolgorde aan.

## Beschermen

Na het aanwijzen mag **iedere familie**, in beurtvolgorde, een of meer aangewezen tegels beschermen. Per tegel betaal je **het level aan de pot en 1 geld aan de winnaar van het Technisch Gilde**.

- Het level dekt het onderhoud van die tegel: de tegel blijft draaien en er wordt geen vervangende tegel aangewezen. Het levelgeld wordt direct als onderhoud betaald en blijft dus niet in de pot.
- Is de beschermer zelf de winnaar van het Technisch Gilde, of is er geen winnaar, dan gaat die 1 geld ook naar de pot.
- Elke tegel mag worden beschermd, ook die van een concurrent; bescherming is een politiek instrument. Het is een vaste prijs, geen veiling.
- Bescherming verandert het niveau niet: het niveau beoordeelt de kolonie, niet de reddingsactie.

## Herstel

**Herstel kost altijd meer dan voorkomen.**

| **Moment** | **Prijs per tegel** | **Naar** |
|---|---|---|
| Voorkomen (vooraf in de pot, bijvoorbeeld via missie of ruil) | level | pot |
| Beschermen in stap 6 | level + 1 | level naar de pot, 1 naar de winnaar van het Technisch Gilde |
| Herstellen na onderloop | level + 2 | pot |

- **In de biedfase:** herstellen is een **open actie** in je eigen beurt (geen hoofdactie). Betaal level + 2 aan de pot; de tegel werkt direct. Kaarteffecten (Noodherstel, Crisisorganisator) werken zoals ze zijn geschreven.
- **In stap 6, als er geen tekort is:** na het betalen van het onderhoud herstelt de pot ondergelopen tegels zolang het geld reikt, steeds voor level + 2. De posities uit de beslissingsvolgorde wijzen om beurten aan welke tegel eerst. Een herstelde tegel kost onderhoud vanaf de volgende generatie.

## Collectief verlies

- Na een Catastrofe komt de **Noodtoestand-marker** open op het bord, als publieke waarschuwing.
- Een generatie zonder tekort haalt de marker weg. Spanning of Crisis laat hem liggen, maar telt niet als tweede Catastrofe.
- **Een tweede Catastrofe terwijl de marker ligt:** Europa is collectief verloren. Het spel eindigt direct en niemand wint (§2).

## Procedure (voor de digitale versie)

```
stap6(spel):
  verschuldigd = max(0, 5 + som(vaste_P) + som(level(t) voor t in actief)
                        + verhogingen - verlagingen)
  tekort = verschuldigd - pot
  als tekort <= 0:
      pot -= verschuldigd
      herstel_uit_pot(spel)            # level + 2, posities wijzen om beurten aan
      noodtoestand = onwaar
      klaar
  tegelonderhoud = som(level(t) voor t in actief)
  niveau = 3 als tekort >= tegelonderhoud, anders 1 als tekort <= 3, anders 2
  pot = 0
  posities = bepaal_posities(spel)     # bijdrage, Technisch Gilde, I-spoor; Dahl eerst; hooguit 3
  rest = min(tekort, tegelonderhoud)
  aangewezen = []
  i = 0
  kandidaten = aanwijsbaar(actief)     # zonder Pompstation- en kaartbescherming
  zolang rest > 0 en kandidaten:
      speler = posities[i mod aantal(posities)]
      opties = [t in kandidaten met level(t) <= rest]
               of anders [laagste_level(kandidaten)]
      t = speler.kies(opties)
      aangewezen += t; kandidaten -= t; rest -= level(t); i += 1
  voor speler in beurtvolgorde:        # beschermen, vaste prijs
      voor t in speler.kies_bescherming(aangewezen):
          betaal(speler, onderhoud, level(t))   # direct als onderhoud betaald, niet in de pot
          betaal(speler, gilde_of_pot, 1)
          aangewezen -= t
  zet_ondergelopen(aangewezen)
  als niveau == 3:
      als noodtoestand: einde_spel(collectief_verloren)
      noodtoestand = waar
```
