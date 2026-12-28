# Voorstel: factiegebonden verval per kaart en tegel

**Status:** VERVALLEN (27-12-2026, Martijn via chat): Safe Havens hebben geen verval meer (§11). Eerder: BESLOTEN als TESTBASELINE (15-12-2026, Martijn via chat): keuze 1 en 2 akkoord; keuze 3 vervangen door regel E (het grid valt buiten de verzwakking), waarmee keuze 4 ook beantwoord is. Verwerkt in §11, §18 en `data/README.md`.
**Aanleiding:** Martijn vroeg op 15-12-2026 (via chat) om "werkt 1 minder goed" bij factiegebonden verval van een Safe Haven sterk uit te werken, door Codex te laten reviewen en daarna toe te voegen.
**Bronnen:** §11 (Safe Haven, factiegebonden verval, vaste volgorde), §7 (facties), §9 (infrastructuur), `data/hemellichamen.csv` (S2-03, S2-04), `data/ontwikkelingskaarten.csv` en `data/infrastructuur.csv` (kolom `factie`), `ontwerp/voorstel-hemellichamen-decks.md` paragraaf 8.

## 1. Wat al vastligt

- **Wie:** iedereen met een biedmarkering op de genoemde factie in de generatie van het verval. Heeft niemand een markering of doet de factie niet mee, dan verliest de pot 3 geld (§11).
- **Wanneer:** de verzwakking geldt de **volgende generatie** en eindigt in statusfase stap 9 daarvan (verzwakkingsmarker op het factiebord).
- **Hoe (§11, vaste volgorde per effect):**
  1. Heeft het een prijs in geld of materialen: 1 geld meer.
  2. Anders, levert het een telbare opbrengst: 1 minder van die opbrengst (de speler kiest welke, niet onder 0).
  3. Anders: het gebruik kost 1 geld extra aan de bank; wie niet betaalt, kan het effect die generatie niet gebruiken.
- **Wat er nu factiegebonden vervalt:** alleen Schuilhaven Hermippe (S2-03, Het Technisch Gilde) en Werfhaven Aitne (S2-04, De Prospecteerders).

## 2. Wat dit voorstel toevoegt

De vaste volgorde zegt *hoe* iets 1 minder goed wordt, niet *wat* eronder valt en *wanneer* het telt. Daarvoor vier regels en daarna een tabel per kaart en tegel.

### Regel A. Wat telt als "met die factie"

1. De **factie zelf**: de ability, de gewonnen Acties (Gilde-acties, Verkenningsmissie) en kaarten die met een Verkenningsmissie in de hand zijn gehouden.
2. Elke **ontwikkelingskaart** en elke **infrastructuurtegel** met die factie in de kolom `factie` in `data/`, inclusief de upgrades, technologiefiches en enginekaarten die op die tegel te koop zijn.
3. Niet: tegels en kaarten zonder tag, ook als ze thematisch lijken te passen. De tag in `data/` is de enige bron, zodat de digitale versie het zonder interpretatie kan toepassen.

### Regel B. Alleen momenten, geen doorlopende waarden

De verzwakking grijpt aan op een **moment**: kopen, afkopen, activeren, een Actie of ability gebruiken, een eenmalig effect inzetten, of een opbrengst ontvangen. **Doorlopende waarden** zonder moment (een snelheid of aanval die een upgrade permanent geeft, een schip dat een kapitein meebracht) blijven gewoon werken.

*Waarom:* doorlopende waarden verzwakken vraagt aan tafel om elk gevecht en elke beweging een uitzondering te onthouden. Een moment is één keer betalen of één keer minder ontvangen, en dat is in een fysiek spel goed bij te houden.

### Regel C. Eén verzwakking per moment

Per moment geldt alleen de **eerste regel die past** (1, dan 2, dan 3), nooit twee tegelijk. Wie een getagde kaart koopt, betaalt 1 geld meer; het effect van die kaart werkt daarna volledig.

