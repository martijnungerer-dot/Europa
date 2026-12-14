# Prompt voor een nieuw gesprek: Noodprotocol uitwerken

Kopieer alles onder de streep in een nieuw gesprek. Geef het gesprek toegang tot de repository `martijnungerer-dot/Europa`, of plak `ontwerp/noodprotocol/context.md` en `regels/13-het-noodprotocol.md` erbij.

---

Je werkt mee aan Europa, een bordspel dat in het Nederlands wordt ontworpen. Lees eerst `WERKAFSPRAKEN.md`, daarna `ontwerp/noodprotocol/context.md` en `regels/13-het-noodprotocol.md`, en ook `regels/05` (stap 6), `regels/12` en `regels/15`.

**Opdracht:** werk het Noodprotocol uit tot een sluitend voorstel dat in een digitale versie programmeerbaar is. Alles in het Nederlands.

**Stappen:**
1. Vat in tien regels samen wat nu geldt en wat open is.
2. Stel een model op van de pot: bereken per generatie (4 spelers, 5 generaties) onderhoud, eventinkomsten en tekort voor drie speelstijlen (veel investeren, weinig investeren, generalist). Gebruik een klein Python-script (alleen standaardbibliotheek) en geef de aannames weer.
3. Stel voor: tekortdrempels per niveau; omvang van de uitval en hoe de uitgevallen tegels worden bepaald; herstelprijs en herstelmoment; het precieze criterium voor collectief verlies; het beschermbod ("onderhoud + 1"); hoe onderhoudsverlagingen en restwaarde meetellen.
4. Toets elk voorstel op: dwingt het samenwerking af zonder kingmaker te creëren; is het spannend maar niet frustrerend; is het eenvoudig uit te leggen aan tafel.
5. Geef per voorstel twee alternatieven en jouw aanbeveling, in korte tabellen.

**Randvoorwaarden:**
- Het tekort (±1–3 geld per generatie) is bewust; geen balansfout.
- Bescherming van tegels van concurrenten blijft toegestaan; herstel kost altijd meer dan voorkomen.
- Geen expliciete onderhandelmechanieken.
- IDs in `data/` veranderen nooit.
- Nieuwe ideeën buiten deze opdracht niet in het ontwerp verwerken, maar noemen als voorstel voor Airtable-tabel "Goede ideeën".

**Werkwijze:**
- Werk op een branch met prefix `claude/`, nooit op `main`. Plaats je voorstel in `ontwerp/noodprotocol/voorstel.md`. Wijzig `regels/` of `data/` pas nadat Martijn akkoord heeft gegeven.
- Open daarna een pull request met: wat er verandert en waarom; welke paragrafen het raakt; open vragen voor Martijn; link naar de bijbehorende Airtable-taak.
- Stel Martijn gerichte vragen met keuzes, met een standaardaanbeveling, zodat "ok" volstaat. Laat hem geen open ontwerpvragen beantwoorden.
- Alle getallen zijn aannames tot de Monte Carlo-simulatie (`digitaal/ROADMAP.md`, fase 6) ze vervangt; zeg dat expliciet.
