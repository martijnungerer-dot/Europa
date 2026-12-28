import {
  bereik, deelIn, DOKRING, isSafeHaven, kaartOp, laagVan, leegVak, magLos, maakSchip, maakVloot, maximum, MAX_SCHEPEN, noem, omgedraaid, pastOp, reach,
  sluitAan, tegenstanderOp, terugwegen, verwijderVloot, vlotenVan, vlootlimiet, vlootVan, voegSamen, weigerStop, type Plek, type Reishulp,
} from "./grid.ts";
import type { Hemellichaam, Laagbonus } from "./inhoud.ts";
import { vervul } from "./incentives.ts";
import { voerNonKaart } from "./lijn.ts";
import { draaiOm, tapbaar, verbruik, wachtend } from "./personages.ts";
import type { Afhandeling, Gevecht, Keuze, Reis, Schip, Stap, StapVan, Tussenstop, Vloot } from "./staat.ts";
import { ficheVan, som } from "./techniek.ts";
import { HANDLIMIET, type Tafel } from "./tafel.ts";
import { aanvalDoorWet, betaalWet, geldt, wetNaClaim } from "./wetten.ts";

const BASISSNELHEID = 1;
const HAVENGELD = 2;
/** De snelheid zonder de bonus van één gridactie (§11). */
export const vlootsnelheid = (tafel: Tafel, { eigenaar, loodsen = 0 }: Vloot) => BASISSNELHEID + tafel.staat.snelheid + loodsen + som(tafel, eigenaar, "snelheid");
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
const BEZETTING = { 2: 2, 3: 4 } as const;
const NIET = "niet";
const BLIND = "ontdekken";
const DOOR = "doorvechten";
const BLIJF = "blijven";
const KLAAR = "klaar";

const wie = (tafel: Tafel, vloot: Vloot) => (vloot.eigenaar ? tafel.huis(vloot.eigenaar) : "Het piratenschip");
const vakVan = (keuze: Keuze) => (keuze as { vak: number }).vak;

function verplaats(tafel: Tafel, vloot: Vloot, plek: Plek): void {
  vloot.vak = plek === "basis" ? null : plek;
  vloot.aankomst = tafel.staat.teller++;
}

