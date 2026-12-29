import { isSafeHaven, laagVan } from "./grid.ts";
import type { Handelswaar, Handelszet, Schip, StapVan, Vloot, Afhandeling } from "./staat.ts";
import type { Tafel } from "./tafel.ts";
import { VERDEDIGINGSWERK } from "./techniek.ts";

const NIET = "niet";
const AKKOORD = "akkoord";
const GELDSOORTEN = ["geld", "materialen", "invloed"] as const;
type Geldsoort = (typeof GELDSOORTEN)[number];
const STUKSOORTEN = ["fiche", "schip", "kaart", "invloedskaart"] as const;
type Stuksoort = (typeof STUKSOORTEN)[number];
const MEERVOUD: Record<Stuksoort, string> = { fiche: "technologiefiches", schip: "schepen", kaart: "gekochte ontwikkelingskaarten", invloedskaart: "invloedskaarten" };

/** `eenheden`: hooguit zoveel per kant, uit deze soorten. `stuk`: 1 tegen 1. */
export interface Havenruil {
  eenheden: number;
  uit: readonly Geldsoort[];
  stuk?: Stuksoort;
}
/** Wat er op elke Safe Haven te ruilen is, letterlijk uit `data/` (§11, Vrijplaats voor handel). */
const RUIL: Record<string, Havenruil> = {
  "Geld en materialen, in elke verhouding, tot 3 eenheden per kant": { eenheden: 3, uit: ["geld", "materialen"] },
  "Geld, materialen en losse invloed, tot 3 eenheden per kant": { eenheden: 3, uit: GELDSOORTEN },
  "Technologiefiches 1 tegen 1, zonder bijbetaling voor het levelverschil": { eenheden: 0, uit: [], stuk: "fiche" },
  "Technologiefiches 1 tegen 1, plus bij dezelfde ruil tot 3 geld bijbetalen": { eenheden: 3, uit: ["geld"], stuk: "fiche" },
  "Invloedskaarten 1 tegen 1": { eenheden: 0, uit: [], stuk: "invloedskaart" },
  "Schepen 1 tegen 1 tussen vloten hier (zonder tech; schade gaat mee)": { eenheden: 0, uit: [], stuk: "schip" },
  "Gekochte ontwikkelingskaarten 1 tegen 1 (geen personen met een schip)": { eenheden: 0, uit: [], stuk: "kaart" },
};
/** Wat je hier mag ruilen; null buiten een Safe Haven, of als de motor de tekst niet kent. */
export const havenruil = (tafel: Tafel, vak: number): Havenruil | null =>
  isSafeHaven(tafel, vak) ? (RUIL[tafel.inhoud.hemellichamen.get(tafel.staat.grid[vak]!.kaart!)!.ruil] ?? null) : null;
/** Wat allebei de families per ruil aan de pot betalen. */
export const haventol = (vak: number): number => laagVan(vak);

const vlotenHier = (tafel: Tafel, speler: string, vak: number): Vloot[] => tafel.staat.vloten.filter((v) => v.eigenaar === speler && v.vak === vak);
const schepenHier = (tafel: Tafel, speler: string, vak: number): Schip[] => vlotenHier(tafel, speler, vak).flatMap((v) => v.schepen);
/** De andere families met een vloot op dit vakje. */
export const handelaars = (tafel: Tafel, speler: string, vak: number): string[] =>
  vlotenHier(tafel, speler, vak).length === 0 ? [] : tafel.staat.beurtvolgorde.filter((id) => id !== speler && vlotenHier(tafel, id, vak).length > 0);

