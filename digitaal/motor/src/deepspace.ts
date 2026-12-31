import {
  bereik, deelIn, DOKRING, isBewaakt, isSafeHaven, kaartOp, laagVan, leegVak, magLos, maakSchip, maakVloot, maximum, MAX_SCHEPEN, noem, omgedraaid, pastOp, reach,
  sluitAan, tegenstanderOp, terugwegen, verwijderVloot, vlotenVan, vlootlimiet, vlootVan, voegSamen, weigerStop, type Plek, type Reishulp,
} from "./grid.ts";
import { vrijeRoute } from "./hemel.ts";
import type { Laagbonus } from "./inhoud.ts";
import { vervul } from "./incentives.ts";
import { kaartmoment, noodsprongen, speelNoodsprong } from "./invloedskaarten.ts";
import { voerNonKaart } from "./lijn.ts";
import { draaiOm, tapbaar, verbruik, wachtend } from "./personages.ts";
import type { Afhandeling, Doorreis, Gevecht, Keuze, Reis, Schip, Speelkeuze, Stap, StapVan, Tussenstop, Vloot } from "./staat.ts";
import { ficheVan, som, VERDEDIGINGSWERK } from "./techniek.ts";
import { HANDLIMIET, type Tafel } from "./tafel.ts";
import { aanvalDoorWet, betaalWet, geldt, wetNaClaim } from "./wetten.ts";

const BASISSNELHEID = 1;
/** Senator Malbrec vraagt materialen voor een ontdekking, Senator Voran geld voor een diepere laag (Bijlage C). */
const ONTDEKTOL = 2;
const VORANTOL = 4;
/** Tol op de Hyperlanes: geld per grens tussen twee lagen (§14). */
const LAAGTOL = 2;
/** De snelheid zonder de bonus van één gridactie (§11). */
export const vlootsnelheid = (tafel: Tafel, { eigenaar, snel = 0 }: Vloot) => BASISSNELHEID + tafel.staat.snelheid + snel + som(tafel, eigenaar, "snelheid");
export const safeHavens = (tafel: Tafel): number[] => [...tafel.staat.grid.keys()].filter((vak) => isSafeHaven(tafel, vak));

/** Wat deze vloot tijdens deze beweging extra kan door de fiches die ze inzet (§10). */
export function reishulp(tafel: Tafel, vloot: Vloot, fiches: string[] = []): Reishulp {
  const hulp = { gaten: 0, blokkades: 0 };
  for (const schip of vloot.schepen.filter((x) => fiches.includes(x.id))) {
    const fiche = ficheVan(tafel, schip);
    if (fiche?.actie === "navigator") hulp.gaten += fiche.aantal;
    if (fiche?.actie === "blokkade") hulp.blokkades += fiche.aantal;
  }
  return hulp;
}

const metLoods = (hulp: Reishulp): Reishulp => ({ ...hulp, blokkades: hulp.blokkades + 1 });

/** Waar deze vloot kan komen, ook als ze daarvoor de Smokkelaarsloods moet omdraaien (Bijlage C). */
export function bestemmingen(tafel: Tafel, vloot: Vloot, stappen: number, hulp = reishulp(tafel, vloot), via: number[] = []): Plek[] {
  const loods = tapbaar(tafel, vloot.eigenaar!, "blokkade").length > 0;
  return [...bereik(tafel, vloot, stappen, loods ? metLoods(hulp) : hulp, via).keys()];
}

/** Gratis schepen uit de startbonus, de missie en Stormoog Autonoe. */
const BASISSCHEPEN = ["2-1", "1-2"];
const NIET = "niet";
const BLIND = "ontdekken";
const DOOR = "doorvechten";
const BLIJF = "blijven";
const KLAAR = "klaar";

const wie = (tafel: Tafel, vloot: Vloot) => (vloot.eigenaar ? tafel.huis(vloot.eigenaar) : "Het piratenschip");
const vakVan = (keuze: Keuze) => (keuze as { vak: number }).vak;

function verplaats(vloot: Vloot, plek: Plek): void {
  vloot.vak = plek === "basis" ? null : plek;
}

/** Wat deze speler op dit lege vakje kan ontdekken: de bovenste kaart of een kaart uit de hand (§11). */
function ontdekopties(tafel: Tafel, speler: string, vak: number): string[] {
  const laag = laagVan(vak) as 2 | 3;
  const { grid, laagdecks } = tafel.staat;
  const familie = tafel.familie(speler);
  if (ONTDEKTOL * wachtend(tafel, speler, "ontdek-tol").length > familie.materialen) return [];
  if (grid.filter((v, i) => v.kaart && laagVan(i) === laag).length >= maximum(tafel, laag)) return [];
  return [...(laagdecks[laag].length > 0 ? [BLIND] : []), ...familie.verkenning.filter((k) => k.laag === laag).map((k) => k.kaart)];
}

/** Er staat nooit een vloot op een leeg vakje: je eindigt er alleen om te ontdekken of een piratenschip aan te vallen (§11). */
export const magEindigen = (tafel: Tafel, vloot: Vloot, vak: number) =>
  kaartOp(tafel, vak) !== null || tegenstanderOp(tafel, vak, vloot.eigenaar) !== undefined || ontdekopties(tafel, vloot.eigenaar!, vak).length > 0;

/** De vakjes waar een route langs moet; het vertrekpunt hoort daar niet bij. */
export const viaVan = (vloot: Vloot, route: Tussenstop[]) => (route[0]?.vak === vloot.vak ? route.slice(1) : route).map((stop) => stop.vak!);

/** Waarom de vloot onderweg zo niet kan indelen of hier niet kan eindigen, of null (§11). */
export function weigerIndeling(tafel: Tafel, bewegend: Vloot, doel: Plek, route: Tussenstop[], bij?: string): string | null {
  let vloten = vlotenVan(tafel, bewegend.eigenaar!).map((v) => ({ ...v }));
  const eerst = vloten.length;
  const vloot = vloten.find((v) => v.id === bewegend.id)!;
  for (const { vak, mee } of route) {
    vloot.vak = vak;
    const reden = weigerStop(tafel, vloten, vloot, mee);
    if (reden) return reden;
    vloten = deelIn(vloten, vloot, mee, () => "nieuw");
  }
  const einde = doel === "basis" ? null : doel;
  let over = vloten.length;
  if (magLos(einde)) {
    if (bij !== undefined) {
      const ander = vloten.find((v) => v.id === bij && v !== vloot && v.vak === einde);
      if (!ander) return "Daar ligt deze vloot niet";
      if (ander.schepen.length + vloot.schepen.length > MAX_SCHEPEN) return "Samen zijn dat meer dan 3 schepen";
      over -= 1;
    }
  } else {
    if (bij !== undefined) return "In laag 2 en 3 gaan je vloten vanzelf samen";
    if (!pastOp(tafel, vloot, einde!, vloten)) return "Daar ligt al een eigen vloot; samen zijn dat meer dan 3 schepen";
    if (vloten.some((v) => v !== vloot && v.vak === einde)) over -= 1;
  }
  const limiet = Math.max(eerst, vlootlimiet(tafel, bewegend.eigenaar!));
  return over > limiet ? `Je mag ${limiet} ${limiet > 1 ? "vloten" : "vloot"} hebben` : null;
}

export const teVer = (stappen: number) => `Niet bereikbaar in ${stappen} stap${stappen > 1 ? "pen" : ""} via open hyperlanes`;

/** Waarom deze vloot niet zo naar dit doel mag, los van haar stappen, of null (§11). */
export function weigerRoute(tafel: Tafel, vloot: Vloot, doel: Plek, route: Tussenstop[], bij?: string): string | null {
  const { grid } = tafel.staat;
  if (doel !== "basis" && !grid[doel]) return "Dit vakje bestaat niet";
  if (!Array.isArray(route) || !route.every((stop, i) => (stop?.vak === vloot.vak ? i === 0 || stop.vak !== null : grid[stop?.vak as number]))) return "Deze route bestaat niet";
  if ((vloot.vak ?? "basis") === doel && (doel === "basis" || viaVan(vloot, route).length === 0)) return "Je vloot ligt daar al";
  const diepste = reach(tafel, vloot.eigenaar!);
  if (doel !== "basis" && laagVan(doel) > diepste) return `Je Reach is ${diepste}; dit vakje ligt in laag ${laagVan(doel)}`;
  const indeling = weigerIndeling(tafel, vloot, doel, route, bij);
  if (indeling) return indeling;
  return doel !== "basis" && !magEindigen(tafel, vloot, doel) ? "Op een leeg vakje eindig je alleen als je er een kaart kunt ontdekken" : null;
}

