# Context: ontbrekende kaarten en borden (voor een apart orkestratiegesprek)

**Status:** achtergronddocument, geen besluit. **Datum:** 14-12-2026. Alles komt uit `regels/` en `data/` op `main`, plus de voorstellen in `ontwerp/` (nog niet besloten waar dat staat). Doel van het gesprek: de ontbrekende kaarten en borden concreet maken, zodat de digitale versie (`digitaal/ROADMAP.md`, fase 3 "ontbrekende kaarten") ze kan inladen.

## 1. Wat er ontbreekt, in volgorde van `regels/18` onderdeel B
| # | Onderdeel | Stand nu | Airtable-taak |
|---|---|---|---|
| 1 | **Vijf familieborden** | Alleen een beschrijving in `regels/04`. Alle families gebruiken dezelfde spoorlengtes, maxima, drempels en gebruiksfrequenties; variatie zit in verbruikbare startmiddelen, startbezit en begrensde eenmalige effecten. Geen permanent goedkopere ontwikkeling of verlaagde drempels. Telgen horen er niet bij. | geen aparte taak |
| 2 | **Personen en ketencomponenten** | 51 bestaande ontwikkelingskaarten (`data/ontwikkelingskaarten.csv`); P-exclusieve en militaire personen uit Bijlage D moeten nog worden uitgewerkt; geen compleet nieuw deck nodig. | n.v.t. |
| 3 | **Event- en hemellichamendecks** | Alleen verhoudingen en opbrengstbanden. Het eventdeck en de laagdecks bestaan niet als concrete kaarten. | Hemellichamen-decks `recPXKaHsnuHC7VAY` (ChatGPT, "Klaar voor uitvoering"); Eventdeck `recze3utHHycmVKnC` (geen prioriteit) |
| 4 | **Missies en puntentelling** | Er zijn 3 missiekaarten (`data/missiekaarten.csv`); voor een partij zonder herhaling zijn er minstens 2 extra nodig, bij voorkeur meer voor variatie. VP-voorstel: zie PR 17 (`ontwerp/voorstel-eindtelling-vp.md`). | n.v.t. |
| 5 | **Invloedskaarten** | Procedure staat (start 2, trek 1 per generatie plus effecten, bewaren tot maximaal 5). De concrete kaartset bestaat niet; alleen ontwerpgrondslag (resource-effect, spelmoment-effect, tactisch Deep Space-effect) en 3 voorbeeldtypen. | `rec7ZwvIAm8CQcJKE` (geen prioriteit) |
| 6 | **Infrastructuurselectie** | Bijlage A heeft 11 L1-, 7 L2-, 3 L3- en 2 L4-ontwerpen; voor variabele selectie op L3/L4 ontbreken alternatieven. | n.v.t. |

## 2. Harde randvoorwaarden per onderdeel

### Eventdeck (`regels/14`, `regels/12`, `regels/15`)
- 5 eventkaarten per generatie, open op de tijdlijn; per ronde schuift de lijn op en de waarde van de actieve kaart vloeit in de pot. Doel ±13–15 geld per generatie, dus gemiddeld **±3 geld per kaart**.
- Het deck is de economische ruggengraat van de kolonie en **escaleert over drie generatiefasen** (vroeg, midden, laat).
- Eventueel Corporatiekaarten meenemen. Opbrengstnorm is niet gevalideerd; herberekenen met Publieke Werken, P-bestedingen, claims en langere sporen. Het onderhoud is 16 geld bij de start (zie `ontwerp/noodprotocol/context.md`, PR 20).
- Het Noodprotocol wordt in een apart gesprek uitgewerkt; het eventdeck moet daarna worden herijkt.

