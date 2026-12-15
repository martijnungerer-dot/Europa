# Besluiten

Logboek van ontwerp- en werkbesluiten die Martijn heeft genomen. Nieuwste bovenaan. Voorstellen die nog niet zijn bevestigd staan onder "Openstaande voorstellen".

## 2026-12-15

- **Openbaar betalen, geheim bieden (TESTBASELINE).** Martijn bevestigt: sommige zaken gaan openbaar, het bieden op een factie gaat geheim. Wat je betaalt (dát en hoeveel) is openbaar, de factie is geheim; dit volgt het eerdere besluit "Verborgen wordt de factie, niet het bedrag" (variant C). Fysiek: geld zichtbaar naar de bank, biedteller op het onderdeel, waardefiches in spelerskleur in de koker; de vorm van koker, teller en fiches is nog niet definitief. Digitaal: dicht bieden (§6). Verwerkt in §6. Goedgekeurd via chat.
- **Werkbaar skelet (TESTBASELINE).** Op verzoek van Martijn ("werkbaar skelet, finetunen later") door Claude gekozen. (1) Eventdeck groeit mee: drie fasedecks (I gem. 2,8, II gem. 3,8, III gem. 4,8) en 4 Corporatiekaarten in `data/eventkaarten.csv`; tijdlijn van ±14 geld in generatie 1 naar ±23 in generatie 5; restkaarten na ronde 5 in stap 5 (§14, §5). (2) Vijf familieborden met een kleine startbonus en één eenmalig effect in `data/familieborden.csv`; geen blijvende asymmetrie; familieschepen geparkeerd (§4). (3) Drie extra missiekaarten (Expansionist, Ingenieur, Diplomaat), zes in totaal, geschud zonder herhaling (Bijlage B, `data/missiekaarten.csv`). (4) Factie-Acties per rang (§7) bestaan; alleen de verborgen factie-actie is geparkeerd. Een gewonnen Actie is één keer een open hoofdactie in de volgende biedfase (§6); F5 in het hemellichamen-voorstel is gecorrigeerd. (5) Dicht bieden digitaal: verborgen invoer, gelijktijdig onthullen in stap 1; wie zijn bedenktijd overschrijdt, past die beurt, zonder automatisch bod (§6). Goedgekeurd via chat.
- **Noodprotocol (TESTBASELINE).** De 9 keuzevragen uit `ontwerp/noodprotocol/voorstel.md` zijn op verzoek van Martijn door Claude gekozen volgens het advies (overal aanbeveling A); finetunen volgt in playtest en simulatie. (1) Elk geld tekort kost één level infrastructuur. (2) Niveaus: Spanning bij tekort 1–3, Catastrofe als de pot geen enkele actieve tegel kan betalen, Crisis daartussen. (3) De posities (bijdrage, Technisch Gilde, I-spoor; Dahl eerst) wijzen om beurten aan wat onderloopt, nooit een tegel boven het resterende tekort. (4) Beschermen mag iedereen: level naar de pot, 1 geld naar de winnaar van het Technisch Gilde (of de pot). (5) Herstel kost level + 2: als open actie in de biedfase en automatisch uit de pot in stap 6 als er geen tekort is. (6) Collectief verlies bij een tweede Catastrofe terwijl de Noodtoestand-marker ligt. (7) Een hemellichaam in laag 2 en 3 geeft zijn potwaarde van 2 geld eenmalig bij inname; geen blijvend potinkomen, geen aparte restwaarde. Dit maakt "structureel inkomen 2 geld" bij de hemellichamen-decks eenduidig. (8) Ondergelopen tegels kosten geen onderhoud. (9) Het meegroeien van het eventdeck (±14 is vanaf generatie 3 te weinig) gaat naar het ontwerp van het eventdeck. Verwerkt in §13, §2, §5, §9, §11, §12 en §18. Goedgekeurd via chat.
- **Puntentelling en eindtelling (TESTBASELINE).** De VP-bronnen uit `ontwerp/voorstel-eindtelling-vp.md` staan in §2: missies en Publieke Werken ongewijzigd; hemellichamen laag 2 1 VP (op 11 van de 14), laag 3 3 VP (op 5 van de 6), Dokring 0; politiek +2 VP voor iedere speler op de aangenomen wetvariant en +2 VP voor de initiatiefnemer; sporen G, T, D en I bij niveau 4/6/8/top 1/2/3/4 VP, alleen het hoogste niveau telt, pas bij de eindtelling; facties 0 VP. Eén gemeenschappelijke VP-tracker. Eindtelling na de statusfase van generatie 5; gelijkspel: meeste politieke VP, dan meeste spoor-VP, dan hoogste beurtvolgordepositie. De open punten (diplomatieke route sterker maken, winnende score naar 35) zijn op verzoek van Martijn door Claude gekozen volgens het advies: nu niet aanpassen, meten in de playtest. Goedgekeurd via chat.
- **Claude mag mergen na een goede Codex-review.** Claude mag een eigen pull request zelf mergen als Martijn de inhoudelijke keuzes erin heeft gemaakt en de Codex-review geen open bevindingen meer heeft (besluit 15-12-2026). Verwerkt in WERKAFSPRAKEN.md, CLAUDE.md en AGENTS.md. Goedgekeurd via chat.
- **Hemellichamen-decks (TESTBASELINE).** De 37 kaarten uit `ontwerp/voorstel-hemellichamen-decks.md` staan in §11 en `data/hemellichamen.csv`. Laag-2-kaarten met VP geven 1 VP + 2 tot 4 geldwaarde (VP zijn de motor van de Expansionist). De overige open vragen (tokenwaarde 4, event direct achter de actieve eventkaart, lege stapel en "trek 2, kies 1", Safe Haven in de Dokring meten in de playtest, structureel inkomen 2 geld, kaarten rechtop, namen van Jupitermanen) zijn op verzoek van Martijn door Claude gekozen volgens het advies. Bij het finetunen komen de sterktes en zwaktes van de archetypes terug. Goedgekeurd via chat.
- **Factietags.** Ontwikkelingskaarten en infrastructuur hebben een kolom `factie` in `data/`. Goedgekeurd via chat.