/** Waarom een vloot zo niet kan doorreizen, of null. Fiches inzetten kan alleen bij het begin van een beweging. */
export function weigerDoorreis(tafel: Tafel, { vloot: id, stappen }: { vloot: string; stappen: number }, { doel, route, bij }: Doorreis): string | null {
  const vloot = vlootVan(tafel, id)!;
  return weigerRoute(tafel, vloot, doel, route, bij) ?? (bestemmingen(tafel, vloot, stappen, undefined, viaVan(vloot, route)).includes(doel) ? null : teVer(stappen));
}

/** De vakjes waar deze vloot schepen kan achterlaten of oppikken en daarna nog verder kan (§11). */
export const stopvakken = (tafel: Tafel, vloot: Vloot, stappen: number, aantal = vloot.schepen.length, hulp?: Reishulp, via?: number[]): number[] =>
  bestemmingen(tafel, vloot, stappen - 1, hulp, via).filter((vak): vak is number => {
    if (vak === "basis" || tegenstanderOp(tafel, vak, vloot.eigenaar)) return false;
    return eigenErbij(tafel, vloot, vak) || (aantal > 1 && kaartOp(tafel, vak) !== null);
  });

/** Bij een vraag: de vloot en haar stappen, als ze onderweg schepen kan achterlaten of oppikken. */
export const metReis = (tafel: Tafel, vloot: Vloot, stappen: number) =>
  stappen > 0 && (eigenErbij(tafel, vloot, vloot.vak) || stopvakken(tafel, vloot, stappen).length > 0) && { reis: { vloot: vloot.id, stappen } };

/** De hele vloot, en dan elk deel ervan dat hier alleen kan vertrekken. */
export function vertrekgroepen(tafel: Tafel, vloot: Vloot): string[][] {
  const heel = vloot.schepen.map((x) => x.id);
  const delen = heel.reduce<string[][]>((uit, x) => [...uit, ...uit.map((g) => [...g, x])], [[]]);
  return [heel, ...delen.filter((mee) => weigerStop(tafel, tafel.staat.vloten, vloot, mee) === null)];
}

const reisdoelen = (tafel: Tafel, vloot: Vloot, stappen: number) =>
  bestemmingen(tafel, vloot, stappen).filter((p) => p === "basis" || magEindigen(tafel, vloot, p));

/** Doorreizen met de hele vloot of een deel ervan. Tussenstops onderweg zijn er te veel om te noemen; ze mogen wel (`Doorreis`). */
export function reiskeuzes(tafel: Tafel, vloot: Vloot, stappen: number): Keuze[] {
  const doelen = reisdoelen(tafel, vloot, stappen);
  return vertrekgroepen(tafel, vloot).flatMap((mee, i) =>
    doelen
      .filter((doel) => weigerIndeling(tafel, vloot, doel, i > 0 ? [{ vak: vloot.vak, mee }] : []) === null)
      .map((doel): Keuze => (i > 0 ? { doel, mee } : doel === "basis" ? doel : { vak: doel })),
  );
}

export function reisDoor(tafel: Tafel, vloot: Vloot, keuze: Keuze, stappen: number, snelheid: number, vandaan = vloot.vak): void {
  if (typeof keuze === "object" && "route" in keuze) return beweeg(tafel, vloot, keuze.doel, stappen, snelheid, { vandaan, route: keuze.route, ...(keuze.bij !== undefined && { bij: keuze.bij }) });
  if (typeof keuze === "object" && "mee" in keuze) return beweeg(tafel, vloot, keuze.doel, stappen, snelheid, { vandaan, route: [{ vak: vloot.vak, mee: keuze.mee }] });
  beweeg(tafel, vloot, keuze === "basis" ? keuze : vakVan(keuze), stappen, snelheid, { vandaan });
}

interface Reisplan {
  hulp?: Reishulp;
  vandaan?: number | null;
  route?: Tussenstop[];
  bij?: string;
}

/** Verplaatst een vloot met de stappen die ze nog heeft en handelt af wat er op het nieuwe vakje gebeurt. */
export function beweeg(tafel: Tafel, vloot: Vloot, doel: Plek, stappen: number, snelheid: number, plan: Reisplan = {}): void {
  const { hulp = reishulp(tafel, vloot), vandaan = vloot.vak, route = [], bij } = plan;
  const via = viaVan(vloot, route);
  let afstand = bereik(tafel, vloot, stappen, hulp, via).get(doel);
  if (afstand === undefined) {
    // TESTAANNAME (README, vraag 30): de Smokkelaarsloods draait alleen om als deze vloot er anders niet kan komen.
    draaiOm(tafel, vloot.eigenaar!, tapbaar(tafel, vloot.eigenaar!, "blokkade")[0]!);
    afstand = bereik(tafel, vloot, stappen, metLoods(hulp), via).get(doel)!;
  }
  // Of er bij aankomst al een eigen vloot lag; het indelen verandert daar niets meer aan.
  let samen = false;
  for (const { vak, mee } of route) {
    if (vak !== vloot.vak) {
      vlieg(tafel, vloot, vak!);
      samen = ligtNaastEigen(tafel, vloot);
    }
    const { teller } = tafel.staat;
    tafel.staat.vloten = deelIn(tafel.staat.vloten, vloot, mee, () => `V${tafel.staat.teller++}`);
    const wat = tafel.staat.teller > teller ? "laat schepen achter" : "verandert van samenstelling";
    tafel.meld("indeling", `Een vloot van ${wie(tafel, vloot)} ${wat} in ${noem(vak ?? "basis")}`, vloot.eigenaar!);
  }
  zet(tafel, vloot, doel, stappen - afstand, snelheid, vandaan, bij, samen);
}

/** De Grote Sluis: elk vakje binnen de Reach, los van hyperlanes, snelheid en blokkades (Bijlage A). */
export function sluisdoelen(tafel: Tafel, vloot: Vloot): number[] {
  const diepste = reach(tafel, vloot.eigenaar!);
  return [...tafel.staat.grid.keys()].filter((vak) => vak !== vloot.vak && laagVan(vak) <= diepste && pastOp(tafel, vloot, vak) && magEindigen(tafel, vloot, vak));
}

const eigenErbij = (tafel: Tafel, vloot: Vloot, vak: number | null) => vlotenVan(tafel, vloot.eigenaar!).some((v) => v.id !== vloot.id && v.vak === vak);
const ligtNaastEigen = (tafel: Tafel, vloot: Vloot) => eigenErbij(tafel, vloot, vloot.vak);

/** De basis hoort bij de laag van de Dokring. */
const laagOf = (vak: number | null) => (vak === null ? 1 : laagVan(vak));

function vlieg(tafel: Tafel, vloot: Vloot, doel: Plek): void {
  const omhoog = laagOf(doel === "basis" ? null : doel) > laagOf(vloot.vak);
  const grenzen = Math.abs(laagOf(doel === "basis" ? null : doel) - laagOf(vloot.vak));
  verplaats(vloot, doel);
  const { tol } = tafel.staat;
  if (tol && grenzen > 0 && tol.vrij !== vloot.eigenaar) tafel.neem(vloot.eigenaar!, [{ soort: "geld", aantal: LAAGTOL * grenzen }], false, "Tol op de Hyperlanes");
  if (omhoog && verbruik(tafel, vloot.eigenaar!, "laag-tol") > 0) tafel.neem(vloot.eigenaar!, [{ soort: "geld", aantal: VORANTOL }], true, "tol");
  tafel.meld("beweging", `Een vloot van ${wie(tafel, vloot)} gaat naar ${noem(doel)}`, vloot.eigenaar!);
}

