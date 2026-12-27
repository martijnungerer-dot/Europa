import { noem } from "./grid.ts";
import type { Incentivedoel } from "./staat.ts";
import type { Tafel } from "./tafel.ts";

/** TESTAANNAME: §14 geeft de vier drempels nog geen I-stand; gelijk verdeeld over het spoor tot 10 (README, vraag 3). */
export const INCENTIVEDREMPELS = [1, 4, 7, 10];

/** Hoeveel drempels deze familie heeft bereikt: het maximum per generatie en tegelijk open. */
const recht = (tafel: Tafel, speler: string) => INCENTIVEDREMPELS.filter((I) => tafel.familie(speler).sporen.I >= I).length;

const zelfde = (a: Incentivedoel, b: Incentivedoel) =>
  a.soort === b.soort && Object.entries(a).every(([sleutel, waarde]) => (b as Record<string, unknown>)[sleutel] === waarde);

/** Alles op het gezamenlijke bord waar nu om gevraagd kan worden. */
export function doelen(tafel: Tafel): Incentivedoel[] {
  const { aanbod, tegels, lijn, grid } = tafel.staat;
  const heeftGebruik = (id: string) => tafel.tegel(id).gebruik !== null || [...tafel.inhoud.techniek.values()].some((t) => t.tegel === id);
  return [
    ...aanbod.map((tegel): Incentivedoel => ({ soort: "tegel", actie: "kopen", tegel })),
    ...tegels.map(({ id, actief }): Incentivedoel => ({ soort: "tegel", actie: actief ? "gebruiken" : "herstellen", tegel: id })).filter(
      (doel) => doel.soort === "tegel" && (doel.actie === "herstellen" || heeftGebruik(doel.tegel)),
    ),
    ...lijn.flatMap((kaart) => (["kopen", "afkopen"] as const).map((actie): Incentivedoel => ({ soort: "kaart", actie, kaart }))),
    { soort: "missie", kant: "links" },
    { soort: "missie", kant: "rechts" },
    ...tafel.inhoud.facties.map(({ id }): Incentivedoel => ({ soort: "factie", factie: id })),
    ...[...grid.keys()].map((vak): Incentivedoel => ({ soort: "vakje", vak })),
  ];
}

export function weigerIncentive(tafel: Tafel, speler: string, doel: Incentivedoel, deelnemers: string[], inzet: number): string | null {
  const s = tafel.staat;
  const maximum = recht(tafel, speler);
  if (maximum === 0) return `Je I-spoor staat nog niet op ${INCENTIVEDREMPELS[0]}`;
  const meervoud = `${maximum} Incentive${maximum > 1 ? "s" : ""}`;
  if (tafel.familie(speler).incentives >= maximum) return `Je mag ${meervoud} per generatie plaatsen`;
  if (s.incentives.filter((x) => x.eigenaar === speler).length >= maximum) return `Je mag ${meervoud} tegelijk open hebben`;
  if (!Number.isInteger(inzet) || inzet < 1) return "De inzet is minstens 1 geld";
  if (inzet > tafel.familie(speler).geld) return `Dit kost ${inzet} geld; je hebt er ${tafel.familie(speler).geld}`;
  if (!Array.isArray(deelnemers) || deelnemers.length === 0 || new Set(deelnemers).size !== deelnemers.length) return "Wijs minstens één andere familie aan";
  if (!deelnemers.every((id) => id !== speler && s.beurtvolgorde.includes(id))) return "Wijs alleen andere families in dit spel aan";
  return doel && doelen(tafel).some((x) => zelfde(x, doel)) ? null : "Dit doel ligt niet op het gezamenlijke bord";
}

export function plaatsIncentive(tafel: Tafel, speler: string, doel: Incentivedoel, deelnemers: string[], inzet: number): void {
  const familie = tafel.familie(speler);
  familie.geld -= inzet;
  familie.incentives += 1;
  const bonus = recht(tafel, speler) + 1;
  tafel.staat.incentives.push({ id: `I${tafel.staat.teller++}`, eigenaar: speler, doel, deelnemers, inzet, bonus });
  tafel.meld("incentive", `${tafel.huis(speler)} zet ${inzet} geld in (+${bonus}) voor ${deelnemers.map((id) => tafel.huis(id)).join(", ")}: ${beschrijfDoel(tafel, doel)}`, speler);
}

/** Betaalt elke Incentive uit die deze actie van deze familie vervult (§14). */
export function vervul(tafel: Tafel, speler: string, doel: Incentivedoel): void {
  const s = tafel.staat;
  const vervuld = s.incentives.filter((x) => x.deelnemers.includes(speler) && zelfde(x.doel, doel));
  s.incentives = s.incentives.filter((x) => !vervuld.includes(x));
  for (const { eigenaar, inzet, bonus } of vervuld) {
    tafel.familie(speler).geld += inzet + bonus;
    tafel.meld("incentive", `${tafel.huis(speler)} vervult de Incentive van ${tafel.huis(eigenaar)} en krijgt ${inzet + bonus} geld`, speler);
  }
}

/** Ligt er een Incentive voor een open bod op deze factie die deze familie mag innen? */
export const magOpenBieden = (tafel: Tafel, speler: string, factie: string) =>
  tafel.staat.incentives.some((x) => x.doel.soort === "factie" && x.doel.factie === factie && x.deelnemers.includes(speler));

function beschrijfDoel(tafel: Tafel, doel: Incentivedoel): string {
  if (doel.soort === "tegel") return `${tafel.tegel(doel.tegel).naam} ${doel.actie}`;
  if (doel.soort === "kaart") return `${tafel.kaart(doel.kaart).naam} ${doel.actie}`;
  if (doel.soort === "missie") return `de missie ${doel.kant === "links" ? "steunen (links)" : "versnellen (rechts)"}`;
  if (doel.soort === "factie") return `een open bod van 5 op ${tafel.factie(doel.factie)}`;
  return `een vloot op ${noem(doel.vak)}`;
}
