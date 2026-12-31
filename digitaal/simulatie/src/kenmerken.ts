import { barometerdrempel, vpOpPositie } from "../../motor/src/biedfase.ts";
import { laagVan, reach, vlootlimiet } from "../../motor/src/grid.ts";
import { bouwbareDelen } from "../../motor/src/generatieschip.ts";
import type { Inhoud } from "../../motor/src/inhoud.ts";
import { SPOREN, type Baat } from "../../motor/src/opbrengst.ts";
import type { Familie, Staat } from "../../motor/src/staat.ts";
import { tegelplekken } from "../../motor/src/aanschaf.ts";
import { GENERATIES, RACEDOEL, Tafel, TOP } from "../../motor/src/tafel.ts";
import { subactierecht } from "../../motor/src/techniek.ts";

const INKOMEN = [0, 1, 2, 4, 6, 9, 12, 14, 16, 18];
const STAPPEN = ["facties", "deep-space", "inkomen", "onderhoud", "aanschaf", "pot-bouwt", "schipbouw", "missie", "generatie-einde"] as const;
const ACTIES = ["corporatiekaart", "technological-prowess", "deep-space-integratie", "europa-verenigd", "verkenningsmissie-1", "verkenningsmissie-2", "reparatie", "versnelde-bouw", "gerichte-brownout", "herstructurering"];

export const spoorVp = (f: Familie): number =>
  SPOREN.reduce((n, sp) => n + (f.sporen[sp] >= TOP[sp] ? 4 : f.sporen[sp] >= 8 ? 3 : f.sporen[sp] >= 6 ? 2 : f.sporen[sp] >= 4 ? 1 : 0), 0);

/** Ruwe geldwaarde van een opbrengst, volgens de tabel in §3; een spoorstap telt als 5. */
export function geldwaarde(baten: Baat[]): number {
  const prijs: Record<string, number> = { geld: 1, materialen: 2, invloed: 3, P: 9, legitimiteit: 4, invloedskaarten: 3, token: 5, keuzetoken: 5.5, schip: 4 };
  return baten.reduce((n, b) => n + (prijs[b.soort] ?? 0) * ("aantal" in b ? b.aantal : 1), 0);
}

/** Wat elke familie op het grid in stap 4 gaat krijgen als er niets meer verandert; `geld` is de waarde van een onderste balk die nog open is. */
export interface Gridstand { vp: number; geld: number; dok: number; laag2: number; laag3: number; vast: number; bedreigd: number; bonus: number }
export function gridstand(s: Staat, inhoud: Inhoud): Record<string, Gridstand> {
  const uit: Record<string, Gridstand> = {};
  for (const id of s.beurtvolgorde) uit[id] = { vp: 0, geld: 0, dok: 0, laag2: 0, laag3: 0, vast: 0, bedreigd: 0, bonus: 0 };
  s.grid.forEach((vak, i) => {
    const kaart = vak.kaart ? inhoud.hemellichamen.get(vak.kaart)! : null;
    if (kaart?.soort !== "hemellichaam") return;
    const laag = laagVan(i);
    const hier = s.vloten.filter((v) => v.vak === i);
    if (laag === 1) {
      for (const id of new Set(hier.map((v) => v.eigenaar))) if (id && uit[id]) uit[id].dok += 1;
      return;
    }
    if (hier.some((v) => !v.eigenaar)) return;
    const claimer = hier[0]?.eigenaar ?? vak.bezetter;
    if (!claimer || !uit[claimer]) return;
    const g = uit[claimer]!;
    const nieuw = vak.bezetter !== claimer;
    if (hier.length > 0) {
      if (kaart.balk && !vak.balkOp) g.geld += 4;
      // Bonussen die je nog kunt activeren (§11); de beste telt.
      g.bonus += Math.max(0, ...kaart.keuzes.map((k, j) => (vak.gebruikt.includes(j) ? 0 : k.fiche ? 4 * k.fiche : geldwaarde(k.baten))));
    }
    g.vp += nieuw ? (vak.ingenomen.includes(claimer) ? 0 : kaart.vp) : kaart.vpBezit;
    if (nieuw && vak.verkend === claimer) g.vp += 1;
    g[laag === 2 ? "laag2" : "laag3"] += 1;
    if (vak.bezetter === claimer) g.vast += kaart.vpBezit;
    if (hier.length === 0 && !vak.werk) g.bedreigd += 1;
  });
  return uit;
}