export function zet(tafel: Tafel, vloot: Vloot, doel: Plek, over: number, snelheid: number, vandaan: number | null, bij?: string, lag = false): void {
  const vorig = vloot.vak;
  // Na een tussenstop op het eindvak is de vloot er al.
  const alDaar = vorig === doel;
  if (!alDaar) vlieg(tafel, vloot, doel);
  const samen = alDaar ? lag : ligtNaastEigen(tafel, vloot);
  if (bij !== undefined) voegSamen(tafel, vloot, vlootVan(tafel, bij)!);
  if (doel === "basis") return;
  const reis: Reis = { vloot: vloot.id, vandaan, snelheid };
  if (!isBewaakt(tafel, doel, vloot.eigenaar)) {
    sluitAan(tafel, vloot);
    return tafel.eerst({ doe: "aankomst", ...reis, ...(samen && { samen: true }) });
  }
  tafel.eerst({ doe: "doorbraak", ...reis, vak: doel, over });
  // Op een leeg vakje kan de vloot na een patstelling niet terug; dan telt waar de beweging begon.
  begintGevecht(tafel, vloot, vorig === null || kaartOp(tafel, vorig) ? vorig : vandaan, snelheid);
}

/** De aanvaller vecht op zijn vakje tegen alles van de ander: een vloot, een verdedigingswerk of allebei. */
function begintGevecht(tafel: Tafel, aanvaller: Vloot, vandaan: number | null, terug: number): void {
  const vak = aanvaller.vak!;
  const verdediger = tegenstanderOp(tafel, vak, aanvaller.eigenaar);
  const { werk, bezetter } = tafel.staat.grid[vak]!;
  tafel.staat.gevecht = {
    vak,
    ronde: 1,
    aanvaller: aanvaller.id,
    verdediger: verdediger?.id ?? null,
    vandaan,
    terug: { aanvaller: terug, verdediger: verdediger ? vlootsnelheid(tafel, verdediger) : 0 },
    extra: { aanvaller: 0, verdediger: 0 },
    schild: [],
    dekking: { aanvaller: 0, verdediger: 0 },
    decoy: {},
    emp: [],
    gesneuveld: 0,
    geraakt: false,
    gespeeld: [],
    afgesneden: [],
  };
  const tegen = [verdediger && wie(tafel, verdediger).replace(/^Het/, "het"), werk && `het verdedigingswerk van ${tafel.huis(bezetter!)}`].filter(Boolean).join(" en ");
  tafel.meld("gevecht", `${wie(tafel, aanvaller)} valt ${tegen} aan op ${noem(vak)}`);
  if (aanvaller.eigenaar && geldt(tafel, "Inzetregels")) betaalWet(tafel, aanvaller.eigenaar, 2, "pot", "Inzetregels");
  tafel.eerst({ doe: "gevechtsronde" });
}

/** De verdediging van dit schip, met een Decoy Suite in het lopende gevecht. */
const pantser = (gevecht: Gevecht | null, schip: Schip) => schip.verdediging + (gevecht?.decoy[schip.id] ?? 0);

/** Alle manieren om schade te verdelen zonder overkill; gelijke schepen geven geen dubbele keuzes. */
export function verdelingen(gevecht: Gevecht | null, alle: Schip[], schade: number): Record<string, number>[] {
  const schepen = alle.filter((x) => !gevecht?.schild.includes(x.id));
  const rest = (x: Schip) => pantser(gevecht, x) - x.schade;
  const ruimte = (lijst: Schip[]) => lijst.reduce((totaal, x) => totaal + rest(x), 0);
  const verdeel = (lijst: Schip[], over: number): Record<string, number>[] => {
    const [schip, ...verder] = lijst;
    if (!schip) return [{}];
    const uit: Record<string, number>[] = [];
    for (let n = Math.min(over, rest(schip)); n >= Math.max(0, over - ruimte(verder)); n--) {
      for (const vervolg of verdeel(verder, over - n)) uit.push(n > 0 ? { [schip.id]: n, ...vervolg } : vervolg);
    }
    return uit;
  };
  const gezien = new Set<string>();
  return verdeel(schepen, Math.min(schade, ruimte(schepen))).filter((verdeling) => {
    const sleutel = schepen.map((x) => `${x.aanval}-${rest(x)}-${x.schade}-${x.fiche}-${x.drone}-${gevecht?.emp.includes(x.id) ?? false}:${verdeling[x.id] ?? 0}`).sort().join();
    return !gezien.has(sleutel) && gezien.add(sleutel);
  });
}

export type Kant = "aanvaller" | "verdediger";

/** De vloot van deze kant; de verdediger heeft er geen als alleen zijn verdedigingswerk vecht. */
export const vlootAan = (tafel: Tafel, gevecht: Gevecht, kant: Kant): Vloot | undefined => vlootVan(tafel, gevecht[kant] ?? "");
/** Het verdedigingswerk staat altijd aan de kant van de verdediger: wie er eindigt, valt aan. */
export const werkAan = (tafel: Tafel, gevecht: Gevecht, kant: Kant): Schip | null => (kant === "verdediger" ? tafel.staat.grid[gevecht.vak]!.werk : null);
/** De familie die aan deze kant vecht, ook als alleen haar verdedigingswerk er staat; null is een piratenschip. */
export function wieVecht(tafel: Tafel, kant: Kant): string | null {
  const gevecht = tafel.staat.gevecht!;
  return vlootAan(tafel, gevecht, kant)?.eigenaar ?? (werkAan(tafel, gevecht, kant) ? tafel.staat.grid[gevecht.vak]!.bezetter : null);
}

/**
 * Alle manieren om de schade over de vloot en het verdedigingswerk te verdelen (§11).
 * Wat de vloot negeert, telt alleen voor haar eigen deel. Schade gaat pas verloren als er nergens meer plaats is.
 */
function schadekeuzes(tafel: Tafel, gevecht: Gevecht, kant: Kant, aantal: number[]): Record<string, number>[] {
  const schepen = vlootAan(tafel, gevecht, kant)?.schepen ?? [];
  const werk = werkAan(tafel, gevecht, kant);
  if (!werk) return verdelingen(gevecht, schepen, aantal[0]!);
  const ruimte = schepen.filter((x) => !gevecht.schild.includes(x.id)).reduce((n, x) => n + pantser(gevecht, x) - x.schade, 0);
  return aantal.flatMap((n, opvang) =>
    n > ruimte && opvang < aantal.length - 1 ? [] : verdelingen(gevecht, schepen, n).map((deel) => (opvang > 0 ? { ...deel, [werk.id]: opvang } : deel)),
  );
}

function schaad(tafel: Tafel, kant: Kant, schade: Record<string, number>): void {
  const gevecht = tafel.staat.gevecht!;
  if (Object.values(schade).some((n) => n > 0)) gevecht.geraakt = true;
  for (const schip of [...(vlootAan(tafel, gevecht, kant)?.schepen ?? []), werkAan(tafel, gevecht, kant)]) if (schip) schip.schade += schade[schip.id] ?? 0;
}

/** De aanval van een kant in deze ronde; upgrades en inzet tellen niet voor het verdedigingswerk (§11). */
const aanval = (tafel: Tafel, gevecht: Gevecht, kant: Kant): number =>
  vlootaanval(tafel, gevecht, kant) + (werkAan(tafel, gevecht, kant)?.aanval ?? 0);

/** De aanval van een vloot in deze ronde; een schip met een schild doet niet mee (§10, §11). */
function vlootaanval(tafel: Tafel, gevecht: Gevecht, kant: Kant): number {
  const { schepen, eigenaar } = vlootAan(tafel, gevecht, kant) ?? { schepen: [], eigenaar: null };
  const vurend = schepen.filter((x) => !gevecht.schild.includes(x.id));
  if (vurend.length === 0) return 0;
  const drie = schepen.length === MAX_SCHEPEN ? som(tafel, eigenaar, "aanvalBijDrie") : 0;
  const wet = aanvalDoorWet(tafel, kant === "aanvaller");
  return Math.max(0, vurend.reduce((totaal, x) => totaal + x.aanval, 0) + som(tafel, eigenaar, "aanval") + drie + gevecht.extra[kant] + wet);
}

