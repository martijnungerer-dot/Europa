import type { Staat, Zet } from "../../motor/src/index.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { kloon } from "../../simulatie/src/kloon.ts";
import { Denker, vuistregel } from "../../simulatie/src/speler.ts";
import { motor } from "./spel.ts";

/**
 * De automatische families gebruiken de vuistregelspeler van de testpartijen (digitaal/simulatie): zij probeert elke
 * toegestane zet, kijkt één zet vooruit en ziet geen verborgen kaarten of geheime biedingen. Het is een oefentegenstander,
 * geen sterke speler.
 */
export function maakAutomaat(zaad: string): (staat: Staat, zetten: Zet[]) => Zet {
  const speler = new Denker("vuistregel", motor, vuistregel(motor), new Toeval(Toeval.begin(`${zaad}-automaat`)), { temperatuur: 0.02, dwaal: 0 });
  return (staat, zetten) => {
    // De motor kopieert bij elke zet de hele stand; tijdens het nadenken gaat dat met de snelle kopie van de testpartijen.
    const echt = globalThis.structuredClone;
    globalThis.structuredClone = kloon as typeof structuredClone;
    try {
      return speler.kies(staat, zetten);
    } finally {
      globalThis.structuredClone = echt;
    }
  };
}
