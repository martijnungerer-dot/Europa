import { readFileSync } from "node:fs";
import { BESTANDEN, laadInhoud, type Inhoud } from "./inhoud.ts";

/** Alleen voor Node (tests en simulaties). De browser geeft de bestanden zelf aan laadInhoud. */
export function laadVanSchijf(map: URL = new URL("../../../data/", import.meta.url)): Inhoud {
  return laadInhoud(Object.fromEntries(BESTANDEN.map((naam) => [naam, readFileSync(new URL(naam, map), "utf8")])));
}
