import type { Tafel } from "./tafel.ts";

/** Waarom deze familie dit onderdeel nu niet kan bouwen, of null; de hoofdactie telt hier niet mee (§9). */
export function weigerDeel(tafel: Tafel, speler: string, id: string): string | null {
  const familie = tafel.familie(speler);
  const delen = tafel.inhoud.generatieschip;
  const gebouwd = tafel.staat.generatieschip;
  const deel = delen.get(id);
  if (!deel) return "Onbekend onderdeel van het generatieschip";
  if (gebouwd.some((x) => x.deel === id)) return "Dit onderdeel is al gebouwd";
  if (gebouwd.some((x) => x.familie === speler && delen.get(x.deel)!.spoor === deel.spoor)) return "Je hebt op dit spoor al een onderdeel gebouwd";
  const tekort = tafel.tekort(speler, { [deel.spoor]: deel.niveau });
  if (tekort) return tekort;
  if (familie.P < deel.P) return `Dit kost ${deel.P} P; je hebt er ${familie.P}`;
  return familie.geld < deel.geld ? `Dit kost ${deel.geld} geld; je hebt er ${familie.geld}` : null;
}

/** De onderdelen die deze familie nu kan bouwen: hooguit één per spoor per familie. */
export const bouwbareDelen = (tafel: Tafel, speler: string): string[] =>
  [...tafel.inhoud.generatieschip.keys()].filter((id) => weigerDeel(tafel, speler, id) === null);

export function bouwSchipdeel(tafel: Tafel, speler: string, id: string): void {
  const { naam, geld, P, vp } = tafel.inhoud.generatieschip.get(id)!;
  const familie = tafel.familie(speler);
  familie.geld -= geld;
  familie.P -= P;
  familie.vp += vp;
  tafel.staat.generatieschip.push({ deel: id, familie: speler });
  tafel.meld("vp", `${tafel.huis(speler)} bouwt een onderdeel van het generatieschip, ${naam}, en krijgt ${vp} VP`, speler);
}
