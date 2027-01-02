# 13. Het Noodprotocol

TESTBASELINE (15-12-2026) — Uitgewerkt volgens `ontwerp/noodprotocol/voorstel.md` (aanbeveling A op alle onderdelen). Alle getallen zijn startwaarden voor de playtest en de simulatie (`digitaal/ROADMAP.md`, fase 6). GEWIJZIGD — de oude tekst noemde de drie niveaus, de beslissingsvolgorde en het beschermen zonder drempels, omvang of prijzen; die zijn nu vastgelegd.

GEWIJZIGD (2-1-2027, Martijn via chat) — Bij een groot tekort loopt er ook een huis onder, het Pompstation en de Scheepswerf lopen nooit onder, en beschermen gaat om en om. Vervallen: de niveaus Spanning, Crisis en Catastrofe, de Noodtoestand-marker en het collectieve verlies. De oude tekst staat in de geschiedenis van dit bestand.

Het Noodprotocol activeert in generatiewissel stap 6 wanneer de pot het verschuldigde onderhoud niet volledig dekt. Uitgevallen tegels heten **ondergelopen** (§9): acties, aankopen en toegang vervallen tot herstel.

## Dekking: de rekensom

- **Verschuldigd** = 5 (facties) + 1 per vaste P van alle families + 1 per level van elke **actieve** tegel die geen nieuwe tegel is + verhogingen − verlagingen, met een minimum van 0.
- Alle verhogingen en verlagingen (wetten, Publieke Werken, het Onderhoudscorps, de Kelpkoepel) tellen op één hoop. Onderhoud daalt nooit onder 0; onbenutte verlaging wordt geen geld (§9).
- **Ondergelopen tegels kosten geen onderhoud** zolang ze ondergelopen zijn, ook als ze pas in generatiewissel stap 5 onderliepen door een restkaart (§14). Nieuwe tegels, ook die uit de biedfase, kosten pas de generatie na aanschaf onderhoud (§5), maar kunnen wel meteen onderlopen (2-1-2027, Martijn via de keuzepagina).
- **Beschikbaar** = het geld in de pot na stap 5; materialen tellen niet mee (GEWIJZIGD 31-12-2026, Martijn via keuzekaart en chat, §12). Alle inkomsten van deze generatie zitten er dan in: events, missiegeld, afkoop, ruil, de potwaarde in geld van ingenomen hemellichamen (stap 4) en rendabele infrastructuur (stap 5).
- **Tekort** = verschuldigd − beschikbaar. Is het tekort 0 of minder, dan betaalt de pot het onderhoud en is er geen Noodprotocol (zie *Herstel* voor wat er met het overschot kan gebeuren).

De stand is publiek: iedereen kan vóór stap 6 zien hoe groot het tekort wordt.

## Wat er onderloopt

**Elk geld dat ontbreekt, kost één level infrastructuur.** Er lopen tegels onder met samen minstens zoveel levels als het tekort. Tekort 3 is bijvoorbeeld drie tegels van level 1 of één van level 3. De pot gaat naar 0.

**Het Pompstation en de Scheepswerf lopen nooit onder.** Ook niet door een event (§14). Ze kosten wel gewoon onderhoud.

**Vanaf 6 geld tekort loopt er ook één huis onder** (zie *Een huis onder water*). Dat komt boven op de tegels.

## Beslissingsvolgorde: wie wijst aan wat onderloopt

1. **Posities.** Elke familie krijgt hooguit één positie.
   - **1e:** de hoogste bijdragescore: het geld dat je deze generatie aan de linkerkant van de missie betaalde (§8). Alleen een familie met minstens één linkerbijdrage in deze generatie komt in aanmerking; anders blijft de plek leeg.
   - **2e:** de hoogste invloed in het Technisch Gilde (de winnaar van het Technisch Gilde uit stap 2). De eindstand telt, na alle kaarten en effecten (§7, 2-1-2027, Martijn via de keuzepagina).
   - **3e:** het hoogste I-spoor.
   - Heeft een familie al een positie, dan gaat het criterium naar de volgende familie. Bij een gelijke stand geldt de basisregel: de meeste invloed, dan de beurtvolgorde (§2; GEWIJZIGD 2-1-2027, Martijn via de keuzepagina).
   - Crisismanager Dahl zet zijn eigenaar op de 1e positie; de anderen schuiven één plek op. Had de eigenaar al een positie, dan vervalt die oude plek. Er zijn nooit meer dan drie posities: wie naar een 4e plek zou schuiven, verliest zijn positie.
