# Voorstel: timing en onderhoud van populatie (P)

**Status:** akkoord van Martijn op A, B en C (14-12-2026, via chat); verwerkt als TESTBASELINE in `regels/`. **Datum:** 14-12-2026. **Auteur:** Claude. **Hoort bij:** Open procedure 7 (populatie-timing), `regels/18` regel "Populatie".

## 1. Wat is al vastgesteld (niet opnieuw bespreken)

- Vaste voorraad P: basis 2, door effecten maximaal 3 (`regels/03`).
- Extra (tijdelijke) P binnen de generatie mag boven de vaste voorraad uitkomen. Bij de wissel gaat het aantal beschikbare P exact terug naar de vaste voorraad (statusfase stap 9).
- Geen gebruikslimiet en geen overbevolkingsstraf.
- De winnaar van de Kolonistenraad ontvangt na de reset +1 tijdelijke P voor de volgende biedfase (`regels/07`, `regels/05` stap 9).
- Onderhoud: 1 geld per populatie (`regels/12`); voorbeeld bij 4 spelers = 8 geld (4 × vaste voorraad 2).

## 2. Wat nog open is: drie vragen

### Vraag A: wanneer ontvangt de Kolonistenraad zijn tijdelijke P?
Er is geen werkelijk conflict: stap 9 zegt "eerst reset, daarna +1". De winnaar heeft de P dus in de volgende biedfase en verliest hem bij de wissel erna. **Het gat zit in de 2e en 3e plaats.** Die plaatsen hebben "Vrienden in de Vakbond" (3 invloed voor +1 tijdelijke P). Die beloning komt in stap 2 (factieresolutie) en zou, direct uitgekeerd, in stap 9 weer worden gewist voordat iemand hem kan gebruiken.

**Voorstel (testregel):** alle tijdelijke P uit de Kolonistenraad (1e, 2e en 3e plaats) worden pas in stap 9 na de reset bijgeschreven. Tijdelijke P uit andere bronnen (kaarten, tegels) blijven direct bruikbaar binnen de generatie en verdwijnen bij de reset.

### Vraag B: telt tijdelijke P mee in het onderhoud?
Onderhoud wordt betaald in stap 6, vóór de reset in stap 9. Op dat moment kunnen er nog tijdelijke P bij spelers liggen.

**Voorstel (testregel):** onderhoud geldt alleen over de **vaste voorraad** (4 spelers × vaste voorraad). Tijdelijke P kost geen onderhoud. Dat houdt het Noodprotocol-rekenwerk stabiel (8 geld bij start) en maakt tijdelijke P niet onverwacht duur. Een structurele verhoging naar 3 verhoogt het onderhoud wel (+1 per speler).

### Vraag C: scheldt de Pompstation-gratisactie een P-kost kwijt?
Het Pompstation (L1, `regels/09`) laat je direct gratis de actie van een gekozen tegel uitvoeren. Veel P-tegels activeer je juist met 1 P (dubbele waarde).

**Voorstel (testregel):** "gratis" betekent geen geld- of materiaalkosten en geen hoofdactie, maar een P-kost **blijft betaald**. Reden: P is schaars (basis 2) en de P-tegels zijn al bewust onder de levelnorm geprijsd; een gratis P-actie zou het Pompstation de sterkste tegel maken. Alternatief: ook de P-kost kwijtschelden, maar dan moet het Pompstation duurder of conditioneel worden.

## 3. Wat het kost om dit later te veranderen
Alle drie zijn losse regelzinnen in `regels/05` (stap 9), `regels/07` (Kolonistenraad), `regels/12` (onderhoud) en `regels/09` (Pompstation). Een playtest kan elk afzonderlijk omdraaien zonder de rest te raken.

## 4. Vragen voor Martijn
1. Akkoord met de drie testregels (A, B, C)? Dan verwerk ik ze als TESTBASELINE in `regels/` en sluit ik de OPEN-regel in `regels/18`.
2. Of wil je op C liever de andere kant op (Pompstation scheldt ook P-kost kwijt)?
