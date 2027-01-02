# 2. Spelstructuur en winnen

Het spel is een race naar 40 VP en duurt 4 tot 6 generaties, meestal 5 (zie Einde van het spel; GEWIJZIGD 31-12-2026, was: altijd 5); beoogde speelduur circa 4 uur. Elke generatie heeft een opzet, een biedfase met 5 rondes (per beurt een hoofdactie en een gridactie, §6) en een generatiewissel. Het eventdeck escaleert over vroeg, midden en laat. Een moeilijke specialisatie mag rond het einde van generatie 3 al macht opleveren die nog twee generaties bruikbaar is.

**Basisregels**

TOEGEVOEGD (2-1-2027, Martijn via de keuzepagina). Deze regels gelden in het hele spel. Een kaart mag een regel breken; dan staat dat op de kaart.

**Kaart gaat voor regel, "mag niet" gaat voor "mag wel".** TOEGEVOEGD (2-1-2027, Martijn via chat). Zegt de ene kaart dat iets mag en de andere dat het niet mag, dan mag het niet.

1. **Doen wat kan.** Je betaalt de hele prijs en doet wat kan. De rest vervalt (§6).
2. **Moeten betalen.** Moet je iets betalen of inleveren en heb je te weinig, dan geef je wat je hebt. Mag je kiezen, dan kies je iets wat je helemaal kunt betalen. Kan dat niet, dan kies je waarvan je zoveel mogelijk geeft. De pot volgt dezelfde regel: moet hij meer families betalen, dan gaat dat in beurtvolgorde tot hij leeg is.
3. **Naar de bank.** Alles wat je betaalt gaat naar de bank, behalve als er "aan de pot" of een andere ontvanger staat.
4. **Nooit onder 0.** Niets daalt onder 0. Korting die je overhoudt, krijg je niet uitbetaald.
5. **Gelijke stand.** De familie met de meeste invloed gaat voor: haar I-spoor plus haar losse invloed op dat moment. Is dat ook gelijk, dan gaat voor wie eerder in de beurtvolgorde staat. Dit geldt ook bij verval, in het Noodprotocol en bij wetten. Alleen de eindoverwinning heeft een eigen regel (zie hieronder).
6. **Te laat.** Na ronde 5 heeft niemand nog een beurt. Wat een kaart dan meteen kan doen, doe je meteen. Gaat hij over beurten die al voorbij zijn, dan geldt hij voor de volgende generatie. Is dit de laatste generatie, dan doet dat deel niets. De kaart blijft open liggen tot hij is uitgewerkt (§14).

**Winnen**

De speler met de meeste **overwinningspunten (VP)** aan het einde van de laatste generatie wint. Richtpunt is dat er per generatie ongeveer **10 VP** per speler haalbaar is; een winnende eindscore ligt naar verwachting rond de 60 VP, inclusief de spoor-VP (GEWIJZIGD 31-12-2026, was 30–40; gemeten met automatische spelers, niet met mensen).

**VP-bronnen**

TESTBASELINE (15-12-2026) — De VP-bronnen en de eindtelling hieronder zijn een eerste doorgerekend startpunt (`ontwerp/voorstel-eindtelling-vp.md`, rekenmodel `ontwerp/rekenmodellen/vp-model.py`). De playtest meet de VP per route; finetunen volgt daarna.

| Bron | VP | Wanneer |
|---|---|---|
| **Missiekaarten** (§8) | Linkerzijde 4/2/1 VP in volgorde van bijdrage (GEWIJZIGD 31-12-2026, was 3/2/1); barometerbonus +1 VP per gevuld linkervakje | Generatiewissel stap 8 |
| **Publieke Werken** (§9) | 1 VP per actie | Direct |
| **Deep Space** (§11) | Hemellichaam in laag 2: 1 VP (op 11 van de 14 hemellichamen); laag 3: 3 VP (op 5 van de 6); Dokring: 0 VP | In generatiewissel stap 4: bij een inname (één keer per speler per kaart, ook als je haar van een ander afpakt) en daarna 1, 2 of 3 VP, per kaart verschillend, in elke volgende generatie dat je familiefiche er nog ligt (GEWIJZIGD 31-12-2026, Martijn via chat) |
| **Politiek** (§19) | +2 VP voor elke speler die op de aangenomen variant van een permanente-wetstemming stemde; +1 VP voor de familie met de meeste stemkracht op die variant, bij een gelijke stand geldt de basisregel (GEWIJZIGD 2-1-2027, TESTBASELINE); bij een herstemming alleen 1 VP voor de grootste steun (GEWIJZIGD 29-12-2026); +2 VP voor de winnaar van de Kolonistenraad | Direct na de stemming; de 2 VP van de Kolonistenraad direct bij de factieresolutie |
| **Generatieschip** (§9) | Per onderdeel dat je bouwt: 3 of 2 VP, zoals op het onderdeel staat (TOEGEVOEGD 31-12-2026, TESTBASELINE) | Direct |
| **Infrastructuur** (§9) | Koop je zelf een tegel: 2 VP op level 3, 3 VP op level 4; level 1 en 2 geven niets, en bouwt de pot de tegel, dan krijgt niemand VP (TOEGEVOEGD 31-12-2026, TESTBASELINE) | Direct bij de koop |
| **Sporen** (familiebord) | Per spoor G, T, D en I: niveau 4 = 1 VP, niveau 6 = 2 VP, niveau 8 = 3 VP, top (G9, T9, D10, I10) = 4 VP. Alleen het hoogste bereikte niveau per spoor telt (niet cumulatief); maximaal 16 VP | Alleen bij de eindtelling |
| **Facties** (§7) | 1 VP via de Corporatiekaart (Corporatie) en via een claim met een kaart uit de Verkenningsmissie (Prospecteerders); win je zo'n Actie in de laatste generatie, dan krijg je de 1 VP bij de eindtelling (GEWIJZIGD 31-12-2026). Verder geen VP (GEWIJZIGD 20-12-2026, was 0 VP) | Bij het plaatsen of de opbrengst |

