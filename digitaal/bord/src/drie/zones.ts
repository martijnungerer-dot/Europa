import type { MogelijkeZet } from "../../../motor/src/index.ts";
import type { Werfkeus } from "./Werf.tsx";
import factievakken from "../../../../ontwerp/digitaal-bord/kaartstijl/factietegels/zones.json" with { type: "json" };

/**
 * De vakjes op de goedgekeurde kaarten die knoppen zijn, als deel van de breedte en hoogte van het beeld.
 * Er komt dus niets bij op een kaart: je klikt op wat er al op staat.
 */
export interface Zone {
  sleutel: string;
  x: number;
  y: number;
  b: number;
  h: number;
  hoort(z: MogelijkeZet): boolean;
  werf?: Werfkeus;
}
/** De vakken op de factietegels, uit hetzelfde bestand als de tegels zelf: een plaats ("1"), een beloning ("2:direct") of een rondje ("plek:1"). */
export const factiezones = (id: string): Record<string, { x: number; y: number; b: number; h: number }> => (factievakken as Record<string, Record<string, { x: number; y: number; b: number; h: number }>>)[id] ?? {};
const L = 0.18;
/** Van elke tegel: de onderdelen van boven naar beneden, waar het ene ophoudt en het andere begint, en de hoogte van het rondje. */
type Deel = "actie" | "upgrade" | "fiche" | "engine";
const TEGEL: Record<string, { delen: Deel[]; grens?: number[]; rond: number[] }> = {
  "IN-academie-l3": { delen: ["actie"], rond: [0.65] },
  "IN-commandocentrum-l4": { delen: ["upgrade", "fiche", "engine"], grens: [0.5, 0.755], rond: [0.285, 0.61, 0.875] },
  "IN-constructiewerf-l1": { delen: ["fiche", "engine"], grens: [0.59], rond: [0.395, 0.8] },
  "IN-datacentrum-l1": { delen: ["engine"], rond: [0.655] },
  "IN-de-grote-sluis-l4": { delen: ["actie"], rond: [0.65] },
  "IN-diepteboorstation-l1": { delen: ["actie"], rond: [0.65] },
  "IN-diplomatiek-kantoor-l1": { delen: ["actie", "engine"], grens: [0.58], rond: [0.38, 0.785] },
  "IN-engineering-bay-l1": { delen: ["upgrade", "fiche"], grens: [0.58], rond: [0.385, 0.785] },
  "IN-extractieplatform-l1": { delen: ["upgrade", "engine"], grens: [0.6], rond: [0.39, 0.8] },
  "IN-getijdencentrale-l4": { delen: ["actie"], rond: [0.65] },
  "IN-het-conglomeraat-l4": { delen: ["upgrade", "engine"], grens: [0.56], rond: [0.31, 0.79] },
  "IN-hooggerechtshof-l3": { delen: ["engine"], rond: [0.65] },
  "IN-inlichtingendienst-l2": { delen: ["actie", "engine"], grens: [0.54], rond: [0.365, 0.77] },
  "IN-interjovian-motion-systems-l1": { delen: ["upgrade", "fiche"], grens: [0.6], rond: [0.39, 0.8] },
  "IN-interjovian-motion-systems-l2": { delen: ["upgrade", "fiche"], grens: [0.655], rond: [0.37, 0.84] },
  "IN-interjovian-motion-systems-l3": { delen: ["upgrade", "fiche"], grens: [0.655], rond: [0.37, 0.84] },
  "IN-kelpkoepel-l3": { delen: ["actie"], rond: [0.65] },
  "IN-kredietkantoor-l1": { delen: ["actie"], rond: [0.65] },
  "IN-mediastation-l1": { delen: ["engine"], rond: [0.655] },
  "IN-onderhoudscorps-l2": { delen: ["actie"], rond: [0.65] },
  "IN-pompstation-l1": { delen: ["actie"], rond: [0.65] },
  "IN-raffinaderij-l2": { delen: ["engine"], rond: [0.65] },
  "IN-rekruteringscentrum-l2": { delen: ["actie"], rond: [0.65] },
  "IN-scheepswerf-l1": { delen: ["actie"], rond: [0.65] },
  "IN-schildfaciliteit-l2": { delen: ["upgrade", "fiche"], grens: [0.585], rond: [0.35, 0.82] },
  "IN-sensorpost-l1": { delen: ["upgrade", "fiche"], grens: [0.565], rond: [0.35, 0.785] },
  "IN-wapenarsenaal-l3": { delen: ["upgrade", "fiche"], grens: [0.665], rond: [0.345, 0.825] },
  "IN-wapendepot-l2": { delen: ["upgrade", "fiche"], grens: [0.685], rond: [0.345, 0.825] },
};
/** Waar een pion of fiche op een tegel komt: op het rondje van het onderdeel dat gebruikt is. `deel` zoals de motor het noemt. */
export function rondje(tegel: string, deel: "" | ":upgrade" | ":engine"): { x: number; y: number } {
  const t = TEGEL[tegel];
  const i = t?.delen.indexOf(deel === "" ? "actie" : deel === ":upgrade" ? "upgrade" : "engine") ?? -1;
  return { x: 0.918, y: t && i >= 0 ? t.rond[i]! : 0.65 };
}
/** De plek van een bonus en van de onderste balk op een hemellichaam: daar legt een huis zijn fiche op. */
export const bonusplek = (i: number, aantal: number) => ({ x: 0.102, y: aantal > 1 ? 0.355 + i * 0.18 : 0.355 });
export const BALKPLEK: Record<string, number> = { "H3-06": 0.25 };
export const balkplek = (kaart: string) => ({ x: BALKPLEK[kaart] ?? 0.133, y: 0.85 });
/** De upgrade, het technologiefiche en de enginekaart van een tegel, met de hoogte waarop ze staan. */
export const techdelen = (tegel: string) => (TEGEL[tegel]?.delen ?? []).flatMap((deel, i) => (deel === "actie" ? [] : [{ id: `${tegel}:${deel}`, y: TEGEL[tegel]!.rond[i]! }]));
/** Waar het fiche van de familie ligt die de tegel bouwde. */
export const BOUWPLEK = { x: 0.082, y: 0.66 };

