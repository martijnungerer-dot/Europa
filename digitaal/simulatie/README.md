# Testpartijen met automatische spelers

Laat de regelmotor (`digitaal/motor/`) partijen tegen zichzelf spelen. Zo zoeken we fouten in de motor en zien we welke facties, kaarten en gebouwen vermoedelijk te sterk of te zwak zijn. De uitkomst is een aanwijzing voor een echte testpartij, geen besluit: alleen Martijn verandert regels en kaarten.

## Hoe de spelers kiezen

- **willekeurig**: een willekeurige toegestane zet. Goed om fouten te vinden, zegt niets over balans.
- **vuistregel**: rekent alles om naar VP met vaste getallen.
- **geleerd**: schat met een klein neuraal netwerk hoe goed een stand is. Dat netwerk leerde alleen van partijen tegen zichzelf.
- **zonder …**: de geleerde speler die één onderdeel nooit gebruikt, zoals `zonder personages`. Het verschil laat zien hoeveel dat onderdeel waard is.
- **altijd …**: de geleerde speler die één onderdeel elke generatie gebruikt zodra het kan, zoals `altijd techniek`.

De vuistregel en de geleerde speler proberen elke mogelijke zet, spelen hun eigen vervolgkeuzes en gevechten uit en kiezen de beste stand. Ze kijken één zet vooruit. Ze zien geen verborgen kaarten of geheime biedingen, ze spreken niets af, en van lange lijsten (Incentives, ruilvoorstellen) bekijken ze een steekproef.

## Gebruik

Eerst één keer `npm ci` in `digitaal/motor/` en hier. Node 22.18 of nieuwer. Python alleen voor het leren en de tabellen (`numpy`, voor `leer.py` ook `scipy`).

| Wat | Opdracht |
|---|---|
| Een reeks spelen | `node src/reeks.ts <naam> <van> <tot> <uit.jsonl> <aantal spelers, 0 is wisselend> <spelers, met komma's> [bewaak]` |
| De reeks lezen | `python3 analyse.py <uit.jsonl>` |
| Tellen hoeveel tegels er komen en welke plekken leeg blijven | `python3 analyse_tegels.py <uit.jsonl>` |
| Twee soorten spelers vergelijken | `python3 analyse.py --duel <uit.jsonl>` |
| Meten wat een gratis extra waard is | `node src/giften.ts <van> <tot> <uit.jsonl> <personages, middelen, techniek of facties>` en daarna `python3 analyse_giften.py <uit.jsonl>` |
| Controleren | `npm run controle` |

De laatste speler in de lijst vult de tafel: `"zonder personages,geleerd"` zet één speler zonder personages tegenover geleerde spelers. Met `bewaak` controleert de motor na elke zet of de stand nog klopt. Een fout komt met alle zetten in `<uit.jsonl>.fout-<nummer>.json`; hetzelfde zaad geeft steeds dezelfde partij.

## Na een wijziging aan regels, kaarten of motor

De geleerde speler kent alleen het spel waarop zij oefende (`geleerd/gewichten.bin`, kenmerken in `geleerd/kenmerken.json`). Komen er kaarten bij of verandert er veel, laat haar dan opnieuw oefenen met `./oefen.sh`. Dat duurt op vier kernen een paar uur.

Laatst geoefend op 31-12-2026 op `main` met PR 113: vier rondes op bijna dezelfde regels en daarna nog twee, telkens 520 partijen. De regels van 2-1-2027 over een huis onder water (§13) kent zij nog niet. Tot de volgende oefenronde pompt elke slimme speler daarom vast eerst het eigen huis leeg, en staan de twee kenmerken daarover (`huisOnder`, `anderHuisOnder`) in de gewichten op 0.