- **Prijs is alles wat je betaalt** om het moment te krijgen: geld, materialen, populatie of invloed. De verhoging is altijd **1 geld**. Dit verruimt §11 punt 1 ("prijs in geld of materialen"), zodat ook P-activaties en een prijs "9 of 1 pop" onder regel 1 vallen in plaats van onder regel 3. Uitkomst voor de speler is gelijk (1 geld extra); het verschil is dat de verhoging een prijsverhoging is en geen weigerbare gebruiksheffing. *Keuze voor Martijn, zie paragraaf 5.*
- **Afkopen** heeft een prijs, dus afkopen kost ook 1 geld meer.
- Het extra geld gaat naar **dezelfde plek als de prijs** (pot of bank). Bij regel 3 gaat het naar de bank (§11).

### Regel E. Het grid valt erbuiten (besluit Martijn 15-12-2026)

Alles wat op het Deep Space-grid gebeurt, valt **buiten** de verzwakking: bewegen, gridacties (ook schepen kopen op de Scheepswerf), gevechten, ontdekkingen, claims en wat daar wordt ingezet (de ability van de Prospecteerders, de Verkenningsmissie en kaarten uit de hand, Phase Navigator, Dronehangar, EMP Burst, Strategisch Commando, de korting van Efficiënte Aandrijving). Het grid is de wijde wereld waar facties minder grip hebben. Een militaire speler kan daar spelen zonder zelf geraakt te worden, zoals een niet-militaire speler de bonussen van Safe Havens kan benutten.

De verzwakking geldt dus alleen in Europa: kaarten en tegels kopen of afkopen, infrastructuur activeren, upgrades, fiches en engines kopen, de Gilde-acties en Noodreparatie, en opbrengsten daarvan.

### Regel D. Stapelen

- Dezelfde factie kan maar één keer verzwakt zijn: een tweede factiegebonden verval op dezelfde factie in dezelfde generatie verandert niets (één marker).
- Verzwakking van twee **verschillende** facties kan wel tegelijk; een item heeft één tag, dus dat telt nooit dubbel.
- Een verzwakking stapelt met **andere** effecten die hetzelfde moment duurder maken, bijvoorbeeld het verval van De Tinkerer (Noodreparatie +2): samen +3.

## 3. Het Technisch Gilde (Schuilhaven Hermippe, S2-03)

| Onderdeel | Moment | Regel | Uitkomst voor een geraakte speler |
|---|---|---|---|
| **Noodreparatie** (ability) | Gebruiken | 3 | 1 geld extra aan de bank, of niet gebruiken |
| **Reparatie** (Gilde-actie) | Gebruiken | 3 | 1 geld extra aan de bank; de actie op de herstelde tegel kost daarna het normale bedrag |
| **Versnelde Bouw** (Gilde-actie) | Bouwen | 1 | De bouw kost 1 geld meer |
| **Gerichte Brownout** (Gilde-actie) | Gebruiken | 3 | 1 geld extra aan de bank |
| **Herstructurering** (Gilde-actie) | Gebruiken | 3 | 1 geld extra aan de bank |
| Werktuigkundige (OK-werktuigkundige) | Kopen / afkopen | 1 | 7 geld; afkopen 5 geld |
| Chef-Werktuigbouw (OK-chef-werktuigbouw) | Kopen / afkopen | 1 | 10 geld, of 1 pop + 1 geld; afkopen 8 geld |
| Systeemarchitect (OK-systeemarchitect) | Kopen / afkopen | 1 | 9 geld; afkopen 7 geld. De L2-upgrade zit in de kaartprijs (GEWIJZIGD 22-12-2026) |
| Hoofd Onderhoud (OK-hoofd-onderhoud) | Kopen / afkopen | 1 | 7 geld; afkopen 5 geld. De korting van 2 op activaties blijft heel (regel C) |
| De Tinkerer (OK-de-tinkerer) | Kopen / afkopen | 1 | 9 geld; afkopen 7 geld |
| Tinkerwerkplaats (van De Tinkerer, al gebouwd) | Activeren door een geraakte speler | 1 | Geen korting: de activering kost het normale bedrag |
| Tinkerwerkplaats (eigenaar geraakt) | Opbrengst als een ander activeert | 2 | 0 in plaats van 1 geld |
| Pompstation (IN-pompstation-l1) | Activeren (1 P) | 1 | 1 P + 1 geld. Het systeembrede effect (tegel kan niet onderlopen) blijft heel |
| Onderhoudscorps (IN-onderhoudscorps-l2) | Activeren (1 P) | 1 | 1 P + 1 geld. Het systeembrede effect (pot −4 onderhoud) en de 2 tokens blijven heel (regel C) |

