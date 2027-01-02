import type { Keuze, Zet } from "../../../motor/src/index.ts";

/** Het onderdeel op tafel waar dit antwoord over gaat: een kaart, tegel of factie op zijn ID, of een vakje. */
export const plekVan = (keuze: Keuze): string | null => (typeof keuze === "string" ? keuze : "vak" in keuze && Object.keys(keuze).length === 1 ? `vak:${keuze.vak}` : null);

/** Alle onderdelen die in een zet voorkomen, zodat ze kunnen oplichten als je kiest waar je mee werkt. */
export function doelwitten(zet: Zet): string[] {
  const uit: string[] = [];
  const loop = (waarde: unknown, veld: string) => {
    if (typeof waarde === "string") uit.push(veld === "vloot" ? `vloot:${waarde}` : waarde);
    else if (typeof waarde === "number" && (veld === "vak" || veld === "doel")) uit.push(`vak:${waarde}`);
    else if (Array.isArray(waarde)) for (const w of waarde) loop(w, veld);
    else if (waarde && typeof waarde === "object") for (const [v, w] of Object.entries(waarde)) loop(w, v);
  };
  for (const [veld, waarde] of Object.entries(zet)) if (veld !== "soort" && veld !== "speler") loop(waarde, veld);
  return uit;
}

/** Welk van de vijf scheepsmodellen bij de waarden van een schip hoort: 1 bol tot en met totaal 3, 2 bollen tot en met 5, daarboven 3. */
export function scheepsvorm(aanval: number, verdediging: number): string {
  const totaal = aanval + verdediging;
  if (totaal <= 3) return aanval >= verdediging ? "2-1" : "1-2";
  if (totaal <= 5) return "2-2";
  return aanval >= verdediging ? "4-3" : "3-4";
}

/** Een bedrag in munten, hooguit `max` stuks; de rest lees je in het getal ernaast. */
export function munten(bedrag: number, max: number): number[] {
  const uit: number[] = [];
  for (const w of [10, 5, 1]) for (; bedrag >= w && uit.length < max; bedrag -= w) uit.push(w);
  return uit;
}
