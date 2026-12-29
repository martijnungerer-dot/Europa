import { readFileSync } from "node:fs";
import { BESTANDEN, laadInhoud, Motor } from "../../motor/src/index.ts";

const bestanden = Object.fromEntries(BESTANDEN.map((naam) => [naam, readFileSync(new URL(`../../../data/${naam}`, import.meta.url), "utf8")]));
export const motor = new Motor(laadInhoud(bestanden as Parameters<typeof laadInhoud>[0]));

/** Vaste, herhaalbare keuzes voor een willekeurige partij. */
export function dobbel(zaad: number): (n: number) => number {
  let r = zaad;
  return (n) => (r = (r * 48271) % 2147483647) % n;
}
