import { Motor } from "../../motor/src/motor.ts";
import type { Gebeurtenis, Staat, Zet } from "../../motor/src/staat.ts";
import { HUISTEKORT } from "../../motor/src/stappen.ts";
import { spoorVp } from "./kenmerken.ts";
import type { Speler } from "./speler.ts";

export type Bron = "publieke werken" | "missie" | "deep space" | "wetten" | "raad" | "tegels" | "schip" | "facties" | "invloedskaart" | "anders";

export interface Generatiestand { vp: number; spoorVp: number; G: number; T: number; D: number; I: number; geld: number; materialen: number; techniek: number; schepen: number; bezet: number }

export interface Deelname {
  id: string;
  speler: string;
  plek: number;
  vp: number;
  spoorVp: number;
  /** 1 is de winnaar. */
  eind: number;
  bronnen: Partial<Record<Bron, number>>;
  /** Zetten per soort. */
  zetten: Record<string, number>;
  /** [generatie, id, prijs in geld] */
  gekocht: [number, string, number][];
  afgekocht: [number, string][];
  techniek: [number, string][];
  tegels: [number, string][];
  tegelacties: [number, string][];
  versnellers: [number, string, number][];
  invloedskaarten: [number, string][];
  /** Per generatie en factie: eigen bod en de plaats (0 is geen). */
  facties: { g: number; factie: string; bod: number; plaats: number }[];
  perGeneratie: Generatiestand[];
  volgorde: number[];
  biedingen?: [string, number][];
}

export interface Verslag {
  zaad: string;
  n: number;
  zetten: number;
  spelers: Deelname[];
  kolonie: { g: number; pot: number; nood: "tegels" | "huis" | null; tekort: number; tegels: number; onder: number; levels: number }[];
  gevechten: number;
  waarschuwingen: string[];
  /** Elke tegel die op het bord kwam: generatie, id, level en wie hem kocht (null is de pot of de opzet). */
  bord: [number, string, number, string | null][];
  /** Tegels per level aan het einde van elke generatie, met het level na Herstructurering. */
  bezetting: number[][];
  /** Onderdelen van het generatieschip: generatie, onderdeel, familie. */
  schip: [number, string, string][];
}

const vpBron = (g: Gebeurtenis): Bron | null => {
  if (g.soort === "publieke-werken") return "publieke werken";
  if (["inname", "bezetting", "claim"].includes(g.soort)) return "deep space";
  if (g.soort === "event") return "facties";
  if (g.soort !== "vp") return null;
  if (g.tekst.includes("generatieschip")) return "schip";
  if (/krijgt \d+ VP voor (?!een |gewonnen|Verkenningsmissie)/.test(g.tekst) && !/Kolonistenraad/.test(g.tekst)) return "tegels";
  if (g.tekst.includes("van de missie")) return "missie";
  if (/voor (een Corporatiekaart|Verkenningsmissie|gewonnen Acties)/.test(g.tekst)) return "facties";
  return / VP van /.test(g.tekst) ? "invloedskaart" : /Kolonistenraad/.test(g.tekst) ? "raad" : "wetten";
};

export interface Volger {
  /** Na elke zet, met de stand ervoor en erna. */
  naZet?(voor: Staat, zet: Zet, na: Staat): void;
}

/** Speelt één partij uit en houdt bij wat er gebeurde. */
export function speel(motor: Motor, zaad: string, families: string[], spelers: Record<string, Speler>, volger: Volger = {}, begin?: Staat): { verslag: Verslag; staat: Staat; log: Zet[] } {
  let s = begin ?? motor.nieuwSpel({ zaad, families }).staat;
  const log: Zet[] = [];
  const d: Record<string, Deelname> = {};
  for (const id of families) {
    d[id] = { id, speler: spelers[id]!.naam, plek: 0, vp: 0, spoorVp: 0, eind: 0, bronnen: {}, zetten: {}, gekocht: [], afgekocht: [], techniek: [], tegels: [], tegelacties: [], versnellers: [], invloedskaarten: [], facties: [], perGeneratie: [], volgorde: [] };
  }
  const verslag: Verslag = { zaad, n: families.length, zetten: 0, spelers: Object.values(d), kolonie: [], gevechten: 0, waarschuwingen: [], bord: s.tegels.map((t) => [0, t.id, motor.inhoud.tegels.get(t.id)!.level, null]), bezetting: [], schip: [] };
  while (s.fase !== "einde") {
    if (log.length > 6000) throw Object.assign(new Error("partij eindigt niet"), { log });
    const mag = motor.zetten(s).filter((z) => z.reden === null).map((z) => z.zet);
    if (mag.length === 0) throw Object.assign(new Error(`geen enkele zet mogelijk (${s.vraag?.soort ?? "beurt"})`), { log });
    const zet = spelers[mag[0]!.speler]!.kies(s, mag);
    log.push(zet);
    try {
      const { staat: na, gebeurtenissen } = motor.doe(s, zet);
      noteer(motor, s, zet, na, gebeurtenissen, d, verslag);
      volger.naZet?.(s, zet, na);
      s = na;
    } catch (fout) {
      throw Object.assign(fout as Error, { log });
    }
  }
  verslag.zetten = log.length;
  for (const x of verslag.spelers) {
    const plaats = s.uitslag!.stand.findIndex((y) => y.speler === x.id);
    x.eind = s.uitslag!.winnaars.includes(x.id) ? 1 : plaats + 1;
    x.spoorVp = spoorVp(s.families[x.id]!);
    x.vp = s.families[x.id]!.vp + x.spoorVp;
  }
  return { verslag, staat: s, log };
}

