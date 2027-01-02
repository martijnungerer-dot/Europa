import { isWerkplaats } from "./inhoud.ts";
import { noem } from "./grid.ts";
import type { Incentivedoel, Staat, Zet } from "./staat.ts";
import type { Tafel } from "./tafel.ts";

export type Incentivezet = Extract<Zet, { soort: "incentive" }>;

/** De drempels op het I-spoor (§14). Bij drempel n is de beloning van een gewone Incentive n + 1 geld. */
const INCENTIVEDREMPELS = [1, 4, 7, 10];
/** Hoeveel gewone Incentives je per drempel tegelijk open kunt hebben. */
const VOORRAAD = [0, 1, 1, 2, 3];
const ULTIEM_VANAF = 2;
const MIN_DEELNEMERS = 2;
export const INCENTIVEPRIJS = { gewoon: 2, ultiem: 8 };

const drempel = (I: number) => INCENTIVEDREMPELS.filter((eis) => I >= eis).length;
/** Wat de uitvoerder van een gewone Incentive krijgt bij deze I-stand van de plaatser. */
export const incentivebeloning = (I: number) => drempel(I) + 1;

const zelfde = (a: Incentivedoel, b: Incentivedoel) =>
  a.soort === b.soort && Object.entries(a).every(([sleutel, waarde]) => (b as Record<string, unknown>)[sleutel] === waarde);

const heeftGebruik = (tafel: Tafel, tegel: string) =>
  isWerkplaats(tegel) || tafel.tegel(tegel).gebruik !== null || (["upgrade", "fiche", "engine"] as const).some((soort) => tafel.inhoud.techniek.has(`${tegel}:${soort}`));

/** Ligt dit doel nu op het gezamenlijke bord? */
function opBord(tafel: Tafel, doel: Incentivedoel): boolean {
  const { aanbod, tegels, lijn, grid } = tafel.staat;
  switch (doel?.soort) {
    case "tegel": {
      if (doel.actie === "kopen") return aanbod.includes(doel.tegel);
      const tegel = tegels.find((t) => t.id === doel.tegel);
      if (!tegel) return false;
      return tegel.actief ? doel.actie === "gebruiken" && heeftGebruik(tafel, tegel.id) : doel.actie === "herstellen";
    }
    case "kaart":
      return lijn.includes(doel.kaart) && ["kopen", "afkopen"].includes(doel.actie);
    case "missie":
      return ["links", "rechts"].includes(doel.kant);
    case "factie":
      return tafel.inhoud.facties.some((f) => f.id === doel.factie);
    case "vakje":
      return Number.isInteger(doel.vak) && grid[doel.vak] !== undefined;
    default:
      return false;
  }
}

/** Alles op het gezamenlijke bord waar nu om gevraagd kan worden. */
export function doelen(tafel: Tafel): Incentivedoel[] {
  const { aanbod, tegels, lijn, grid } = tafel.staat;
  const alles: Incentivedoel[] = [
    ...aanbod.map((tegel) => ({ soort: "tegel" as const, actie: "kopen" as const, tegel })),
    ...tegels.map(({ id, actief }) => ({ soort: "tegel" as const, actie: actief ? ("gebruiken" as const) : ("herstellen" as const), tegel: id })),
    ...lijn.flatMap((kaart) => (["kopen", "afkopen"] as const).map((actie) => ({ soort: "kaart" as const, actie, kaart }))),
    { soort: "missie", kant: "links" },
    { soort: "missie", kant: "rechts" },
    ...tafel.inhoud.facties.map(({ id }) => ({ soort: "factie" as const, factie: id })),
    ...[...grid.keys()].map((vak) => ({ soort: "vakje" as const, vak })),
  ];
  return alles.filter((doel) => opBord(tafel, doel));
}

/** Elk doel, gewoon en ultiem, voor alle andere families; minder families toelaten mag ook. */
export function incentivezetten(tafel: Tafel, speler: string): Incentivezet[] {
  const deelnemers = tafel.staat.beurtvolgorde.filter((id) => id !== speler);
  return doelen(tafel).flatMap((doel) => [false, true].map((ultiem) => ({ soort: "incentive" as const, speler, doel, deelnemers, ultiem })));
}