## 4. De Prospecteerders (Werfhaven Aitne, S2-04)

| Onderdeel | Moment | Regel | Uitkomst voor een geraakte speler |
|---|---|---|---|
| **Ability** (één gridactie per biedfase +1 snelheid) | Gridactie | — | Geen effect (regel E) |
| **Verkenningsmissie** (Actie) | Grid | — | Geen effect (regel E) |
| Kaart uit de hand spelen (van een Verkenningsmissie) | Ontdekken | — | Geen effect (regel E) |
| Prototype-Navigator (OK-prototype-navigator) | Kopen / afkopen | 1 | 10 geld; afkopen 8 geld |
| Kapitein Voss (OK-kapitein-voss) | Kopen / afkopen | 1 | 13 geld (zoals §11 al noemt); afkopen 11 geld |
| Commodore Rhea (OK-commodore-rhea) | Kopen / afkopen | 1 | 12 geld; afkopen 10 geld |
| Bergingskapitein (OK-bergingskapitein) | Kopen / afkopen | 1 | 7 geld; afkopen 5 geld |
| Kapitein-Generaal Osei (OK-kapitein-generaal-osei) | Kopen / afkopen | 1 | 7 geld; afkopen 5 geld |
| Squadron Leader Vray (OK-squadron-leader-vray) | Kopen / afkopen | 1 | 6 geld; afkopen 4 geld |
| Admiraal Thessaly (OK-admiraal-thessaly) | Kopen / afkopen | 1 | 8 geld; afkopen 6 geld |
| Veteraan Kade (OK-veteraan-kade) | Kopen / afkopen | 1 | 8 geld; afkopen 6 geld |
| Verkenner Solveig (OK-verkenner-solveig) | Kopen / afkopen | 1 | 11 geld; afkopen 9 geld |
| Schepen van Voss, Rhea en Solveig (al in het spel) | Doorlopend | — | Geen effect (regel B) |
| InterJovian Motion Systems L1/L2/L3 (IN-interjovian-motion-systems-l1/-l2/-l3) | Tegel kopen | 1 | 3/5/7 geld plus de materialen |
| Snelle Reactieprotocollen (upgrade op IJMS) | Kopen | 1 | 10/17/21 geld. Al gekocht: de +1 snelheid blijft werken (regel B) |
| Phase Navigator L1/L2/L3 (fiche op IJMS) | Kopen | 1 | 5/9/13 geld |
| Phase Navigator (al gekocht) | Inzetten op het grid | — | Geen effect (regel E) |
| Constructiewerf (IN-constructiewerf-l1) | Tegel kopen | 1 | 3 geld + 1 materiaal |
| Dronehangar (fiche op Constructiewerf) | Kopen / inzetten | 1 / — | Kopen 5 geld; inzetten op het grid: geen effect (regel E) |
| Efficiënte Aandrijving (engine op Constructiewerf) | Kopen | 1 | 9 geld |
| Efficiënte Aandrijving (al gekocht) | Korting bij een aankoop op de Scheepswerf (gridactie) | — | Geen effect: de korting blijft (regel E) |
| Commandocentrum (IN-commandocentrum-l4) | Tegel kopen | 1 | 9 geld + 4 materialen |
| Gevechtscoördinatie AI II (upgrade op Commandocentrum) | Kopen | 1 | 29 geld. Al gekocht: de +1 aanval blijft werken (regel B) |
| EMP Burst (fiche op Commandocentrum) | Kopen / inzetten | 1 / — | Kopen 17 geld; inzetten in een gevecht: geen effect (regel E) |
| Strategisch Commando (engine op Commandocentrum) | Kopen / gebruiken | 1 / — | Kopen 17 geld; de extra gridactie: geen effect (regel E) |
| Diepteboorstation (IN-diepteboorstation-l1) | Activeren (1 P + hoofdactie) | 1 | 1 P + 1 geld, plus de hoofdactie. Wat daarna op het grid gebeurt, werkt normaal (regel E) |

