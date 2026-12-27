export type Rij = Record<string, string>;

/** Leest een CSV-bestand met een kopregel. Velden mogen komma's, "" en regeleinden bevatten. */
export function leesCsv(tekst: string): Rij[] {
  const rijen: string[][] = [];
  let rij: string[] = [];
  let veld = "";
  let inAanhaling = false;
  const bron = tekst.replace(/^\uFEFF/, "");
  for (let i = 0; i < bron.length; i++) {
    const teken = bron[i]!;
    if (inAanhaling) {
      if (teken !== '"') veld += teken;
      else if (bron[i + 1] === '"') {
        veld += '"';
        i++;
      } else inAanhaling = false;
    } else if (teken === '"') inAanhaling = true;
    else if (teken === ",") {
      rij.push(veld);
      veld = "";
    } else if (teken === "\n") {
      rijen.push([...rij, veld]);
      rij = [];
      veld = "";
    } else if (teken !== "\r") veld += teken;
  }
  if (veld !== "" || rij.length > 0) rijen.push([...rij, veld]);

  const [kop, ...inhoud] = rijen;
  if (!kop) return [];
  return inhoud
    .filter((r) => r.length > 1 || r[0] !== "")
    .map((r, nummer) => {
      if (r.length !== kop.length) {
        throw new Error(`CSV-regel ${nummer + 2} heeft ${r.length} velden in plaats van ${kop.length}: ${r[0]}`);
      }
      return Object.fromEntries(kop.map((naam, i) => [naam, r[i]!]));
    });
}
