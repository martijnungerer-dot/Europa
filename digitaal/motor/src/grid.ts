import type { Hemellichaam, Richting } from "./inhoud.ts";
import type { Schip, Vak, Vloot } from "./staat.ts";
import type { Tafel } from "./tafel.ts";
import { som } from "./techniek.ts";

/** Het grid (§11): 6 rijen van 3. Vakje 0 t/m 2 is de Dokring, 3 t/m 8 laag 2, 9 t/m 17 laag 3. */
const BREEDTE = 3;
export const VAKKEN = 18;
export const DOKRING = [0, 1, 2];
export const MAX_SCHEPEN = 3;
export const MAX_VLOTEN = 5;

const STAPPEN: Record<Richting, { rij: number; kolom: number; terug: Richting }> = {
  N: { rij: 1, kolom: 0, terug: "Z" },
  NO: { rij: 1, kolom: 1, terug: "ZW" },
  O: { rij: 0, kolom: 1, terug: "W" },
  ZO: { rij: -1, kolom: 1, terug: "NW" },
  Z: { rij: -1, kolom: 0, terug: "N" },
  ZW: { rij: -1, kolom: -1, terug: "NO" },
  W: { rij: 0, kolom: -1, terug: "O" },
  NW: { rij: 1, kolom: -1, terug: "ZO" },
};

export type Plek = number | "basis";

export const laagVan = (vak: number): 1 | 2 | 3 => (vak < 3 ? 1 : vak < 9 ? 2 : 3);

export const leegVak = (kaart: string | null = null): Vak => ({ kaart, gedraaid: false, bezetter: null, ingenomen: [], verkend: null });

export const omgedraaid = (richting: Richting): Richting => STAPPEN[richting].terug;

export function buren(vak: number): { vak: number; richting: Richting }[] {
  const [rij, kolom] = [Math.floor(vak / BREEDTE), vak % BREEDTE];
  return (Object.keys(STAPPEN) as Richting[]).flatMap((richting) => {
    const r = rij + STAPPEN[richting].rij;
    const k = kolom + STAPPEN[richting].kolom;
    return r >= 0 && r < VAKKEN / BREEDTE && k >= 0 && k < BREEDTE ? [{ vak: r * BREEDTE + k, richting }] : [];
  });
}

export function kaartOp(tafel: Tafel, vak: number): Hemellichaam | null {
  const { kaart } = tafel.staat.grid[vak]!;
  return kaart ? tafel.inhoud.hemellichamen.get(kaart)! : null;
}

/** De kaart is een Safe Haven, ook als er een piratenschip op ligt. */
export const isSafeHaven = (tafel: Tafel, vak: number) => kaartOp(tafel, vak)?.soort === "safe haven";

/** Een leeg vakje heeft alle hyperlanes open; een gedraaide kaart ligt een halve slag om (§11). */
function laneOpen(tafel: Tafel, vak: number, richting: Richting): boolean {
  const kaart = kaartOp(tafel, vak);
  if (!kaart) return true;
  return kaart.lanes.includes(tafel.staat.grid[vak]!.gedraaid ? omgedraaid(richting) : richting);
}

const verbonden = (tafel: Tafel, van: number, naar: number, richting: Richting) =>
  laneOpen(tafel, van, richting) && laneOpen(tafel, naar, omgedraaid(richting));

export function vlootVan(tafel: Tafel, id: string): Vloot | undefined {
  return tafel.staat.vloten.find((v) => v.id === id);
}

export const vlotenVan = (tafel: Tafel, speler: string) => tafel.staat.vloten.filter((v) => v.eigenaar === speler);

export const vijandOp = (tafel: Tafel, vak: number, eigenaar: string | null) =>
  tafel.staat.vloten.find((v) => v.vak === vak && v.eigenaar !== eigenaar);

/** Vrijplaats: geen gevechten en geen blokkade. Met een piratenschip erop is een Safe Haven een gewoon vakje (§11). */
export const isVrijplaats = (tafel: Tafel, vak: number) =>
  laagVan(vak) === 1 || (isSafeHaven(tafel, vak) && !tafel.staat.vloten.some((v) => v.vak === vak && v.eigenaar === null));

/** De vloot waarmee hier gevochten wordt: niet in de Dokring en niet op een Safe Haven (§11). */
export const tegenstanderOp = (tafel: Tafel, vak: number, eigenaar: string | null) =>
  isVrijplaats(tafel, vak) ? undefined : vijandOp(tafel, vak, eigenaar);

/** Een vijandelijk vak kun je niet passeren, behalve in de Dokring en op een Safe Haven (§11, Blokkades). */
const geblokkeerd = (tafel: Tafel, vak: number, eigenaar: string | null) => tegenstanderOp(tafel, vak, eigenaar) !== undefined;

/** Twee eigen vloten op één vak mag alleen in de Dokring (§11). */
export const eigenVlootOp = (tafel: Tafel, vloot: Vloot, vak: number) =>
  laagVan(vak) > 1 && tafel.staat.vloten.some((v) => v.id !== vloot.id && v.eigenaar === vloot.eigenaar && v.vak === vak);

export function reach(tafel: Tafel, speler: string): 1 | 2 | 3 {
  const { T, D } = tafel.familie(speler).sporen;
  const eigen = T >= 6 && D >= 4 ? 3 : T >= 3 && D >= 2 ? 2 : 1;
  return Math.min(3, eigen + som(tafel, speler, "reach")) as 1 | 2 | 3;
}

/** Hoeveel kaarten er tegelijk in een laag liggen (§11). */
export function maximum(tafel: Tafel, laag: 2 | 3): number {
  const spelers = tafel.staat.beurtvolgorde.length;
  return laag === 2 ? Math.min(6, spelers + 2) : Math.min(9, spelers + 5);
}

