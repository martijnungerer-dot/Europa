# Online spelen: Supabase met een login per speler

**Status:** voorstel van Claude (28-12-2026), op verzoek van Martijn. Sinds 29-12-2026 staan de tabellen en de spelserver in het gratis Supabase-project "Europa bordspel" (Frankfurt). Het bord gebruikt ze via `Online spelen`. Het spelen aan één scherm blijft gewoon werken.

**Vraag van Martijn:** "Er moet ook een ruimte worden ingericht in supabase, een login voor meerdere personen met Authentication en dat soort zaken."

## Wat je straks ziet

1. Je logt in op het bord met je eigen account.
2. Je maakt een partij, kiest je familie en geeft de code van 8 tekens aan je medespelers.
3. Zij loggen in op hun eigen apparaat, typen de code en kiezen een familie die nog vrij is.
4. Zijn alle plaatsen bezet, dan begin jij de partij. Iedereen ziet hetzelfde bord, maar alleen zijn eigen geheimen.
5. Je kunt stoppen en later verdergaan; de partij staat op de server.

## Hoe het werkt

Er zijn drie manieren bekeken:

| Aanpak | Voordeel | Nadeel |
|---|---|---|
| **A. De server is de spelleider (aanbevolen)** | Geheimen verlaten de server niet, vals spelen kan niet, AI-spelers en het logboek sluiten op dezelfde plek aan | Er komt een klein serverprogramma bij |
| B. Elk bord rekent zelf, de database geeft alleen zetten door | Minder te bouwen | Elk bord kent alle gesloten biedingen en de volgorde van de stapels; wie handig is, kan ze lezen |
| C. Een eigen server buiten Supabase | Meeste vrijheid | Extra kosten en onderhoud, en de login moet er los bij |

Bij A loopt een zet zo:

```
bord ── zet ──> spelserver (regelmotor) ──> database
                                              │ seintje: "er is iets nieuws"
bord <── alleen het zicht van jouw familie ───┘
```

De spelserver is een Edge Function van Supabase met dezelfde regelmotor als het bord. Hij controleert wie je bent, of de familie van jou is en of de zet mag. Daarna bewaart hij de nieuwe stand en, per familie, wat zij mag zien (`motor.zicht`) en kan doen (`motor.zetten`).

## Verborgen informatie

| Wat | Wie kan het lezen |
|---|---|
| Gesloten biedingen, handkaarten, geheime vragen | Alleen de familie zelf, tot de motor ze openlegt |
| Volle spelstand, zaad, volgorde van de stapels, lijst van zetten | Niemand via het bord; alleen de spelserver |
| Openbaar logboek van het spel | Iedereen aan tafel; na afloop ook de geheime regels |
| Een partij waar je niet in zit | Niemand; een beheerder ziet alleen dat zij bestaat |

De database dwingt dit af, niet het scherm. Een foutje in het bord kan dus geen bod verklappen.

**Eén uitzondering:** wie het Supabase-project beheert, kan in het dashboard van Supabase alles opzoeken, ook lopende biedingen. Dat is Martijn. In het bord zelf ziet hij niets extra's.

## Login

**E-mail en wachtwoord** (keuze van Martijn, 29-12-2026). Sinds 2-1-2027 schrijven spelers zichzelf in, maar **alleen met een uitnodiging** (keuze van Martijn): de code van een open partij waar nog plaats is. Dit vervangt het plan dat Martijn de accounts maakt.

Zo staat het in Supabase, onder Authentication, in deze volgorde:

1. **Hooks:** "Before User Created" aan, type Postgres, functie `hulp.alleen_met_uitnodiging`. Zonder deze stap kan iedereen zich inschrijven.
2. **Sign In / Providers, Email:** "Confirm email" uit, want er is geen maildienst.
3. **Sign In / Providers:** "Allow new users to sign up" aan.

Omdat een adres niet wordt bevestigd, kan iemand een verkeerd adres invullen. Dat geeft hem nergens extra toegang toe.