/** Zet de stand om in getallen, gezien vanuit één familie en alleen met wat zij mag weten. */
export class Kenmerken {
  readonly namen: string[] = [];
  readonly #inhoud: Inhoud;
  readonly #plek = new Map<string, number>();
  #uit = new Float32Array(0);
  #leert = true;

  constructor(inhoud: Inhoud) {
    this.#inhoud = inhoud;
  }

  get aantal() { return this.namen.length; }

  #zet(naam: string, waarde: number): void {
    let i = this.#plek.get(naam);
    if (i === undefined) {
      if (!this.#leert) return;
      this.#plek.set(naam, (i = this.namen.length));
      this.namen.push(naam);
      return;
    }
    if (i < this.#uit.length) this.#uit[i] = waarde;
  }

  /** Legt de volgorde vast: eerst alle namen die er kunnen zijn. */
  vastleggen(namen: string[]): void {
    this.namen.splice(0, this.namen.length, ...namen);
    this.#plek.clear();
    namen.forEach((n, i) => this.#plek.set(n, i));
    this.#leert = false;
  }

  /** Alle namen, uit een voorbeeldstand en de lijsten in data/. */
  verzamel(voorbeeld: Staat): string[] {
    this.#leert = true;
    this.lees(voorbeeld, voorbeeld.beurtvolgorde[0]!);
    const i = this.#inhoud;
    for (const t of i.techniek.values()) if (t.soort !== "fiche") this.#zet(`techniek:${t.id}`, 0);
    for (const k of i.ontwikkelingskaarten.keys()) this.#zet(`kaart:${k}`, 0);
    for (const k of i.invloedskaarten.keys()) this.#zet(`ik:${k}`, 0);
    for (const m of i.missies) this.#zet(`missie:${m.id}`, 0);
    for (let w = 1; w <= 11; w++) for (let v = 0; v < 3; v++) this.#zet(`wet:WK-${String(w).padStart(2, "0")}:${v}`, 0);
    for (const b of ["aanschaf", "bod", "gridactie", "invloedskaart", "schip"]) { this.#zet(`bonus:${b}`, 0); this.#zet(`straks:${b}`, 0); }
    for (const w of ["koeriersdienst", "vashti-fabriek", "tinkerwerkplaats"]) this.#zet(`werkplaats:${w}`, 0);
    return [...this.namen];
  }

  /** `klaar`: doe alsof de beurt al voorbij is. */
  lees(s: Staat, wie: string, klaar = false): Float32Array {
    const uit = (this.#uit = new Float32Array(this.namen.length));
    const z = (n: string, w: number) => this.#zet(n, w);
    const tafel = new Tafel(s, this.#inhoud);
    const n = s.beurtvolgorde.length;
    const status = s.fase === "statusfase";
    const over = new Set(s.stappen.map((x) => x.doe));
    const nog = (stap: (typeof STAPPEN)[number]) => !status || over.has(stap);
    const f = s.families[wie]!;
    const beurt = s.beurt?.speler === wie && !klaar ? s.beurt : null;

    z("een", 1);
    for (let g = 1; g <= GENERATIES.hooguit; g++) z(`gen${g}`, s.generatie === g ? 1 : 0);
    for (let k = 3; k <= 5; k++) z(`n${k}`, n === k ? 1 : 0);
    z("ronde", status ? 1 : s.ronde / 5);
    z("status", status ? 1 : 0);
    z("voor", s.fase === "voorbereiding" ? 1 : 0);
    // De race: staat iemand op 40 VP, dan is dit vanaf generatie 4 de laatste (§2).
    const top = Math.max(...s.beurtvolgorde.map((id) => s.families[id]!.vp));
    const laat = s.generatie >= GENERATIES.minstens;
    z("race", Math.min(1, top / RACEDOEL));
    z("laatste", s.generatie >= GENERATIES.hooguit || (laat && top >= RACEDOEL) ? 1 : 0);
    for (const d of [5, 10, 15, 20]) z(`bijna:${d}`, laat && top >= RACEDOEL - d ? 1 : 0);
    for (const stap of STAPPEN) z(`nog:${stap}`, nog(stap) ? 1 : 0);
    // Hoeveel beurten heeft deze familie nog in deze biedfase?
    const mijnBeurten = s.stappen.filter((x) => x.doe === "beurt" && x.speler === wie).length;
    z("beurten", status ? 0 : (Math.max(0, 5 - Math.max(1, s.ronde)) + mijnBeurten) / 5);
    z("hoofd", beurt ? beurt.hoofdacties : 0);
    z("grid", beurt ? Math.min(2, beurt.gridacties) : 0);
    z("volgorde", s.beurtvolgorde.indexOf(wie) / (n - 1));

    // De kolonie.
    const levels = tafel.actieveLevels();
    const vasteP = Object.values(s.families).reduce((som, x) => som + x.vasteP, 0);
    const schuld = Math.max(0, 5 + (s.populatieGratis ? 0 : vasteP) + levels - s.onderhoudsverlaging);
    const komt = s.tijdlijn.reduce((som, x) => som + (this.#inhoud.events.get(x.kaart)?.waarde.geld ?? 0), 0); // een wet heeft geen waarde
    const tekort = nog("onderhoud") ? schuld - s.pot - komt : 0;
    z("pot", s.pot / 20);
    z("tekort", Math.max(0, tekort) / 10);
    z("overschot", Math.max(0, -tekort) / 20);
    z("noodtoestand", s.noodtoestand ? 1 : 0);
    z("noodtekort", s.noodtoestand && tekort >= levels ? 1 : 0);
    z("ondergelopen", s.tegels.filter((t) => !t.actief).length / 5);
    z("levels", levels / 20);
    z("tegels", s.tegels.length / 15);
    z("potMaterialen", s.potMaterialen / 10);
    // Tegels: wat er per level nog bij kan, en wat deze familie nu zou kunnen kopen.
    const perLevel = [1, 2, 3, 4].map((level) => s.tegels.filter((t) => tafel.tegel(t.id).level === level).length);
    tegelplekken(n).forEach((plekken, i) => z(`plekvrij${i + 1}`, Math.max(0, plekken - perLevel[i]!) / 4));
    for (const level of [1, 2, 3, 4]) {
      const mag = s.aanbod.filter((id) => tafel.tegel(id).level === level && tafel.tekort(wie, tafel.tegel(id).voorwaarde) === null);
      const vrij = perLevel[level - 1]! < tegelplekken(n)[level - 1]! && mag.length > 0;
      z(`tegelmag${level}`, vrij ? 1 : 0);
      z(`tegelkan${level}`, vrij && mag.some((id) => f.geld >= tafel.tegel(id).aanschafGeld && f.materialen >= tafel.tegel(id).aanschafMaterialen) ? 1 : 0);
    }
    z("eigenTegels", s.tegels.filter((t) => t.koper === wie).length / 3);
    z("schipdelen", s.generatieschip.length / 8);
    for (const sp of SPOREN) z(`schip:${sp}`, s.generatieschip.some((x) => x.familie === wie && this.#inhoud.generatieschip.get(x.deel)!.spoor === sp) ? 1 : 0);
    z("schipkan", bouwbareDelen(tafel, wie).length / 4);

    // Eigen middelen.
    z("geld", f.geld / 20);
    z("geld5", Math.min(f.geld, 5) / 5);
    z("geld12", Math.min(f.geld, 12) / 12);
    z("materialen", f.materialen / 5);
    z("mat3", Math.min(f.materialen, 3) / 3);
    z("invloed", f.invloed / 5);
    z("legitimiteit", f.legitimiteit / 3);
    z("P", f.P / 2);
    z("vasteP", f.vasteP - 2);
    z("latereP", f.latereP);
    z("vp", f.vp / 10);
    z("vpPolitiek", f.vpPolitiek / 10);
    const sv = spoorVp(f);
    z("spoorVp", sv / 5);
    z("inkomen", INKOMEN[f.sporen.G]! / 10);
    for (const sp of SPOREN) {
      z(`spoor${sp}`, f.sporen[sp] / 10);
      for (const d of [2, 3, 4, 5, 6, 7, 8, 9, 10]) z(`spoor${sp}>=${d}`, f.sporen[sp] >= d ? 1 : 0);
    }
    const r = reach(tafel, wie);
    z("reach2", r >= 2 ? 1 : 0);
    z("reach3", r >= 3 ? 1 : 0);
    z("vlootlimiet", vlootlimiet(tafel, wie) / 3);
    const sub = subactierecht(f.sporen.T).aantal - f.subacties;
    z("subacties", Math.max(0, sub));
    z("ruil", f.ruilacties === 0 ? 1 : 0);
    z("bord", f.gebruikt.length === 0 ? 1 : 0);
    for (const b of this.#inhoud.families) z(`huis:${b.id}`, b.id === wie ? 1 : 0);
    z("invloedskaarten", f.invloedskaarten.length / 5);
    for (const k of f.invloedskaarten) z(`ik:${k}`, 1);
    for (const a of ACTIES) z(`actie:${a}`, f.acties.includes(a) ? 1 : 0);
    for (const { id } of this.#inhoud.facties) z(`ability:${id}`, f.abilities.includes(id) ? 1 : 0);
    for (const t of f.techniek) z(`techniek:${t}`, 1);
    z("technieken", f.techniek.length / 3);
    for (const k of f.kaarten) if (!f.getapt.includes(k)) z(`kaart:${k}`, 1);
    z("intrekkers", f.bezoek.filter((b) => b.loge).length);
    z("bezoekwacht", f.bezoek.filter((b) => b.wacht).length);
    z("reserveringen", f.reserveringen.length);
    for (const b of f.bonussen) z(`bonus:${b}`, 1);
    for (const b of f.straks) z(`straks:${b}`, 1);
    z("aanschafExtra", f.extraAanschaf);
    z("versnellers", f.versnellers);
    z("speculatie", f.speculatie / 3);
    z("onderonsje", f.onderonsje ? 1 : 0);
    // Bestaat pas met de spooropbouw (PR 100).
    z("tegelkorting", ((f as { tegelkorting?: number }).tegelkorting ?? 0) / 2);
    z("verkenning", f.verkenning.length);
    z("verkenningVp", f.verkenning.reduce((som, k) => som + this.#inhoud.hemellichamen.get(k.kaart)!.vp + (k.vp ? 1 : 0), 0) / 3);

    // Biedingen: de eigen per factie, van anderen alleen hoeveel geld.
    const geboden = (x: Familie) => x.biedingen.reduce((som, b) => som + b.munt, 0);
    const openstaand = nog("facties");
    for (const { id } of this.#inhoud.facties) {
      const bod = openstaand ? f.biedingen.filter((b) => b.factie === id).reduce((som, b) => som + b.munt, 0) : 0;
      z(`bod:${id}`, bod / 5);
      for (const d of [1, 3, 5, 6, 8, 10]) z(`bod:${id}>=${d}`, bod >= d ? 1 : 0);
      z(`open:${id}`, openstaand ? Math.max(0, ...s.beurtvolgorde.filter((x) => x !== wie).map((x) => s.families[x]!.biedingen.filter((b) => b.open && b.factie === id).reduce((som, b) => som + b.munt, 0))) / 5 : 0);
      z(`livia:${id}`, s.opBord.some((p) => p.plek === id && p.kaart === "OK-livia-castellane") ? 1 : 0);
    }

    // Missie.
    const vakjes = s.missie.links.reduce((som, x, i) => som + (x === wie ? vpOpPositie(tafel, i) : 0), 0);
    const mijn = s.missie.links.filter((x) => x === wie).length;
    const vol = s.missie.barometer / barometerdrempel(tafel);
    z("missieVp", nog("missie") ? vakjes / 3 : 0);
    z("missieVakken", nog("missie") ? mijn : 0);
    z("missieBonus", nog("missie") && vol >= 1 ? mijn : 0);
    z("barometer", nog("missie") ? Math.min(1, vol) : 0);
    z("missieVrij", status ? 0 : (n - 1 - s.missie.links.length) / 4);
    z(`missie:${s.missie.id}`, status ? 0 : 1);
    for (const w of s.wetten.aangenomen) z(`wet:${w.wet}:${w.variant}`, 1);

    // Deep Space.
    const grid = gridstand(s, this.#inhoud);
    const g = grid[wie]!;
    const claimt = nog("deep-space");
    z("claimVp", claimt ? g.vp / 3 : 0);
    z("claimGeld", claimt ? g.geld / 10 : 0);
    z("claimDok", g.dok);
    z("bonusOpen", g.bonus / 10);
    z("laag2", g.laag2 / 2);
    z("laag3", g.laag3);
    z("vast", g.vast / 3);
    z("bedreigd", g.bedreigd / 2);
    const vloten = s.vloten.filter((v) => v.eigenaar === wie);
    const schepen = vloten.flatMap((v) => v.schepen);
    z("vloten", vloten.length / 3);
    z("schepen", schepen.length / 5);
    z("aanval", schepen.reduce((som, x) => som + x.aanval, 0) / 8);
    z("verdediging", schepen.reduce((som, x) => som + x.verdediging - x.schade, 0) / 8);
    z("schepenDok", vloten.filter((v) => v.vak !== null && v.vak < 3).length / 2);
    z("schepenBasis", vloten.filter((v) => v.vak === null).length / 2);
    z("vloten2", vloten.filter((v) => v.vak !== null && laagVan(v.vak) === 2).length / 2);
    z("vloten3", vloten.filter((v) => v.vak !== null && laagVan(v.vak) === 3).length);
    z("werf", f.werf.length / 3);
    z("fiches", (f.fiches.length + schepen.filter((x) => x.fiche).length) / 3);
    z("werken", s.grid.filter((v) => v.werk && v.bezetter === wie).length);
    z("eigenWerkplaats", s.werkplaatsen.filter((w) => w.eigenaar === wie).length);
    for (const w of s.werkplaatsen) if (w.eigenaar === wie) z(`werkplaats:${w.soort}`, 1);

    // Incentives: wat ligt er van mij, en wat kan ik innen?
    z("incentiveEigen", s.incentives.filter((x) => x.eigenaar === wie).length);
    z("incentiveKans", s.incentives.filter((x) => x.deelnemers.includes(wie)).length / 3);

    // De anderen, met alleen openbare gegevens.
    const anderen = s.beurtvolgorde.filter((x) => x !== wie).map((x) => s.families[x]!);
    const deel = (naam: string, schaal: number, waarde: (x: Familie) => number) => {
      const w = anderen.map(waarde);
      z(`gem:${naam}`, w.reduce((a, b) => a + b, 0) / w.length / schaal);
      z(`max:${naam}`, Math.max(...w) / schaal);
    };
    deel("vp", 10, (x) => x.vp);
    deel("spoorVp", 5, spoorVp);
    deel("geld", 20, (x) => x.geld);
    deel("materialen", 5, (x) => x.materialen);
    deel("invloed", 5, (x) => x.invloed);
    deel("P", 2, (x) => x.P);
    deel("inkomen", 10, (x) => INKOMEN[x.sporen.G]!);
    deel("bod", 10, (x) => (openstaand ? geboden(x) : 0));
    deel("I", 10, (x) => x.sporen.I);
    deel("T", 10, (x) => x.sporen.T);
    deel("D", 10, (x) => x.sporen.D);
    deel("legitimiteit", 3, (x) => x.legitimiteit);
    deel("techniek", 3, (x) => x.techniek.length);
    deel("claimVp", 3, (x) => (claimt ? grid[x.id]!.vp : 0));
    deel("vast", 3, (x) => grid[x.id]!.vast);
    deel("missieVp", 3, (x) => (nog("missie") ? s.missie.links.reduce((som, y, i) => som + (y === x.id ? vpOpPositie(tafel, i) : 0), 0) : 0));
    deel("aanval", 8, (x) => s.vloten.filter((v) => v.eigenaar === x.id).reduce((som, v) => som + v.schepen.reduce((a, b) => a + b.aanval, 0), 0));
    return uit;
  }
}
