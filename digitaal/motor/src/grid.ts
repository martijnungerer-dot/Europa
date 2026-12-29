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

export const leegVak = (kaart: string | null = null): Vak => ({ kaart, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null });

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

export const verbonden = (tafel: Tafel, van: number, naar: number, richting: Richting) =>
  laneOpen(tafel, van, richting) && laneOpen(tafel, naar, omgedraaid(richting));

export function vlootVan(tafel: Tafel, id: string): Vloot | undefined {
  return tafel.staat.vloten.find((v) => v.id === id);
}

export const vlotenVan = (tafel: Tafel, speler: string) => tafel.staat.vloten.filter((v) => v.eigenaar === speler);

export const vijandOp = (tafel: Tafel, vak: number, eigenaar: string | null) =>
  tafel.staat.vloten.find((v) => v.vak === vak && v.eigenaar !== eigenaar);

/** Vrijplaats: geen gevechten en geen blokkade; ook een piratenschip doet er niets (§11). */
export const isVrijplaats = (tafel: Tafel, vak: number) =>
  laagVan(vak) === 1 || isSafeHaven(tafel, vak);

/** De vloot waarmee hier gevochten wordt: niet in de Dokring en niet op een Safe Haven (§11). */
export const tegenstanderOp = (tafel: Tafel, vak: number, eigenaar: string | null) =>
  isVrijplaats(tafel, vak) ? undefined : vijandOp(tafel, vak, eigenaar);

/** Het verdedigingswerk van een ander op dit vakje. Het blokkeert niet, maar wie hier eindigt moet vechten (§11). */
export function vijandigWerk(tafel: Tafel, vak: number, eigenaar: string | null): Schip | null {
  const { werk, bezetter } = tafel.staat.grid[vak]!;
  return bezetter !== eigenaar ? werk : null;
}

/** Wie hier eindigt, moet vechten: tegen een vloot, een verdedigingswerk of allebei. */
export const isBewaakt = (tafel: Tafel, vak: number, eigenaar: string | null) =>
  tegenstanderOp(tafel, vak, eigenaar) !== undefined || vijandigWerk(tafel, vak, eigenaar) !== null;

/** Een vijandelijk vak kun je niet passeren, behalve in de Dokring en op een Safe Haven (§11, Blokkades). */
const geblokkeerd = (tafel: Tafel, vak: number, eigenaar: string | null) => tegenstanderOp(tafel, vak, eigenaar) !== undefined;

/** Buiten de Dokring en de basis zijn je schepen op één vakje altijd samen één vloot (§11). */
export const magLos = (vak: number | null) => vak === null || laagVan(vak) === 1;

const andereVloten = (vloten: Vloot[], vloot: Vloot, vak: number | null) =>
  vloten.filter((v) => v.id !== vloot.id && v.eigenaar === vloot.eigenaar && v.vak === vak);

/** Gaat een hele vloot op in een andere, dan gaat haar bonus van Loodsen mee. TESTAANNAME (README, vraag 48). */
function neemLoodsen(vloot: Vloot, ander: Vloot): void {
  if (ander.loodsen) vloot.loodsen = (vloot.loodsen ?? 0) + ander.loodsen;
}

const telSchepen = (vloten: Vloot[]) => vloten.reduce((n, v) => n + v.schepen.length, 0);

/** Past deze vloot op dit vakje, samen met de eigen schepen die er al liggen? */
export const pastOp = (tafel: Tafel, vloot: Vloot, vak: number, vloten = tafel.staat.vloten) =>
  magLos(vak) || vloot.schepen.length + telSchepen(andereVloten(vloten, vloot, vak)) <= MAX_SCHEPEN;

/** Voegt deze vloot samen met een andere eigen vloot; de vloot die beweegt houdt haar ID. */
export function voegSamen(tafel: Tafel, vloot: Vloot, ander: Vloot): void {
  vloot.schepen.push(...ander.schepen);
  vloot.aankomst = Math.min(vloot.aankomst, ander.aankomst);
  vloot.extra &&= ander.extra;
  neemLoodsen(vloot, ander);
  verwijderVloot(tafel, ander.id);
}

/** Op een vakje in laag 2 of 3 gaat een vloot vanzelf op in de eigen vloot die er ligt. */
export function sluitAan(tafel: Tafel, vloot: Vloot): void {
  if (magLos(vloot.vak)) return;
  const [ander] = andereVloten(tafel.staat.vloten, vloot, vloot.vak);
  if (ander) voegSamen(tafel, vloot, ander);
}