const techniek = (soort: string) => ({ zet }: MogelijkeZet) => zet.soort === "koop-techniek" && zet.techniek.endsWith(`:${soort}`);
const opSoort = (...soorten: string[]) => ({ zet }: MogelijkeZet) => soorten.includes(zet.soort);
/** Wat je met een tegel zelf doet, niet met een onderdeel: dat zit op de balk links, bij Bouwen. */
const TEGELZELF = ["herstel", "gilde-herstel", "versnelde-bouw", "brownout", "herstructurering"];

export function zonesVan(id: string): Zone[] {
  if (id.startsWith("IK-")) return ([["bord", 0.035, 0.385], ["grid", 0.46, 0.375], ["middel", 0.875, 0.09]] as const).map(([gebruik, y, h]) => (
    { sleutel: gebruik, x: 0.055, y, b: 0.89, h, hoort: ({ zet }) => zet.soort === "invloedskaart" && zet.gebruik === gebruik }
  ));
  if (id.startsWith("OK-")) return [
    { sleutel: "koop", x: 0.05, y: 0.045, b: 0.9, h: 0.095, hoort: opSoort("koop-kaart", "prowess") },
    { sleutel: "af", x: 0.045, y: 0.855, b: 0.3, h: 0.125, hoort: opSoort("koop-af") },
    { sleutel: "effect", x: 0.045, y: 0.74, b: 0.91, h: 0.11, hoort: opSoort("blokje", "bied-dubbel", "loge-wegsturen", "speculeer") },
  ];
  if (id === "IN-scheepswerf-l1") {
    const werf = (sleutel: Werfkeus, x: number, y: number, b: number, h: number): Zone => ({ sleutel, x, y, b, h, werf: sleutel, hoort: ({ zet }) => zet.soort === "scheepswerf" && !zet.werkplaats });
    return [
      werf("2-1", 0.17, 0.475, 0.105, 0.1), werf("1-2", 0.28, 0.475, 0.23, 0.1), werf("2-2", 0.17, 0.58, 0.34, 0.095), werf("werk", 0.17, 0.68, 0.64, 0.155),
      { sleutel: "bouw", x: 0.01, y: 0.44, b: 0.145, h: 0.35, hoort: opSoort(...TEGELZELF) },
    ];
  }
  const t = TEGEL[id];
  if (t) {
    const grenzen = [0.2, ...(t.grens ?? []), 0.985];
    return [
      ...t.delen.map((deel, i): Zone => ({ sleutel: deel, x: L, y: grenzen[i]!, b: 0.985 - L, h: grenzen[i + 1]! - grenzen[i]!, hoort: deel === "actie" ? opSoort("p-tegel", "leegpompen") : techniek(deel) })),
      { sleutel: "bouw", x: 0.01, y: 0.44, b: 0.145, h: 0.35, hoort: opSoort(...TEGELZELF) },
    ];
  }
  if (id.startsWith("vak:")) return [
    { sleutel: "bonus", x: 0.035, y: 0.2, b: 0.135, h: 0.44, hoort: opSoort("activeer") },
    { sleutel: "ruil", x: 0.47, y: 0.83, b: 0.44, h: 0.13, hoort: opSoort("handel") },
  ];
  if (id.startsWith("wet:")) return [{ sleutel: "wet", x: 0.045, y: 0.62, b: 0.91, h: 0.325, hoort: opSoort("arbeid", "herstemming") }];
  return [];
}
/** De vakjes van de missiekaart en de invloedskaart; die tekent het bord zelf. */
export const missiezone = (zone: string) => ({ zet }: MogelijkeZet) => (zone === "links" ? zet.soort === "missie-links" : zet.soort === "missie-rechts" && zone === `rechts${zet.versneller}`);