/** Een invloedskaart die klaarligt voor je volgende actie, ruil je niet. */
const losseKaarten = (tafel: Tafel, speler: string): string[] => {
  const hand = [...tafel.familie(speler).invloedskaarten];
  if (tafel.staat.beurt?.speler === speler) for (const { kaart } of tafel.staat.beurt.klaar) hand.splice(hand.indexOf(kaart), 1);
  return hand;
};
/** Een verdedigingswerk ligt op dezelfde plek, maar is geen technologiefiche (§11). */
const isTechfiche = (fiche: string | null): fiche is string => fiche !== null && fiche !== VERDEDIGINGSWERK;
/** Alles van deze soort wat deze familie hier kan ruilen; bij fiches eerst de schepen, dan het familiebord. */
export function ruilbaar(tafel: Tafel, speler: string, vak: number, soort: Stuksoort): string[] {
  const familie = tafel.familie(speler);
  if (soort === "fiche") return [...schepenHier(tafel, speler, vak).filter((x) => isTechfiche(x.fiche)).map((x) => x.id), ...bordfiches(tafel, speler)];
  if (soort === "schip") return schepenHier(tafel, speler, vak).filter((x) => !x.fiche && !x.drone).map((x) => x.id);
  if (soort === "kaart") return familie.kaarten.filter((id) => !heeftSchip(tafel, id));
  return [...new Set(losseKaarten(tafel, speler))];
}
const bordfiches = (tafel: Tafel, speler: string) => [...new Set(tafel.familie(speler).fiches.filter(isTechfiche))];
/** Dit fiche ligt op een familiebord; anders is de waarde het ID van een schip. */
const opBord = (tafel: Tafel, fiche: string | undefined) => fiche !== undefined && tafel.inhoud.techniek.has(fiche);
/** Wat de ander in de hand of gesloten op het familiebord heeft, ken je niet. Die biedt dan zelf iets terug. */
export function biedtTerug(tafel: Tafel, { invloedskaart, fiche }: Handelswaar): "invloedskaart" | "fiche" | null {
  return invloedskaart !== undefined ? "invloedskaart" : opBord(tafel, fiche) ? "fiche" : null;
}
const heeftSchip = (tafel: Tafel, kaart: string) => /\bSchip: /.test(tafel.kaart(kaart).effecttekst);

const eenheden = (waar: Handelswaar) => GELDSOORTEN.reduce((n, s) => n + (waar[s] ?? 0), 0);
const isLeeg = (waar: Handelswaar) => eenheden(waar) === 0 && STUKSOORTEN.every((s) => waar[s] === undefined);

export function weigerHandel(tafel: Tafel, zet: Handelszet): string | null {
  const { speler, met, vak, geef, krijg } = zet;
  const ruil = havenruil(tafel, vak);
  if (!ruil) return "Ruilen met een andere familie kan alleen op een Safe Haven";
  if (!handelaars(tafel, speler, vak).includes(met)) return "Jullie hebben hier niet allebei een vloot";
  if (tafel.staat.beurt!.handel) return "Je doet hooguit één bod per beurt, ook als het is geweigerd";
  for (const waar of [geef, krijg]) {
    for (const [soort, n] of Object.entries(waar)) {
      if (n === undefined) continue;
      if ((GELDSOORTEN as readonly string[]).includes(soort)) {
        if (!Number.isInteger(n) || (n as number) < 0) return "Dit is geen geldige ruil";
        if ((n as number) > 0 && !ruil.uit.includes(soort as Geldsoort)) return "Dit ruilen mag hier niet";
      } else if (soort !== ruil.stuk) return "Dit ruilen mag hier niet";
    }
    if (eenheden(waar) > ruil.eenheden) return `Je ruilt hier hooguit ${ruil.eenheden} eenheden per kant`;
  }
  const tol = haventol(vak);
  for (const [id, waar] of [[speler, geef], [met, krijg]] as const) {
    const familie = tafel.familie(id);
    const wie = id === speler ? "Je hebt" : `${tafel.huis(id)} heeft`;
    if (familie.geld < (waar.geld ?? 0) + tol) return `${wie} niet genoeg geld: ${waar.geld ? `${waar.geld} voor de ruil en ` : ""}${tol} voor de pot`;
    if (familie.materialen < (waar.materialen ?? 0)) return `${wie} niet genoeg materialen`;
    if (familie.invloed < (waar.invloed ?? 0)) return `${wie} niet genoeg losse invloed`;
  }
  if (!ruil.stuk) return isLeeg(geef) || isLeeg(krijg) ? "Jullie geven allebei iets" : null;
  const { stuk } = ruil;
  const terug = stuk === "invloedskaart" ? stuk : biedtTerug(tafel, geef);
  if (terug) {
    if (geef[terug] === undefined || krijg[terug] !== undefined) return "Kies wat jij geeft; de ander kiest zelf wat je terugkrijgt";
    if (!ruilbaar(tafel, speler, vak, terug).includes(geef[terug])) return "Dat kun je nu niet ruilen";
    if (terug === "invloedskaart") return tafel.familie(met).invloedskaarten.length === 0 ? `${tafel.huis(met)} heeft geen invloedskaart` : null;
    // Wat er gesloten op het familiebord ligt, mag deze reden niet verraden; daarom telt hier ook een verdedigingswerk mee.
    return tafel.familie(met).fiches.length === 0 ? `${tafel.huis(met)} heeft geen technologiefiche op het familiebord` : null;
  }
  if (opBord(tafel, krijg.fiche)) return "Een fiche gaat van schip naar schip, of van familiebord naar familiebord";
  for (const [id, waar] of [[speler, geef], [met, krijg]] as const) {
    const wat = waar[stuk];
    if (wat === undefined) return `Je ruilt hier ${MEERVOUD[stuk]} 1 tegen 1`;
    if (!ruilbaar(tafel, id, vak, stuk).includes(wat)) {
      if (stuk === "kaart" && tafel.familie(id).kaarten.includes(wat)) return "Een persoon met een schip ruil je niet";
      if (stuk === "schip") return schepenHier(tafel, id, vak).some((x) => x.id === wat) ? "Een schip met een fiche of een drone ruil je niet" : "Dit schip ligt hier niet";
      return `${tafel.huis(id)} heeft dit niet`;
    }
  }
  return null;
}

