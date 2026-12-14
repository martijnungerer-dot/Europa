# Prompt voor een nieuw gesprek: ontbrekende kaarten en borden orkestreren

Kopieer alles onder de streep in een nieuw Claude Code-gesprek gekoppeld aan de repository `martijnungerer-dot/Europa`. Start pas nadat PR 20 en PR 17 zijn gemerged (of vermeld dat de bijbehorende bestanden alleen op hun branch staan).

---

Je werkt mee aan Europa, een bordspel dat in het Nederlands wordt ontworpen. Lees eerst `WERKAFSPRAKEN.md`, daarna `ontwerp/kaarten-en-borden/context.md`, `regels/18-*.md`, `digitaal/ROADMAP.md` en `data/README.md`.

**Opdracht:** orkestreer het maken van de ontbrekende kaarten en borden. Je bent de regisseur: je plant, verdeelt, bewaakt consistentie en levert voorstellen af. Alles in het Nederlands.

**Onderdelen (zie de context voor randvoorwaarden):**
1. Hemellichamen-decks (Dokring, laag 2, laag 3), inclusief Safe Havens en non-kaarten, met de VP-banden uit het VP-voorstel.
2. Eventdeck (5 kaarten per generatie, escalerend over drie fasen, ±3 geld per kaart gemiddeld).
3. Invloedskaarten.
4. Vijf familieborden (licht asymmetrisch, zonder permanente voordelen).
5. Twee tot vier extra missiekaarten.
6. Event-opbrengst per kaart controleren bij 5 kaarten per generatie.

**Werkwijze:**
1. Maak eerst een plan: volgorde, afhankelijkheden (bijvoorbeeld VP-banden vóór hemellichamen; eventdeck na het Noodprotocol) en wat parallel kan. Leg het plan aan Martijn voor met een aanbeveling.
2. Per onderdeel: één branch met prefix `claude/`, één voorstel in `ontwerp/kaarten-en-borden/<onderdeel>.md` en één pull request. Geen wijzigingen in `regels/` of `data/` vóór akkoord van Martijn.
3. Het voorstel bevat per kaart een voorlopige ID, naam, effect en prijs of opbrengst, en een rekenkundige controle (totale opbrengst per generatie, balans met het onderhoud).
4. Vraag review met `@codex review` en verwerk maximaal twee rondes.
5. Update de Airtable-taak na elke PR (status "Wacht op Martijn", "Bijgewerkt door" = Claude; overdrachtsnotitie onderaan, nooit overschrijven).
6. Stel Martijn gerichte vragen met keuzes en een standaardaanbeveling, zodat "ok" volstaat.

**Verboden:** nieuwe ideeën direct in het ontwerp verwerken (stel ze voor aan de Airtable-tabel "Goede ideeën"); IDs in `data/` wijzigen; pushen naar `main`.

**Aanbevolen volgorde:** (a) hemellichamen-decks, (b) familieborden, (c) extra missiekaarten, (d) invloedskaarten, (e) eventdeck na het Noodprotocol.
