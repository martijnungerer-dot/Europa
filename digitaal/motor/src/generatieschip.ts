import type { Tafel } from "./tafel.ts";

/** Vanaf deze generatie kun je aan het generatieschip bouwen (§9). */
export const SCHIP_VANAF = 4;
export const SCHIPDELEN_PER_GENERATIE = 2;

/** De onderdelen die deze familie nu kan bouwen: hooguit één per spoor per familie. */
export function bouwbareDelen(tafel: Tafel, speler: string): string[] {
  const familie = tafel.familie(speler);
  const delen = tafel.inhoud.generatieschip;
  const gebouwd = tafel.staat.generatieschip;
  const eigen = gebouwd.filter((x) => x.familie === speler).map((x) => delen.get(x.deel)!.spoor);
  return [...delen.values()]
    .filter(({ id, spoor, niveau, geld, materialen }) =>
      familie.sporen[spoor] >= niveau && familie.geld >= geld && familie.materialen >= materialen &&
      !eigen.includes(spoor) && !gebouwd.some((x) => x.deel === id))
    .map(({ id }) => id);
}

export function bouwSchipdeel(tafel: Tafel, speler: string, id: string): void {
  const { naam, geld, materialen, vp } = tafel.inhoud.generatieschip.get(id)!;
  const familie = tafel.familie(speler);
  familie.geld -= geld;
  familie.materialen -= materialen;
  familie.vp += vp;
  tafel.staat.generatieschip.push({ deel: id, familie: speler });
  tafel.meld("vp", `${tafel.huis(speler)} bouwt een onderdeel van het generatieschip, ${naam}, en krijgt ${vp} VP`, speler);
}