- **Missiekaarten** — circa een derde van een winnende score. De collectieve as van het spel; volledig uitgewerkt in §8, met VP-ankerwaarde in §3.
- **Deep Space** — een hemellichaam met VP bij de eerste inname heeft minder bonussen om uit te kiezen (twee, zonder VP drie; §11). Punten verdringen zo inkomen, zodat VP-jacht een bewuste afweging blijft. De VP blijven bij wie ze heeft gekregen, ook als hij het hemellichaam later verliest; wie een hemellichaam vasthoudt, krijgt elke generatie opnieuw VP (§11). Zo is vasthouden de motor van de Deep Space-VP.
- **Politiek** — wie de Kolonistenraad wint, krijgt direct 2 VP en brengt een wet op de volgende tijdlijn. De VP voor die wet volgen pas bij de stemming in de volgende generatie. In generatie 1 is er geen stemming; daarna hooguit één gewone stemming per generatie. In de laatste generatie krijgt de winnaar alleen de 2 VP (GEWIJZIGD 31-12-2026, was: in generatie 5).
- **Sporen** — structurele groei wordt aan het einde van het spel beloond. Elk familiebord toont de drempel-VP naast de sporen. In deze testversie hebben alle families dezelfde drempels; familie-eigen drempels zijn een optie bij het ontwerp van de familieborden (§4).

**Scoretracker.** Alle VP die tijdens het spel worden verdiend, gaan direct op één gemeenschappelijke VP-tracker en zijn dus openbaar. Alleen de spoor-VP worden pas bij de eindtelling opgeteld.

**Einde van het spel: de race tot 40**

GEWIJZIGD (31-12-2026, Martijn via de keuzepagina), TESTBASELINE — *was: het spel eindigt na generatie 5.*

- Haalt iemand **40 VP** op de VP-tracker, dan is dit de laatste generatie. Die speel je helemaal uit, dus iedereen heeft evenveel beurten. Dat geldt ook als je de 40 pas in de generatiewissel haalt (bevestigd 2-1-2027, Martijn via de keuzepagina).
- Het spel duurt minstens 4 en hooguit 6 generaties. Staat iemand al vóór generatie 4 op 40, dan is generatie 4 de laatste. Haalt niemand 40, dan is generatie 6 de laatste.
- Spoor-VP tellen niet mee voor de grens; die komen er pas bij de eindtelling bij.
- Ook wie de 40 pas in de generatiewissel haalt, tot en met de missie-uitkering (stap 8), maakt van deze generatie de laatste.

**Eindtelling**

De eindtelling volgt na stap 8 van de laatste generatiewissel (inclusief Noodprotocol, §13).

1. Won je in deze generatie een Actie met een VP-haak (§7), dan krijg je daar nu 1 VP voor.
2. Tel voor elke speler de spoor-VP op (per spoor het hoogste bereikte drempelniveau) en tel ze bij zijn stand op de VP-tracker.
3. De speler met het hoogste totaal wint.
4. Bij gelijkspel wint de familie met de meeste onderdelen in het generatieschip (§9). Is dat ook gelijk, dan wint de familie met de meeste stappen op de sporen G, T, D en I samen. Is dat ook gelijk, dan winnen ze samen. GEWIJZIGD (2-1-2027, Martijn via de keuzepagina), was: VP uit politiek, dan spoor-VP, dan de beurtvolgorde.

**Meten in de playtest:** *of de diplomatieke route (invloed en stemmen) een sterkere eigen VP-bron nodig heeft: in het rekenmodel wint zij ≈ 8% tegen ≈ 25–35% voor de andere routes. Of de winnende score van ≈ 30 VP naar 35 VP moet; dan eerst de politieke bron verhogen. Beide meten in de playtest.*

Samen verliezen bestaat niet meer: er is altijd een winnaar (GEWIJZIGD 2-1-2027, Martijn via chat). Een groot tekort in de pot zet in plaats daarvan een huis onder water (§13).
