/**
 * Elk technologiefiche heeft zijn eigen symbool (wens van Martijn, 2-1-2027). Het staat op het familiebord, op het
 * fiche op een schip en in een gevecht. Getekend in een vak van 24 bij 24, met een lijn van 2.
 */
export interface Techteken { naam: string; lijn: string; getal?: number; uitleg: string }
const SPRONG = "M4.5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M19.5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M10 18h.6M13.4 18h.6";
const sprong = (n: number): Techteken => ({ naam: `Phase Navigator L${n}`, lijn: SPRONG, getal: n, uitleg: `Beweeg 1 keer via ${n} ontbrekende ${n === 1 ? "hyperlane" : "hyperlanes"}.` });
export const TECHTEKENS: Record<string, Techteken> = {
  "rcs-stuwers": { naam: "RCS Stuwers", lijn: "M12 2.5l5.5 10h-11zM8 16v2.5M12 16v5.5M16 16v2.5", uitleg: "Deze vloot doet 1 keer direct een extra gridactie om te bewegen." },
  "phase-1": sprong(1),
  "phase-2": sprong(2),
  "phase-3": sprong(3),
  "decoy-suite": { naam: "Decoy Suite", lijn: "M8 4l5.5 15L8 16l-5.5 3zM14.5 5l1 2.6M17 11.5l1 2.6M19.6 18.2l.9 2.3-2.6-1.3", uitleg: "Verdedigt dit schip als enige van zijn vloot, dan 1 keer +2 verdediging in dat gevecht." },
  dronehangar: { naam: "Dronehangar", lijn: "M9.5 9.5h5v5h-5zM9.5 9.5L7 7M14.5 9.5L17 7M9.5 14.5L7 17M14.5 14.5L17 17M5.3 3a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6M18.7 3a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6M5.3 16.4a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6M18.7 16.4a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6", uitleg: "Plaats 1 keer een gratis drone (1-1) in deze vloot, als er plaats is. Hij verdwijnt aan het einde van de generatie." },
  whisperdrive: { naam: "Whisperdrive", lijn: "M2.5 12h18M16 7.5l4.5 4.5-4.5 4.5M10 2.5v5.5M10 16v5.5", uitleg: "Deze vloot passeert 1 keer een blokkade." },
  schildgenerator: { naam: "Schildgenerator", lijn: "M12 2.5l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6zM13 6.5l-3.5 5.5h5l-3.5 5.5", uitleg: "Dit schip negeert 1 gevechtsronde alle schade, maar doet dan zelf geen schade." },
  torpedobay: { naam: "Torpedobay", lijn: "M12 2c2.6 2.2 3.5 4.8 3.5 7.5V17h-7V9.5C8.5 6.8 9.4 4.2 12 2zM8.5 12L4.5 16v4l4-3M15.5 12l4 4v4l-4-3M12 20v2", uitleg: "1 keer +2 aanval in één gevechtsronde." },
  "emp-burst": { naam: "EMP Burst", lijn: "M13.5 4L8.5 13h6.5l-4.5 7M6 4.5a10 10 0 0 0 0 15M18 4.5a10 10 0 0 1 0 15", uitleg: "De tech van 1 vijandelijk schip werkt dit gevecht niet." },
  richtlaser: { naam: "Richtlaser", lijn: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6", uitleg: "1 keer +1 aanval in één gevechtsronde." },
  noodschild: { naam: "Noodschild", lijn: "M12 2.5l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6zM12 8v7M8.5 11.5h7", uitleg: "Negeer 1 keer 1 schade." },
  werk: { naam: "Verdedigingswerk", lijn: "M12 2.5l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6z", uitleg: "Een schip dat op zijn plek blijft en een hemellichaam verdedigt." },
};
/** Het symbool bij de tekst van een fiche uit data/infrastructuur.csv. */
export const techteken = (tekst: string | undefined): string | undefined => tekst && Object.keys(TECHTEKENS).find((k) => tekst.startsWith(TECHTEKENS[k]!.naam));