## 2026-12-14

- **Verval en afkoop van Safe Havens in laag 2 en 3: samen afkopen, verval per kaart.** Elke Safe Haven heeft één afkoopbedrag voor de hele tafel (per kaart verschillend). In de statusfase zeggen spelers in één bijdragenronde in beurtvolgorde hun bijdrage toe en betalen alleen als het volledige bedrag wordt gehaald; dan verdwijnt de Safe Haven zonder gevolgen, anders treedt het verval op. Het verval is per kaart lokaal, collectief of factiegebonden; elke kaart vermeldt vooraf wanneer zij vervalt, wie wordt geraakt, wat er gebeurt en het afkoopbedrag. Varianten B en C zijn afgewezen. Factiegebonden verval raakt iedereen met een biedmarkering op die factie in deze generatie, niet alleen de winnaar; richting: alles wat met die factie te maken heeft, werkt dan iets minder goed (15-12-2026, via chat; uitwerking nog voorstel). Heeft niemand een markering of doet de factie niet mee, dan verliest de pot 3 geld. Uitwerking in `ontwerp/voorstel-hemellichamen-decks.md`, paragraaf 8; nog niet in §11. Goedgekeurd via chat.
- **Populatie-timing (TESTBASELINE).** Alle tijdelijke P uit de Kolonistenraad komt in stap 9 na de reset; onderhoud geldt alleen over de vaste voorraad; een Pompstation-gratisactie scheldt een P-kost niet kwijt. Verwerkt in §7, §9, §12 en §18. Goedgekeurd via chat.
- **Beurtvolgorde en Incentives.** De beurtvolgorde blijft totale invloed (I-spoor plus ingezette losse invloed); Incentives zijn de enige andere eigen I-mechaniek. Verwerkt in §5. Goedgekeurd via chat.
- **Incentives vervallen niet.** Een contract blijft liggen tot het is afgehandeld; de eigenaar mag het weghalen om een nieuw contract te plaatsen. Het maximum per generatie en tegelijk open ruimt contracten vanzelf op. Verwerkt in §14. Goedgekeurd via chat.
- **Ketenvolgorde.** Eerst een lopend effect volledig afhandelen, daarna een volgende aankoop of trigger. Verwerkt in §10. Goedgekeurd via chat.
- **Terugtocht.** Een terugtrekkende vloot gaat naar een positie in de direct lagere laag (3 naar 2, 2 naar Dokring); de terugtrekkende speler kiest, hyperlanes zijn niet nodig. Verwerkt in §11. Goedgekeurd via chat.

## 2026-11-10

- **Werkende digitale versie als doel, met automatische reviewlus.** Martijn wil een volledig uitgewerkt, speelbaar Europa in de browser en zoveel mogelijk automatisch werk: een taak uitwerken, reviewen en omgekeerd, met Codex en Gemini als reviewers. Martijn beoordeelt liever een bijna uitgewerkt spel dan dat hij elke kaart vanaf nul ontwerpt. Roadmap en workflow in `digitaal/ROADMAP.md`. Goedgekeurd via chat.
- **Gemini blijft buiten de automatische lus.** De gratis GitHub-app van Gemini bestaat sinds juli 2026 niet meer; een betaalde Google Cloud-versie of een API-koppeling is niet gewenst. Gemini reviewt alleen handmatig via reviewpakketten.
- **Kaarten, tegels, facties en wetten aangepast aan het vlootsysteem.** De besluiten van 2 t/m 9-11-2026 uit `ontwerp/aanpassingen-kaarten-vloten.md` zijn verwerkt in Bijlage A, C en D, §7, §10, §19 en `data/`. Daarbij de correcties uit de kaartdata-audit: alle 51 ontwikkelingskaarten in `data/` hebben weer hun effecttekst, voorwaarde en afkoop (nieuwe kolom `afkoop`), Senator Voran staat bij de Politici en de verschoven invoer van de Scheepswerf is hersteld. Werk verdeeld met Codex: Codex ontwerpt de hemellichamen-decks.
- **Claude mag ontwerpvoorstellen zelf oppakken.** Ontwerptaken in de sporen Prototype en Digitaal mag Claude zonder vrijgave per taak uitwerken als voorstel in `ontwerp/`. Wijzigingen in `regels/` en `data/` alleen na akkoord van Martijn; mergen blijft bij Martijn. Goedgekeurd via chat.