/** De schade die de vloot van deze kant krijgt: eerst Verstevigde Romp, die minstens 1 doorlaat, dan de rest (§11). */
function doorgelaten(tafel: Tafel, gevecht: Gevecht, kant: Kant, schade: number): number {
  const eigenaar = vlootAan(tafel, gevecht, kant)?.eigenaar ?? null;
  const alsVerdediger = kant === "verdediger" ? som(tafel, eigenaar, "negeerAlsVerdediger") : 0;
  const rest = alsVerdediger + gevecht.dekking[kant] + (gevecht.ronde === 1 ? som(tafel, eigenaar, "negeerEersteRonde") : 0);
  return Math.max(0, Math.max(Math.min(schade, 1), schade - som(tafel, eigenaar, "negeer")) - rest);
}

/** Buiten het gevecht telt een Decoy Suite niet meer; wat het schip daardoor te veel droeg, vervalt (README, vraag 19). */
function zonderDecoy(schip: Schip): void {
  schip.schade = Math.min(schip.schade, schip.verdediging - 1);
}

/** Ruimt het gevecht op en geeft terug wie daarna nog iets mag met de gesneuvelde schepen (Bergingskapitein). */
export function eindGevecht(tafel: Tafel): Stap[] {
  const { aanvaller, verdediger, gesneuveld } = tafel.staat.gevecht!;
  for (const id of [aanvaller, verdediger]) for (const schip of vlootVan(tafel, id ?? "")?.schepen ?? []) zonderDecoy(schip);
  tafel.staat.gevecht = null;
  return gesneuveld > 0 ? tafel.staat.beurtvolgorde.map((speler) => ({ doe: "berging", speler, aantal: gesneuveld })) : [];
}

/** De verdedigende vloot trekt weg: na wat haar terugtocht nog oplevert, vecht het verdedigingswerk alleen verder (§11). */
function laatWerkAchter(tafel: Tafel): Stap[] {
  const gevecht = tafel.staat.gevecht!;
  for (const schip of vlootAan(tafel, gevecht, "verdediger")!.schepen) zonderDecoy(schip);
  tafel.staat.gevecht = null;
  tafel.eerst({ doe: "hervat", gevecht: { ...gevecht, verdediger: null } });
  return [];
}

/** De Zwarte Kaper, Kolonel Reyk en Admiraal Thessaly: +2 aanval in één gevechtsronde. */
const AANVALSKAART = 2;
/** De kaarten die deze vloot daarvoor kan omdraaien; Thessaly werkt alleen voor een vloot met 3 schepen (Bijlage C). */
const aanvalskaarten = (tafel: Tafel, { eigenaar, schepen }: Vloot): string[] =>
  eigenaar ? [...tapbaar(tafel, eigenaar, "aanval"), ...(schepen.length === MAX_SCHEPEN ? tapbaar(tafel, eigenaar, "aanval-bij-drie") : [])] : [];

/** De inzet die deze kant in deze ronde nog kan doen: fiches (§10) en gekochte personages (§14), elk één keer. */
function inzetten(tafel: Tafel, gevecht: Gevecht, kant: Kant): Keuze[] {
  const vloot = vlootAan(tafel, gevecht, kant);
  if (!vloot) return [];
  const vijand = vlootAan(tafel, gevecht, kant === "aanvaller" ? "verdediger" : "aanvaller");
  const werkend = (x: Schip) => !gevecht.emp.includes(x.id) && x.fiche !== VERDEDIGINGSWERK && ficheVan(tafel, x);
  const fiches = vloot.schepen.flatMap((schip): Keuze[] => {
    const fiche = werkend(schip);
    if (!fiche) return [];
    if (fiche.actie === "emp") return (vijand?.schepen ?? []).filter(werkend).map((x) => ({ inzet: schip.id, doel: x.id }));
    if (fiche.actie === "decoy") return kant === "verdediger" && vloot.schepen.length === 1 ? [{ inzet: schip.id }] : [];
    return ["schild", "torpedo", "noodschild"].includes(fiche.actie) ? [{ inzet: schip.id }] : [];
  });
  return [...fiches, ...aanvalskaarten(tafel, vloot).map((inzet) => ({ inzet }))];
}

/** Na gebruik gaat het fiche terug naar de voorraad (§10). */
export function verbruikFiche(tafel: Tafel, speler: string, schip: Schip): void {
  const { tekst } = tafel.inhoud.techniek.get(schip.fiche!)!;
  schip.fiche = null;
  tafel.meld("fiche", `${tafel.huis(speler)} gebruikt een technologiefiche: ${tekst}`, speler);
}

/** Laat gesneuvelde schepen verdwijnen en geeft terug hoeveel het er waren. */
export function ruimOp(tafel: Tafel, vloot: Vloot): number {
  const over = vloot.schepen.filter((x) => x.schade < pantser(tafel.staat.gevecht, x));
  const gesneuveld = vloot.schepen.length - over.length;
  vloot.schepen = over;
  if (gesneuveld > 0) {
    tafel.meld("gesneuveld", `${wie(tafel, vloot)} verliest ${gesneuveld} schip(pen)`);
    if (tafel.staat.gevecht) tafel.staat.gevecht.gesneuveld += gesneuveld;
  }
  if (over.length === 0) verwijderVloot(tafel, vloot.id);
  return gesneuveld;
}

/** Een verdedigingswerk dat kapotgaat, gaat terug naar de voorraad (§11). Het is geen schip en telt dus niet voor de Bergingskapitein. */
function ruimWerkOp(tafel: Tafel, gevecht: Gevecht): number {
  const vak = tafel.staat.grid[gevecht.vak]!;
  if (!vak.werk || vak.werk.schade < vak.werk.verdediging) return 0;
  vak.werk = null;
  tafel.meld("gesneuveld", `Het verdedigingswerk van ${tafel.huis(vak.bezetter!)} is kapot`, vak.bezetter!);
  return 1;
}

const MAX_WERKEN = 2;

/** Waarom deze speler hier geen verdedigingswerk kan neerzetten, of null (§11). */
export function weigerWerk(tafel: Tafel, speler: string, plek: number): string | null {
  const { grid } = tafel.staat;
  if (laagVan(plek) === 1 || kaartOp(tafel, plek)?.soort !== "hemellichaam") return "Een verdedigingswerk komt op een hemellichaam in laag 2 of 3";
  if (grid[plek]!.bezetter !== speler) return "Je houdt dit hemellichaam niet bezet";
  if (grid[plek]!.werk) return "Hier staat al een verdedigingswerk";
  return grid.filter((v) => v.werk && v.bezetter === speler).length >= MAX_WERKEN ? `Je mag ${MAX_WERKEN} verdedigingswerken geplaatst hebben` : null;
}

/** `schip` draagt het werk; zonder schip komt het direct op het hemellichaam. */
export function plaatsWerk(tafel: Tafel, speler: string, plek: number, schip?: Schip): void {
  if (schip) schip.fiche = null;
  tafel.staat.grid[plek]!.werk = maakSchip(tafel, "1-3");
  tafel.meld("verdedigingswerk", `${tafel.huis(speler)} zet een verdedigingswerk op ${kaartOp(tafel, plek)!.naam}`, speler);
}

const dragers = (schepen: Schip[]) => schepen.filter((x) => x.fiche === VERDEDIGINGSWERK);

function naarWerf(tafel: Tafel, speler: string, schepen: Schip[]): void {
  tafel.familie(speler).werf.push(...schepen);
  tafel.meld("scheepswerf", `${schepen.length} schip(pen) van ${tafel.huis(speler)} gaan naar de Scheepswerf`, speler);
}

/** Komt een vloot aan op een Safe Haven waar nog geen eigen vloot lag (`samen` bij de aankomst), dan krijgt de speler een extra hoofdactie (§11). */
function safeHavenActie(tafel: Tafel, vloot: Vloot): void {
  const { beurt } = tafel.staat;
  // TESTAANNAME: een gratis beweging buiten een beurt geeft geen extra hoofdactie (README, vraag 47).
  if (!beurt) return;
  beurt.hoofdacties += 1;
  tafel.meld("safe-haven", `${wie(tafel, vloot)} krijgt een extra hoofdactie van ${kaartOp(tafel, vloot.vak!)!.naam}`, vloot.eigenaar!);
}