function noteer(motor: Motor, voor: Staat, zet: Zet, na: Staat, gebeurd: Gebeurtenis[], d: Record<string, Deelname>, verslag: Verslag): void {
  const g = voor.generatie;
  const mij = d[zet.speler]!;
  if (zet.soort !== "antwoord") mij.zetten[zet.soort] = (mij.zetten[zet.soort] ?? 0) + 1;
  const [f, fNa] = [voor.families[zet.speler]!, na.families[zet.speler]!];
  if (zet.soort === "koop-kaart" || zet.soort === "prowess") mij.gekocht.push([g, zet.kaart, zet.soort === "prowess" ? 0 : Math.max(0, f.geld - fNa.geld)]);
  if (zet.soort === "koop-af") mij.afgekocht.push([g, zet.kaart]);
  if (zet.soort === "koop-techniek") mij.techniek.push([g, zet.techniek]);
  if (zet.soort === "p-tegel") mij.tegelacties.push([g, zet.tegel]);
  if (zet.soort === "missie-rechts") {
    const v = motor.inhoud.missies.find((m) => m.id === voor.missie.id)!.versnellers[zet.versneller]!;
    mij.versnellers.push([g, v.naam, v.prijs]);
  }
  for (const e of gebeurd) {
    const m = e.soort === "invloedskaart" && e.speler ? /^(.+) speelt ([^:]+):/.exec(e.tekst) : null;
    if (m) d[e.speler!]!.invloedskaarten.push([g, m[2]!]);
  }
  if (zet.soort === "invloedskaart" && zet.gebruik === "middel") mij.zetten["kaart als middel"] = (mij.zetten["kaart als middel"] ?? 0) + 1;
  for (const x of na.generatieschip.slice(voor.generatieschip.length)) verslag.schip.push([g, x.deel, x.familie]);
  for (const t of na.tegels) {
    if (!voor.tegels.some((x) => x.id === t.id)) verslag.bord.push([g, t.id, motor.inhoud.tegels.get(t.id)!.level, t.koper ?? null]);
    if (t.koper && !voor.tegels.some((x) => x.id === t.id && x.koper)) d[t.koper]!.tegels.push([g, t.id]);
  }

  // VP: de gebeurtenissen noemen het aantal; wat overblijft komt bij "anders".
  for (const id of voor.beurtvolgorde.length ? voor.beurtvolgorde : Object.keys(d)) {
    let erbij = na.families[id]!.vp - voor.families[id]!.vp;
    if (erbij === 0) continue;
    const bij = d[id]!.bronnen;
    for (const e of gebeurd) {
      if (e.speler !== id || erbij === 0) continue;
      const vp = /(\d+) VP/.exec(e.tekst);
      const bron = vp && Number(vp[1]) > 0 ? vpBron(e) : null;
      if (!bron) continue;
      const n = Math.min(erbij, Number(vp![1]));
      bij[bron] = (bij[bron] ?? 0) + n;
      erbij -= n;
    }
    if (erbij !== 0) {
      bij.anders = (bij.anders ?? 0) + erbij;
      verslag.waarschuwingen.push(`VP zonder bron: ${erbij} (${gebeurd.map((e) => e.soort).join(",").slice(-80)})`);
    }
  }
  for (const e of gebeurd) {
    if (e.soort === "gevecht") verslag.gevechten += 1;
    if (e.soort === "open-effect") verslag.waarschuwingen.push(e.tekst);
    if (e.soort === "noodprotocol") {
      const tekort = Number(/: (\d+) geld tekort/.exec(e.tekst)![1]);
      verslag.kolonie.push({ g, pot: 0, nood: tekort >= HUISTEKORT ? "huis" : "tegels", tekort, tegels: na.tegels.length, onder: 0, levels: 0 });
    }
    if (e.soort === "onderhoud") verslag.kolonie.push({ g, pot: na.pot, nood: null, tekort: 0, tegels: na.tegels.length, onder: 0, levels: 0 });
  }
  const klaar = na.generatie > g || na.fase === "einde";
  if (na.biedingenOpen && na.generatie === g) for (const x of verslag.spelers) x.biedingen = na.families[x.id]!.biedingen.map((b) => [b.factie, b.munt]);
  if (klaar) {
    const levels = na.tegels.map((t) => motor.inhoud.tegels.get(t.id)!.level + (t.verschoven ?? 0));
    verslag.bezetting.push([1, 2, 3, 4].map((l) => levels.filter((x) => x === l).length));
    const k = verslag.kolonie.at(-1);
    if (k?.g === g) Object.assign(k, { onder: na.tegels.filter((t) => !t.actief).length, tegels: na.tegels.length });
    for (const x of verslag.spelers) {
      const y = na.families[x.id]!;
      for (const { id: factie } of motor.inhoud.facties) {
        const bod = x.biedingen!.filter(([f]) => f === factie).reduce((n, [, munt]) => n + munt, 0);
        x.facties.push({ g, factie, bod, plaats: (na.rangorde[factie] ?? []).indexOf(x.id) + 1 });
      }
      x.biedingen = [];
      x.volgorde.push(voor.beurtvolgorde.indexOf(x.id) + 1);
      x.perGeneratie.push({ vp: y.vp, spoorVp: spoorVp(y), ...y.sporen, geld: y.geld, materialen: y.materialen, techniek: y.techniek.length, schepen: na.vloten.filter((v) => v.eigenaar === x.id).reduce((n, v) => n + v.schepen.length, 0), bezet: na.grid.filter((v) => v.bezetter === x.id).length });
    }
  }
}
