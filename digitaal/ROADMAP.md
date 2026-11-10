# Roadmap: een werkende digitale versie van Europa

**Status:** voorstel van Claude (10-11-2026), op verzoek van Martijn. Na merge leidend voor de volgorde van het werk; inhoudelijke spelbesluiten blijven bij Martijn.
**Doel:** een volledig uitgewerkt, speelbaar Europa in de browser, waarmee mensen en AI-spelers testpartijen kunnen spelen. Daarna pas het fysieke prototype (besluit 9-11-2026).

## Uitgangspunt van Martijn

- De kernregels en basismechanieken staan.
- Martijn wil een **bijna uitgewerkt spel beoordelen**, niet elke kaart vanaf nul ontwerpen. De strekking en de richting van de kaarten zijn duidelijk.
- Het werk moet **zoveel mogelijk automatisch** gaan: een taak uitwerken, een taak reviewen, en omgekeerd. Claude en Codex werken via GitHub; Gemini blijft buiten de automatische lus en reviewt alleen handmatig via een reviewpakket (besluit 10-11-2026).
- Menselijke testpartijen blijven nodig om te zien of het spel leuk is.

## Wat de bestaande documenten opleveren

Op 10-11-2026 zijn drie eerdere documenten toegevoegd aan `export/` (archief, nooit leidend):

| Document | Wat het oplevert voor de digitale versie |
| --- | --- |
| `EUROPA_v21_2026-09-06_archief.docx` | Voorganger van v22. Geen extra kaarten ten opzichte van `regels/`. |
| `EUROPA_Spelregels_Conceptversie_0.1_2026-09-10.docx` | Spelersregelboek op basis van v22: de opbouw, de gestandaardiseerde effecttekst ("noem bron, moment en resource") en een lijst van **negen punten die een volledige blinde playtest blokkeren** (zie fase 1). |
| `EUROPA_Bordspecificatie_A2_Prototype_v1_2026-07-08.docx` | Indeling van het centrale bord: missiezone, facties, infrastructuur per level, kaartenrij, eventtijdlijn, gemeenschapsvoorraad en een Dock naar Deep Space. Bruikbaar als **schermindeling** voor de digitale versie. |

Concrete eventkaarten, hemellichamen en invloedskaarten staan in geen van deze documenten. Die worden in fase 2 ontworpen, met de voorstellen van ChatGPT (`ontwerp/voorstellen/2026-10-kaartvoorstellen-chatgpt.md`) als startpunt.

## De fasen

| Fase | Wat | Klaar als | Wie |
| --- | --- | --- | --- |
| **0. Basis op orde** | #8 (voorstel), #10 (regels beurt, grid, vloten, combat) en #11 (werkafspraken) mergen. Tweede regels-PR: kaarten, tegels, facties, wetten en `data/` volgens `ontwerp/aanpassingen-kaarten-vloten.md` (staat in #8 en komt met die merge op `main`), plus de correcties uit de kaartdata-audit (`ontwerp/audits/2026-10-kaartdata-controle.md`). | Regels en data zeggen hetzelfde. | Claude schrijft, Codex reviewt, Martijn merget. |
| **1. Regels sluitend** | Een voorlopige testregel voor alles wat de code blokkeert, uit de open procedures en de negen punten van Spelregels 0.1: eindspelpunten voor G, T, D en I en de gelijkspelregel; de Noodprotocoltabel; beurtvolgorde en invloedstiebreak; Incentives (drempels op het I-spoor, bonusbetaler, verval, reset); terugtochtposities; P-onderhoud; componentaantallen; de vier familieborden en minstens vijf missiekaarten; definitieve kaartteksten. | Geen OPEN meer dat de regelmotor blokkeert. | AI's stellen per punt een testregel voor; Martijn kiest. |
| **2. Ontbrekende kaarten** | Hemellichamen (Dokring, laag 2, laag 3, Safe Havens), eventdeck (≥ 25), invloedskaarten (complete set), extra missiekaarten, familieborden. | Elk deck is compleet en speelbaar. | AI's ontwerpen complete sets als voorstel; Martijn beoordeelt per deck. |
| **3. Data machine-leesbaar** | De effecten in `data/` omzetten van vrije tekst naar een vaste structuur (moment, voorwaarde, kosten, effect) die code kan uitvoeren, met de gestandaardiseerde effecttekst uit Spelregels 0.1. | Elke kaart heeft een uitvoerbaar effect. | AI's, met automatische controle. |
| **4. Regelmotor** | Het spel als losse, testbare functies (geldige zetten, een zet uitvoeren, wie is aan de beurt, einde spel), met de hele spelstand op één plek. Werkwijze volgens de skill `develop-board-game`. Een automatische test per regel. | Een volledige partij kan zonder scherm worden doorgerekend. | Claude en Codex bouwen; tests draaien automatisch. |
| **5. Speelbare browserversie** | Bord volgens de bordspecificatie, grid met de Dokring, spelersborden, kaartenrij, tijdlijn en logboek. Spelers spelen om de beurt aan één scherm. | Vier mensen kunnen een partij spelen. | AI's bouwen; Martijn speelt mee en geeft commentaar. |
| **6. AI-spelers en simulator** | Eenvoudige computerspelers per route (Econoom, Expansionist, Institutionalist, Diplomaat) en een simulator die duizenden partijen speelt. | Rapport per route: winkans, inkomsten, Noodprotocol, lengte van gevechten, extra acties via Safe Havens. | AI's. |
| **7. Testen en verbeteren** | Testpartijen met mensen, ook online of thuis; balans bijstellen; daarna het fysieke prototype. | v23 en een fysiek prototype. | Martijn en testers; AI's verwerken. |