## 2026-11-09

- **Beurtstructuur, vloten en combat (31-10 t/m 9-11-2026).** Verwerkt in §2, §3, §5, §6, §9 en §11; volledige besluitenlijst en onderbouwing in `ontwerp/voorstel-beurtstructuur-en-vloten.md`. Kern: 5 rondes met per beurt een hoofdactie en een gridactie; schepen 2-1, 1-2 en 2-2 (2 geld + 1 materiaal, 2-2 voor 4 geld + 1 materiaal, geen onderhoud); vloten van maximaal 3 schepen; aantal vloten via I + D (maximaal 5), Reach via T + D; snelheid per vloot, basis 1, met de drie snelheidsupgrades permanent maximaal 4 (tijdelijke bonussen, zoals de Prospecteerders, komen daar bovenop); gelijktijdige schade zonder overkill, eerst de aanvaller beslist over terugtrekken, één invloedskaart per gevechtsronde; laag 1 heet de Dokring en is permanent, de basis is het familiebord; de Safe Haven; de Scheepswerf zonder limiet per biedfase. De economie blijft gelijk; de tijdlijn krijgt 5 eventkaarten van gemiddeld ±3 geld.

- **Eerst een digitale versie, daarna een fysiek prototype.** De digitale versie is niet langer een apart spoor naast het fysieke prototype, maar komt eerst. Redenen: wijzigen is snel (niets opnieuw printen), spelers kunnen thuis testen, en een AI kan meespelen en testen. Simulaties (bijvoorbeeld duizenden partijen om de balans te meten) komen zo binnen bereik. Het fysieke prototype volgt later. Menselijke playtests blijven nodig om te zien of het spel leuk is. Goedgekeurd via chat.

## 2026-10-06

- **Open bod telt volledig mee.** Een open bod van 5 (Incentive, Dubbelagent) telt volledig mee in het totaalbod.
- **Incentive direct uitbetaald.** Een Incentive wordt direct na het plaatsen uitbetaald.
- **Geen vrijwillig open bod.** Een speler kan niet uit eigen beweging open bieden. Eventueel later als goed idee (Airtable, tabel "Goede ideeën").
- **Tiebreak bij gelijk bod.** Eerst kaarteffecten, dan de meeste invloed (I-spoor plus losse invloed), dan de hoogste positie in de beurtvolgorde.
- **Geen factie-acties op dit moment.** Er bestaan op dit moment geen (dichte) factie-acties. Geparkeerd op de lijst met goede ideeën; de regel "Gesloten factie-acties uitvoeren" gaat uit §6.

## 2026-10-04

- **Werkwijze.** GitHub is leidend voor de inhoud van het spel, Airtable voor taken en voortgang. Claude en ChatGPT werken als auteurs, Gemini later als reviewer.
- **Digitale versie.** Er komt een speelbare computerversie van Europa. De repository wordt daar nu al op ingericht (data in `data/`, plan in `digitaal/`).
- **Dicht bieden alleen voor factiebiedingen.** De biedprocedure geldt alleen voor het factiebod. Na ronde 7 van de biedfase volgt één grote onthulling (stap 1 van de statusfase).
- **Familiebord-acties geparkeerd.** De dichte en open familiebord-actie uit §6 gaan naar de lijst met goede ideeën, net als de telgen. Opschonen in de volgende versie van de regels.
- **Verborgen wordt de factie, niet het bedrag.** Gekozen voor een persoonlijk verborgen bieding per speler (variant C): de tafel ziet dát en hoeveel iemand biedt, niet waar.
- **Vaste sleuven, geen draaidop.** Elke factie heeft een eigen sleuf; geen draaiende delen.
- **Vormrichting: handkoker.** Een koker die je in de hand houdt, met een dikke voet, een schuin opstaande bovenrand met de sleuven en een kap. Concept 2 in `ontwerp/biedkoker-concept-2.html` komt in de buurt; nog niet definitief.

## Openstaande voorstellen

- Geen.

## Eerdere besluiten

Besluiten tot en met v22 staan in `regels/17-consolidatienotities.md` en in de leeswijzer-labels (GEWIJZIGD) in de regels zelf.
