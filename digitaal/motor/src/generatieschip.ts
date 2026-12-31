import type { Tafel } from "./tafel.ts";

/** Vanaf deze generatie kun je aan het generatieschip bouwen (§9). */
export const SCHIP_VANAF = 4;
export const SCHIPDELEN_PER_GENERATIE = 2;

/** De VP van het volgende exemplaar van dit onderdeel, of undefined als ze allemaal gebouwd zijn. */
export const deelVp = (tafel: Tafel, id: string): number | undefined =>
  tafel.inhoud.generatieschip.get(id)!.vp[tafel.staat.generatieschip.filter((x) => x.deel === id).length];

/** De onderdelen die deze familie nu kan bouwen: elk soort hooguit één keer per familie. */
export function bouwbareDelen(tafel: Tafel, speler: string): string[] {
  const familie = tafel.familie(speler);
  return [...tafel.inhoud.generatieschip.values()]
    .filter(({ id, spoor, niveau, geld, materialen }) =>
      familie.sporen[spoor] >= niveau && familie.geld >= geld && familie.materialen >= materialen &&
      deelVp(tafel, id) !== undefined && !tafel.staat.generatieschip.some((x) => x.deel === id && x.familie === speler))
    .map(({ id }) => id);
}

export function bouwSchipdeel(tafel: Tafel, speler: string, id: string): void {
  const { naam, geld, materialen } = tafel.inhoud.generatieschip.get(id)!;
  const familie = tafel.familie(speler);
  const vp = deelVp(tafel, id)!;
  familie.geld -= geld;
  familie.materialen -= materialen;
  familie.vp += vp;
  tafel.staat.generatieschip.push({ deel: id, familie: speler });
  tafel.meld("vp", `${tafel.huis(speler)} bouwt ${naam} van het generatieschip en krijgt ${vp} VP`, speler);
}
