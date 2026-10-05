# Werkafspraken

Deze afspraken gelden voor iedereen die aan Europa werkt: Martijn, Claude, ChatGPT en Gemini. AI-assistenten lezen dit bestand aan het begin van elke sessie.

## Rollen

| Rol | Wie | Wat |
| --- | --- | --- |
| **Eigenaar en beslisser** | Martijn | Bepaalt wat er gebeurt en keurt elke wijziging goed of af |
| **Auteur** | Claude of ChatGPT, per taak één | Schrijft het voorstel als pull request |
| **Reviewer** | Gemini, en de andere auteur | Controleert voorstellen op fouten, tegenstrijdigheden en gevolgen elders |

## De gouden regel

**Niemand schrijft rechtstreeks op `main`.** Elke wijziging loopt via een branch en een pull request. Alleen Martijn merget.

## Werkwijze per taak

1. **Begin bij Airtable.** Lees de taak, de status en de overdrachtsnotitie. Werk alleen aan taken waar jij als uitvoerder staat.
2. **Maak een branch** met een herkenbare naam: `claude/biedprocedure`, `chatgpt/eventdeck`, `martijn/paragraaf-6`.
3. **Wijzig alleen wat de taak vraagt.** Geen ongevraagde herschrijvingen van andere paragrafen.
4. **Open een pull request** met:
   - wat er verandert en waarom;
   - welke paragrafen, kaarten of data het raakt;
   - welke open vragen er voor Martijn zijn;
   - de link naar de Airtable-taak.
5. **Werk Airtable bij:** status, "Bijgewerkt door" en een korte overdrachtsnotitie.

## Inhoudelijke regels

- **Voorstellen zijn geen besluiten.** Pas na een merge door Martijn wordt iets leidend. Besluiten komen in `BESLUITEN.md`.
- **Niets stilletjes verwijderen.** Vervalt een regel of kaart, noem dat expliciet in het pull request.
- **Nieuwe ideeën gaan naar Airtable, tabel "Goede ideeën"**, niet direct het ontwerp in.
- **ID's in `data/` veranderen nooit.** Een kaart mag van naam veranderen; het ID blijft.
- **Leeswijzer-labels uit v22 blijven in gebruik:** GEWIJZIGD, TESTBASELINE, OPEN, GEPARKEERD.
- **Het Word-archief in `export/` is nooit leidend.**

## Taal

Alles in het Nederlands: regels, data, pull requests en commitberichten.