## 5. Keuzes voor Martijn

1. **Doorlopende waarden ongemoeid laten (regel B).** Advies: ja. Alternatief: ook een permanente snelheid of aanval kost per gebruik 1 geld; dat is zwaarder maar lastig bij te houden.
2. **P en invloed tellen als prijs (regel C).** Advies: ja, dit maakt §11 punt 1 iets ruimer ("prijs in geld, materialen, populatie of invloed") en geeft één eenvoudige uitkomst voor alle P-tegels. Alternatief: §11 letterlijk houden; dan is de P-kost geen prijs en geldt de rest van de volgorde. Pompstation en Diepteboorstation hebben geen telbare persoonlijke opbrengst en vallen onder regel 3 (1 geld extra aan de bank, of niet activeren). Onderhoudscorps levert wel een telbare opbrengst en valt onder regel 2: 1 non-populatietoken in plaats van 2, zonder extra geld. Bij het alternatief verschilt de uitkomst dus per tegel; bij het advies is het overal 1 geld extra.
3. ~~Verkenningsmissie 1 kaart minder.~~ **Nee (Martijn):** alles op het grid valt buiten de verzwakking; zie regel E.
4. **Gilde-acties horen bij "de factie".** Beantwoord met regel E: de Gilde-acties spelen in Europa (infrastructuur) en vallen eronder; de Verkenningsmissie speelt op het grid en valt erbuiten.

Uitkomst: keuze 1 ja, keuze 2 ja ("goed opgelost"), keuze 3 vervangen door regel E (15-12-2026, via chat).

## 6. Wat dit raakt (na akkoord)

- **§11, Safe Haven, factiegebonden verval:** regels A–D als vier korte zinnen onder de bestaande vaste volgorde; punt 1 eventueel verruimd (keuze 2).
- **§18 D, Open kaartteksten:** het punt "per getagde kaart en tegel de concrete uitkomst vastleggen" vervalt.
- **`data/`:** geen nieuwe kolommen nodig; de tag bestaat al. De tabellen in paragraaf 3 en 4 zijn afgeleid en hoeven niet in `data/`. De digitale regelmotor past regels A–D toe op de kolom `factie`.
- **`data/README.md`:** de beschrijving van de kolom `factie` verwijst naar de nieuwe tekst in §11.

## 7. Uitgerekend voorbeeld

Generatie 2: Hermippe ligt in laag 2. Anna en Bas hebben een biedmarkering op het Technisch Gilde; Carla niet. De afkoop (3 geld) lukt niet: Carla zegt 0 toe. In generatie 3 zijn Anna en Bas verzwakt bij het Gilde.

- Anna won het Gilde in generatie 2 en heeft Noodreparatie plus twee Gilde-acties. Noodreparatie kost haar 1 geld; Versnelde Bouw maakt de bouw 1 geld duurder.
- Bas koopt de Systeemarchitect voor 9 geld in plaats van 8; de L2-upgrade zit bij die prijs in.
- Carla gebruikt dezelfde tegels en kaarten zonder verschil.
- In statusfase stap 9 van generatie 3 gaat de verzwakkingsmarker van het factiebord.
