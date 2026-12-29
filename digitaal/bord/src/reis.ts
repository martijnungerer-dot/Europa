import { beweeghulp, gridsnelheid, kanBewegen, weigerBeurtzet } from "../../motor/src/biedfase.ts";
import { bestemmingen, viaVan, weigerIndeling } from "../../motor/src/deepspace.ts";
import { kaartOp, magLos, tegenstanderOp, VAKKEN } from "../../motor/src/grid.ts";
import type { Inhoud, Schip, Staat, Zet } from "../../motor/src/index.ts";
import type { Tussenstop } from "../../motor/src/staat.ts";
import { Tafel } from "../../motor/src/tafel.ts";

export type Beweging = Extract<Zet, { soort: "beweeg" }>;

/** Een beweging die de speler op het grid samenstelt: waar de vloot nu is en wie er verder vliegt. */
export interface Reis {
  vloot: string;
  route: Tussenstop[];
  hier: number | null;
  /** De schepen die hier aankwamen. */
  aan: string[];
  /** De schepen die straks verder vliegen. */
  mee: string[];
}

const vlootVan = (staat: Staat, id: string) => staat.vloten.find((v) => v.id === id);

export function beginReis(staat: Staat, id: string): Reis {
  const vloot = vlootVan(staat, id)!;
  const schepen = vloot.schepen.map((s) => s.id);
  return { vloot: id, route: [], hier: vloot.vak, aan: schepen, mee: schepen };
}

/** De eigen schepen waaruit je hier kiest wie er verder vliegt. */
export function schepenHier(staat: Staat, reis: Reis): Schip[] {
  const { eigenaar } = vlootVan(staat, reis.vloot)!;
  const eigen = staat.vloten.filter((v) => v.eigenaar === eigenaar);
  const onderweg = new Set(reis.route.flatMap((stop) => stop.mee));
  return eigen.flatMap((v) => v.schepen.filter((s) => reis.aan.includes(s.id) || (v.id !== reis.vloot && v.vak === reis.hier && !onderweg.has(s.id))));
}

export const wissel = (reis: Reis, schip: string): Reis => ({
  ...reis,
  mee: reis.mee.includes(schip) ? reis.mee.filter((x) => x !== schip) : [...reis.mee, schip],
});

const gelijk = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** De route tot en met hier; waar niets verandert, is geen tussenstop. */
const routeVan = ({ route, hier, aan, mee }: Reis): Tussenstop[] => (gelijk(aan, mee) ? route : [...route, { vak: hier, mee }]);

export const stop = (reis: Reis, vak: number): Reis => ({ ...reis, route: routeVan(reis), hier: vak, aan: reis.mee });

/** Alle bewegingen waarmee deze reis hier vandaan kan eindigen; de motor keurt ze. */
export function eindes(inhoud: Inhoud, staat: Staat, reis: Reis): Beweging[] {
  const vloot = vlootVan(staat, reis.vloot);
  if (!vloot || !staat.beurt || staat.beurt.speler !== vloot.eigenaar) return [];
  const speler = vloot.eigenaar;
  const tafel = new Tafel(staat, inhoud);
  const route = routeVan(reis);
  // Zonder tussenstop die iets verandert, telt een aangewezen vakje onderweg niet mee.
  const vertrek = route[0] && route[0].vak === vloot.vak ? route[0].mee : vloot.schepen.map((s) => s.id);
  const metFiche = staat.vloten.flatMap((v) => v.schepen).filter((s) => s.fiche && vertrek.includes(s.id)).map((s) => s.id);
  const fiches = metFiche.reduce<string[][]>((uit, x) => [...uit, ...uit.map((g) => [...g, x])], [[]]);
  return (["basis", ...Array(VAKKEN).keys()] as const).flatMap((doel) => {
    const vak = doel === "basis" ? null : doel;
    const bij = magLos(vak) ? staat.vloten.filter((v) => v.eigenaar === speler && v.vak === vak && v.id !== vloot.id).map((v) => v.id) : [];
    return [undefined, ...bij].flatMap((b) =>
      fiches.map((f): Beweging => ({
        soort: "beweeg", speler, vloot: vloot.id, doel, ...(f.length > 0 && { fiches: f }), ...(route.length > 0 && { route }), ...(b && { bij: b }),
      })),
    );
  }).filter((zet) => weigerBeurtzet(tafel, zet) === null);
}

/** Waarom deze indeling van je schepen niet mag, bijvoorbeeld door de vlootlimiet, of null. */
export function bezwaar(inhoud: Inhoud, staat: Staat, reis: Reis): string | null {
  const vloot = vlootVan(staat, reis.vloot);
  return vloot && reis.mee.length > 0 ? weigerIndeling(new Tafel(staat, inhoud), vloot, "basis", routeVan(reis)) : null;
}

/** De vakjes waar deze vloot onderweg schepen kan achterlaten of oppikken en daarna nog verder kan. */
export function tussenstops(inhoud: Inhoud, staat: Staat, reis: Reis): number[] {
  const vloot = vlootVan(staat, reis.vloot);
  if (!vloot || !staat.beurt || reis.mee.length === 0) return [];
  const tafel = new Tafel(staat, inhoud);
  if (!kanBewegen(tafel)) return [];
  const route = routeVan(reis);
  return bestemmingen(tafel, vloot, gridsnelheid(tafel, vloot) - 1, beweeghulp(tafel, vloot), viaVan(vloot, route)).filter((vak): vak is number => {
    if (vak === "basis" || vak === reis.hier || tegenstanderOp(tafel, vak, vloot.eigenaar)) return false;
    const ligtEr = staat.vloten.some((v) => v.id !== vloot.id && v.eigenaar === vloot.eigenaar && v.vak === vak);
    return ligtEr || (reis.mee.length > 1 && kaartOp(tafel, vak) !== null);
  });
}