function geefBalk(tafel: Tafel, speler: string, balk: Laagbonus): void {
  const familie = tafel.familie(speler);
  if (balk === "aanschaf") familie.extraAanschaf += 1;
  else if (balk === "invloedskaart") {
    if (familie.invloedskaarten.length < HANDLIMIET) tafel.trekInvloedskaarten(speler, 1);
  }
  else familie.straks.push(balk);
}

/** De bonussen op dit vakje waar nog geen fiche op ligt, als plaats in de rij op de kaart. */
export const vrijeBonussen = (tafel: Tafel, vak: number): number[] =>
  (kaartOp(tafel, vak)?.keuzes ?? []).flatMap((_, i) => (tafel.staat.grid[vak]!.gebruikt.includes(i) ? [] : [i]));

/** Wie op een hemellichaam aankomt of het activeert, kiest meteen één bonus die nog vrij is (§11). */
export function kiesBonus(tafel: Tafel, speler: string, vak: number): void {
  if (vrijeBonussen(tafel, vak).length > 0) tafel.eerst({ doe: "hemelbonus", speler, vak });
}

/** Een claim is een bonus in de Dokring of een inname in laag 2 of 3 (§11). */
function claimExtra(tafel: Tafel, speler: string, vak: number): void {
  const familie = tafel.familie(speler);
  familie.materialen += som(tafel, speler, "claimMateriaal");
  familie.geld += som(tafel, speler, "claimGeld");
  wetNaClaim(tafel, speler, vak);
}

/** De onderste balk is voor de familie die er in stap 4 met een schip ligt, ook als het hemellichaam al van haar was; daarna is hij op (§11). */
function keerBalkUit(tafel: Tafel, plek: number): void {
  const vak = tafel.staat.grid[plek]!;
  const { balk, naam } = kaartOp(tafel, plek)!;
  const speler = tafel.staat.vloten.find((v) => v.vak === plek)?.eigenaar;
  if (!balk || vak.balkOp || !speler) return;
  vak.balkOp = true;
  tafel.meld("balk", `${tafel.huis(speler)} krijgt de onderste balk van ${naam}`, speler);
  for (let i = 0; i <= som(tafel, speler, "laag3Bonus"); i++) geefBalk(tafel, speler, balk);
}

function claimLaag(tafel: Tafel, plek: number): void {
  const s = tafel.staat;
  const vak = s.grid[plek]!;
  const kaart = kaartOp(tafel, plek)!;
  const vloot = s.vloten.find((v) => v.vak === plek);
  // Onder een piratenschip keert de kaart aan niemand uit; het familiefiche blijft liggen.
  if (vloot && !vloot.eigenaar) return;
  const vorige = vak.bezetter;
  const speler = vloot?.eigenaar ?? vorige;
  if (!speler) return;
  vak.bezetter = speler;
  const familie = tafel.familie(speler);
  familie.geld += som(tafel, speler, kaart.laag === 2 ? "laag2Geld" : "laag3Geld");
  if (speler === vorige) {
    familie.vp += kaart.vpBezit;
    s.pot += 1;
    return tafel.meld("bezetting", `${tafel.huis(speler)} houdt ${kaart.naam} bezet: ${kaart.vpBezit} VP; de pot krijgt 1 geld`, speler);
  }
  if (kaart.soort === "hemellichaam") familie.hemelvondst = true;
  const vp = (vak.ingenomen.includes(speler) ? 0 : kaart.vp) + (vak.verkend === speler ? 1 : 0);
  if (!vak.ingenomen.includes(speler)) vak.ingenomen.push(speler);
  if (vak.verkend === speler) vak.verkend = null;
  familie.vp += vp;
  tafel.meld("inname", `${tafel.huis(speler)} neemt ${kaart.naam} in: ${vp} VP; de pot krijgt ${tafel.vulPot(kaart.potwaarde)}`, speler);
  claimExtra(tafel, speler, plek);
  tafel.eerst(...(vloot && dragers(vloot.schepen).length > 0 ? [{ doe: "werk-plaatsen", speler, vak: plek } as const] : []), { doe: "werk-door-wet", speler, vak: plek });
}

type Ruimtestap =
  | "aankomst" | "hemelbonus" | "ontdek" | "uitwijk" | "leg-kaart" | "gevechtsronde" | "gevechtsinzet" | "treffen" | "commando" | "schade" | "ronde-einde" | "terugtocht" | "doorbraak" | "schip" | "evacuatie" | "berging"
  | "hervat" | "werk-plaatsen" | "werk-door-wet" | "verkenning" | "vloot-weg" | "deep-space" | "terugkeer";

