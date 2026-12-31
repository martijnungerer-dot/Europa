import { laadVanSchijf } from "../src/schijf.ts";
import { Motor } from "../src/motor.ts";
import type { Keuze, Staat, Uitkomst, Zet } from "../src/staat.ts";
import { Toeval } from "../src/toeval.ts";

export const inhoud = laadVanSchijf();
export const motor = new Motor(inhoud);
export const [ORSINI, HALDEN, MAREK, LINDQVIST, SARRA] = ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"] as const;

/** Geeft op elke vraag het antwoord van `kies`, tot er een biedbeurt is of het spel eindigt. */
export function beantwoord(staat: Staat, kies: (staat: Staat) => Keuze = (s) => s.vraag!.opties[0]!): Staat {
  while (staat.vraag) staat = motor.doe(staat, { soort: "antwoord", speler: staat.vraag.speler, keuze: kies(staat) }).staat;
  return staat;
}

/** Een spel in ronde 1 van generatie 1, met de families in de gegeven beurtvolgorde. */
export function begin(families: string[] = [ORSINI, HALDEN, LINDQVIST, SARRA], zaad = "test"): Staat {
  const staat = beantwoord(motor.nieuwSpel({ zaad, families }).staat);
  staat.beurtvolgorde = [...families];
  staat.beurt!.speler = families[0]!;
  // De invloedskaarten hebben eigen tests in invloedskaarten.test.ts; hier begint iedereen met een lege hand.
  for (const familie of Object.values(staat.families)) staat.invloedstapel.push(...familie.invloedskaarten.splice(0));
  // De stemming heeft eigen tests in wetten.test.ts; zonder stapel komt er geen wet op de tijdlijn.
  staat.wetten.stapel = [];
  staat.stappen = staat.stappen.map((s) => (s.doe === "beurt" ? { ...s, speler: families[s.nummer]! } : s));
  return staat;
}

export function doe(staat: Staat, ...zetten: Zet[]): Staat {
  for (const zet of zetten) staat = motor.doe(staat, zet).staat;
  return staat;
}

export function pas(staat: Staat): Uitkomst {
  return motor.doe(staat, { soort: "beeindig-beurt", speler: staat.beurt!.speler });
}

/** Iedereen past tot de statusfase begint; stopt bij de eerste vraag. */
/** Beëindigt de beurt en beantwoordt wat er bij het verval gevraagd wordt, tot de volgende beurt of de statusfase. */
export function volgendeBeurt(staat: Staat): Staat {
  staat = pas(staat).staat;
  while (staat.fase === "biedfase" && staat.vraag) staat = antwoord(staat, staat.vraag.opties[0]!);
  return staat;
}

export function naarStatusfase(staat: Staat): Staat {
  while (staat.beurt) staat = volgendeBeurt(staat);
  return staat;
}

export function willekeurig(zaad: string): (staat: Staat) => Zet {
  const toeval = new Toeval(Toeval.begin(`speler-${zaad}`));
  return (staat) => {
    const mag = motor.zetten(staat).filter((z) => z.reden === null);
    // Eerst een soort kiezen, anders winnen de tientallen ruilcombinaties altijd.
    const soorten = [...new Set(mag.map((z) => z.zet.soort))];
    const soort = soorten[toeval.getal(soorten.length)];
    const keuze = mag.filter((z) => z.zet.soort === soort);
    return keuze[toeval.getal(keuze.length)]!.zet;
  };
}

/** Vakje op rij 1 (Dokring) t/m 6 en kolom 1 t/m 3. */
export const vak = (rij: number, kolom: number) => (rij - 1) * 3 + kolom - 1;

export function leg(s: Staat, plek: number, kaart: string, gedraaid = false): void {
  for (const laag of ["2", "3"] as const) s.laagdecks[laag] = s.laagdecks[laag].filter((k) => k !== kaart);
  s.grid[plek] = { kaart, gedraaid, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false };
}

/** Zet een vloot neer; schepen als "2-1". Geeft het ID van de vloot. */
export function vloot(s: Staat, eigenaar: string | null, plek: number | null, ...schepen: string[]): string {
  const id = `V${s.teller++}`;
  s.vloten.push({
    id,
    eigenaar,
    vak: plek,
    
    tot: null,
    extra: false,
    schepen: schepen.map((waarden) => {
      const [aanval, verdediging] = waarden.split("-").map(Number);
      return { id: `S${s.teller++}`, aanval: aanval!, verdediging: verdediging!, schade: 0, fiche: null, drone: false };
    }),
  });
  return id;
}

export function sporen(s: Staat, speler: string, T: number, D: number, I = 0): void {
  Object.assign(s.families[speler]!.sporen, { T, D, I });
}
export const van = (s: Staat, id: string) => s.vloten.find((v) => v.id === id);
export const ga = (s: Staat, id: string, doel: number | "basis") =>
  motor.doe(s, { soort: "beweeg", speler: s.beurt!.speler, vloot: id, doel }).staat;
export const antwoord = (s: Staat, keuze: Keuze) => motor.doe(s, { soort: "antwoord", speler: s.vraag!.speler, keuze }).staat;
export const reden = (s: Staat, zet: Zet) => {
  try {
    motor.doe(s, zet);
    return null;
  } catch (fout) {
    return (fout as Error).message;
  }
};
