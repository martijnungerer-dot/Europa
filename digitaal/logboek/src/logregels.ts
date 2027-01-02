import { huis, keuzetekst, zettekst } from "../../bord/src/teksten.ts";
import { Partij, type Familie, type Gebeurtenis, type Motor, type OpgeslagenPartij, type Staat, type Zet } from "../../motor/src/index.ts";

/** Een zet van een soort die hier ontbreekt, geeft een typefout: zo blijft het logboek volledig. */
export const SOORTNAAM: Record<Zet["soort"], string> = {
  bied: "Bieden",
  "bied-dubbel": "Bieden",
  "koop-kaart": "Kaart kopen",
  "koop-af": "Kaart afkopen",
  "missie-links": "Missie",
  "missie-rechts": "Missie",
  herstemming: "Wet gebruiken",
  "publieke-werken": "Publieke Werken",
  schipdeel: "Generatieschip",
  afluisteren: "Afluisteren",
  ruil: "Ruilen met de pot",
  corporatiekaart: "Corporatiekaart",
  "loge-wegsturen": "Personage",
  blokje: "Personage",
  herstel: "Tegel herstellen",
  "legitimiteit-omzetten": "Legitimiteit omzetten",
  beweeg: "Vloot bewegen",
  activeer: "Hemellichaam activeren",
  dronehangar: "Schepen",
  scheepswerf: "Schepen",
  "koop-techniek": "Techniek kopen",
  "p-tegel": "Tegel gebruiken",
  snelheid: "Snelheid",
  "laad-fiche": "Techniek plaatsen",
  "plaats-werk": "Techniek plaatsen",
  verkenningsmissie: "Verkenningsmissie",
  incentive: "Incentive",
  arbeid: "Wet gebruiken",
  invloedskaart: "Invloedskaart",
  koeriersdienst: "Werkplaats",
  handel: "Ruilen op een Safe Haven",
  speculeer: "Ruilen met de pot",
  markt: "Ruilen met de pot",
  "gilde-herstel": "Tegel herstellen",
  "versnelde-bouw": "Tegel kopen",
  brownout: "Factieactie",
  prowess: "Factieactie",
  herstructurering: "Factieactie",
  "beeindig-beurt": "Beurt klaar",
  antwoord: "Keuze",
};
const FASENAAM: Record<Staat["fase"], string> = { voorbereiding: "Voorbereiding", biedfase: "Biedfase", statusfase: "Statusfase", einde: "Einde" };

/** De veldnamen zijn de kolommen van de tabel Acties in Airtable. */
export interface Actierij {
  /** Partij en volgnummer: opnieuw versturen werkt dezelfde rij bij. */
  Sleutel: string;
  Partij: string;
  Nr: number;
  Generatie: number;
  Ronde: number;
  Fase: string;
  Familie: string;
  Soort: string;
  Actie: string;
  /** De vaste ID's uit data/ die deze actie raakt. */
  Onderdelen: string;
  Gebeurd: string;
  /** Het verschil voor deze familie, van vlak voor de actie tot vlak erna. */
  Geld: number;
  Materialen: number;
  Invloed: number;
  VP: number;
  "VP-stand": number;
  "Motor mist effect": boolean;
}

/** De veldnamen zijn de kolommen van de tabel Partijen in Airtable. */
export interface Partijrij {
  Partij: string;
  Gespeeld: string;
  Families: string[];
  Status: "Uitgespeeld" | "Verloren" | "Gestopt";
  Winnaar: string;
  Uitslag: string;
  Acties: number;
  Motorversie: number;
}

export interface Logboek {
  partij: Partijrij;
  acties: Actierij[];
}

/**
 * Speelt een opgeslagen partij na en maakt één rij per actie. Geheime biedingen en verborgen kaarten staan er
 * gewoon in: gebruik dit pas als de partij klaar is, of als iedereen toch alles mag zien.
 */
