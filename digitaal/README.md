# Digitale versie

Doel: een speelbare computerversie van Europa, **vóór** het fysieke prototype (besluit 9-11-2026, zie `BESLUITEN.md`).

Het speelbare bord staat in [`bord/`](bord/README.md), de regelmotor in [`motor/`](motor/README.md), het logboek voor Airtable in [`logboek/`](logboek/README.md), de testpartijen met automatische spelers in [`simulatie/`](simulatie/README.md); het ontwerp van het bord in `ontwerp/digitaal-bord/`.

## Waarom eerst digitaal

- **Snel wijzigen.** Een andere prijs of regel is één aanpassing; er hoeft niets opnieuw te worden geprint.
- **Toegankelijk testen.** Spelers kunnen thuis meespelen.
- **Testen met AI.** Een AI kan als speler meedoen en het spel doorspelen.
- **Simulatie.** Als de regels in code staan, kan de computer duizenden partijen spelen en meten hoe vaak elke route wint, hoeveel geld spelers verdienen, hoe vaak het Noodprotocol afgaat en hoe lang gevechten duren. Dit meet balans, geen plezier: menselijke playtests blijven nodig.

## Uitgangspunten

- **Datagedreven.** De game leest kaarten, tegels, facties en wetten uit `data/`. Er staat geen spelinhoud in de code zelf.
- **Regels als bron.** De spellogica volgt `regels/`. Verandert een regel, dan verandert eerst de regeltekst (via een pull request), daarna de code.
- **Sluitende regels.** Een computer kan niet raden wat een regel bedoelt. Open punten in `regels/` moeten voor de digitale versie een voorlopige keuze krijgen; die keuze wordt als OPEN of TESTBASELINE gemarkeerd en aan Martijn voorgelegd.
- **Tijdelijke kaarten mogen.** Waar onderdelen nog niet ontworpen zijn (eventkaarten, hemellichamen, invloedskaarten), gebruikt de eerste versie gemarkeerde tijdelijke kaarten.

## Voorgestelde volgorde (nog niet besloten)

1. **Regels uitwerken.** Het voorstel voor de beurtstructuur en de vloten (pull request #8) verwerken in `regels/` en `data/`.
2. **Regelmotor.** De spelregels als losse, testbare functies: welke zetten mogen, wat een zet doet, wie aan de beurt is, wanneer het spel eindigt. De hele spelstand staat in één opslagbare toestand. Zo kunnen een speler, een AI of een simulatie dezelfde motor gebruiken.
3. **Speelbare versie in de browser.** Bord, spelersborden, kaartenrij, grid en logboek. Eerst meerdere spelers aan één scherm, later eventueel online.
4. **Testen.** Automatische tests van de regels, een AI-speler en daarna simulaties voor de balans.
5. **Fysiek prototype.** Pas als de digitale testpartijen het spel stabiel hebben gemaakt.

Als werkwijze voor stap 2 tot en met 4 is de skill `develop-board-game` (github.com/npow/claude-skills, Apache-2.0) bekeken: één HTML-bestand zonder bouwstap, een pure regelmotor, test-aanroepen voor Playwright en een vaste lijst om het werk zelf te controleren. Die aanpak past goed; of we de skill zelf gebruiken, beslist Martijn.

## Nog te kiezen

- Platform: voorstel is de browser (werkt op computer en tablet, geen installatie).
- Eén HTML-bestand of een kleine verzameling bestanden. Europa is groter dan de meeste spellen waarvoor de skill bedoeld is, en de data in `data/` moet in de browser worden ingelezen.
- Online spelen: later. De skill gebruikt daarvoor PeerJS met een externe tussenserver; dat vraagt een aparte afweging.