/** Waarom de vloot hier niet met precies deze schepen verder kan, of null. */
export function weigerStop(tafel: Tafel, vloten: Vloot[], vloot: Vloot, mee: unknown): string | null {
  const hier = andereVloten(vloten, vloot, vloot.vak);
  const eigen = vloot.schepen.map((x) => x.id);
  const alle = [...eigen, ...hier.flatMap((v) => v.schepen.map((x) => x.id))];
  if (!Array.isArray(mee) || mee.length === 0 || new Set(mee).size !== mee.length || !mee.every((x) => alle.includes(x))) return "Deze schepen liggen hier niet";
  if (mee.length > MAX_SCHEPEN) return "Een vloot heeft hooguit 3 schepen";
  if (!eigen.some((x) => mee.includes(x))) return "Minstens één schip van de vloot vliegt verder";
  if (mee.length === eigen.length && eigen.every((x) => mee.includes(x))) return "Hier verandert niets aan je vloot";
  if (magLos(vloot.vak) || eigen.every((x) => mee.includes(x))) return null;
  if (!kaartOp(tafel, vloot.vak!)) return "Op een leeg vakje kun je geen schepen achterlaten";
  if (tegenstanderOp(tafel, vloot.vak!, vloot.eigenaar)) return "Naast een vloot van een ander kun je geen schepen achterlaten";
  if (vijandigWerk(tafel, vloot.vak!, vloot.eigenaar)) return "Naast een verdedigingswerk van een ander kun je geen schepen achterlaten";
  return alle.length - mee.length > MAX_SCHEPEN ? "Een vloot heeft hooguit 3 schepen" : null;
}

/** Deelt de schepen op dit vakje in: `mee` vliegt verder, de rest blijft liggen (§11). Geeft de nieuwe lijst vloten. */
export function deelIn(vloten: Vloot[], vloot: Vloot, mee: string[], id: () => string): Vloot[] {
  const hier = andereVloten(vloten, vloot, vloot.vak);
  const blijft = vloot.schepen.filter((x) => !mee.includes(x.id));
  vloot.schepen = vloot.schepen.filter((x) => mee.includes(x.id));
  let { aankomst } = vloot;
  for (const v of hier) {
    const opgepikt = v.schepen.filter((x) => mee.includes(x.id));
    if (opgepikt.length === 0) continue;
    vloot.schepen.push(...opgepikt);
    vloot.extra &&= v.extra;
    v.schepen = v.schepen.filter((x) => !mee.includes(x.id));
    // Gaat een hele vloot mee, dan telt voor de claim wie er het eerst lag, net als bij `voegSamen`.
    if (v.schepen.length > 0) continue;
    aankomst = Math.min(aankomst, v.aankomst);
    neemLoodsen(vloot, v);
  }
  const rest = magLos(vloot.vak) ? undefined : hier.find((v) => v.schepen.length > 0);
  if (rest) rest.schepen = [...rest.schepen, ...blijft];
  else if (blijft.length > 0) {
    const { loodsen, ...basis } = vloot;
    vloten = [...vloten, { ...basis, id: id(), extra: false, schepen: blijft }];
  }
  vloot.aankomst = aankomst;
  return vloten.filter((v) => !hier.includes(v) || v.schepen.length > 0);
}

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

/** Alle vakjes waar een vloot van deze speler binnen dit aantal stappen kan eindigen, met de kortste afstand langs de vakjes in `via`. */
export function bereik(tafel: Tafel, vloot: Vloot, stappen: number, hulp: Reishulp = GEEN_HULP, via: number[] = []): Map<Plek, number> {
  const diepste = reach(tafel, vloot.eigenaar!);
  const afstand = new Map<Plek, number>();
  const gezien = new Set<string>();
  type Stand = Reishulp & { vak: number; langs: number };
  let rand: Stand[] = [];
  const bezoek = (vak: number, stap: number, over: Reishulp & { langs: number }, volgende: Stand[]) => {
    const langs = over.langs + (via[over.langs] === vak ? 1 : 0);
    const sleutel = `${vak}:${over.gaten}:${over.blokkades}:${langs}`;
    if ((vak === vloot.vak && langs === 0) || gezien.has(sleutel) || laagVan(vak) > diepste) return;
    gezien.add(sleutel);
    if (langs === via.length && !afstand.has(vak)) afstand.set(vak, stap);
    const blokkades = over.blokkades - (geblokkeerd(tafel, vak, vloot.eigenaar) ? 1 : 0);
    if (blokkades >= 0) volgende.push({ vak, langs, gaten: over.gaten, blokkades });
  };
  for (let stap = 1; stap <= stappen; stap++) {
    const volgende: Stand[] = [];
    if (vloot.vak === null && stap === 1) for (const vak of DOKRING) bezoek(vak, stap, { ...hulp, langs: 0 }, volgende);
    for (const van of stap === 1 && vloot.vak !== null ? [{ vak: vloot.vak, langs: 0, ...hulp }] : rand) {
      // De basis is alleen vanuit de Dokring bereikbaar, met één stap.
      if (vloot.vak !== null && laagVan(van.vak) === 1 && van.langs === via.length && !afstand.has("basis")) afstand.set("basis", stap);
      for (const { vak, richting } of buren(van.vak)) {
        const gaten = van.gaten - (verbonden(tafel, van.vak, vak, richting) ? 0 : 1);
        if (gaten >= 0) bezoek(vak, stap, { gaten, blokkades: van.blokkades, langs: van.langs }, volgende);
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
  for (const vak of [...uit.keys()]) if (!pastOp(tafel, vloot, vak)) uit.delete(vak);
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