export function logregels(motor: Motor, opslag: OpgeslagenPartij, naam: string, gespeeld: Date): Logboek {
  const partij = Partij.laad(motor, { ...opslag, zetten: [] });
  // Zonder zetten laden controleert ook de versie: een partij van een oudere motor geeft hier een Regelfout.
  const acties: Actierij[] = [];
  // Heeft de familie aan de beurt al iets gedaan? Zo niet, dan is de beurt beëindigen passen.
  let gedaan = false;
  opslag.zetten.forEach((zet, i) => {
    const voor = partij.staat;
    const begin = partij.logboek.length;
    partij.doe(zet);
    const gebeurd = partij.logboek.slice(begin).filter((g) => g.soort !== "beurt");
    const klaar = zet.soort === "beeindig-beurt";
    const past = klaar && !gedaan;
    if (klaar) gedaan = false;
    else if (voor.beurt?.speler === zet.speler) gedaan = true;
    // Een beurt die alleen maar eindigt, is geen actie.
    if (klaar && !past && gebeurd.length === 0) return;
    acties.push(rij(motor, naam, i + 1, zet, voor, partij.staat, gebeurd, past));
  });
  const { uitslag } = partij.staat;
  const familienaam = (id: string) => huis(motor.inhoud, id);
  return {
    partij: {
      Partij: naam,
      Gespeeld: gespeeld.toISOString(),
      Families: opslag.opties.families.map(familienaam),
      Status: !uitslag ? "Gestopt" : uitslag.verloren ? "Verloren" : "Uitgespeeld",
      Winnaar: uitslag && !uitslag.verloren ? familienaam(uitslag.stand[0]!.speler) : "",
      Uitslag: (uitslag?.stand ?? Object.values(partij.staat.families).map(({ id, vp }) => ({ speler: id, vp })))
        .map(({ speler, vp }) => `${familienaam(speler)} ${vp}`)
        .join(", "),
      Acties: acties.length,
      Motorversie: opslag.versie,
    },
    acties,
  };
}

function rij(motor: Motor, naam: string, nr: number, zet: Zet, voor: Staat, na: Staat, gebeurd: Gebeurtenis[], past: boolean): Actierij {
  const { inhoud } = motor;
  const verschil = (veld: "geld" | "materialen" | "invloed" | "vp") => na.families[zet.speler]![veld] - voor.families[zet.speler]![veld];
  const tekst =
    zet.soort === "antwoord" ? `${voor.vraag!.tekst}: ${keuzetekst(inhoud, voor, zet.keuze)}` : past ? "Past: doet niets in deze beurt" : zet.soort === "beeindig-beurt" ? "Beurt klaar" : zettekst(inhoud, voor, zet);
  return {
    Sleutel: `${naam}-${String(nr).padStart(4, "0")}`,
    Partij: naam,
    Nr: nr,
    Generatie: voor.generatie,
    Ronde: voor.ronde,
    Fase: FASENAAM[voor.fase],
    Familie: huis(inhoud, zet.speler),
    Soort: past ? "Passen" : SOORTNAAM[zet.soort],
    Actie: tekst,
    Onderdelen: onderdelen(motor, zet, voor).join(", "),
    Gebeurd: gebeurd.map((g) => g.tekst).join("\n"),
    Geld: verschil("geld"),
    Materialen: verschil("materialen"),
    Invloed: verschil("invloed"),
    VP: verschil("vp"),
    "VP-stand": (na.families[zet.speler] as Familie).vp,
    "Motor mist effect": gebeurd.some((g) => g.soort === "open-effect"),
  };
}

/** Welke kaarten, tegels, facties, wetten en hemellichamen deze zet noemt. */
function onderdelen({ inhoud }: Motor, zet: Zet, voor: Staat): string[] {
  const gevonden = new Set<string>();
  const bekend = (id: string) =>
    inhoud.ontwikkelingskaarten.has(id) || inhoud.tegels.has(id) || inhoud.techniek.has(id) || inhoud.hemellichamen.has(id) || inhoud.events.has(id) || inhoud.invloedskaarten.has(id) || inhoud.invloedseffecten.has(id) || inhoud.facties.some((f) => f.id === id);
  const zoek = (waarde: unknown, veld = ""): void => {
    if (typeof waarde === "string" && bekend(waarde)) gevonden.add(waarde);
    else if ((veld === "vak" || (veld === "doel" && zet.soort !== "incentive")) && typeof waarde === "number") {
      const kaart = voor.grid[waarde]?.kaart;
      if (kaart) gevonden.add(kaart);
    } else if (typeof waarde === "object" && waarde) for (const [k, w] of Object.entries(waarde)) zoek(w, k);
  };
  zoek(zet);
  if (zet.soort === "herstemming") gevonden.add(zet.wet);
  const missie = zet.soort === "missie-links" || zet.soort === "missie-rechts" || (zet.soort === "incentive" && zet.doel.soort === "missie");
  if (missie) gevonden.add(voor.missie.id);
  if (zet.soort === "arbeid") gevonden.add("WK-05");
  if (zet.soort === "antwoord" && typeof zet.keuze === "object" && "variant" in zet.keuze) gevonden.add(voor.wetten.stemming!.wet);
  return [...gevonden];
}