2. **Aanwijzen.** De posities wijzen om beurten (1e, 2e, 3e, 1e, …) één actieve tegel aan die onderloopt, tot de aangewezen levels samen het tekort halen. Je moet een tegel kiezen met een level **niet hoger dan het resterende tekort**; bestaat die niet, dan de aanwijsbare tegel met het laagste level. Het Pompstation, de Scheepswerf en tegels die deze generatie niet kunnen onderlopen (door de actie van het Pompstation of een kaart), mogen niet worden aangewezen. Kan er niets meer onderlopen, dan vervalt de rest van het tekort (2-1-2027, Martijn via de keuzepagina). Lege posities worden overgeslagen.
3. **Gespaard** blijven alle tegels die niet zijn aangewezen.

Er is altijd minstens één positie, want er is altijd een familie met het hoogste I-spoor.

## Beschermen

Na het aanwijzen mag **iedere familie** aangewezen tegels beschermen. Dat gaat om en om in beurtvolgorde, één tegel per keer, tot iedereen na elkaar past (GEWIJZIGD 2-1-2027, Martijn via chat; was: één ronde). Wie eerst paste, mag later toch nog. Per tegel betaal je **het level plus 1 geld aan de pot** (GEWIJZIGD 2-1-2027, Martijn via de keuzepagina; was: 1 geld aan de winnaar van het Technisch Gilde).

- Het level dekt het onderhoud van die tegel: de tegel blijft draaien en er wordt geen vervangende tegel aangewezen. Het levelgeld wordt direct als onderhoud betaald; alleen de extra 1 geld blijft in de pot.
- Elke tegel mag worden beschermd, ook die van een concurrent; bescherming is een politiek instrument. Het is een vaste prijs, geen veiling.
- Met de invloedskaart **Noodpomp** bescherm je één aangewezen tegel zonder te betalen (§14).
- Beschermen redt alleen tegels. Het verandert niets aan het huis dat onderloopt.

## Een huis onder water

TOEGEVOEGD (2-1-2027, Martijn via chat) — TESTBASELINE. Bij 6 geld tekort of meer treft de regeldruk ook een familie. Niemand wijst dat huis aan.

- **Welk huis.** Na het beschermen loopt het huis onder met de **minste legitimiteitstokens**. Alleen tokens die nog bij je liggen tellen; gebruikte en omgezette tokens niet. Een huis dat al onder water staat, telt niet mee.
- **Gelijke stand.** De winnaar van het Technisch Gilde kiest uit de huizen met de minste tokens, ook als het eigen huis daarbij hoort. Won niemand het Gilde, dan geldt de basisregel: van die huizen loopt het huis met de meeste invloed onder, daarna telt de beurtvolgorde (§2).
- **Wat mag dan nog.** Het huis mag op de kolonie alleen **leegpompen**. Dat geldt meteen, dus het koopt ook geen tegels in stap 7a. Het mag **wel zijn gridactie doen**, ook schepen kopen op de Scheepswerf.
- **Leegpompen** kost één hoofdactie en verder niets. Het kan altijd, ook als het Pompstation al gebruikt is of stilligt. De extra hoofdactie van een Safe Haven mag je ervoor gebruiken (§11). Daarna is het huis weer vrij.
- **Een ander huis mag jou ook leegpompen**, met zijn eigen hoofdactie. Staat je eigen huis onder water, dan pomp je eerst dat leeg.
- **Het Pompstation.** Zolang er een huis onder water staat, gebruikt niemand het Pompstation voor iets anders. Andere tegels werken gewoon.
- Het water blijft staan tot iemand pompt, ook over generaties heen.