/** Wat deze speler op dit lege vakje kan ontdekken: de bovenste kaart of een kaart uit de hand (§11). */
function ontdekopties(tafel: Tafel, speler: string, vak: number): string[] {
  const laag = laagVan(vak) as 2 | 3;
  const { grid, laagdecks } = tafel.staat;
  const familie = tafel.familie(speler);
  if (wachtend(tafel, speler, "ontdek-tol").length > familie.materialen) return [];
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

/** De hele vloot, en dan elk deel ervan dat hier alleen kan vertrekken. */
export function vertrekgroepen(tafel: Tafel, vloot: Vloot): string[][] {
  const heel = vloot.schepen.map((x) => x.id);
  const delen = heel.reduce<string[][]>((uit, x) => [...uit, ...uit.map((g) => [...g, x])], [[]]);
  return [heel, ...delen.filter((mee) => weigerStop(tafel, tafel.staat.vloten, vloot, mee) === null)];
}

const reisdoelen = (tafel: Tafel, vloot: Vloot, stappen: number) =>
  bestemmingen(tafel, vloot, stappen).filter((p) => p === "basis" || magEindigen(tafel, vloot, p));

/** Doorreizen met de hele vloot of een deel ervan. Tussenstops zijn hier niet mogelijk (README). */
export function reiskeuzes(tafel: Tafel, vloot: Vloot, stappen: number): Keuze[] {
  const doelen = reisdoelen(tafel, vloot, stappen);
  return vertrekgroepen(tafel, vloot).flatMap((mee, i) =>
    doelen
      .filter((doel) => weigerIndeling(tafel, vloot, doel, i > 0 ? [{ vak: vloot.vak, mee }] : []) === null)
      .map((doel): Keuze => (i > 0 ? { doel, mee } : doel === "basis" ? doel : { vak: doel })),
  );
}

export function reisDoor(tafel: Tafel, vloot: Vloot, keuze: Keuze, stappen: number, snelheid: number, vandaan = vloot.vak): void {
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

const ligtNaastEigen = (tafel: Tafel, vloot: Vloot) => vlotenVan(tafel, vloot.eigenaar!).some((v) => v.id !== vloot.id && v.vak === vloot.vak);

function vlieg(tafel: Tafel, vloot: Vloot, doel: Plek): void {
  const omhoog = doel !== "basis" && laagVan(doel) > (vloot.vak === null ? 1 : laagVan(vloot.vak));
  verplaats(tafel, vloot, doel);
  if (omhoog && verbruik(tafel, vloot.eigenaar!, "laag-tol") > 0) tafel.neem(vloot.eigenaar!, [{ soort: "geld", aantal: 2 }], true, "tol");
  tafel.meld("beweging", `Een vloot van ${wie(tafel, vloot)} gaat naar ${noem(doel)}`, vloot.eigenaar!);
}

export function zet(tafel: Tafel, vloot: Vloot, doel: Plek, over: number, snelheid: number, vandaan: number | null, bij?: string, lag = false): void {
  const vorig = vloot.vak;
  // Na een tussenstop op het eindvak is de vloot er al: ze houdt dan haar aankomst.
  const alDaar = vorig === doel;
  if (!alDaar) vlieg(tafel, vloot, doel);
  const samen = alDaar ? lag : ligtNaastEigen(tafel, vloot);
  if (bij !== undefined) voegSamen(tafel, vloot, vlootVan(tafel, bij)!);
  if (doel === "basis") return;
  const vijand = tegenstanderOp(tafel, doel, vloot.eigenaar);
  const reis: Reis = { vloot: vloot.id, vandaan, snelheid };
  if (!vijand) {
    sluitAan(tafel, vloot);
    return tafel.eerst({ doe: "aankomst", ...reis, ...(samen && { samen: true }) });
  }
  tafel.eerst({ doe: "doorbraak", ...reis, vak: doel, over });
  // Op een leeg vakje kan de vloot na een patstelling niet terug; dan telt waar de beweging begon.
  begintGevecht(tafel, vloot, vijand, vorig === null || kaartOp(tafel, vorig) ? vorig : vandaan, snelheid);
}

function begintGevecht(tafel: Tafel, aanvaller: Vloot, verdediger: Vloot, vandaan: number | null, terug: number): void {
  tafel.staat.gevecht = {
    vak: aanvaller.vak!,
    ronde: 1,
    aanvaller: aanvaller.id,
    verdediger: verdediger.id,
    vandaan,
    terug: { aanvaller: terug, verdediger: vlootsnelheid(tafel, verdediger) },
    extra: { aanvaller: 0, verdediger: 0 },
    schild: [],
    dekking: { aanvaller: 0, verdediger: 0 },
    decoy: {},
    emp: [],
    gesneuveld: 0,
    geraakt: false,
  };
  tafel.meld("gevecht", `${wie(tafel, aanvaller)} valt ${wie(tafel, verdediger).replace(/^Het/, "het")} aan op ${noem(aanvaller.vak!)}`);
  if (aanvaller.eigenaar && geldt(tafel, "Inzetregels")) betaalWet(tafel, aanvaller.eigenaar, 2, "pot", "Inzetregels");
  tafel.eerst({ doe: "gevechtsronde" });
}

/** De verdediging van dit schip, met een Decoy Suite in het lopende gevecht. */
const pantser = (gevecht: Gevecht | null, schip: Schip) => schip.verdediging + (gevecht?.decoy[schip.id] ?? 0);

/** Alle manieren om schade te verdelen zonder overkill; gelijke schepen geven geen dubbele keuzes. */
export function verdelingen(gevecht: Gevecht | null, vloot: Vloot, schade: number): Record<string, number>[] {
  const schepen = vloot.schepen.filter((x) => !gevecht?.schild.includes(x.id));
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

function schaad(tafel: Tafel, vloot: Vloot, schade: Record<string, number>): void {
  if (Object.values(schade).some((n) => n > 0)) tafel.staat.gevecht!.geraakt = true;
  for (const schip of vloot.schepen) schip.schade += schade[schip.id] ?? 0;
}

type Kant = "aanvaller" | "verdediger";

/** De aanval van een vloot in deze ronde; een schip met een schild doet niet mee (§10, §11). */
function aanval(tafel: Tafel, gevecht: Gevecht, kant: Kant): number {
  const { schepen, eigenaar } = vlootVan(tafel, gevecht[kant])!;
  const vurend = schepen.filter((x) => !gevecht.schild.includes(x.id));
  if (vurend.length === 0) return 0;
  const drie = schepen.length === MAX_SCHEPEN ? som(tafel, eigenaar, "aanvalBijDrie") : 0;
  const wet = aanvalDoorWet(tafel, kant === "aanvaller");
  return Math.max(0, vurend.reduce((totaal, x) => totaal + x.aanval, 0) + som(tafel, eigenaar, "aanval") + drie + gevecht.extra[kant] + wet);
}

/** De schade die deze kant krijgt: eerst Verstevigde Romp, die minstens 1 doorlaat, dan de rest (§11). */
function doorgelaten(tafel: Tafel, gevecht: Gevecht, kant: Kant, schade: number): number {
  const { eigenaar } = vlootVan(tafel, gevecht[kant])!;
  const alsVerdediger = kant === "verdediger" ? som(tafel, eigenaar, "negeerAlsVerdediger") : 0;
  const rest = alsVerdediger + gevecht.dekking[kant] + (gevecht.ronde === 1 ? som(tafel, eigenaar, "negeerEersteRonde") : 0);
  return Math.max(0, Math.max(Math.min(schade, 1), schade - som(tafel, eigenaar, "negeer")) - rest);
}

/** Buiten het gevecht telt een Decoy Suite niet meer; wat het schip daardoor te veel droeg, vervalt (README, vraag 19). */
function zonderDecoy(schip: Schip): void {
  schip.schade = Math.min(schip.schade, schip.verdediging - 1);
}

/** Ruimt het gevecht op en geeft terug wie daarna nog iets mag met de gesneuvelde schepen (Bergingskapitein). */
function eindGevecht(tafel: Tafel): Stap[] {
  const { aanvaller, verdediger, gesneuveld } = tafel.staat.gevecht!;
  for (const id of [aanvaller, verdediger]) for (const schip of vlootVan(tafel, id)?.schepen ?? []) zonderDecoy(schip);
  tafel.staat.gevecht = null;
  return gesneuveld > 0 ? tafel.staat.beurtvolgorde.map((speler) => ({ doe: "berging", speler, aantal: gesneuveld })) : [];
}

/** De Zwarte Kaper, Kolonel Reyk en Admiraal Thessaly: +2 aanval in één gevechtsronde. */
const AANVALSKAART = 2;
/** De kaarten die deze vloot daarvoor kan omdraaien; Thessaly werkt alleen voor een vloot met 3 schepen (Bijlage C). */
const aanvalskaarten = (tafel: Tafel, { eigenaar, schepen }: Vloot): string[] =>
  eigenaar ? [...tapbaar(tafel, eigenaar, "aanval"), ...(schepen.length === MAX_SCHEPEN ? tapbaar(tafel, eigenaar, "aanval-bij-drie") : [])] : [];

/** De inzet die deze kant in deze ronde nog kan doen: fiches (§10) en gekochte personages (§14), elk één keer. */
function inzetten(tafel: Tafel, gevecht: Gevecht, kant: Kant): Keuze[] {
  const vloot = vlootVan(tafel, gevecht[kant])!;
  const vijand = vlootVan(tafel, gevecht[kant === "aanvaller" ? "verdediger" : "aanvaller"])!;
  const werkend = (x: Schip) => !gevecht.emp.includes(x.id) && ficheVan(tafel, x);
  const fiches = vloot.schepen.flatMap((schip): Keuze[] => {
    const fiche = werkend(schip);
    if (!fiche) return [];
    if (fiche.actie === "emp") return vijand.schepen.filter(werkend).map((x) => ({ inzet: schip.id, doel: x.id }));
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

function naarWerf(tafel: Tafel, speler: string, schepen: Schip[]): void {
  tafel.familie(speler).werf.push(...schepen);
  tafel.meld("scheepswerf", `${schepen.length} schip(pen) van ${tafel.huis(speler)} gaan naar de Scheepswerf`, speler);
}

/** Komt een vloot aan op een Safe Haven waar nog geen eigen vloot lag (`samen` bij de aankomst), dan krijgt de speler een extra hoofdactie (§11). */
function safeHavenActie(tafel: Tafel, vloot: Vloot): void {
  for (const { vak, speler } of tafel.staat.havenrechten) {
    if (vak === vloot.vak && speler !== vloot.eigenaar) tafel.geef(speler, [{ soort: "geld", aantal: HAVENGELD }], "Havenrechten");
  }
  const { beurt } = tafel.staat;
  // TESTAANNAME: een gratis beweging buiten een beurt geeft geen extra hoofdactie (README, vraag 47).
  if (!beurt) return;
  beurt.hoofdacties += 1;
  tafel.meld("safe-haven", `${wie(tafel, vloot)} krijgt een extra hoofdactie van ${kaartOp(tafel, vloot.vak!)!.naam}`, vloot.eigenaar!);
}

function geefBonus(tafel: Tafel, speler: string, bonus: Laagbonus): void {
  const familie = tafel.familie(speler);
  if (bonus === "aanschaf") familie.extraAanschaf += 1;
  else if (bonus === "invloedskaart") familie.invloedskaarten = Math.min(HANDLIMIET, familie.invloedskaarten + 1);
  else familie.straks.push(bonus);
}

function opbrengst(tafel: Tafel, speler: string, kaart: Hemellichaam): void {
  tafel.geef(speler, kaart.links, kaart.naam);
  for (const tekst of kaart.open) {
    const fiche = /^(\d+) L(\d)-technologiefiche naar keuze uit de voorraad$/.exec(tekst);
    if (fiche) tafel.eerst({ doe: "gratis-fiche", speler, level: Number(fiche[2]), aantal: Number(fiche[1]) });
    else tafel.meldOpen(kaart.naam, tekst, speler);
  }
}

/** Een claim is een claim in de Dokring of een inname (§11). */
function claimExtra(tafel: Tafel, speler: string, vak: number): void {
  const familie = tafel.familie(speler);
  familie.materialen += som(tafel, speler, "claimMateriaal");
  familie.geld += som(tafel, speler, "claimGeld");
  wetNaClaim(tafel, speler, vak);
}

function claimDokring(tafel: Tafel, vak: number): void {
  const kaart = kaartOp(tafel, vak)!;
  const [eerste] = tafel.staat.vloten.filter((v) => v.vak === vak).sort((a, b) => a.aankomst - b.aankomst);
  if (!eerste) return;
  tafel.meld("claim", `${wie(tafel, eerste)} claimt ${kaart.naam}`, eerste.eigenaar!);
  opbrengst(tafel, eerste.eigenaar!, kaart);
  claimExtra(tafel, eerste.eigenaar!, vak);
  verplaats(tafel, eerste, "basis");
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
    const geld = BEZETTING[kaart.laag as 2 | 3];
    familie.geld += geld;
    familie.vp += kaart.vp;
    s.pot += 1;
    return tafel.meld("bezetting", `${tafel.huis(speler)} houdt ${kaart.naam} bezet: ${geld} geld en ${kaart.vp} VP; de pot krijgt 1 geld`, speler);
  }
  const vp = (vak.ingenomen.includes(speler) ? 0 : kaart.vp) + (vak.verkend === speler ? 1 : 0);
  if (!vak.ingenomen.includes(speler)) vak.ingenomen.push(speler);
  if (vak.verkend === speler) vak.verkend = null;
  familie.vp += vp;
  s.pot += kaart.potwaarde;
  tafel.meld("inname", `${tafel.huis(speler)} neemt ${kaart.naam} in: ${vp} VP; de pot krijgt ${kaart.potwaarde} geld`, speler);
  opbrengst(tafel, speler, kaart);
  claimExtra(tafel, speler, plek);
  if (kaart.bonus) for (let i = 0; i <= som(tafel, speler, "laag3Bonus"); i++) geefBonus(tafel, speler, kaart.bonus);
}

type Ruimtestap =
  | "havenrechten" | "loodsen" | "aankomst" | "ontdek" | "uitwijk" | "leg-kaart" | "gevechtsronde" | "gevechtsinzet" | "treffen" | "commando" | "schade" | "ronde-einde" | "terugtocht" | "doorbraak" | "schip" | "evacuatie" | "berging"
  | "verkenning" | "vloot-weg" | "deep-space" | "terugkeer";

export const RUIMTESTAPPEN: { [D in Ruimtestap]: Afhandeling<StapVan<D>> } = {
  aankomst: {
    voer(tafel, { vloot: id, vandaan, snelheid, samen }) {
      const vloot = vlootVan(tafel, id)!;
      const vak = vloot.vak!;
      // Terug op het vakje waar de beweging begon: dat is geen aankomst.
      if (vak === vandaan) return;
      vervul(tafel, vloot.eigenaar!, { soort: "vakje", vak });
      if (isSafeHaven(tafel, vak)) return samen ? undefined : safeHavenActie(tafel, vloot);
      if (kaartOp(tafel, vak)) return;
      const opties = ontdekopties(tafel, vloot.eigenaar!, vak);
      const reis: Reis = { vloot: id, vandaan, snelheid };
      tafel.eerst(opties.length > 0 ? { doe: "ontdek", ...reis, opties } : { doe: "uitwijk", ...reis });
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
      const tol = verbruik(tafel, speler, "ontdek-tol");
      if (tol > 0) tafel.neem(speler, [{ soort: "materialen", aantal: tol }], false, "tol");
      const s = tafel.staat;
      const { vak } = vlootVan(tafel, id)!;
      const familie = tafel.familie(speler);
      const uitHand = familie.verkenning.find((k) => k.kaart === keuze);
      familie.verkenning = familie.verkenning.filter((k) => k !== uitHand);
      const kaart = tafel.inhoud.hemellichamen.get(uitHand?.kaart ?? s.laagdecks[laagVan(vak!) as 2 | 3].shift()!)!;
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} ontdekt ${kaart.naam}`, speler);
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
  havenrechten: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Op welke Safe Haven leg je de marker van Havenrechten?", opties: safeHavens(tafel).map((vak) => ({ vak })) }),
    antwoord(tafel, { speler }, keuze) {
      const vak = vakVan(keuze);
      tafel.staat.havenrechten.push({ vak, speler });
      tafel.meld("missie", `${tafel.huis(speler)} legt een marker op ${kaartOp(tafel, vak)!.naam}`, speler);
    },
  },
  loodsen: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke vloot krijgt deze generatie +1 snelheid?", opties: vlotenVan(tafel, speler).map((v) => v.id) }),
    antwoord(tafel, { speler }, keuze) {
      const vloot = vlootVan(tafel, keuze as string)!;
      vloot.loodsen = (vloot.loodsen ?? 0) + 1;
      tafel.meld("missie", `Een vloot van ${tafel.huis(speler)} heeft deze generatie +1 snelheid`, speler);
    },
  },
  "leg-kaart": {
    voer(tafel, { speler, kaart }) {
      const { lanes, naam } = tafel.inhoud.hemellichamen.get(kaart)!;
      const symmetrisch = lanes.every((r) => lanes.includes(omgedraaid(r)));
      return { speler, tekst: `Hoe leg je ${naam}?`, opties: symmetrisch ? ["rechtop"] : ["rechtop", "gedraaid"] };
    },
    antwoord(tafel, { vak, vloot, kaart, verkend }, keuze) {
      tafel.staat.grid[vak] = { ...leegVak(kaart), gedraaid: keuze === "gedraaid", verkend };
      if (vloot && isSafeHaven(tafel, vak)) safeHavenActie(tafel, vlootVan(tafel, vloot)!);
    },
  },

  gevechtsronde: {
    voer(tafel) {
      Object.assign(tafel.staat.gevecht!, { geraakt: false, extra: { aanvaller: 0, verdediger: 0 }, dekking: { aanvaller: 0, verdediger: 0 }, schild: [] });
      // TESTAANNAME: eerst zet de aanvaller fiches in, dan de verdediger (README, vraag 18).
      tafel.eerst({ doe: "gevechtsinzet", kant: "aanvaller" }, { doe: "gevechtsinzet", kant: "verdediger" }, { doe: "treffen" });
    },
  },
  gevechtsinzet: {
    voer(tafel, { kant }) {
      const gevecht = tafel.staat.gevecht!;
      const opties = inzetten(tafel, gevecht, kant);
      if (opties.length > 0) return { speler: vlootVan(tafel, gevecht[kant])!.eigenaar!, tekst: "Wat zet je in deze ronde in?", opties: [KLAAR, ...opties] };
    },
    antwoord(tafel, stap, keuze, speler) {
      if (keuze === KLAAR) return;
      const gevecht = tafel.staat.gevecht!;
      const { inzet, doel } = keuze as { inzet: string; doel?: string };
      tafel.eerst(stap);
      const vloot = vlootVan(tafel, gevecht[stap.kant])!;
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
      const { aanvaller, verdediger } = gevecht;
      const schade = (van: Kant, op: Kant) => doorgelaten(tafel, gevecht, op, aanval(tafel, gevecht, van));
      // Beide kanten doen tegelijk schade: de hoogte staat vast voordat iemand verdeelt.
      tafel.eerst(
        { doe: "evacuatie", kant: "aanvaller" },
        { doe: "evacuatie", kant: "verdediger" },
        { doe: "schade", vloot: verdediger, aantal: schade("aanvaller", "verdediger") },
        { doe: "schade", vloot: aanvaller, aantal: schade("verdediger", "aanvaller") },
        { doe: "ronde-einde" },
      );
    },
  },
  /** Veteraan Kade. Alleen een schip uit dit gevecht, en zijn aanval telt deze ronde nog mee (Bijlage C). */
  evacuatie: {
    voer(tafel, { kant }) {
      const { id, eigenaar, schepen } = vlootVan(tafel, tafel.staat.gevecht![kant])!;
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
      const vloot = vlootVan(tafel, tafel.staat.gevecht![kant])!;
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
    voer(tafel, { vloot: id, aantal }) {
      const vloot = vlootVan(tafel, id)!;
      const opties = verdelingen(tafel.staat.gevecht!, vloot, aantal);
      if (!vloot.eigenaar) return schaad(tafel, vloot, opties[0]!);
      return { speler: vloot.eigenaar, tekst: `Verdeel ${aantal} schade over je schepen`, opties: opties.map((schade) => ({ schade })) };
    },
    antwoord: (tafel, { vloot }, keuze) => schaad(tafel, vlootVan(tafel, vloot)!, (keuze as { schade: Record<string, number> }).schade),
  },
  "ronde-einde": {
    voer(tafel) {
      const s = tafel.staat;
      const gevecht = s.gevecht!;
      const [a, v] = [vlootVan(tafel, gevecht.aanvaller)!, vlootVan(tafel, gevecht.verdediger)!];
      const gedood = ruimOp(tafel, v);
      ruimOp(tafel, a);
      if (a.schepen.length === 0 || v.schepen.length === 0) {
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
      const vloot = vlootVan(tafel, gevecht[kant])!;
      const wegen = vloot.eigenaar ? [...terugwegen(tafel, vloot, gevecht.terug[kant]).keys()].map((vak) => ({ vak })) : [];
      if (wegen.length === 0) return vechtDoor(tafel, kant);
      return { speler: vloot.eigenaar!, tekst: "Waarheen trek je terug?", opties: verplicht ? wegen : [DOOR, ...wegen] };
    },
    antwoord(tafel, { kant }, keuze) {
      if (keuze === DOOR) return vechtDoor(tafel, kant);
      const gevecht = tafel.staat.gevecht!;
      const vloot = vlootVan(tafel, gevecht[kant])!;
      const doel = vakVan(keuze);
      const over = gevecht.terug[kant] - terugwegen(tafel, vloot, gevecht.terug[kant]).get(doel)!;
      const vandaan = vloot.vak;
      const naloop = eindGevecht(tafel);
      verplaats(tafel, vloot, doel);
      tafel.meld("terugtocht", `${wie(tafel, vloot)} trekt terug naar ${noem(doel)}`, vloot.eigenaar!);
      sluitAan(tafel, vloot);
      const vijand = tegenstanderOp(tafel, doel, vloot.eigenaar);
      if (vijand) begintGevecht(tafel, vloot, vijand, vandaan, over);
      tafel.eerst(...naloop);
    },
  },
  doorbraak: {
    voer(tafel, { vloot: id, vak, over }) {
      const vloot = vlootVan(tafel, id);
      if (!vloot || vloot.vak !== vak) return;
      return { speler: vloot.eigenaar!, tekst: "Je wint. Blijf je, of reis je door?", opties: [BLIJF, ...reiskeuzes(tafel, vloot, over)] };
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
      const opties = [BLIJF, ...reiskeuzes(tafel, vloot, vlootsnelheid(tafel, vloot))];
      return { speler: vloot.eigenaar!, tekst: "Doe je met deze vloot een extra beweging?", opties };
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
    voer(tafel, { speler, waarden }) {
      const plekken = vlotenVan(tafel, speler)
        .filter((v) => v.vak !== null && laagVan(v.vak) === 1 && v.schepen.length < MAX_SCHEPEN)
        .map((v) => ({ vloot: v.id, vak: v.vak! }));
      if (vlotenVan(tafel, speler).length < vlootlimiet(tafel, speler)) plekken.push(...DOKRING.map((vak) => ({ vloot: "nieuw", vak })));
      const doelen = plekken.length > 0 ? plekken : [{ vloot: "scheepswerf", vak: null }];
      return { speler, tekst: "Kies je gratis schip en waar het komt", opties: (waarden ? [waarden] : BASISSCHEPEN).flatMap((schip) => doelen.map((d) => ({ schip, ...d }))) };
    },
    antwoord(tafel, _, keuze, speler) {
      const { schip: waarden, vloot, vak } = keuze as { schip: string; vloot: string; vak: number | null };
      const schip = maakSchip(tafel, waarden);
      if (vloot === "scheepswerf") return naarWerf(tafel, speler, [schip]);
      if (vloot === "nieuw") maakVloot(tafel, speler, vak!, [schip]);
      else vlootVan(tafel, vloot)!.schepen.push(schip);
      tafel.meld("schip", `${tafel.huis(speler)} krijgt een schip ${waarden} in ${noem(vak!)}`, speler);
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
        if (kaartOp(tafel, vak)?.soort !== "hemellichaam") return;
        if (laagVan(vak) === 1) claimDokring(tafel, vak);
        else claimLaag(tafel, vak);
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
      verplaats(tafel, vlootVan(tafel, keuze as string)!, "basis");
      tafel.eerst(stap);
    },
  },
};

/** Na de keuze van de aanvaller mag de verdediger; blijven beide, dan volgt een nieuwe ronde (§11). */
function vechtDoor(tafel: Tafel, kant: Kant): void {
  tafel.eerst(kant === "aanvaller" ? { doe: "terugtocht", kant: "verdediger", verplicht: false } : { doe: "gevechtsronde" });
}

/** Terug naar waar de beweging begon, of naar de basis als daar nu een vijand, geen kaart of te veel eigen schepen liggen (§11). */
function naarBegin(tafel: Tafel, vloot: Vloot, vandaan: number | null, reden: string): void {
  const plek = vandaan === null || !kaartOp(tafel, vandaan) || tegenstanderOp(tafel, vandaan, vloot.eigenaar) || !pastOp(tafel, vloot, vandaan) ? "basis" : vandaan;
  verplaats(tafel, vloot, plek);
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
  for (const vloot of s.vloten) vloot.schepen = vloot.schepen.filter((x) => !x.drone);
  for (const familie of Object.values(s.families)) familie.werf = familie.werf.filter((x) => !x.drone);
  s.vloten = s.vloten.filter((v) => v.schepen.length > 0 && (v.tot === null || v.tot > s.generatie));
  for (const schip of [...s.vloten.flatMap((v) => v.schepen), ...Object.values(s.families).flatMap((f) => f.werf)]) schip.schade = 0;
}