- Er is geen maildienst nodig. De ingebouwde mail van Supabase stuurt alleen naar leden van je eigen Supabase-team, hooguit 2 berichten per uur ([documentatie](https://supabase.com/docs/guides/auth/auth-smtp)). Een inloglink per mail vraagt dus een eigen maildienst met een domeinnaam.
- Wachtwoord vergeten: er gaat geen mail uit, dus een nieuw wachtwoord wordt met de hand ingesteld. Dat is te doen voor een testgroep.
- Inloggen met Google kan er later naast, zonder de tabellen te veranderen.
- We bewaren alleen een e-mailadres en een zelfgekozen naam. De database komt in de EU (Frankfurt).

## Kosten

Het gratis abonnement is genoeg voor testpartijen ([prijzen](https://supabase.com/pricing), gelezen 28-12-2026):

| Grens van gratis | Wat Europa gebruikt |
|---|---|
| 500 MB database | Gemeten: ongeveer 8 MB voor een hele partij met 3 families, waarvan het meeste vrijkomt bij opruimen |
| 500.000 aanroepen van de spelserver per maand | Ongeveer 300 tot 500 zetten per partij |
| 2 seconden rekentijd voor de spelserver | Gemeten: een zet met alle zichten kost samen hooguit ongeveer 15 milliseconden (op onze testmachine) |

Twee nadelen: na een week zonder gebruik gaat het project op pauze (Martijn zet het met een klik weer aan), en er zijn geen automatische reservekopieën. Het betaalde abonnement (vanaf $25 per maand) lost beide op. Voorstel: gratis beginnen.

## Aansluiting op de andere onderdelen

- **Logboek in Airtable.** Na afloop geeft de database de partij als `OpgeslagenPartij`, zonder teruggenomen zetten. De spelserver stuurt haar dan naar Airtable en noteert of dat gelukt is. Pas na afloop, want in Airtable zouden gesloten biedingen leesbaar zijn.
- **AI-spelers.** Een stoel is van een mens of van een AI. Een AI krijgt alleen het zicht van zijn eigen familie. De rol van regisseur en de kosten per partij komen erbij als dat voorstel is goedgekeurd.
- **Ratingsysteem.** De tabel `waarderingen` staat klaar. Je ziet elkaars oordeel over een partij pas als zij klaar is.

## Wat er in deze map staat

- `schema.sql`: alle tabellen en rechten, klaar om in een leeg project te zetten.
- `test/test.sh`: test het schema in een tijdelijke database (Postgres 16) op je eigen computer, zonder Supabase.

Gecontroleerd op 28-12-2026:

- 44 controles goed, van "een vreemde ziet de partij niet" tot "een beheerder die meespeelt ziet Brams bod niet".
- Eén hele willekeurige partij van de regelmotor (312 zetten, 15 keer teruggenomen, motorversie 16 uit PR 81) door de database gespeeld. De bewaarde partij en het logboek waren gelijk aan die van de motor.

- De spelserver staat in `digitaal/server/` en is lokaal getest: een hele partij via de echte servercode, met een inlogbewijs per speler. Hij werkt met de motor op `main` en met die van PR 81.
- Onzinnige zetten (verkeerde bedragen, vreemde waarden) leverden in een proef op de motor geen voordeel op.

Op het echte Supabase gecontroleerd op 29-12-2026, met vier proefaccounts: inloggen, een partij met drie spelers beginnen, 51 zetten waarvan 5 terugnames, seintjes, en een vierde account dat niets te zien krijgt. Een zet duurde daar meestal 0,9 seconde. Een hele partij is alleen lokaal uitgespeeld.

## Waar we op moeten letten

1. **Tegelijk kiezen gaat nog om de beurt.** Bij de losse invloed in de vuist en bij de stemming vraagt de motor de families één voor één. Dat blijft geheim, maar online wacht iedereen op elkaar. Beter is dat allen tegelijk kunnen antwoorden; dat is een aanpassing in de motor voor later.
2. **Nieuwe regels tijdens een partij.** Een partij hoort bij de motorversie en `data/` waarmee zij begon. Zetten we een nieuwe versie online, dan kunnen lopende partijen niet verder. Dus eerst uitspelen, dan bijwerken.
3. **Openbare repo.** In de repo komen alleen het adres van het project en de openbare sleutel (`sb_publishable_…`); die [mag openbaar zijn](https://supabase.com/docs/guides/getting-started/api-keys). De geheime sleutel en de sleutels voor Airtable en AI staan alleen in Supabase.
4. **Eigen webadres.** Het online bord komt op GitHub Pages, zoals al besloten (K1).

## Vervolg

| Stap | Wat | Wie |
|---|---|---|
| 1 | Supabase-account koppelen aan Claude (gedaan) | Martijn |
| 2 | Project in Frankfurt (gedaan), `schema.sql` erin (gedaan), zelf aanmelden uit, openbare seintjes uit | Martijn, in het dashboard |
| 3 | Spelserver op Supabase (gedaan); opnieuw zetten bij elke nieuwe motorversie | Claude |
| 4 | Inlogscherm en wachtkamer op het bord (gebouwd en live getest op 2-1-2027) | Claude |
| 5 | Accounts: spelers schrijven zichzelf in met een uitnodiging | Martijn zet het aan in het dashboard |
| 6 | Eigen website op GitHub Pages (akkoord Martijn 2-1-2027; workflow `Website`) | Claude; Martijn zet Pages aan |
| Later | Bij uitrol naar betalende spelers: inschrijven zonder uitnodiging, betalen, passkeys, een maildienst, CAPTCHA en controle op gelekte wachtwoorden | Martijn beslist |

## Gekozen

Martijn koos op 29-12-2026 voor inloggen met e-mail en wachtwoord.