*Uitwerking van Claude:* "op de kolonie" is alles in je beurt behalve de gridactie en wat daarbij hoort. Ook acties zonder hoofdactie vallen eronder, zoals een tegel herstellen, een Incentive plaatsen of legitimiteit omzetten. Een invloedskaart inleveren als middel of inzetten op het grid mag wel. Wat de regels van iedereen vragen, doe je gewoon: stemmen, biedingen laten tellen, tegels beschermen en met de pot bouwen als winnaar van het Gilde.

## Herstel

**Herstel kost altijd meer dan voorkomen.**

| **Moment** | **Prijs per tegel** | **Naar** |
|---|---|---|
| Voorkomen (geld dat al in de pot zit vóór stap 6) | level | pot |
| Beschermen in stap 6 | level + 1 | pot |
| Herstellen na onderloop | level + 2 | pot |

Let op: van een missievakje gaat maar 2 geld naar de pot, de rest gaat naar de bank (§8).

- **In de biedfase:** herstellen is een **open actie** in je eigen beurt (geen hoofdactie). Betaal level + 2 aan de pot; de tegel werkt direct. Kaarteffecten (Noodherstel, Hoofd Onderhoud, Ploegbaas Mei) werken zoals ze zijn geschreven.
- **In stap 6, als er geen tekort is:** na het betalen van het onderhoud herstelt de pot ondergelopen tegels zolang het geld reikt, steeds voor level + 2. De posities uit de beslissingsvolgorde wijzen om beurten aan welke tegel eerst. Een herstelde tegel kost onderhoud vanaf de volgende generatie.

## Vooraf zichtbaar

Het tekort van deze generatie is in de biedfase al te schatten: het onderhoud min de pot en het geld op de tijdlijn. Het digitale bord toont dat verwachte tekort bij de pot.

## Procedure (voor de digitale versie)

```
stap6(spel):
  verschuldigd = max(0, 5 + som(vaste_P) + som(level(t) voor t in actief, zonder nieuwe tegels)
                        + verhogingen - verlagingen)
  tekort = verschuldigd - pot
  als tekort <= 0:
      pot -= verschuldigd
      herstel_uit_pot(spel)            # level + 2, posities wijzen om beurten aan
      klaar
  pot = 0
  posities = bepaal_posities(spel)     # bijdrage, Technisch Gilde, I-spoor; Dahl eerst; hooguit 3
  rest = tekort
  aangewezen = []
  i = 0
  kandidaten = aanwijsbaar(actief)     # ook nieuwe tegels; zonder Pompstation, Scheepswerf en beschermde tegels
  zolang rest > 0 en kandidaten:
      speler = posities[i mod aantal(posities)]
      opties = [t in kandidaten met level(t) <= rest]
               of anders [laagste_level(kandidaten)]
      t = speler.kies(opties)
      aangewezen += t; kandidaten -= t; rest -= level(t); i += 1
  noodpomp(aangewezen)                 # invloedskaart: 1 tegel beschermd zonder te betalen
  zolang niet iedereen na elkaar past: # beschermen, om en om in beurtvolgorde, vaste prijs
      t = speler.kies_bescherming(aangewezen) of pas
      betaal(speler, onderhoud, level(t))       # direct als onderhoud betaald, niet in de pot
      betaal(speler, pot, 1)
      aangewezen -= t
  zet_ondergelopen(aangewezen)
  als tekort >= 6:
      droog = huizen die niet onder water staan
      gelijk = huizen in droog met de minste legitimiteitstokens
      huis = het enige in gelijk
             of de keuze van de winnaar van het Technisch Gilde uit gelijk
             of zonder winnaar: meeste invloed, daarna beurtvolgorde
      zet_onder_water(huis)            # tot iemand leegpompt: 1 hoofdactie
```
