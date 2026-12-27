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
export function naarStatusfase(staat: Staat): Staat {
  while (staat.beurt) staat = pas(staat).staat;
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
