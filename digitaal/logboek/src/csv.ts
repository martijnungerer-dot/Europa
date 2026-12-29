import type { Actierij } from "./logregels.ts";

const cel = (waarde: string | number | boolean) => {
  const tekst = typeof waarde === "boolean" ? (waarde ? "checked" : "") : String(waarde);
  return /[",\n]/.test(tekst) ? `"${tekst.replaceAll('"', '""')}"` : tekst;
};

/** Voor de CSV-import van Airtable, zolang er nog geen server is die het zelf verstuurt. */
export function naarCsv(acties: Actierij[]): string {
  if (acties.length === 0) return "";
  return [Object.keys(acties[0]!), ...acties.map((rij) => Object.values(rij))].map((r) => r.map(cel).join(",")).join("\r\n");
}
