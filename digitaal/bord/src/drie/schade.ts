import type { Gevecht, Schip } from "../../../motor/src/staat.ts";

export type Verdeling = Record<string, number>;

/** Schepen die in elk opzicht gelijk zijn, staan maar één keer in de keuzes van de motor. */
const gelijk = (x: Schip, gevecht: Gevecht, werk: boolean) =>
  werk ? "werk" : [x.aanval, x.verdediging + (gevecht.decoy[x.id] ?? 0) - x.schade, x.schade, x.fiche, x.drone, gevecht.emp.includes(x.id)].join();

/**
 * Past wat je tot nu toe aanklikte nog in deze keuze van de motor? Gelijke schepen zijn daarbij onderling te ruilen:
 * per groep moet het grootste getal passen in het grootste, het volgende in het volgende.
 */
function past(tot: Verdeling, optie: Verdeling, groepen: string[][]): boolean {
  return groepen.every((ids) => {
    const [a, b] = [tot, optie].map((v) => ids.map((id) => v[id] ?? 0).sort((x, y) => y - x));
    return a!.every((n, i) => n <= b![i]!);
  });
}
const som = (v: Verdeling) => Object.values(v).reduce((t, n) => t + n, 0);

/** Wat je nog kunt aanklikken, en welke keuze van de motor klaar is om te geven. */
export function verdeelstand(tot: Verdeling, opties: Verdeling[], schepen: Schip[], werk: Schip | null, gevecht: Gevecht) {
  const groepen = new Map<string, string[]>();
  for (const x of [...schepen, ...(werk ? [werk] : [])]) {
    const sleutel = gelijk(x, gevecht, x === werk);
    groepen.set(sleutel, [...(groepen.get(sleutel) ?? []), x.id]);
  }
  const lijst = [...groepen.values()];
  const kan = lijst.flat().filter((id) => opties.some((o) => past({ ...tot, [id]: (tot[id] ?? 0) + 1 }, o, lijst)));
  const klaar = opties.find((o) => som(o) === som(tot) && past(tot, o, lijst)) ?? null;
  const over = opties.filter((o) => past(tot, o, lijst)).map((o) => som(o) - som(tot));
  return { kan, klaar, over: Math.max(0, ...over) };
}