/** Eenvoudige voorstellen. Gemengde ruilen stelt het scherm zelf samen; de motor keurt ze. */
export function handelsvoorstellen(tafel: Tafel, speler: string): Handelszet[] {
  const vakken = [...new Set(tafel.staat.vloten.filter((v) => v.eigenaar === speler && v.vak !== null).map((v) => v.vak!))];
  return vakken.flatMap((vak) => {
    const ruil = havenruil(tafel, vak);
    if (!ruil) return [];
    return handelaars(tafel, speler, vak).flatMap((met) => {
      const zet = (geef: Handelswaar, krijg: Handelswaar): Handelszet => ({ soort: "handel", speler, vak, met, geef, krijg });
      const { stuk } = ruil;
      if (stuk === "invloedskaart") return ruilbaar(tafel, speler, vak, stuk).map((kaart) => zet({ invloedskaart: kaart }, {}));
      if (stuk) {
        const jouw = ruilbaar(tafel, met, vak, stuk).filter((x) => stuk !== "fiche" || !opBord(tafel, x));
        return ruilbaar(tafel, speler, vak, stuk).flatMap((mijn) => (stuk === "fiche" && opBord(tafel, mijn) ? [zet({ fiche: mijn }, {})] : jouw.map((x) => zet({ [stuk]: mijn }, { [stuk]: x }))));
      }
      const aantallen = Array.from({ length: ruil.eenheden }, (_, i) => i + 1);
      return ruil.uit.flatMap((a) => ruil.uit.filter((b) => b !== a).flatMap((b) => aantallen.flatMap((n) => aantallen.map((m) => zet({ [a]: n }, { [b]: m })))));
    });
  });
}

const WOORD: Record<Geldsoort, [string, string]> = { geld: ["geld", "geld"], materialen: ["materiaal", "materialen"], invloed: ["losse invloed", "losse invloed"] };
/** Een invloedskaart heeft geen eigen naam; de twee effecten samen zeggen welke het is. */
function kaartnaam(tafel: Tafel, id: string): string {
  const { bord, grid } = tafel.inhoud.invloedskaarten.get(id)!;
  return `${tafel.inhoud.invloedseffecten.get(bord)!.naam} / ${tafel.inhoud.invloedseffecten.get(grid)!.naam}`;
}
/** "2 geld en 1 materiaal". */
export function waartekst(tafel: Tafel, waar: Handelswaar): string {
  const fiche = waar.fiche === undefined || opBord(tafel, waar.fiche) ? waar.fiche : tafel.staat.vloten.flatMap((v) => v.schepen).find((x) => x.id === waar.fiche)!.fiche!;
  const schip = waar.schip === undefined ? undefined : tafel.staat.vloten.flatMap((v) => v.schepen).find((x) => x.id === waar.schip);
  return [
    ...(fiche ? [`het technologiefiche ${tafel.inhoud.techniek.get(fiche)!.tekst.split(" Eenmalig")[0]!}`] : []),
    ...(schip ? [`een schip ${schip.aanval}-${schip.verdediging}${schip.schade > 0 ? ` met ${schip.schade} schade` : ""}`] : []),
    ...(waar.kaart ? [tafel.kaart(waar.kaart).naam] : []),
    ...(waar.invloedskaart ? [`de invloedskaart ${kaartnaam(tafel, waar.invloedskaart)}`] : []),
    ...GELDSOORTEN.filter((s) => waar[s]).map((s) => `${waar[s]} ${WOORD[s][waar[s] === 1 ? 0 : 1]}`),
  ].join(" en ");
}

