# 2. Spelstructuur en winnen

Het spel duurt ongeveer 5 generaties; beoogde speelduur circa 4 uur. Elke generatie heeft een opzet, een biedfase met 5 rondes (per beurt een hoofdactie en een gridactie, §6) en een statusfase. Het eventdeck escaleert over vroeg, midden en laat. Een moeilijke specialisatie mag rond het einde van generatie 3 al macht opleveren die nog twee generaties bruikbaar is.

**Winnen**

De speler met de meeste **overwinningspunten (VP)** aan het einde van de laatste generatie wint. Richtpunt is dat er per generatie ongeveer **10 VP** per speler haalbaar is; een winnende eindscore ligt naar verwachting rond de 30–40 VP.

**VP-bronnen**

TESTBASELINE (15-12-2026) — De VP-bronnen en de eindtelling hieronder zijn een eerste doorgerekend startpunt (`ontwerp/voorstel-eindtelling-vp.md`, rekenmodel `ontwerp/rekenmodellen/vp-model.py`). De playtest meet de VP per route; finetunen volgt daarna.

| Bron | VP | Wanneer |
|---|---|---|
| **Missiekaarten** (§8) | Linkerzijde 4/2/1 VP in volgorde van bijdrage (GEWIJZIGD 31-12-2026, was 3/2/1); barometerbonus +1 VP per gevuld linkervakje | Statusfase stap 8 |
| **Publieke Werken** (§9) | 1 VP per actie | Direct |
| **Deep Space** (§11) | Hemellichaam in laag 2: 1 VP (op 11 van de 14 hemellichamen); laag 3: 3 VP (op 5 van de 6); Dokring: 0 VP | In statusfase stap 4: bij een inname (één keer per speler per kaart, ook als je haar van een ander afpakt) en daarna 1, 2 of 3 VP, per kaart verschillend, in elke volgende generatie dat je familiefiche er nog ligt (GEWIJZIGD 31-12-2026, Martijn via chat) |
| **Politiek** (§19) | +2 VP voor elke speler die op de aangenomen variant van een permanente-wetstemming stemde; +1 VP voor de familie met de meeste stemkracht op die variant, bij een gelijke stand voor niemand (GEWIJZIGD 28-12-2026, TESTBASELINE); bij een herstemming alleen 1 VP voor de grootste steun (GEWIJZIGD 29-12-2026); +2 VP voor de winnaar van de Kolonistenraad | Direct na de stemming; de 2 VP van de Kolonistenraad direct bij de factieresolutie |
| **Sporen** (familiebord) | Per spoor G, T, D en I: niveau 4 = 1 VP, niveau 6 = 2 VP, niveau 8 = 3 VP, top (G9, T9, D10, I10) = 4 VP. Alleen het hoogste bereikte niveau per spoor telt (niet cumulatief); maximaal 16 VP | Alleen bij de eindtelling |
| **Facties** (§7) | 1 VP via de Corporatiekaart (Corporatie) en via een claim met een kaart uit de Verkenningsmissie (Prospecteerders); in generatie 5 direct bij de factieresolutie. Verder geen VP (GEWIJZIGD 20-12-2026, was 0 VP) | Bij het plaatsen of de opbrengst |

- **Missiekaarten** — circa een derde van een winnende score. De collectieve as van het spel; volledig uitgewerkt in §8, met VP-ankerwaarde in §3.
- **Deep Space** — een hemellichaam met VP bij de eerste inname heeft minder bonussen om uit te kiezen (twee, zonder VP drie; §11). Punten verdringen zo inkomen, zodat VP-jacht een bewuste afweging blijft. De VP blijven bij wie ze heeft gekregen, ook als hij het hemellichaam later verliest; wie een hemellichaam vasthoudt, krijgt elke generatie opnieuw VP (§11). Zo is vasthouden de motor van de Deep Space-VP.
- **Politiek** — wie de Kolonistenraad wint, krijgt direct 2 VP en brengt een wet op de volgende tijdlijn. De VP voor die wet volgen pas bij de stemming in de volgende generatie. In generatie 1 is er geen stemming; daarna hooguit één gewone stemming per generatie. In generatie 5 krijgt de winnaar alleen de 2 VP (GEWIJZIGD 29-12-2026).
- **Sporen** — structurele groei wordt aan het einde van het spel beloond. Elk familiebord toont de drempel-VP naast de sporen. In deze testversie hebben alle families dezelfde drempels; familie-eigen drempels zijn een optie bij het ontwerp van de familieborden (§4).

**Scoretracker.** Alle VP die tijdens het spel worden verdiend, gaan direct op één gemeenschappelijke VP-tracker en zijn dus openbaar. Alleen de spoor-VP worden pas bij de eindtelling opgeteld.

**Eindtelling**

Het spel eindigt na de statusfase van generatie 5 (inclusief Noodprotocol, §13). Is Europa collectief verloren, dan wint niemand. Anders:

1. Tel voor elke speler de spoor-VP op (per spoor het hoogste bereikte drempelniveau) en tel ze bij zijn stand op de VP-tracker.
2. De speler met het hoogste totaal wint.
3. Bij gelijkspel wint de speler met de meeste VP uit politiek; daarna de speler met de meeste spoor-VP; daarna de hoogste beurtvolgordepositie in generatie 5, net als bij gelijke invloed (§5).

**Meten in de playtest:** *of de diplomatieke route (invloed en stemmen) een sterkere eigen VP-bron nodig heeft: in het rekenmodel wint zij ≈ 8% tegen ≈ 25–35% voor de andere routes. Of de winnende score van ≈ 30 VP naar 35 VP moet; dan eerst de politieke bron verhogen. Beide meten in de playtest.*

Europa kan ook **collectief verloren** worden: na een Catastrofe in het Noodprotocol ligt de Noodtoestand-marker open; volgt er een tweede Catastrofe voordat een generatie zonder tekort de marker weghaalt, dan is de kolonie niet langer levensvatbaar en wint niemand (§13).