export const RUIMTESTAPPEN: { [D in Ruimtestap]: Afhandeling<StapVan<D>> } = {
  aankomst: {
    voer(tafel, { vloot: id, vandaan, snelheid, samen }) {
      const vloot = vlootVan(tafel, id)!;
      const vak = vloot.vak!;
      // Terug op het vakje waar de beweging begon: dat is geen aankomst.
      if (vak === vandaan) return;
      vervul(tafel, vloot.eigenaar!, { soort: "vakje", vak });
      if (isSafeHaven(tafel, vak)) return samen ? undefined : safeHavenActie(tafel, vloot);
      if (kaartOp(tafel, vak)) return kiesBonus(tafel, vloot.eigenaar!, vak);
      const opties = ontdekopties(tafel, vloot.eigenaar!, vak);
      const reis: Reis = { vloot: id, vandaan, snelheid };
      tafel.eerst(opties.length > 0 ? { doe: "ontdek", ...reis, opties } : { doe: "uitwijk", ...reis });
    },
  },
  hemelbonus: {
    voer: (tafel, { speler, vak }) => {
      const { keuzes, naam } = kaartOp(tafel, vak)!;
      // Twee dezelfde bonussen zijn één keuze.
      return { speler, tekst: `Welke bonus kies je op ${naam}?`, opties: [...new Set(vrijeBonussen(tafel, vak).map((i) => keuzes[i]!.tekst))] };
    },
    antwoord(tafel, { speler, vak }, keuze) {
      const { keuzes, naam } = kaartOp(tafel, vak)!;
      const plek = vrijeBonussen(tafel, vak).find((i) => keuzes[i]!.tekst === keuze)!;
      const { tekst, baten, fiche } = keuzes[plek]!;
      tafel.staat.grid[vak]!.gebruikt.push(plek);
      tafel.meld("bonus", `${tafel.huis(speler)} kiest op ${naam}: ${tekst}`, speler);
      if (laagVan(vak) === 1) {
        tafel.meld("claim", `${tafel.huis(speler)} claimt ${naam}`, speler);
        claimExtra(tafel, speler, vak);
      }
      if (fiche) tafel.eerst({ doe: "gratis-fiche", speler, level: fiche, aantal: 1 });
      else tafel.geef(speler, baten, naam);
    },
  },
  ontdek: {
    voer: (tafel, { vloot, opties }) => ({
      speler: vlootVan(tafel, vloot)!.eigenaar!,
      tekst: "Welke kaart ontdek je hier?",
      opties,
      geheim: opties.some((o) => o !== BLIND),
    }),
    antwoord(tafel, { vloot: id, vandaan, snelheid }, keuze, speler) {
      const tol = ONTDEKTOL * verbruik(tafel, speler, "ontdek-tol");
      if (tol > 0) tafel.neem(speler, [{ soort: "materialen", aantal: tol }], false, "tol");
      const s = tafel.staat;
      const { vak } = vlootVan(tafel, id)!;
      const familie = tafel.familie(speler);
      const uitHand = familie.verkenning.find((k) => k.kaart === keuze);
      familie.verkenning = familie.verkenning.filter((k) => k !== uitHand);
      const kaart = tafel.inhoud.hemellichamen.get(uitHand?.kaart ?? s.laagdecks[laagVan(vak!) as 2 | 3].shift()!)!;
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} ontdekt ${kaart.naam}`, speler);
      if (kaart.soort === "hemellichaam") familie.hemelvondst = true;
      if (kaart.soort !== "non-kaart") {
        return tafel.eerst({ doe: "leg-kaart", speler, vak: vak!, vloot: id, kaart: kaart.id, verkend: uitHand?.vp ? speler : null });
      }
      tafel.eerst({ doe: "uitwijk", vloot: id, vandaan, snelheid });
      voerNonKaart(tafel, speler, kaart);
    },
  },
  /** Hier komt geen hemellichaam: de vloot gaat meteen door naar een vakje ernaast waar wel een kaart ligt (§11). */
  uitwijk: {
    voer(tafel, { vloot: id, vandaan, snelheid }) {
      const vloot = vlootVan(tafel, id);
      // De non-kaart kan een personage laten vallen dat het laatste schip kost of hier alsnog een kaart legt.
      if (!vloot) return;
      if (kaartOp(tafel, vloot.vak!)) return tafel.eerst({ doe: "aankomst", vloot: id, vandaan, snelheid });
      const doelen = [...bereik(tafel, vloot, 1).keys()].filter((p) => p !== "basis" && kaartOp(tafel, p) && pastOp(tafel, vloot, p));
      if (doelen.length === 0) return naarBegin(tafel, vloot, vandaan, "Er is geen hemellichaam bereikbaar");
      return { speler: vloot.eigenaar!, tekst: "Hier is geen hemellichaam. Naar welk vakje ernaast gaat je vloot?", opties: doelen.map((vak) => ({ vak: vak as number })) };
    },
    antwoord: (tafel, { vloot, vandaan, snelheid }, keuze) => zet(tafel, vlootVan(tafel, vloot)!, vakVan(keuze), 0, snelheid, vandaan),
  },
  "leg-kaart": {
    voer(tafel, { speler, vak, kaart, vliegt }) {
      const { lanes, naam } = tafel.inhoud.hemellichamen.get(kaart)!;
      const symmetrisch = lanes.every((r) => lanes.includes(omgedraaid(r)));
      const standen = symmetrisch ? ["rechtop"] : ["rechtop", "gedraaid"];
      const vrij = vliegt ? standen.filter((stand) => vrijeRoute(tafel, speler, vak, { kaart, gedraaid: stand === "gedraaid" })) : [];
      return { speler, tekst: `Hoe leg je ${naam}?`, opties: vrij.length > 0 ? vrij : standen };
    },
    antwoord(tafel, { vak, vloot, kaart, verkend }, keuze) {
      tafel.staat.grid[vak] = { ...leegVak(kaart), gedraaid: keuze === "gedraaid", verkend };
      if (!vloot) return;
      const aangekomen = vlootVan(tafel, vloot)!;
      if (isSafeHaven(tafel, vak)) safeHavenActie(tafel, aangekomen);
      else kiesBonus(tafel, aangekomen.eigenaar!, vak);
    },
  },

  gevechtsronde: {
    voer(tafel) {
      Object.assign(tafel.staat.gevecht!, { geraakt: false, extra: { aanvaller: 0, verdediger: 0 }, dekking: { aanvaller: 0, verdediger: 0 }, schild: [], gespeeld: [], afgesneden: [] });
      const vechters = (["aanvaller", "verdediger"] as const).flatMap((kant) => wieVecht(tafel, kant) ?? []);
      // TESTAANNAME: eerst zet de aanvaller fiches in, dan de verdediger (README, vraag 18).
      tafel.eerst(kaartmoment("gevecht", vechters), { doe: "gevechtsinzet", kant: "aanvaller" }, { doe: "gevechtsinzet", kant: "verdediger" }, { doe: "treffen" });
    },
  },
  gevechtsinzet: {
    voer(tafel, { kant }) {
      const gevecht = tafel.staat.gevecht!;
      const opties = inzetten(tafel, gevecht, kant);
      if (opties.length > 0) return { speler: vlootAan(tafel, gevecht, kant)!.eigenaar!, tekst: "Wat zet je in deze ronde in?", opties: [KLAAR, ...opties] };
    },
    antwoord(tafel, stap, keuze, speler) {
      if (keuze === KLAAR) return;
      const gevecht = tafel.staat.gevecht!;
      const { inzet, doel } = keuze as { inzet: string; doel?: string };
      tafel.eerst(stap);
      const vloot = vlootAan(tafel, gevecht, stap.kant)!;
      if (aanvalskaarten(tafel, vloot).includes(inzet)) {
        draaiOm(tafel, speler, inzet);
        gevecht.extra[stap.kant] += AANVALSKAART;
        return;
      }
      const schip = vloot.schepen.find((x) => x.id === inzet)!;
      const fiche = ficheVan(tafel, schip)!;
      if (fiche.actie === "emp") gevecht.emp.push(doel!);
      else if (fiche.actie === "decoy") gevecht.decoy[schip.id] = fiche.aantal;
      else if (fiche.actie === "schild") gevecht.schild.push(schip.id);
      else if (fiche.actie === "noodschild") gevecht.dekking[stap.kant] += fiche.aantal;
      else gevecht.extra[stap.kant] += fiche.aantal;
      verbruikFiche(tafel, speler, schip);
    },
  },
  treffen: {
    voer(tafel) {
      const gevecht = tafel.staat.gevecht!;
      const schade = (van: Kant, op: Kant) => {
        const totaal = aanval(tafel, gevecht, van);
        const werk = werkAan(tafel, gevecht, op);
        const opvang = werk ? Math.min(totaal, werk.verdediging - werk.schade) : 0;
        return [...Array(opvang + 1).keys()].map((n) => doorgelaten(tafel, gevecht, op, totaal - n));
      };
      // Beide kanten doen tegelijk schade: de hoogte staat vast voordat iemand verdeelt.
      tafel.eerst(
        { doe: "evacuatie", kant: "aanvaller" },
        { doe: "evacuatie", kant: "verdediger" },
        { doe: "schade", kant: "verdediger", aantal: schade("aanvaller", "verdediger") },
        { doe: "schade", kant: "aanvaller", aantal: schade("verdediger", "aanvaller") },
        { doe: "ronde-einde" },
      );
    },
  },
  /** Veteraan Kade. Alleen een schip uit dit gevecht, en zijn aanval telt deze ronde nog mee (Bijlage C). */
  evacuatie: {
    voer(tafel, { kant }) {
      const { id, eigenaar, schepen } = vlootAan(tafel, tafel.staat.gevecht!, kant) ?? { id: "", eigenaar: null, schepen: [] };
      if (!eigenaar || tapbaar(tafel, eigenaar, "evacuatie").length === 0) return;
      const plekken = vlotenVan(tafel, eigenaar).filter((v) => v.vak === null && v.schepen.length < MAX_SCHEPEN).map((v) => v.id);
      const andere = vlotenVan(tafel, eigenaar).filter((v) => v.id !== id || schepen.length > 1).length;
      if (andere < vlootlimiet(tafel, eigenaar)) plekken.push("nieuw");
      if (plekken.length === 0) plekken.push("scheepswerf");
      const opties = schepen.flatMap((x) => plekken.map((vloot) => ({ schip: x.id, vloot, vak: null })));
      return { speler: eigenaar, tekst: "Haal je een schip terug naar de basis, voordat je de schade verdeelt?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { kant }, keuze, speler) {
      if (keuze === NIET) return;
      const { schip: id, vloot: naar } = keuze as { schip: string; vloot: string };
      // De vloot zelf blijft tot het einde van de ronde bestaan, ook als dit haar laatste schip was.
      const vloot = vlootAan(tafel, tafel.staat.gevecht!, kant)!;
      const schip = vloot.schepen.find((x) => x.id === id)!;
      vloot.schepen = vloot.schepen.filter((x) => x !== schip);
      zonderDecoy(schip);
      draaiOm(tafel, speler, tapbaar(tafel, speler, "evacuatie")[0]!);
      if (naar === "scheepswerf") return naarWerf(tafel, speler, [schip]);
      if (naar === "nieuw") maakVloot(tafel, speler, null, [schip]);
      else vlootVan(tafel, naar)!.schepen.push(schip);
      tafel.meld("evacuatie", `Een schip ${schip.aanval}-${schip.verdediging} van ${tafel.huis(speler)} gaat naar de basis`, speler);
    },
  },
  berging: {
    voer(tafel, { speler, aantal }) {
      if (tapbaar(tafel, speler, "berging").length === 0) return;
      return { speler, tekst: "Berg je de gesneuvelde schepen? Dat kan één keer per ronde", opties: [NIET, `${aantal} materialen`] };
    },
    antwoord(tafel, { speler, aantal }, keuze) {
      if (keuze === NIET) return;
      const kaart = tapbaar(tafel, speler, "berging")[0]!;
      draaiOm(tafel, speler, kaart);
      tafel.geef(speler, [{ soort: "materialen", aantal }], tafel.kaart(kaart).naam);
    },
  },
  schade: {
    voer(tafel, { kant, aantal }) {
      const gevecht = tafel.staat.gevecht!;
      const opties = schadekeuzes(tafel, gevecht, kant, aantal);
      const werk = werkAan(tafel, gevecht, kant);
      const eigenaar = werk ? tafel.staat.grid[gevecht.vak]!.bezetter : vlootAan(tafel, gevecht, kant)!.eigenaar;
      if (!eigenaar) return schaad(tafel, kant, opties[0]!);
      return { speler: eigenaar, tekst: `Verdeel ${aantal[0]} schade over je schepen${werk ? " en je verdedigingswerk" : ""}`, opties: opties.map((schade) => ({ schade })) };
    },
    antwoord: (tafel, { kant }, keuze) => schaad(tafel, kant, (keuze as { schade: Record<string, number> }).schade),
  },
  "ronde-einde": {
    voer(tafel) {
      const s = tafel.staat;
      const gevecht = s.gevecht!;
      const [a, v] = [vlootVan(tafel, gevecht.aanvaller)!, vlootAan(tafel, gevecht, "verdediger")];
      // Een kapot verdedigingswerk telt voor de aanvaller als een gedood schip.
      const gedood = (v ? ruimOp(tafel, v) : 0) + ruimWerkOp(tafel, gevecht);
      ruimOp(tafel, a);
      if (v?.schepen.length === 0) gevecht.verdediger = null;
      if (a.schepen.length === 0 || (gevecht.verdediger === null && !werkAan(tafel, gevecht, "verdediger"))) {
        return tafel.eerst(...eindGevecht(tafel));
      }
      if (!gevecht.geraakt) return patstelling(tafel);
      gevecht.ronde += 1;
      tafel.eerst({ doe: "terugtocht", kant: "aanvaller", verplicht: gedood === 0 });
    },
  },
  terugtocht: {
    voer(tafel, { kant, verplicht }) {
      const gevecht = tafel.staat.gevecht!;
      const vloot = vlootAan(tafel, gevecht, kant);
      if (!vloot?.eigenaar || gevecht.afgesneden.includes(kant)) return vechtDoor(tafel, kant);
      const wegen = [...terugwegen(tafel, vloot, gevecht.terug[kant]).keys()];
      const sprongen = noodsprongen(tafel, kant, wegen);
      if (wegen.length + sprongen.length === 0) return vechtDoor(tafel, kant);
      const opties = [...wegen.map((vak) => ({ vak })), ...sprongen];
      // Een Noodsprong hoeft nooit: zonder gewone weg terug mag je ook doorvechten.
      return { speler: vloot.eigenaar, tekst: "Waarheen trek je terug?", opties: verplicht && wegen.length > 0 ? opties : [DOOR, ...opties], ...(sprongen.length > 0 && { geheim: true }) };
    },
    antwoord(tafel, { kant }, keuze, speler) {
      if (keuze === DOOR) return vechtDoor(tafel, kant);
      const gevecht = tafel.staat.gevecht!;
      const vloot = vlootAan(tafel, gevecht, kant)!;
      const doel = vakVan(keuze);
      const sprong = "speelt" in (keuze as object);
      if (sprong) speelNoodsprong(tafel, speler, (keuze as Speelkeuze).speelt);
      const over = sprong ? 0 : gevecht.terug[kant] - terugwegen(tafel, vloot, gevecht.terug[kant]).get(doel)!;
      tafel.eerst({ doe: "vuur", kant }, { doe: "trek-terug", kant, doel, over });
    },
  },
  hervat: {
    voer(tafel, { gevecht }) {
      tafel.staat.gevecht = gevecht;
      tafel.eerst({ doe: "gevechtsronde" });
    },
  },
  doorbraak: {
    voer(tafel, { vloot: id, vak, over }) {
      const vloot = vlootVan(tafel, id);
      if (!vloot || vloot.vak !== vak) return;
      return { speler: vloot.eigenaar!, tekst: "Je wint. Blijf je, of reis je door?", opties: [BLIJF, ...reiskeuzes(tafel, vloot, over)], ...metReis(tafel, vloot, over) };
    },
    antwoord(tafel, { vloot, vandaan, over, snelheid }, keuze) {
      tafel.eerst({ doe: "commando", vloot });
      if (keuze === BLIJF) return tafel.eerst({ doe: "aankomst", vloot, vandaan, snelheid });
      reisDoor(tafel, vlootVan(tafel, vloot)!, keuze, over, snelheid, vandaan);
    },
  },

  /** Strategisch Commando: na een gewonnen aanval een extra beweging, hooguit één keer per beurt (§10). */
  commando: {
    voer(tafel, { vloot: id }) {
      const vloot = vlootVan(tafel, id);
      if (!vloot || !tafel.staat.beurt || tafel.staat.beurt.commando || som(tafel, vloot.eigenaar, "naWinst") === 0) return;
      const snelheid = vlootsnelheid(tafel, vloot);
      return { speler: vloot.eigenaar!, tekst: "Doe je met deze vloot een extra beweging?", opties: [BLIJF, ...reiskeuzes(tafel, vloot, snelheid)], ...metReis(tafel, vloot, snelheid) };
    },
    antwoord(tafel, { vloot: id }, keuze) {
      if (keuze === BLIJF) return;
      tafel.staat.beurt!.commando = true;
      const vloot = vlootVan(tafel, id)!;
      const snelheid = vlootsnelheid(tafel, vloot);
      reisDoor(tafel, vloot, keuze, snelheid, snelheid);
    },
  },

  schip: {
    voer(tafel, { speler, waarden, overal, haven }) {
      const plekken = [...schipplekken(tafel, speler, overal), ...(haven ? havenplekken(tafel, speler) : [])];
      const doelen = plekken.length > 0 ? plekken : [{ vloot: "scheepswerf", vak: null }];
      return { speler, tekst: "Kies je gratis schip en waar het komt", opties: (waarden ? [waarden] : BASISSCHEPEN).flatMap((schip) => doelen.map((d) => ({ schip, ...d }))) };
    },
    antwoord(tafel, _, keuze, speler) {
      const { schip: waarden, vloot, vak } = keuze as { schip: string; vloot: string; vak: number | null };
      const schip = maakSchip(tafel, waarden);
      if (vloot === "scheepswerf") return naarWerf(tafel, speler, [schip]);
      if (vloot === "nieuw") maakVloot(tafel, speler, vak!, [schip]);
      else vlootVan(tafel, vloot)!.schepen.push(schip);
      tafel.meld("schip", `${tafel.huis(speler)} krijgt een schip ${waarden} in ${noem(vak ?? "basis")}`, speler);
    },
  },
  "werk-plaatsen": {
    voer(tafel, { speler, vak }) {
      if (weigerWerk(tafel, speler, vak)) return;
      const schepen = dragers(tafel.staat.vloten.find((v) => v.vak === vak)!.schepen);
      return { speler, tekst: `Zet je een verdedigingswerk op ${kaartOp(tafel, vak)!.naam}?`, opties: [NIET, ...schepen.map((x) => x.id)] };
    },
    antwoord(tafel, { speler, vak }, keuze) {
      if (keuze === NIET) return;
      plaatsWerk(tafel, speler, vak, tafel.staat.vloten.find((v) => v.vak === vak)!.schepen.find((x) => x.id === keuze)!);
    },
  },
  /** Menselijke arbeid voorop, wet 11 links: voor 1 P, zonder schip en zonder upgrade (§11, §19). */
  "werk-door-wet": {
    voer(tafel, { speler, vak }) {
      if (!geldt(tafel, "Menselijke arbeid voorop") || tafel.familie(speler).P < 1 || weigerWerk(tafel, speler, vak)) return;
      return { speler, tekst: `Zet je voor 1 P een verdedigingswerk op ${kaartOp(tafel, vak)!.naam}?`, opties: [NIET, "werk"] };
    },
    antwoord(tafel, { speler, vak }, keuze) {
      if (keuze === NIET) return;
      tafel.familie(speler).P -= 1;
      plaatsWerk(tafel, speler, vak);
    },
  },
  verkenning: {
    voer: (_, { speler, kaarten }) => ({ speler, tekst: "Welke kaart houd je in je hand?", opties: kaarten, geheim: true }),
    antwoord(tafel, { speler, laag, vp }, keuze) {
      const s = tafel.staat;
      s.laagdecks[laag] = s.laagdecks[laag].filter((k) => k !== keuze);
      tafel.familie(speler).verkenning.push({ kaart: keuze as string, laag, vp });
      tafel.fluister("verkenning", `Je houdt ${tafel.inhoud.hemellichamen.get(keuze as string)!.naam} in je hand`, speler);
    },
  },

  /** Vervalt een extra vloot, dan passen haar schepen niet meer en gaan ze naar de Scheepswerf (§11). */
  "vloot-weg": {
    voer(tafel, { speler }) {
      const vloten = vlotenVan(tafel, speler);
      if (vloten.filter((v) => !v.extra).length > vlootlimiet(tafel, speler)) {
        return { speler, tekst: "Welke vloot gaat naar de Scheepswerf?", opties: vloten.filter((v) => !v.extra).map((v) => v.id) };
      }
    },
    antwoord(tafel, stap, keuze, speler) {
      naarWerf(tafel, speler, vlootVan(tafel, keuze as string)!.schepen);
      verwijderVloot(tafel, keuze as string);
      tafel.eerst(stap);
    },
  },
  "deep-space": {
    voer(tafel) {
      tafel.staat.grid.forEach((_, vak) => {
        if (laagVan(vak) === 1 || kaartOp(tafel, vak)?.soort !== "hemellichaam") return;
        keerBalkUit(tafel, vak);
        claimLaag(tafel, vak);
      });
    },
  },
  terugkeer: {
    voer: (tafel, { speler }) => ({
      speler,
      tekst: "Welke vloot haal je gratis terug naar de basis?",
      opties: [KLAAR, ...vlotenVan(tafel, speler).filter((v) => v.vak !== null).map((v) => v.id)],
    }),
    antwoord(tafel, stap, keuze) {
      if (keuze === KLAAR) return;
      verplaats(vlootVan(tafel, keuze as string)!, "basis");
      tafel.eerst(stap);
    },
  },
};

/** De vloot verlaat het gevecht; op het nieuwe vakje kan een ander gevecht beginnen (§11). */
export function trekTerug(tafel: Tafel, kant: Kant, doel: number, over: number): void {
  const gevecht = tafel.staat.gevecht!;
  const vloot = vlootAan(tafel, gevecht, kant)!;
  const vandaan = vloot.vak;
  // Blijft het verdedigingswerk over, dan komt een gevecht op het nieuwe vakje eerst.
  const naloop = werkAan(tafel, gevecht, kant) ? laatWerkAchter(tafel) : eindGevecht(tafel);
  verplaats(vloot, doel);
  tafel.meld("terugtocht", `${wie(tafel, vloot)} trekt terug naar ${noem(doel)}`, vloot.eigenaar!);
  sluitAan(tafel, vloot);
  if (isBewaakt(tafel, doel, vloot.eigenaar)) begintGevecht(tafel, vloot, vandaan, over);
  tafel.eerst(...naloop);
}

/** Na de keuze van de aanvaller mag de verdediger; blijven beide, dan volgt een nieuwe ronde (§11). */
export function vechtDoor(tafel: Tafel, kant: Kant): void {
  tafel.eerst(kant === "aanvaller" ? { doe: "terugtocht", kant: "verdediger", verplicht: false } : { doe: "gevechtsronde" });
}

/** Terug naar waar de beweging begon, of naar de basis als daar nu een vijand, geen kaart of te veel eigen schepen liggen (§11). */
function naarBegin(tafel: Tafel, vloot: Vloot, vandaan: number | null, reden: string): void {
  const plek = vandaan === null || !kaartOp(tafel, vandaan) || isBewaakt(tafel, vandaan, vloot.eigenaar) || !pastOp(tafel, vloot, vandaan) ? "basis" : vandaan;
  verplaats(vloot, plek);
  sluitAan(tafel, vloot);
  tafel.meld("terugtocht", `${reden}; ${wie(tafel, vloot)} gaat terug naar ${noem(plek)}`, vloot.eigenaar!);
}

/** Niemand kreeg schade: de verdediger houdt stand en de aanvaller gaat terug naar waar hij vandaan kwam (§11). */
function patstelling(tafel: Tafel): void {
  const { aanvaller, vandaan } = tafel.staat.gevecht!;
  const vloot = vlootVan(tafel, aanvaller)!;
  const naloop = eindGevecht(tafel);
  naarBegin(tafel, vloot, vandaan, "Niemand krijgt schade");
  tafel.eerst(...naloop);
}

/** Waar een gratis schip kan komen: een eigen vloot met plaats, of een nieuwe vloot in de Dokring. `overal`: ook in de basis en op een Safe Haven. */
export function schipplekken(tafel: Tafel, speler: string, overal = false): { vloot: string; vak: number | null }[] {
  const vloten = vlotenVan(tafel, speler);
  const mag = (vak: number | null) => (vak === null ? overal : laagVan(vak) === 1 || (overal && isSafeHaven(tafel, vak)));
  return [
    ...vloten.filter((v) => mag(v.vak) && v.schepen.length < MAX_SCHEPEN).map((v) => ({ vloot: v.id, vak: v.vak })),
    ...(vloten.length < vlootlimiet(tafel, speler) ? DOKRING.map((vak) => ({ vloot: "nieuw", vak })) : []),
  ];
}

/**
 * Havenrechten: ook op een Safe Haven in laag 2 of 3 binnen je Reach, in de eigen vloot die er ligt of als nieuwe vloot op een leeg vakje.
 * TESTBASELINE: neerzetten is geen aankomst, dus zonder extra hoofdactie (Bijlage B).
 */
function havenplekken(tafel: Tafel, speler: string): { vloot: string; vak: number }[] {
  const vloten = vlotenVan(tafel, speler);
  return safeHavens(tafel).filter((vak) => laagVan(vak) > 1 && laagVan(vak) <= reach(tafel, speler)).flatMap((vak) => {
    const hier = tafel.staat.vloten.find((v) => v.vak === vak);
    if (hier) return hier.eigenaar === speler && hier.schepen.length < MAX_SCHEPEN ? [{ vloot: hier.id, vak }] : [];
    return vloten.length < vlootlimiet(tafel, speler) ? [{ vloot: "nieuw", vak }] : [];
  });
}

/** Aan het begin van je beurt herstelt elke vloot in de basis één schip; op de Scheepswerf herstelt alles (§11). */
export function herstelSchepen(tafel: Tafel, speler: string): void {
  for (const vloot of vlotenVan(tafel, speler)) {
    if (vloot.vak !== null) continue;
    const ergste = vloot.schepen.reduce((a, b) => (b.schade > a.schade ? b : a));
    ergste.schade = 0;
  }
  for (const schip of tafel.familie(speler).werf) schip.schade = 0;
}

/** Statusfase stap 9: alle schade verdwijnt en een piratenschip waarvan de tijd om is vertrekt. */
export function resetVloten(tafel: Tafel): void {
  const s = tafel.staat;
  for (const vloot of s.vloten) {
    vloot.schepen = vloot.schepen.filter((x) => !x.drone);
    delete vloot.snel;
  }
  for (const familie of Object.values(s.families)) familie.werf = familie.werf.filter((x) => !x.drone);
  s.vloten = s.vloten.filter((v) => v.schepen.length > 0 && (v.tot === null || v.tot > s.generatie));
  for (const schip of [...s.vloten.flatMap((v) => v.schepen), ...Object.values(s.families).flatMap((f) => f.werf)]) schip.schade = 0;
  for (const { werk } of s.grid) if (werk) werk.schade = 0;
}