Fase 1, 2 en 3 kunnen deels tegelijk lopen. Fase 4 kan beginnen met de delen die al sluitend zijn (biedfase, grid, combat) terwijl fase 1 en 2 doorlopen.

## De workflow

**Principe:** Airtable is de wachtrij, GitHub de werkplaats, Martijn de poort.

```
Airtable-taak → auteur maakt branch + pull request
             → automatische tests (zodra er code is)
             → automatische review (Codex)
             → auteur verwerkt (hooguit 2 rondes)
             → Martijn beoordeelt en merget
```

1. **Rollen per taak.** Elke taak heeft één auteur (Claude of Codex); de ander reviewt. **Gemini** reviewt alleen handmatig: bij grote ontwerpstukken maakt Claude een zelfstandig reviewpakket dat Martijn in Gemini plakt (besluit 10-11-2026; de gratis GitHub-app van Gemini bestaat sinds juli 2026 niet meer).
2. **Automatisch reviewen.** Codex reviewt elke pull request automatisch zodra Martijn automatische reviews aanzet in de Codex-instellingen (chatgpt.com → Codex → Settings → Code review). Tot dan, en als extra zekerheid, plaatst de auteur na het openen van de pull request zelf het commentaar `@codex review`; dat werkt altijd. Is Claude de reviewer (bij werk van Codex), dan plaatst Claude de review in het pull request. Pull requests worden alleen als concept geopend als er nog niet gereviewd moet worden.
3. **Verwerken.** De auteur beantwoordt elke bevinding: verwerkt, of met reden niet verwerkt. Hooguit 2 rondes review en verwerking; daarna gaat het naar Martijn.
4. **Ontwerpkeuzes gaan naar Martijn.** Reviewers signaleren, Martijn beslist. Nieuwe ideeën gaan naar "Goede ideeën".
5. **Bundelen voor Martijn.** Ontwerpwerk (kaarten, testregels) komt per deck of per onderwerp in één pull request met een overzichtstabel, zodat Martijn een bijna uitgewerkt geheel beoordeelt in plaats van losse kaarten.
6. **Automatische tests** (GitHub Actions) zodra er code is, vanaf fase 3. Elke pull request draait alle tests; een rode test blokkeert de merge.
7. **Zelf taken oppakken.** Claude kan een geplande taak krijgen die op vaste momenten Airtable leest, de taak met de hoogste prioriteit oppakt, een pull request maakt en op reviews reageert.
8. **Limieten.** Codex heeft een gebruikslimiet per 5 uur. Reviews kunnen daardoor later komen; dat blokkeert het werk van de auteur niet.

## Eerste stappen

1. Claude begint fase 0 (tweede regels-PR) en fase 2 (hemellichamen).
2. Martijn kiest per punt van fase 1 een testregel uit de voorstellen.
3. Bij grote ontwerpstukken maakt Claude een reviewpakket voor Gemini.