/** De ander zegt ja of nee, of biedt iets terug. Dan ziet de voorsteller dat bod en beslist die. Aanpassen kan niet meer (§11). */
export const HANDELSTAP: Afhandeling<StapVan<"handel">> = {
  voer(tafel, { zet: { speler, met, geef, krijg, vak } }) {
    tafel.staat.beurt!.handel = true;
    const tol = `Jullie betalen allebei ook ${haventol(vak)} geld aan de pot`;
    const terug = biedtTerug(tafel, geef);
    if (terug && krijg[terug] === undefined) {
      const opties = terug === "fiche" ? bordfiches(tafel, met) : [...new Set(tafel.familie(met).invloedskaarten)];
      const extra = isLeeg(krijg) ? "" : ` De ruil vraagt van jou ook ${waartekst(tafel, krijg)}.`;
      return { speler: met, tekst: `${tafel.huis(speler)} biedt ${waartekst(tafel, geef)}. Wat geef je terug?${extra} ${tol}`, opties: [...opties, NIET], geheim: true };
    }
    if (terug) return { speler, tekst: `${tafel.huis(met)} geeft ${waartekst(tafel, krijg)} voor ${waartekst(tafel, geef)}. Ga je akkoord? ${tol}`, opties: [AKKOORD, NIET] };
    return { speler: met, tekst: `${tafel.huis(speler)} geeft ${waartekst(tafel, geef)} voor ${waartekst(tafel, krijg)}. Ga je akkoord? ${tol}`, opties: [AKKOORD, NIET] };
  },
  antwoord(tafel, { zet }, keuze, wie) {
    const { speler, met, vak, geef, krijg } = zet;
    if (keuze === NIET) return tafel.meld("handel", `${tafel.huis(wie)} gaat niet in op de ruil met ${tafel.huis(wie === met ? speler : met)}`, wie);
    const terug = biedtTerug(tafel, geef);
    if (keuze !== AKKOORD) {
      const bod = { ...krijg, [terug!]: keuze as string };
      tafel.meld("handel", `${tafel.huis(met)} biedt ${waartekst(tafel, bod)} voor ${waartekst(tafel, geef)} van ${tafel.huis(speler)}`, met);
      return tafel.eerst({ doe: "handel", zet: { ...zet, krijg: bod } });
    }
    tafel.meld("handel", `${tafel.huis(speler)} geeft ${waartekst(tafel, geef)} aan ${tafel.huis(met)} voor ${waartekst(tafel, krijg)}; allebei ${haventol(vak)} geld naar de pot`, speler);
    const [een, twee] = [tafel.familie(speler), tafel.familie(met)];
    for (const [van, naar, waar] of [[een, twee, geef], [twee, een, krijg]] as const) {
      van.geld -= haventol(vak);
      tafel.staat.pot += haventol(vak);
      for (const s of GELDSOORTEN) {
        van[s] -= waar[s] ?? 0;
        naar[s] += waar[s] ?? 0;
      }
    }
    if (geef.schip && krijg.schip) return wisselSchepen(tafel, geef.schip, krijg.schip);
    if (geef.fiche && krijg.fiche && !terug) {
      const [mijn, jouw] = [geef.fiche, krijg.fiche].map((id) => tafel.staat.vloten.flatMap((v) => v.schepen).find((x) => x.id === id)!) as [Schip, Schip];
      [mijn.fiche, jouw.fiche] = [jouw.fiche, mijn.fiche];
      return;
    }
    // Eerst alles weg en dan pas erbij, anders verhuist een kaart meteen weer terug.
    const lijsten = [["fiche", "fiches"], ["kaart", "kaarten"], ["invloedskaart", "invloedskaarten"]] as const;
    for (const [soort, lijst] of lijsten) {
      const [mijn, jouw] = [geef[soort], krijg[soort]];
      if (mijn === undefined || jouw === undefined) continue;
      een[lijst].splice(een[lijst].indexOf(mijn), 1);
      twee[lijst].splice(twee[lijst].indexOf(jouw), 1);
      een[lijst].push(jouw);
      twee[lijst].push(mijn);
      const [mijnGetapt, jouwGetapt] = [een.getapt.includes(mijn), twee.getapt.includes(jouw)];
      een.getapt = [...een.getapt.filter((k) => k !== mijn), ...(jouwGetapt ? [jouw] : [])];
      twee.getapt = [...twee.getapt.filter((k) => k !== jouw), ...(mijnGetapt ? [mijn] : [])];
    }
  },
};

function wisselSchepen(tafel: Tafel, a: string, b: string): void {
  const plek = (id: string) => {
    const vloot = tafel.staat.vloten.find((v) => v.schepen.some((x) => x.id === id))!;
    return [vloot, vloot.schepen.findIndex((x) => x.id === id)] as const;
  };
  const [[va, ia], [vb, ib]] = [plek(a), plek(b)];
  [va.schepen[ia], vb.schepen[ib]] = [vb.schepen[ib]!, va.schepen[ia]!];
}
