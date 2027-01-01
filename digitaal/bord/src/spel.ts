import { leesCsv, type Rij } from "../../motor/src/csv.ts";
import { BESTANDEN, laadInhoud, Motor } from "../../motor/src/index.ts";

const ruw = import.meta.glob<string>("../../../data/*.csv", { query: "?raw", import: "default", eager: true });
const bestand = (naam: string) => ruw[`../../../data/${naam}`]!;

export const motor = new Motor(laadInhoud(Object.fromEntries(BESTANDEN.map((naam) => [naam, bestand(naam)])) as Parameters<typeof laadInhoud>[0]));
export const { inhoud } = motor;

const opId = (naam: string): Record<string, Rij> => Object.fromEntries(leesCsv(bestand(naam)).map((rij) => [rij.id!, rij]));
/** De volledige teksten uit data/, voor alles wat de motor niet nodig heeft. */
export const rijen = { tegels: opId("infrastructuur.csv"), families: opId("familieborden.csv"), hemel: opId("hemellichamen.csv"), kaarten: opId("ontwikkelingskaarten.csv"), wetten: Object.fromEntries(leesCsv(bestand("wetvarianten.csv")).map((rij) => [rij.naam!, rij])) };

const svg = import.meta.glob<string>("../../../ontwerp/digitaal-bord/iconen/*.svg", { query: "?raw", import: "default", eager: true });
const tekens = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaarten/tekens.json", { query: "?raw", import: "default", eager: true });
/** De kleuren van de tekens op de kaarten (middelen in een rondje, spoortokens in een zeshoek); hetzelfde bestand als maak_kaarten.py leest. */
export const TEKENS = JSON.parse(Object.values(tekens)[0]!) as {
  rond: Record<string, { kleur: string; vlak: string }>;
  zeshoek: Record<string, { kleur: string; inkt?: string; icoon: string }>;
};
export const ICONEN: Record<string, string> = {
  ...Object.fromEntries(Object.entries(svg).map(([pad, tekst]) => [pad.split("/").at(-1)!.replace(".svg", ""), /<svg[^>]*>([\s\S]*)<\/svg>/.exec(tekst)![1]!])),
  // De symbolen van de huizen, uit ontwerp/digitaal-bord/designsysteem.html
  passer: '<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6L5 21M13 6l6 15M7.5 15h9"/>',
  weegschaal: '<path d="M12 3v17M7 20h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z"/>',
  komeet: '<circle cx="16.5" cy="7.5" r="3.5"/><path d="M14 10L3 21M12 8L5 15M16 12l-7 7"/>',
  zuil: '<path d="M4 5h16M5 21h14M7 5v16M12 5v16M17 5v16M3 3h18"/>',
  duif: '<path d="M3 14c4 0 7-2 9-6 1 3 4 5 9 5-3 4-7 6-12 6l-3 3v-4c-2-1-3-2-3-4z"/>',
};

export const HUIS: Record<string, { kleur: string; symbool: string }> = {
  "FB-01": { kleur: "#c74b85", symbool: "weegschaal" },
  "FB-02": { kleur: "#2b7cb3", symbool: "passer" },
  "FB-03": { kleur: "#d97228", symbool: "komeet" },
  "FB-04": { kleur: "#7b52ab", symbool: "zuil" },
  "FB-05": { kleur: "#6b7a90", symbool: "duif" },
};
export const SPOORKLEUR = { G: "#b98a22", T: "#1c86ae", D: "#3c4bb4", I: "#a83b76", P: "#2c8a56" } as const;
export type Tint = keyof typeof SPOORKLEUR;
/** Het spoor en het symbool per categorie ontwikkelingskaart. */
export const CATEGORIE: Record<string, { tint: Tint; icoon: string }> = {
  Magnaten: { tint: "G", icoon: "geld" },
  Ingenieurs: { tint: "T", icoon: "tandwiel" },
  Wetenschappers: { tint: "T", icoon: "kolf" },
  "Kapiteins & Piraten": { tint: "D", icoon: "anker" },
  Commandanten: { tint: "D", icoon: "helm" },
  Politici: { tint: "I", icoon: "tafel" },
  Diplomaten: { tint: "I", icoon: "envelop" },
  Kolonisten: { tint: "P", icoon: "huis" },
};
export const FACTIE: Record<string, { kleur: string; icoon: string; spoor: string }> = {
  "FA-corporatie": { kleur: "#c4a455", icoon: "diamant", spoor: "Geld" },
  "FA-denktank": { kleur: "#5c8db0", icoon: "lamp", spoor: "Technologie" },
  "FA-kolonistenraad": { kleur: "#6b9e6d", icoon: "raad", spoor: "Populatie" },
  "FA-prospecteerders": { kleur: "#c47a4b", icoon: "kompas", spoor: "Deep Space" },
  "FA-technisch-gilde": { kleur: "#8c70ad", icoon: "sleutel", spoor: "Invloed" },
};