/** Hoeveel gewone en ultieme Incentives deze familie nu nog kan plaatsen, los van haar geld. Dit mag iedereen zien (§3). */
export function incentivevoorraad({ families, incentives }: { families: Record<string, { sporen: { I: number }; ultiem: boolean }>; incentives: Staat["incentives"] }, id: string): { gewoon: number; ultiem: number } {
  const { sporen, ultiem } = families[id]!;
  const hoogte = drempel(sporen.I);
  const open = (stap: boolean) => incentives.filter((x) => x.eigenaar === id && (x.beloning === "stap") === stap).length;
  return { gewoon: Math.max(0, VOORRAAD[hoogte]! - open(false)), ultiem: hoogte >= ULTIEM_VANAF && !ultiem && open(true) === 0 ? 1 : 0 };
}

/** Waarom deze familie nu geen Incentive van deze soort kan plaatsen, los van het doel. */
function weigerSoort(tafel: Tafel, speler: string, ultiem: boolean): string | null {
  const { sporen, geld, ultiem: geplaatst } = tafel.familie(speler);
  const hoogte = drempel(sporen.I);
  if (hoogte === 0) return `Je I-spoor staat nog niet op ${INCENTIVEDREMPELS[0]}`;
  const open = tafel.staat.incentives.filter((x) => x.eigenaar === speler && (x.beloning === "stap") === ultiem).length;
  if (ultiem) {
    if (hoogte < ULTIEM_VANAF) return `Een ultieme Incentive kan vanaf I ≥ ${INCENTIVEDREMPELS[ULTIEM_VANAF - 1]}`;
    if (open > 0) return "Je ultieme Incentive ligt nog open";
    if (geplaatst) return "Je mag één ultieme Incentive per generatie plaatsen";
  } else if (open >= VOORRAAD[hoogte]!) return `Al je gewone Incentives liggen al op het bord (${open})`;
  const prijs = INCENTIVEPRIJS[ultiem ? "ultiem" : "gewoon"];
  return geld < prijs ? `Dit kost ${prijs} geld; je hebt er ${geld}` : null;
}

export const kanPlaatsen = (tafel: Tafel, speler: string) => [false, true].some((ultiem) => weigerSoort(tafel, speler, ultiem) === null);

export function weigerIncentive(tafel: Tafel, { speler, doel, deelnemers, ultiem }: Incentivezet): string | null {
  const nee = weigerSoort(tafel, speler, ultiem);
  if (nee) return nee;
  if (!Array.isArray(deelnemers) || new Set(deelnemers).size !== deelnemers.length || deelnemers.length < MIN_DEELNEMERS) return `Laat minstens ${MIN_DEELNEMERS} andere families toe`;
  if (!deelnemers.every((id) => id !== speler && tafel.staat.beurtvolgorde.includes(id))) return "Laat alleen andere families in dit spel toe";
  return opBord(tafel, doel) ? null : "Dit doel ligt niet op het gezamenlijke bord";
}

export function plaatsIncentive(tafel: Tafel, { speler, doel, deelnemers, ultiem }: Incentivezet): void {
  const familie = tafel.familie(speler);
  const prijs = INCENTIVEPRIJS[ultiem ? "ultiem" : "gewoon"];
  const beloning = ultiem ? "stap" : incentivebeloning(familie.sporen.I);
  familie.geld -= prijs;
  if (ultiem) familie.ultiem = true;
  tafel.staat.incentives.push({ id: `I${tafel.staat.teller++}`, eigenaar: speler, doel, deelnemers, beloning });
  tafel.meld("incentive", `${tafel.huis(speler)} plaatst voor ${prijs} geld een ${ultiem ? "ultieme" : "gewone"} Incentive (${ultiem ? "een spoorstap naar keuze" : `${beloning} geld`}) voor ${deelnemers.map((id) => tafel.huis(id)).join(", ")}: ${beschrijfDoel(tafel, doel)}`, speler);
}

/** Beloont elke Incentive die deze actie van deze familie vervult, ook van dezelfde plaatser (§14). */
export function vervul(tafel: Tafel, speler: string, doel: Incentivedoel): void {
  const s = tafel.staat;
  const vervuld = s.incentives.filter((x) => x.deelnemers.includes(speler) && zelfde(x.doel, doel));
  s.incentives = s.incentives.filter((x) => !vervuld.includes(x));
  for (const { eigenaar, beloning } of vervuld) {
    tafel.meld("incentive", `${tafel.huis(speler)} vervult de Incentive van ${tafel.huis(eigenaar)} en krijgt ${beloning === "stap" ? "een spoorstap naar keuze" : `${beloning} geld`}`, speler);
    if (beloning === "stap") tafel.geef(speler, [{ soort: "keuzetoken", uit: ["G", "T", "D", "I"], aantal: 1 }], "Incentive");
    else tafel.familie(speler).geld += beloning;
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