### Hemellichamen-decks (`regels/11`)
- **Dokring:** 5 kaarten, 3 worden bij de opzet gelegd; permanent, geen gevecht, herhaald claimbaar; opbrengst materialen of een ontwikkelingstoken (T/D/G) of direct geld; geen potbijdrage.
- **Laag 2:** hemellichamen en Safe Havens plus ±10% non-kaarten. Opbrengst: combinatie geld + materialen of specifieke ontwikkeling; potinkomen ±2 geld; verdwijnt na inname.
- **Laag 3:** hemellichamen en Safe Havens plus ±30% non-kaarten. Opbrengst: inkomen + familiebordontwikkeling + unieke actiebonus (bijv. extra factiebieding, extra infrastructuuractie); potinkomen ±2; verdwijnt na inname.
- Non-kaarten voegen een ontwikkelingskaart of event toe aan de tijdlijn, of zijn blanco.
- **Safe Havens:** gemiddeld 0,75 per generatie in laag 2 en 3; extra hoofdactie bij aankomst; vervalclausule (bijvoorbeeld wordt een piratenbasis) en afkoopclausule per kaart (geld, materialen, invloed of een tech) moeten nog worden ontworpen. In de Dokring is een Safe Haven permanent.
- Elke kaart toont welke hyperlanes actief zijn: Dokring altijd alle 8, laag 2: 5–8, laag 3: 1–8. Links staat de bonus voor de winnaar, rechts het structurele potinkomen.
- Indicatieve claimopbrengst (modelaannames, `ontwerp/rekenmodellen/vp-model.py`): laag 1 ≈ 3–4 geldwaarde, laag 2 ≈ 6–8, laag 3 ≈ 10–14.
- **VP op hemellichamen (voorstel, nog niet besloten, PR 17):** laag 2: 1 VP op ca. 80% van de kaarten; laag 3: 3 VP; Dokring: 0 VP. Kaarten met VP leveren dan minder andere resources.
- Aantal slots: laag 2 heeft N+2 plekken, laag 3 N+5 (N = spelers).

### Familieborden (`regels/04`, `regels/03`)
Elk bord bevat: G/T/D/I-sporen, vaste en beschikbare P, geld, materialen en ruimte voor overige bezittingen (fysieke voorraden, gebruiksmarkeringen en capaciteit zichtbaar). Start: 18 geld, 2 materialen, 2 beschikbare P (vaste voorraad 2), 2 invloedskaarten; G en I starten op 0, T en D op 1. Ruimte voor 1 vloot, zonder schepen. Sporen: G0–9, T1–9, D1–10, I0–~10. **Voorstel VP (PR 17, niet besloten):** een algemene scoretracker plus op elk familiebord een spoorblok met de drempel-VP per spoor (niveau 4/6/8 = 1/2/3 VP, top 4 VP); in v1 hebben alle families dezelfde drempels. Familieschepen kunnen eventueel mee.

### Missiekaarten (`data/missiekaarten.csv`, `regels/08`)
Elke kaart heeft een focus-archetype (Econoom, Institutionalist, Expansionist), twee versnellers en barometer-VP (linkerzijde: 3/2/1 VP bij 4 spelers, barometer-drempel 24). De drie bestaande kaarten dekken Geld, Invloed en Ontwikkelingskaarten. Nieuwe kaarten moeten andere focussen dekken (bijvoorbeeld Deep Space/vloten, Technologie, Populatie/infrastructuur).

### Invloedskaarten (`regels/14`)
Handprocedure vaststaand. De concrete set moet, per ontwerpgrondslag, minstens bevatten: kaarten met een resource-effect, kaarten die een effect op een passend spelmoment geven, en tactische Deep Space/combat-kaarten. Gevecht: één kaart per ronde per speler, open gespeeld. Incentives worden niet uit dit deck getrokken. De oude pool is vervallen.

## 3. Bekende bronnen voor kaartvoorstellen
`ontwerp/voorstellen/2026-10-kaartvoorstellen-chatgpt.md`, `ontwerp/aanpassingen-kaarten-vloten.md`, `ontwerp/audits/2026-10-kaartdata-controle.md`, `regels/bijlage-a` t/m `-d`.

## 4. Regels voor de uitvoering
- IDs in `data/` veranderen nooit; nieuwe kaarten krijgen nieuwe IDs volgens het patroon in `data/README.md`.
- Kaartvoorstellen komen eerst in `ontwerp/`; `regels/` en `data/` pas na akkoord van Martijn.
- Elk kaartdeck als eigen taak en eigen pull request; Codex reviewt (`@codex review`), Gemini alleen handmatig via reviewpakket.
- Alle getallen zijn aannames tot de Monte Carlo-simulatie (ROADMAP fase 6).