export function vlootlimiet(tafel: Tafel, speler: string): number {
  const { sporen, acties } = tafel.familie(speler);
  const trap = [[3, 2], [6, 4], [8, 7], [10, 10]] as const;
  const extra = acties.includes("deep-space-integratie") ? 1 : 0;
  return Math.min(MAX_VLOTEN, 1 + trap.filter(([I, D]) => sporen.I >= I && sporen.D >= D).length + extra);
}

/** Wat een vloot tijdens deze beweging extra kan: verbindingen die er niet zijn en blokkades (§10). */
export interface Reishulp {
  gaten: number;
  blokkades: number;
}
export const GEEN_HULP: Reishulp = { gaten: 0, blokkades: 0 };

/** Alle vakjes waar een vloot van deze speler binnen dit aantal stappen kan eindigen, met de kortste afstand. */
export function bereik(tafel: Tafel, vloot: Vloot, stappen: number, hulp: Reishulp = GEEN_HULP): Map<Plek, number> {
  const diepste = reach(tafel, vloot.eigenaar!);
  const afstand = new Map<Plek, number>();
  const gezien = new Set<string>();
  type Stand = Reishulp & { vak: number };
  let rand: Stand[] = [];
  const bezoek = (vak: number, stap: number, over: Reishulp, volgende: Stand[]) => {
    const sleutel = `${vak}:${over.gaten}:${over.blokkades}`;
    if (vak === vloot.vak || gezien.has(sleutel) || laagVan(vak) > diepste) return;
    gezien.add(sleutel);
    if (!afstand.has(vak)) afstand.set(vak, stap);
    const blokkades = over.blokkades - (geblokkeerd(tafel, vak, vloot.eigenaar) ? 1 : 0);
    if (blokkades >= 0) volgende.push({ vak, gaten: over.gaten, blokkades });
  };
  for (let stap = 1; stap <= stappen; stap++) {
    const volgende: Stand[] = [];
    if (vloot.vak === null && stap === 1) for (const vak of DOKRING) bezoek(vak, stap, hulp, volgende);
    for (const van of stap === 1 && vloot.vak !== null ? [{ vak: vloot.vak, ...hulp }] : rand) {
      // De basis is alleen vanuit de Dokring bereikbaar, met één stap.
      if (vloot.vak !== null && laagVan(van.vak) === 1 && !afstand.has("basis")) afstand.set("basis", stap);
      for (const { vak, richting } of buren(van.vak)) {
        const gaten = van.gaten - (verbonden(tafel, van.vak, vak, richting) ? 0 : 1);
        if (gaten >= 0) bezoek(vak, stap, { gaten, blokkades: van.blokkades }, volgende);
      }
    }
    rand = volgende;
  }
  return afstand;
}

/** Terugtrekken: elke stap naar de rij eronder, via ontdekte vakjes en actieve hyperlanes (§11). */
export function terugwegen(tafel: Tafel, vloot: Vloot, stappen: number): Map<number, number> {
  const uit = new Map<number, number>();
  let rand = [vloot.vak!];
  for (let stap = 1; stap <= stappen; stap++) {
    const volgende: number[] = [];
    for (const van of rand) {
      for (const { vak, richting } of buren(van)) {
        if (STAPPEN[richting].rij !== -1 || uit.has(vak)) continue;
        if (!kaartOp(tafel, vak) || !verbonden(tafel, van, vak, richting)) continue;
        uit.set(vak, stap);
        if (!geblokkeerd(tafel, vak, vloot.eigenaar)) volgende.push(vak);
      }
    }
    rand = volgende;
  }
  for (const vak of [...uit.keys()]) if (eigenVlootOp(tafel, vloot, vak)) uit.delete(vak);
  return new Map([...uit].sort(([a], [b]) => a - b));
}

export function maakSchip(tafel: Tafel, waarden: string): Schip {
  const [aanval, verdediging] = waarden.split("-").map(Number);
  return { id: `S${tafel.staat.teller++}`, aanval: aanval!, verdediging: verdediging!, schade: 0, fiche: null, drone: false };
}

export function maakVloot(tafel: Tafel, eigenaar: string | null, vak: number | null, schepen: Schip[], tot: number | null = null): Vloot {
  const s = tafel.staat;
  const vloot: Vloot = { id: `V${s.teller++}`, eigenaar, vak, aankomst: s.teller++, tot, extra: false, schepen };
  s.vloten.push(vloot);
  return vloot;
}

export function verwijderVloot(tafel: Tafel, id: string): void {
  tafel.staat.vloten = tafel.staat.vloten.filter((v) => v.id !== id);
}

/** Haalt een schip weg uit zijn vloot of van de Scheepswerf; een lege vloot verdwijnt. */
export function neemSchip(tafel: Tafel, speler: string, id: string): Schip {
  const familie = tafel.familie(speler);
  const vloot = vlotenVan(tafel, speler).find((v) => v.schepen.some((x) => x.id === id));
  const schip = (vloot?.schepen ?? familie.werf).find((x) => x.id === id)!;
  if (!vloot) familie.werf = familie.werf.filter((x) => x !== schip);
  else {
    vloot.schepen = vloot.schepen.filter((x) => x !== schip);
    if (vloot.schepen.length === 0) verwijderVloot(tafel, vloot.id);
  }
  return schip;
}

/** Zoals een speler een vakje noemt: rij 1 is de Dokring. */
export function noem(plek: Plek): string {
  if (plek === "basis") return "de basis";
  const rij = Math.floor(plek / BREEDTE) + 1;
  return `${rij === 1 ? "de Dokring" : `rij ${rij}`}, vakje ${(plek % BREEDTE) + 1}`;
}
