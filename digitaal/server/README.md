# Spelserver

Laat meerdere mensen online aan één partij spelen, ieder op een eigen apparaat. De server draait de regelmotor, controleert elke zet en geeft elke familie alleen haar eigen zicht. Opzet en keuzes: `ontwerp/digitaal-bord/online/voorstel.md`.

**Status:** staat op Supabase, sinds 2-1-2027 met commit `54e69ca` (motorversie 40). Het bord gebruikt hem via `Online spelen`. Die dag is er op de echte server een hele partij van 317 zetten gespeeld, en een deel van een partij met drie spelers in de browser. Een zet kost daar ongeveer een kwart seconde, ook aan het eind. Zet hem opnieuw neer zodra de motor op `main` een nieuwere versie heeft; tot die tijd opent een nieuwer bord geen online partijen.

## Wat het bord stuurt

Een POST met het inlogbewijs van de speler:

| Verzoek | Wat het doet |
|---|---|
| `{ doe: "begin", partij }` | De maker begint de partij zodra alle plaatsen bezet zijn |
| `{ doe: "zet", partij, stand, zet }` | Een zet, precies zoals de motor hem kent |
| `{ doe: "terug", partij, stand }` | De laatste zet terugnemen, tot er nieuwe informatie vrijkwam |

Het antwoord is `{ stand }`, of `{ fout }` met een tekst voor de speler. Bij status 409 is de stand intussen veranderd: haal het zicht opnieuw op.

Lezen gaat niet via de server. Het bord leest `zichten` en `gebeurtenissen` rechtstreeks uit de database, die per speler bepaalt welke rijen hij krijgt. Een partij maken, met een code meedoen en stoppen gaat met `maak_partij`, `neem_plaats` en `stop_partij` uit `schema.sql`.

## Testen

Nodig: Node 22.18 of nieuwer en Postgres 16 (`PGBIN` als die niet in `/usr/lib/postgresql/16/bin` staat).

- `npm ci`
- `npm run controle`: typecontrole en tests. De test speelt een hele partij via de echte servercode, met echte inlogbewijzen, op een tijdelijke database. Alleen Supabase zelf is nagebouwd.

## Op Supabase zetten

De Edge Function heet `spelserver`, met `verify_jwt` aan, en bestaat uit één regel die deze map op een vaste commit gebruikt:

```ts
export { default } from "https://raw.githubusercontent.com/martijnungerer-dot/Europa/<commit>/digitaal/server/src/index.ts";
```

Zo horen de code en de bestanden uit `data/` altijd bij elkaar. Een nieuwe commit kan lopende partijen blokkeren; speel die eerst uit. Start daarna de workflow `Website`, zodat het bord op de website dezelfde motorversie heeft.
