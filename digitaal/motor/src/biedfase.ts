import { koopbareTegels, koopTussendoor, plekVrij } from "./aanschaf.ts";
import { bezet, bordregel, heropener, isDicht, legBlokje, plaatsVan, weigerBlokje, weigerTegel } from "./bordpersonages.ts";
import { handelsvoorstellen, weigerHandel } from "./havenhandel.ts";
import { voerAfkoop } from "./afkoop.ts";
import { bestemmingen, beweeg, kiesBonus, plaatsWerk, reishulp, teVer, verbruikFiche, vertrekgroepen, viaVan, vlootsnelheid, vrijeBonussen, weigerRoute, weigerWerk } from "./deepspace.ts";
import {
  bereik, DOKRING, kaartOp, laagVan, magLos, maakSchip, maakVloot, MAX_SCHEPEN, reach, VAKKEN, vlotenVan, vlootlimiet, vlootVan, type Reishulp,
} from "./grid.ts";
import { incentivezetten, magOpenBieden, plaatsIncentive, vervul, weigerIncentive } from "./incentives.ts";
import { afkoopkorting, betaalInvloed, gebruikAbility, gebruikKlaar, heeftAbility, kaartzetten, klaarliggend, speelKaart, weigerInvloed, weigerKaart } from "./invloedskaarten.ts";
import { activeringsprijs, betaalActivering, draaiOm, gratisTechniek, koopeffect, tapbaar, verbruik, wachtend, WERKPLAATSNAAM } from "./personages.ts";
import { gebruikPTegel, isPTegel, weigerPTegel } from "./ptegels.ts";
import { isWerkplaats, werkplaatstegel, type Versnellerstap } from "./inhoud.ts";
import type { Afhandeling, Bod, Conversie, MogelijkeZet, Scheepstype, Schip, StapVan, Tegelgebruik, Tussenstop, Tweelingplaats, Vloot, Werkplaats, Zet } from "./staat.ts";
import { KORTING_VANAF, Regelfout, type Tafel } from "./tafel.ts";
import { arbeid, beginHerstemming, herstembaar, kolonistprijs, missietoeslag, techniekprijs, tegelprijs, technischeKorting, wetNaActivering, wetNaBijdrage, wetNaTechniek } from "./wetten.ts";
import { bouwSchipdeel, weigerDeel } from "./generatieschip.ts";
import { alleSchepen, eigenSchepen, ficheVan, legFiche, som as voordeel, subactierecht, VERDEDIGINGSWERK, voorraad, type Techniek } from "./techniek.ts";

type Beurtzet = Exclude<Zet, { soort: "antwoord" }>;
type ZetVan<S extends Beurtzet["soort"]> = Extract<Beurtzet, { soort: S }>;

interface Handeling<Z extends Beurtzet> {
  paragraaf: string;
  kost(zet: Z, tafel: Tafel): "hoofdactie" | "gridactie" | null;
  /** Alle zetten van deze soort die op het bord aan te wijzen zijn, ook als ze nu niet mogen. */
  kandidaten(tafel: Tafel, speler: string): Z[];
  /** Waarom deze zet niet mag, of null. */
  weiger(tafel: Tafel, zet: Z): string | null;
  voer(tafel: Tafel, zet: Z): void;
}

const genoeg = (heb: number, nodig: number, wat: string) => (heb < nodig ? `Dit kost ${nodig} ${wat}; je hebt er ${heb}` : null);

const plekVan = (tafel: Tafel, kaart: string) => tafel.staat.lijn.indexOf(kaart) + 1;

const weigerPlek = (tafel: Tafel, kaart: string) => (plekVan(tafel, kaart) === 0 ? "Deze kaart ligt niet op de ontwikkelingslijn" : null);
/** Het geld dat een kaart op de lijn goedkoper is; met Predictive Analysis ook op de eerste plekken (§14, Bijlage A). */
const lijnkorting = (tafel: Tafel, speler: string, kaart: string) => {
  const plek = plekVan(tafel, kaart);
  return plek >= KORTING_VANAF || (plek > 0 && voordeel(tafel, speler, "lijnkorting") > 0) ? 1 : 0;
};

/** Een gereserveerde kaart heeft alleen de korting van de reservering, niet die van de plek op de lijn (§14). */
export const RESERVEERKORTING = 2;
const gereserveerd = (tafel: Tafel, speler: string, kaart: string) => tafel.familie(speler).reserveringen.includes(kaart);
const isKolonist = (tafel: Tafel, kaart: string) => tafel.kaart(kaart).categorie === "Kolonisten";
/** De prijs in geld, met wat de pot bij een Kolonist meebetaalt (§14, wet 9). `korting`: van een versneller, in plaats van die van de plek of de reservering. */
export function koopprijs(tafel: Tafel, speler: string, kaart: string, korting?: number): { prijs: number; uitPot: number } {
  const eigen = gereserveerd(tafel, speler, kaart) ? (tafel.familie(speler).reservekorting[kaart] ?? RESERVEERKORTING) : lijnkorting(tafel, speler, kaart);
  const prijs = Math.max(0, tafel.kaart(kaart).prijs - (korting ?? eigen));
  return isKolonist(tafel, kaart) ? kolonistprijs(tafel, prijs) : { prijs, uitPot: 0 };
}
const afkoopprijs = (tafel: Tafel, speler: string, kaart: string) =>
  afkoopkorting(tafel, speler, Math.max(0, tafel.kaart(kaart).afkoopprijs - voordeel(tafel, speler, "afkoopkorting")));

/** Het personage komt in huis en doet wat er bij kopen op de kaart staat. */
export function voerKoopeffect(tafel: Tafel, speler: string, kaart: string): void {
  const { naam, opbrengst, tokens } = tafel.kaart(kaart);
  if (isKolonist(tafel, kaart)) tafel.staat.kolonisten += 1;
  tafel.familie(speler).kaarten.push(kaart);
  const effect = koopeffect(tafel, kaart);
  const baten = effect ? [...(effect.baten ?? []), ...tokens] : opbrengst!;
  if (baten.length > 0) tafel.geef(speler, baten, naam);
  effect?.voer?.(tafel, speler);
  vervul(tafel, speler, { soort: "kaart", actie: "kopen", kaart });
}

/** De kaarten die deze familie met een versneller direct kan kopen, met deze korting; `vooraf` betaalt zij eerst (Bijlage B). */
export const directTeKoop = (tafel: Tafel, speler: string, kaarten: string[], korting: number): string[] =>
  kaarten.filter((kaart) => {
    const { voorwaarde, opbrengst } = tafel.kaart(kaart);
    const effect = koopeffect(tafel, kaart);
    return (
      !tafel.tekort(speler, voorwaarde, voordeel(tafel, speler, "voorwaardekorting")) &&
      tafel.familie(speler).geld >= koopprijs(tafel, speler, kaart, korting).prijs &&
      Boolean(opbrengst || effect) &&
      !effect?.weiger?.(tafel, speler)
    );
  });

/** Koopt een kaart van de lijn of van de stapel, zonder hoofdactie (Bijlage B). */
export function koopDirect(tafel: Tafel, speler: string, kaart: string, korting: number): void {
  const { prijs, uitPot } = koopprijs(tafel, speler, kaart, korting);
  tafel.familie(speler).geld -= prijs;
  tafel.staat.pot -= uitPot;
  tafel.meld("koop", `${tafel.huis(speler)} koopt ${tafel.kaart(kaart).naam} voor ${prijs} geld`, speler);
  const { lijn, ontwikkelstapel } = tafel.staat;
  if (lijn.includes(kaart)) haalVanLijn(tafel, kaart);
  else ontwikkelstapel.splice(ontwikkelstapel.indexOf(kaart), 1);
  voerKoopeffect(tafel, speler, kaart);
}

export function haalVanLijn(tafel: Tafel, kaart: string): void {
  const s = tafel.staat;
  s.lijn.splice(s.lijn.indexOf(kaart), 1);
  tafel.vulLijnAan();
}

/** Van elke afkoop gaat 2 geld naar de pot, de rest naar de bank (§14). */
const AFKOOP_NAAR_POT = 2;

const missieVan = (tafel: Tafel) => tafel.inhoud.missies.find((m) => m.id === tafel.staat.missie.id)!;

export function vpOpPositie(tafel: Tafel, positie: number): number {
  const { vpPerPositie } = missieVan(tafel);
  return vpPerPositie[Math.min(positie, vpPerPositie.length - 1)]!;
}

export function prijsOpPositie(tafel: Tafel, positie: number): number {
  const { prijsPerPositie } = missieVan(tafel);
  return prijsPerPositie[Math.min(positie, prijsPerPositie.length - 1)]!;
}

/** N − 1 vakjes; de drempel is de som van alle linkerposities (§8). */
export function barometerdrempel(tafel: Tafel): number {
  const vakjes = tafel.staat.beurtvolgorde.length - 1;
  return [...Array(vakjes).keys()].reduce((som, i) => som + prijsOpPositie(tafel, i), 0);
}

/** Wat de volgende bijdrage links kost; met Dubbele bijdrage zijn het er twee na elkaar. */
const bijdragen = (tafel: Tafel, speler: string): number[] =>
  Array.from({ length: klaarliggend(tafel, speler, DUBBEL) ? 2 : 1 }, (_, i) => prijsOpPositie(tafel, tafel.staat.missie.links.length + i) + missietoeslag(tafel));

const DUBBEL = "IE-dubbele-bijdrage";
/** Publieke garantie schuift de barometer verder zonder dat het geld kost (§14). */
const GARANTIE = 4;
function geefGarantie(tafel: Tafel, speler: string): void {
  if (gebruikKlaar(tafel, speler, "IE-publieke-garantie")) tafel.staat.missie.barometer += GARANTIE;
}

function weigerBouwploeg(tafel: Tafel, speler: string): string | null {
  return koopbareTegels(tafel, speler).length > 0 ? null : "Er is geen tegel die je daarna nog kunt kopen";
}

const HEADHUNTERKORTING = 4;
const VLAM = "Door de Zonnevlam krijg je geen gridactie";
const zonnevlam = (tafel: Tafel) => tafel.staat.zonnevlam === "nu";
/** De laagdecks binnen je Reach waar nog kaarten in zitten. */
const gridlagen = (tafel: Tafel, speler: string) => ([2, 3] as const).filter((laag) => laag <= reach(tafel, speler) && tafel.staat.laagdecks[laag].length > 0);
/** De P-tegels die nog open zijn en die deze familie nu zonder P kan gebruiken (Bijlage B). */
const vrijePTegels = (tafel: Tafel, speler: string) =>
  tafel.staat.tegels.map((t) => t.id).filter((id) => (tafel.tegel(id).activering?.P ?? 0) > 0 && !isDicht(tafel, id, id) && tegelzetten(tafel, speler, id, true).some((zet) => zet.soort === "p-tegel"));

/** Rekent uit wat er kan als deze familie dit bedrag al heeft betaald. */
function naUitgave<T>(tafel: Tafel, speler: string, bedrag: number, reken: () => T): T {
  const familie = tafel.familie(speler);
  familie.geld -= bedrag;
  try {
    return reken();
  } finally {
    familie.geld += bedrag;
  }
}

/** Een versneller die nu niets kan opleveren, is niet te koop (Bijlage B). */
const VERSNELLEREIS: Partial<Record<Versnellerstap, (tafel: Tafel, speler: string) => string | null>> = {
  bouwploeg: weigerBouwploeg,
  headhunter: (tafel, speler) => (directTeKoop(tafel, speler, tafel.staat.lijn, HEADHUNTERKORTING).length > 0 ? null : "Er ligt geen kaart op de lijn die je daarna nog kunt kopen"),
  enginekaart: (tafel, speler) => (gratisTechniek(tafel, speler, "engine", 1).length > 0 ? null : "Je hebt alle enginekaarten van level 1 al"),
  upgrade: (tafel, speler) => (gratisTechniek(tafel, speler, "upgrade", 1).length > 0 ? null : "Je hebt alle upgrades van level 1 al"),
  loodsen: (tafel, speler) => (zonnevlam(tafel) && gridlagen(tafel, speler).length === 0 ? `Er is geen laagdeck binnen je Reach. ${VLAM}` : null),
  agendazetter: (tafel) => (herstembaar(tafel).length > 0 ? null : "Er is geen geldende wet waarover de tafel deze generatie nog opnieuw kan stemmen"),
  leerwerkplaats: (tafel, speler) => (vrijePTegels(tafel, speler).length > 0 ? null : "Er is geen vrije P-tegel die je daarna nog kunt gebruiken"),
};

/** Eén gridactie extra in deze beurt; tijdens de Zonnevlam kan niemand iets op het grid doen. */
export function extraGridactie(tafel: Tafel, speler: string, bron: string, soort = "missie"): void {
  if (zonnevlam(tafel)) return tafel.meld(soort, VLAM, speler);
  tafel.staat.beurt!.gridacties += 1;
  tafel.meld(soort, `${tafel.huis(speler)} heeft deze beurt 1 extra gridactie door ${bron}`, speler);
}

type Versnellervraag = "headhunter" | "talentscout" | "leerwerkplaats" | "gridkaarten";
/** Wat een versneller in gang zet die niet als opbrengst te lezen is (Bijlage B). */
function startVersneller(tafel: Tafel, speler: string, stap: Versnellerstap, naam: string): void {
  if (stap === "enginekaart") return tafel.eerst({ doe: "gratis-techniek", speler, soort: "engine", level: 1 });
  if (stap === "upgrade") return tafel.eerst({ doe: "gratis-techniek", speler, soort: "upgrade", level: 1 });
  if (stap === "havenrechten" || stap === "loodsen") {
    extraGridactie(tafel, speler, naam);
    return tafel.eerst(stap === "loodsen" ? { doe: "gridkaarten", speler } : { doe: "schip", speler, waarden: "2-3", haven: true });
  }
  tafel.eerst({ doe: stap, speler });
}

const GRIDKAARTEN = 2;
const SCOUTKAARTEN = 3;
const SCOUTKORTING = 2;
const NIET = "niet";
export const VERSNELLERSTAPPEN: { [D in Versnellervraag]: Afhandeling<StapVan<D>> } = {
  headhunter: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke kaart van de lijn koop je met Headhunter?", opties: directTeKoop(tafel, speler, tafel.staat.lijn, HEADHUNTERKORTING) }),
    antwoord: (tafel, { speler }, keuze) => koopDirect(tafel, speler, keuze as string, HEADHUNTERKORTING),
  },
  /** Wat de familie niet koopt, blijft in dezelfde volgorde op de stapel. */
  talentscout: {
    voer(tafel, { speler }) {
      const s = tafel.staat;
      if (s.ontwikkelstapel.length < SCOUTKAARTEN) s.ontwikkelstapel.push(...tafel.schud(s.aflegstapel.splice(0)));
      const boven = s.ontwikkelstapel.slice(0, SCOUTKAARTEN);
      tafel.onthuld = true;
      tafel.fluister("verkenning", `Bovenop de ontwikkelingsstapel liggen, in deze volgorde: ${boven.map((k) => tafel.kaart(k).naam).join(", ")}`, speler);
      const opties = directTeKoop(tafel, speler, boven, SCOUTKORTING);
      if (opties.length > 0) return { speler, tekst: "Welke kaart koop je met Talentscout?", opties: [NIET, ...opties], geheim: true };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze !== NIET) koopDirect(tafel, speler, keuze as string, SCOUTKORTING);
    },
  },
  leerwerkplaats: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke P-tegel gebruik je met de Leerwerkplaats?", opties: vrijePTegels(tafel, speler) }),
    antwoord(tafel, { speler }, keuze) {
      const tegel = keuze as string;
      gebruikTegel(tafel, tegel, tegelzetten(tafel, speler, tegel, true).find((zet) => zet.soort === "p-tegel")!, true);
    },
  },
  gridkaarten: {
    voer(tafel, { speler }) {
      const lagen = gridlagen(tafel, speler);
      if (lagen.length > 0) return { speler, tekst: "Uit welke laag neem je gridkaarten in je hand?", opties: lagen.map((laag) => ({ laag })) };
      tafel.meld("verkenning", `Er is geen laagdeck binnen de Reach van ${tafel.huis(speler)}`, speler);
    },
    antwoord(tafel, { speler }, keuze) {
      const { laag } = keuze as { laag: 2 | 3 };
      const kaarten = tafel.staat.laagdecks[laag].splice(0, GRIDKAARTEN);
      tafel.onthuld = true;
      tafel.familie(speler).verkenning.push(...kaarten.map((kaart) => ({ kaart, laag, vp: false })));
      tafel.meld("verkenning", `${tafel.huis(speler)} neemt ${kaarten.length} kaarten uit het deck van laag ${laag} in de hand`, speler);
      tafel.fluister("verkenning", `Je houdt in je hand: ${kaarten.map((k) => tafel.inhoud.hemellichamen.get(k)!.naam).join(" en ")}`, speler);
    },
  },
};

function betaalMissie(tafel: Tafel, speler: string, bedrag: number): void {
  tafel.familie(speler).geld -= bedrag;
  tafel.staat.pot += Math.min(bedrag, missieVan(tafel).naarPot);
  tafel.staat.missie.barometer += bedrag;
}

/** Ruilkoersen met de pot (§12). De materialen komen uit en gaan naar de bank. */
const KOERSEN: Record<Conversie, { geld: number; materialen: number; invloed: number }> = {
  "materiaal-verkopen": { geld: 2, materialen: -1, invloed: 0 },
  "materiaal-kopen": { geld: -3, materialen: 1, invloed: 0 },
  "invloed-voor-geld": { geld: 2, materialen: 0, invloed: -1 },
  "invloed-voor-materiaal": { geld: 0, materialen: 1, invloed: -1 },
};
/** Voor Monopolist Vance rekent de pot geen marge (Bijlage C). */
const MARGEVRIJ: typeof KOERSEN = {
  ...KOERSEN,
  "materiaal-kopen": { geld: -2, materialen: 1, invloed: 0 },
  "invloed-voor-geld": { geld: 3, materialen: 0, invloed: -1 },
};
export const ruilkoersen = (tafel: Tafel, speler: string) => (voordeel(tafel, speler, "margevrij") > 0 ? MARGEVRIJ : KOERSEN);
/** De gewone ruilactie is op, maar het bord van Huis Orsini geeft er nog één (§4). */
export const ruilViaBord = (tafel: Tafel, speler: string) => tafel.familie(speler).ruilacties >= 1 + voordeel(tafel, speler, "ruilacties") && tafel.bordOver(speler, "ruil");
/** Marktspeculant: wat de pot per materiaal betaalt. */
export const SPECULATIEPRIJS = 3;
export const MARKTPRIJS = 2;
const KOERIERSLOON = 2;
const KOERIER = "koeriersdienst";
const KOERIERTEGEL = werkplaatstegel("koeriersdienst");
const PROWESS = "technological-prowess";
const HERSTRUCTURERING = "herstructurering";
const HOOGSTE_LEVEL = 4;
/** Huis Sarra kan pas vanaf deze generatie opnieuw laten stemmen (§4). */
const HERSTEMMING_VANAF = 3;
const CONVERSIES = Object.keys(KOERSEN) as Conversie[];
const RUILEN = [1, 2, 3].flatMap((aantal) => meervoud(CONVERSIES, aantal));

function meervoud<T>(lijst: T[], aantal: number): T[][] {
  if (aantal === 0) return [[]];
  return lijst.flatMap((x, i) => meervoud(lijst.slice(i), aantal - 1).map((rest) => [x, ...rest]));
}

const som = (getallen: number[]) => getallen.reduce((a, b) => a + b, 0);

/** Geldprijs op de Scheepswerf; elk schip kost ook 1 materiaal (§9, §11). */
export const SCHEEPSPRIJS: Record<Scheepstype, number> = { "2-1": 2, "1-2": 2, "2-2": 4 };
const SCHEEPSAANKOPEN = [0, 1, 2, 3].flatMap((aantal) => meervoud(Object.keys(SCHEEPSPRIJS) as Scheepstype[], aantal));

/** Prijs van een verdedigingswerk; het kost ook 1 materiaal (§9, §11). */
const WERKPRIJS = 1;
/** Zonder deze upgrade kun je geen verdedigingswerk kopen (§11). */
const WERKUPGRADE = "Railgun-sloten";
const kanWerkKopen = (tafel: Tafel, speler: string) =>
  tafel.familie(speler).techniek.some((id) => tafel.inhoud.techniek.get(id)!.tekst.startsWith(`${WERKUPGRADE} `));

const eigenVloot = (tafel: Tafel, speler: string, id: string) => {
  const vloot = vlootVan(tafel, id);
  return vloot?.eigenaar === speler ? vloot : undefined;
};
const inDokring = (vloot: Vloot) => vloot.vak !== null && laagVan(vloot.vak) === 1;
/** De snelheid in deze gridactie, met de Prospecteerders, het familiebord en de Smokkelaarsloods. */
export const gridsnelheid = (tafel: Tafel, vloot: Vloot) =>
  vlootsnelheid(tafel, vloot) + tafel.staat.beurt!.snelheid + wachtend(tafel, vloot.eigenaar!, "grid-sneller").length + (klaarliggend(tafel, vloot.eigenaar!, "IE-naverbrander") ? 1 : 0);
/** Wat een vloot in deze beweging extra kan, met haar fiches en een Smokkelroute (§10, §14). */
export function beweeghulp(tafel: Tafel, vloot: Vloot, fiches: string[] = []): Reishulp {
  const hulp = reishulp(tafel, vloot, fiches);
  const smokkel = klaarliggend(tafel, vloot.eigenaar!, "IE-smokkelroute")?.keuze;
  return { gaten: hulp.gaten + (smokkel === "verbinding" ? 1 : 0), blokkades: hulp.blokkades + (smokkel === "blokkade" ? 1 : 0) };
}
/** Kan de familie die aan de beurt is nog een vloot bewegen, met haar gridactie of met Extra vlucht? */
export const kanBewegen = (tafel: Tafel): boolean => {
  const beurt = tafel.staat.beurt!;
  return beurt.gridacties > 0 || klaarliggend(tafel, beurt.speler, VLUCHT) !== undefined;
};
const VLUCHT = "IE-extra-vlucht";
const moetOpenBieden = (tafel: Tafel, speler: string) => wachtend(tafel, speler, "bod-open").length > 0;
const heeftSnelheidsbord = (tafel: Tafel, speler: string) => tafel.inhoud.families.find((f) => f.id === speler)!.eenmalig === "snelheid";

function deelverzamelingen<T>(lijst: T[]): T[][] {
  return lijst.reduce<T[][]>((uit, x) => [...uit, ...uit.map((deel) => [...deel, x])], [[]]);
}

const heeftReisfiche = (tafel: Tafel, schip: Schip) => ["stuwers", "navigator", "blokkade"].includes(ficheVan(tafel, schip)?.actie ?? "");
/** De eigen vloten in de Dokring of de basis waar deze vloot bij kan gaan (§11). */
const eigenVlotenOp = (tafel: Tafel, speler: string, vloot: Vloot, doel: number | "basis") => {
  const vak = doel === "basis" ? null : doel;
  return magLos(vak) && vak !== vloot.vak ? vlotenVan(tafel, speler).filter((v) => v.vak === vak).map((v) => v.id) : [];
};
/** De schepen waarmee een beweging begint, na een tussenstop op het vertrekpunt. */
const vertrekkers = (tafel: Tafel, vloot: Vloot, route: Tussenstop[]) =>
  route[0]?.vak === vloot.vak ? eigenSchepen(tafel, vloot.eigenaar!).filter((x) => route[0]!.mee.includes(x.id)) : vloot.schepen;
const vlootMet = (tafel: Tafel, speler: string, schip: string) => vlotenVan(tafel, speler).find((v) => v.schepen.some((x) => x.id === schip));

/** De ability van de Denktank: één keer per biedfase kopen wat deze biedfase al verkocht is (§7). */
const DENKTANK = "FA-denktank";
const WERF = "IN-scheepswerf-l1";
function kanDenktank(tafel: Tafel, speler: string): boolean {
  return heeftAbility(tafel, speler, DENKTANK);
}

/** De drempel blijft die van de kaart; de prijs schuift mee als de tegel is verplaatst (§7, Herstructurering). TESTAANNAME: ook in de Tinkerwerkplaats (README, vraag 78). */
const prijsVan = (tafel: Tafel, speler: string, { prijs, eis, tegel }: Techniek) => techniekprijs(tafel, speler, prijs + tafel.prijsschuif(tegel), eis);

/** Een upgrade kost ook P, maar niet via de Getijdencentrale; een korting of toeslag verandert de P niet (§10). */
const populatieVoor = (tafel: Tafel, { P }: Techniek) => (tafel.zonderP ? 0 : P);

/** De korting geldt per aankoop, dus één keer per gridactie (README, vraag 22). */
const scheepsprijs = (tafel: Tafel, speler: string, koop: Scheepstype[], werken: number) =>
  som(koop.map((type) => SCHEEPSPRIJS[type])) + werken * WERKPRIJS - voordeel(tafel, speler, "werfkorting");
/** Schepen en verdedigingswerken kopen is een activatie; alleen schepen terughalen kost niets (§9). */
const werfprijs = (tafel: Tafel, speler: string, koop: Scheepstype[], werken: number) =>
  koop.length + werken === 0 ? 0 : activeringsprijs(tafel, speler, WERF, scheepsprijs(tafel, speler, koop, werken), null);

function weigerDokplek(tafel: Tafel, speler: string, id: string, vak: number | null, aantal: number): string | null {
  if (id === "nieuw") {
    const limiet = vlootlimiet(tafel, speler);
    if (vlotenVan(tafel, speler).length >= limiet) return `Je mag ${limiet} ${limiet > 1 ? "vloten" : "vloot"} hebben`;
    return vak === null || !DOKRING.includes(vak) ? "Nieuwe schepen komen in de Dokring" : null;
  }
  const vloot = eigenVloot(tafel, speler, id);
  if (!vloot) return "Dit is niet jouw vloot";
  if (!inDokring(vloot)) return "Nieuwe schepen komen in de Dokring; deze vloot ligt daar niet";
  return vloot.schepen.length + aantal > MAX_SCHEPEN ? "Een vloot heeft hooguit 3 schepen" : null;
}

export function brengNaarDokring(tafel: Tafel, speler: string, id: string, vak: number | null, schepen: Schip[]): void {
  if (id === "nieuw") maakVloot(tafel, speler, vak!, schepen);
  else eigenVloot(tafel, speler, id)!.schepen.push(...schepen);
  tafel.meld("scheepswerf", `${tafel.huis(speler)} brengt ${schepen.length} schip(pen) naar de Dokring: ${schepen.map((x) => `${x.aanval}-${x.verdediging}`).join(", ")}`, speler);
}

const dokplekken = (tafel: Tafel, speler: string) => [
  ...DOKRING.map((vak) => ({ vloot: "nieuw", vak: vak as number | null })),
  ...vlotenVan(tafel, speler).filter((v) => inDokring(v)).map((v) => ({ vloot: v.id, vak: null })),
];

/** Prijs en opbrengst van Publieke Werken (§9). */
export const PUBLIEKE_WERKEN = { P: 1, vp: 1, materialen: 1, onderhoud: 3 } as const;

const MUNTEN = [1, 3, 5] as const;

function weigerMunt(tafel: Tafel, { factie, munt }: Bod): string | null {
  if (!tafel.inhoud.facties.some((f) => f.id === factie)) return "Onbekende factie";
  return MUNTEN.includes(munt) ? null : "Bied met een munt van 1, 3 of 5";
}

function legBod(tafel: Tafel, speler: string, bod: Bod): void {
  const { factie, munt, open } = bod;
  const familie = tafel.familie(speler);
  familie.geld -= munt;
  familie.biedingen.push(bod);
  if (open) {
    tafel.meld("bod", `${tafel.huis(speler)} biedt open ${munt} geld op ${tafel.factie(factie)}`, speler);
    if (munt === 5) vervul(tafel, speler, { soort: "factie", factie });
    return;
  }
  tafel.meld("bod", `${tafel.huis(speler)} biedt ${munt} geld op een geheime factie`, speler);
  tafel.fluister("eigen-bod", `Je biedt ${munt} geld op ${tafel.factie(factie)}`, speler);
}

const tegelVan = (tafel: Tafel, zet: Tegelgebruik) =>
  zet.soort === "p-tegel" ? zet.tegel : zet.soort === "scheepswerf" ? WERF : tafel.inhoud.techniek.get(zet.techniek)?.tegel;
/** De tegel waar je in deze werkplaats hetzelfde kunt doen. */
const tweeling = (w: Werkplaats) => (w.soort === "tinkerwerkplaats" ? w.tegel : w.soort === "vashti-fabriek" ? WERF : null);

/** Dezelfde handeling, maar dan ook in de Vashti Fabriek of de Tinkerwerkplaats (Bijlage C). */
function inWerkplaats<Z extends Tegelgebruik>(handeling: Handeling<Z>): Handeling<Z> {
  const zoek = (tafel: Tafel, zet: Z) => tafel.staat.werkplaatsen.find((w) => w.soort === zet.werkplaats && tweeling(w) === tegelVan(tafel, zet)) ?? null;
  const met = <T>(tafel: Tafel, zet: Z, wat: () => T): T => {
    tafel.werkplaats = zet.werkplaats ? zoek(tafel, zet) : null;
    try {
      return wat();
    } finally {
      tafel.werkplaats = null;
    }
  };
  return {
    ...handeling,
    kandidaten(tafel, speler) {
      const zetten = handeling.kandidaten(tafel, speler);
      const extra = tafel.staat.werkplaatsen.filter(tweeling).flatMap((w) =>
        zetten
          .filter((zet) => tegelVan(tafel, zet) === tweeling(w) && (w.soort !== "vashti-fabriek" || (zet.soort === "scheepswerf" && zet.koop.length > 0 && zet.terug.length === 0)))
          .map((zet) => ({ ...zet, werkplaats: w.soort as Tweelingplaats })),
      );
      return [...zetten, ...extra];
    },
    weiger: (tafel, zet) => (zet.werkplaats && !zoek(tafel, zet) ? "Deze werkplaats ligt hier niet" : met(tafel, zet, () => handeling.weiger(tafel, zet))),
    voer(tafel, zet) {
      const werkplaats = zet.werkplaats ? zoek(tafel, zet) : null;
      met(tafel, zet, () => handeling.voer(tafel, zet));
      const activeert = zet.soort !== "scheepswerf" || zet.koop.length + (zet.werken ?? 0) > 0;
      if (werkplaats && werkplaats.eigenaar !== zet.speler && activeert) {
        tafel.geef(werkplaats.eigenaar, [{ soort: "geld", aantal: WERKPLAATSLOON }], WERKPLAATSNAAM[werkplaats.soort]);
      }
    },
  };
}
/** Wat de eigenaar van de bank krijgt als een ander in zijn werkplaats activeert. */
const WERKPLAATSLOON = 1;

const GILDE = "FA-technisch-gilde";
const heeftActie = (tafel: Tafel, speler: string, actie: string) => tafel.familie(speler).acties.includes(actie);
function verbruikActie(tafel: Tafel, speler: string, actie: string): void {
  const { acties } = tafel.familie(speler);
  acties.splice(acties.indexOf(actie), 1);
}

const HANDELINGEN: { [S in Beurtzet["soort"]]: Handeling<ZetVan<S>> } = {
  bied: {
    paragraaf: "§6",
    kost: ({ gratis }) => (gratis ? null : "hoofdactie"),
    kandidaten: (tafel, speler) => {
      const moetOpen = moetOpenBieden(tafel, speler) ? { open: true as const } : {};
      return tafel.inhoud.facties.flatMap(({ id }) => [
        ...MUNTEN.map((munt) => ({ soort: "bied" as const, speler, factie: id, munt, ...moetOpen })),
        ...(tafel.familie(speler).bonussen.includes("bod") ? [{ soort: "bied" as const, speler, factie: id, munt: 1 as const, gratis: true as const, ...moetOpen }] : []),
        ...(!moetOpen.open && magOpenBieden(tafel, speler, id) ? [{ soort: "bied" as const, speler, factie: id, munt: 5 as const, open: true as const }] : []),
      ]);
    },
    weiger(tafel, { speler, factie, munt, gratis, open }) {
      if (moetOpenBieden(tafel, speler)) {
        if (!open) return "Je volgende factiebod leg je open neer";
      } else if (open) {
        if (!magOpenBieden(tafel, speler, factie)) return "Een open bod doe je alleen voor een Incentive op deze factie";
        if (munt !== 5) return "Een open bod is een munt van 5";
      }
      if (gratis && (munt !== 1 || !tafel.familie(speler).bonussen.includes("bod"))) return "Je hebt geen bod van 1 zonder hoofdactie";
      return weigerMunt(tafel, { factie, munt }) ?? genoeg(tafel.familie(speler).geld, munt, "geld");
    },
    voer(tafel, { speler, factie, munt, gratis, open }) {
      const { bonussen } = tafel.familie(speler);
      if (gratis) bonussen.splice(bonussen.indexOf("bod"), 1);
      legBod(tafel, speler, { factie, munt, ...(open && { open }) });
      verbruik(tafel, speler, "bod-open");
    },
  },

  /** Protocolchef. TESTAANNAME: moet je volgende bod open, dan liggen beide munten open (README, vraag 35). */
  "bied-dubbel": {
    paragraaf: "§6",
    kost: () => "hoofdactie",
    kandidaten(tafel, speler) {
      if (tapbaar(tafel, speler, "twee-munten").length === 0) return [];
      const open = moetOpenBieden(tafel, speler) ? { open: true as const } : {};
      const facties = tafel.inhoud.facties.map((f) => f.id);
      return facties.flatMap((een, i) => facties.slice(i + 1).flatMap((twee) => MUNTEN.flatMap((a) => MUNTEN.map((b) => ({
        soort: "bied-dubbel" as const, speler, biedingen: [{ factie: een, munt: a, ...open }, { factie: twee, munt: b, ...open }],
      })))));
    },
    weiger(tafel, { speler, biedingen }) {
      if (tapbaar(tafel, speler, "twee-munten").length === 0) return "Twee munten in één biedactie kan alleen met de Protocolchef, één keer";
      if (!Array.isArray(biedingen) || biedingen.length !== 2) return "Leg precies twee munten";
      const [een, twee] = biedingen as [Bod, Bod];
      if (een.factie === twee.factie) return "Leg de munten op twee verschillende facties";
      const moetOpen = moetOpenBieden(tafel, speler);
      if (biedingen.some((b) => (b.open ?? false) !== moetOpen)) return moetOpen ? "Je volgende factiebod leg je open neer" : "Dit bod blijft geheim";
      return weigerMunt(tafel, een) ?? weigerMunt(tafel, twee) ?? genoeg(tafel.familie(speler).geld, een.munt + twee.munt, "geld");
    },
    voer(tafel, { speler, biedingen }) {
      draaiOm(tafel, speler, tapbaar(tafel, speler, "twee-munten")[0]!);
      for (const { factie, munt, open } of biedingen) legBod(tafel, speler, { factie, munt, ...(open && { open }) });
      verbruik(tafel, speler, "bod-open");
    },
  },

  "koop-kaart": {
    paragraaf: "§14",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) =>
      [...tafel.staat.lijn, ...tafel.familie(speler).reserveringen].flatMap((kaart) => [
        { soort: "koop-kaart" as const, speler, kaart, betaal: "geld" as const },
        ...(tafel.kaart(kaart).prijsP ? [{ soort: "koop-kaart" as const, speler, kaart, betaal: "P" as const }] : []),
      ]),
    weiger(tafel, { speler, kaart, betaal }) {
      const plek = gereserveerd(tafel, speler, kaart) ? null : weigerPlek(tafel, kaart);
      if (plek) return plek;
      const { voorwaarde, opbrengst, prijsP } = tafel.kaart(kaart);
      const effect = koopeffect(tafel, kaart);
      const familie = tafel.familie(speler);
      if (betaal !== "geld" && betaal !== "P") return "Betaal met geld of P";
      if (betaal === "P" && !prijsP) return "Deze kaart is niet met P te koop";
      return (
        tafel.tekort(speler, voorwaarde, voordeel(tafel, speler, "voorwaardekorting")) ??
        (betaal === "P" ? genoeg(familie.P, prijsP!, "P") : genoeg(familie.geld, koopprijs(tafel, speler, kaart).prijs, "geld")) ??
        (opbrengst || effect ? null : "De motor kan het effect van deze kaart nog niet uitvoeren") ??
        effect?.weiger?.(tafel, speler) ??
        null
      );
    },
    voer(tafel, { speler, kaart, betaal }) {
      const familie = tafel.familie(speler);
      const { naam, prijsP } = tafel.kaart(kaart);
      if (betaal === "P") familie.P -= prijsP!;
      else {
        const { prijs, uitPot } = koopprijs(tafel, speler, kaart);
        familie.geld -= prijs;
        tafel.staat.pot -= uitPot;
      }
      tafel.meld("koop", `${tafel.huis(speler)} koopt ${naam}`, speler);
      if (gereserveerd(tafel, speler, kaart)) familie.reserveringen = familie.reserveringen.filter((k) => k !== kaart);
      else haalVanLijn(tafel, kaart);
      voerKoopeffect(tafel, speler, kaart);
    },
  },

  "koop-af": {
    paragraaf: "§14",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => tafel.staat.lijn.map((kaart) => ({ soort: "koop-af", speler, kaart })),
    weiger: (tafel, { speler, kaart }) =>
      weigerPlek(tafel, kaart) ?? genoeg(tafel.familie(speler).geld, afkoopprijs(tafel, speler, kaart), "geld"),
    voer(tafel, { speler, kaart }) {
      const { naam } = tafel.kaart(kaart);
      const prijs = afkoopprijs(tafel, speler, kaart);
      tafel.familie(speler).geld -= prijs;
      tafel.staat.pot += Math.min(prijs, AFKOOP_NAAR_POT);
      gebruikKlaar(tafel, speler, "IE-doorgestreepte-rekening");
      tafel.staat.uitSpel.push(kaart);
      tafel.meld("afkoop", `${tafel.huis(speler)} koopt ${naam} af voor ${prijs} geld, waarvan ${Math.min(prijs, AFKOOP_NAAR_POT)} naar de pot`, speler);
      haalVanLijn(tafel, kaart);
      voerAfkoop(tafel, speler, kaart);
      vervul(tafel, speler, { soort: "kaart", actie: "afkopen", kaart });
    },
  },

  "missie-links": {
    paragraaf: "§8",
    kost: () => "hoofdactie",
    kandidaten: (_, speler) => [{ soort: "missie-links", speler }],
    weiger(tafel, { speler }) {
      if (tafel.staat.missie.links.length >= tafel.staat.beurtvolgorde.length - 1) return "Alle vakjes aan de linkerkant zijn gevuld";
      const nu = bijdragen(tafel, speler);
      if (tafel.staat.missie.links.length + nu.length > tafel.staat.beurtvolgorde.length - 1) return "Voor Dubbele bijdrage zijn er twee lege vakjes links nodig";
      return genoeg(tafel.familie(speler).geld, som(nu), "geld");
    },
    voer(tafel, { speler }) {
      const nu = bijdragen(tafel, speler);
      gebruikKlaar(tafel, speler, DUBBEL);
      for (const bedrag of nu) {
        const familie = tafel.familie(speler);
        betaalMissie(tafel, speler, bedrag);
        familie.bijdrage += bedrag;
        familie.legitimiteit += missieVan(tafel).legitimiteit;
        tafel.staat.missie.links.push(speler);
        tafel.meld("missie", `${tafel.huis(speler)} draagt ${bedrag} geld bij aan de missie`, speler);
        wetNaBijdrage(tafel, speler, "links");
      }
      geefGarantie(tafel, speler);
      vervul(tafel, speler, { soort: "missie", kant: "links" });
    },
  },

  "missie-rechts": {
    paragraaf: "§8",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => missieVan(tafel).versnellers.map((_, versneller) => ({ soort: "missie-rechts", speler, versneller })),
    weiger(tafel, { speler, versneller }) {
      const keuze = missieVan(tafel).versnellers[versneller];
      if (!keuze) return "Onbekende versneller";
      return (
        genoeg(tafel.familie(speler).geld, keuze.prijs, "geld") ??
        (keuze.stap ? naUitgave(tafel, speler, keuze.prijs, () => VERSNELLEREIS[keuze.stap!]?.(tafel, speler) ?? null) : null) ??
        (keuze.opbrengst || keuze.stap ? null : "De motor kan het effect van deze versneller nog niet uitvoeren")
      );
    },
    voer(tafel, { speler, versneller }) {
      const { naam, prijs, opbrengst, stap } = missieVan(tafel).versnellers[versneller]!;
      betaalMissie(tafel, speler, prijs);
      tafel.familie(speler).versnellers += 1;
      tafel.meld("missie", `${tafel.huis(speler)} betaalt ${prijs} geld voor ${naam}`, speler);
      wetNaBijdrage(tafel, speler, "rechts");
      geefGarantie(tafel, speler);
      if (stap) startVersneller(tafel, speler, stap, naam);
      else tafel.geef(speler, opbrengst!, naam);
      vervul(tafel, speler, { soort: "missie", kant: "rechts" });
    },
  },

  "publieke-werken": {
    paragraaf: "§9",
    kost: () => "hoofdactie",
    kandidaten: (_, speler) => [{ soort: "publieke-werken", speler }],
    weiger: (tafel, { speler }) => genoeg(tafel.familie(speler).P, PUBLIEKE_WERKEN.P, "P"),
    voer(tafel, { speler }) {
      const familie = tafel.familie(speler);
      const { P, vp, materialen, onderhoud } = PUBLIEKE_WERKEN;
      familie.P -= P;
      familie.publiekeWerken = true;
      familie.vp += vp;
      familie.materialen += materialen;
      tafel.staat.onderhoudsverlaging += onderhoud;
      tafel.meld("publieke-werken", `${tafel.huis(speler)} doet Publieke Werken: ${vp} VP, ${materialen} materiaal en ${onderhoud} minder onderhoud`, speler);
    },
  },

  schipdeel: {
    paragraaf: "§9",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => [...tafel.inhoud.generatieschip.keys()].map((deel) => ({ soort: "schipdeel", speler, deel })),
    weiger: (tafel, { speler, deel }) => weigerDeel(tafel, speler, deel),
    voer: (tafel, { speler, deel }) => bouwSchipdeel(tafel, speler, deel),
  },

  afluisteren: {
    paragraaf: "§10",
    kost: () => null,
    kandidaten: (tafel, speler) =>
      voordeel(tafel, speler, "afluisteren") === 0 ? [] : tafel.staat.beurtvolgorde.filter((id) => id !== speler).flatMap((familie) =>
        tafel.inhoud.facties.map(({ id }) => ({ soort: "afluisteren" as const, speler, familie, factie: id }))),
    weiger(tafel, { speler, familie, factie }) {
      if (voordeel(tafel, speler, "afluisteren") === 0) return "Je hebt geen Signaalonderschepping";
      if (tafel.familie(speler).afgeluisterd) return "Dit mag één keer per generatie";
      if (familie === speler || !tafel.staat.beurtvolgorde.includes(familie)) return "Kies een tegenstander";
      if (!tafel.inhoud.facties.some((f) => f.id === factie)) return "Onbekende factie";
      // Per factie weigeren zou verraden waar niets ligt.
      return tafel.familie(familie).biedingen.some((b) => !b.open) ? null : `${tafel.huis(familie)} heeft nog geen gesloten bod`;
    },
    voer(tafel, { speler, familie, factie }) {
      const munten = tafel.familie(familie).biedingen.filter((b) => b.factie === factie && !b.open).map((b) => b.munt);
      tafel.familie(speler).afgeluisterd = { familie, factie, munten };
      tafel.onthuld = true;
      tafel.meld("afluisteren", `${tafel.huis(speler)} bekijkt met Signaalonderschepping wat ${tafel.huis(familie)} gesloten bood op ${tafel.factie(factie)}`, speler);
      tafel.fluister("afluisteren", `${tafel.huis(familie)} heeft op ${tafel.factie(factie)} ${munten.length > 0 ? `gesloten liggen: ${munten.join(" + ")}` : "geen gesloten bod"}`, speler);
    },
  },

  ruil: {
    paragraaf: "§12",
    kost: () => "hoofdactie",
    kandidaten: (_, speler) => RUILEN.map((conversies) => ({ soort: "ruil", speler, conversies })),
    weiger(tafel, { speler, conversies }) {
      const familie = tafel.familie(speler);
      const maximum = 1 + voordeel(tafel, speler, "ruilacties");
      if (familie.ruilacties >= maximum && !ruilViaBord(tafel, speler)) return `Ruilen met de pot mag ${maximum === 1 ? "één" : maximum} keer per biedfase`;
      if (!Array.isArray(conversies) || conversies.length < 1 || (conversies.length > 3 && voordeel(tafel, speler, "margevrij") === 0)) return "Een ruilactie heeft 1 tot en met 3 conversies";
      if (!conversies.every((c) => CONVERSIES.includes(c))) return "Onbekende ruil";
      const koersen = conversies.map((c) => ruilkoersen(tafel, speler)[c]);
      const kosten = (wat: "geld" | "materialen" | "invloed") => som(koersen.map((k) => Math.max(0, -k[wat])));
      const uitPot = som(koersen.map((k) => Math.max(0, k.geld)));
      return (
        genoeg(familie.geld, kosten("geld"), "geld") ??
        genoeg(familie.materialen, kosten("materialen"), "materialen") ??
        genoeg(familie.invloed, kosten("invloed"), "losse invloed") ??
        // Is er te weinig, dan krijg je wat er nog in zit; een ruil die niets oplevert, biedt de motor niet aan (§12).
        (uitPot > 0 && tafel.staat.pot + kosten("geld") === 0 ? "De pot is leeg" : null)
      );
    },
    voer(tafel, { speler, conversies }) {
      const familie = tafel.familie(speler);
      // Eerst wat de pot krijgt, dan wat zij uitbetaalt.
      for (const c of [...conversies].sort((a, b) => ruilkoersen(tafel, speler)[a].geld - ruilkoersen(tafel, speler)[b].geld)) {
        const koers = ruilkoersen(tafel, speler)[c];
        const geld = Math.min(koers.geld, tafel.staat.pot);
        familie.geld += geld;
        familie.materialen += koers.materialen;
        familie.invloed += koers.invloed;
        tafel.staat.pot -= geld;
      }
      // Het bord van Huis Orsini gaat pas open als de gewone ruilactie op is (§4).
      if (familie.ruilacties < 1 + voordeel(tafel, speler, "ruilacties")) familie.ruilacties += 1;
      else tafel.gebruikBord(speler);
      tafel.meld("ruil", `${tafel.huis(speler)} ruilt met de pot: ${conversies.join(", ")}`, speler);
    },
  },

  /** Marktspeculant. */
  speculeer: {
    paragraaf: "§14",
    kost: () => null,
    kandidaten: (tafel, speler) => Array.from({ length: tafel.familie(speler).speculatie }, (_, i) => ({ soort: "speculeer", speler, aantal: i + 1 })),
    weiger(tafel, { speler, aantal }) {
      const { speculatie, materialen } = tafel.familie(speler);
      if (speculatie === 0) return "Dit kan alleen met de Marktspeculant, voor hooguit 3 materialen";
      if (!Number.isInteger(aantal) || aantal < 1 || aantal > speculatie) return `Je mag er nog ${speculatie} verkopen`;
      return genoeg(materialen, aantal, "materialen") ?? (tafel.staat.pot === 0 ? "De pot is leeg" : null);
    },
    voer(tafel, { speler, aantal }) {
      const familie = tafel.familie(speler);
      const opbrengst = Math.min(aantal * SPECULATIEPRIJS, tafel.staat.pot);
      familie.speculatie -= aantal;
      familie.materialen -= aantal;
      familie.geld += opbrengst;
      tafel.staat.pot -= opbrengst;
      tafel.meld("ruil", `${tafel.huis(speler)} verkoopt met de Marktspeculant ${aantal} ${aantal === 1 ? "materiaal" : "materialen"} aan de pot voor ${opbrengst} geld`, speler);
    },
  },

  /** De Markt op het IJs en De Grote Veiling. TESTAANNAME: dit kost geen hoofdactie (README, vraag 64). */
  markt: {
    paragraaf: "§14",
    kost: () => null,
    kandidaten: (tafel, speler) => (tafel.staat.markt?.ronde === tafel.staat.ronde ? [{ soort: "markt", speler }] : []),
    weiger(tafel, { speler }) {
      const { markt, ronde } = tafel.staat;
      if (markt?.ronde !== ronde) return "Er geldt deze ronde geen De Markt op het IJs of De Grote Veiling";
      return markt.open.includes(speler) ? genoeg(tafel.familie(speler).geld, MARKTPRIJS, "geld") : "Dit mag één keer";
    },
    voer(tafel, { speler }) {
      const { markt } = tafel.staat;
      const familie = tafel.familie(speler);
      markt!.open = markt!.open.filter((id) => id !== speler);
      familie.geld -= MARKTPRIJS;
      familie.materialen += 1;
      tafel.staat.pot += MARKTPRIJS;
      tafel.meld("ruil", `${tafel.huis(speler)} koopt 1 materiaal van de pot voor ${MARKTPRIJS} geld`, speler);
    },
  },

  /** Vrijplaats voor handel: geen hoofdactie en geen gridactie. */
  handel: {
    paragraaf: "§11",
    kost: () => null,
    kandidaten: handelsvoorstellen,
    weiger: weigerHandel,
    voer: (tafel, zet) => tafel.eerst({ doe: "handel", zet }),
  },

  koeriersdienst: {
    paragraaf: "§14",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (tafel.staat.werkplaatsen.some((w) => w.soort === KOERIER) ? [{ soort: KOERIER, speler }] : []),
    weiger(tafel, { speler }) {
      const dienst = tafel.staat.werkplaatsen.find((w) => w.soort === KOERIER);
      if (!dienst) return "De Koeriersdienst ligt niet op het bord";
      const dicht = weigerTegel(tafel, speler, KOERIERTEGEL);
      if (dicht) return dicht;
      if (isDicht(tafel, KOERIERTEGEL, KOERIERTEGEL)) return "De Koeriersdienst is deze biedfase al gebruikt";
      return dienst.eigenaar === speler ? null : genoeg(tafel.familie(speler).geld, KOERIERSLOON, "geld");
    },
    voer(tafel, { speler }) {
      const { eigenaar } = tafel.staat.werkplaatsen.find((w) => w.soort === KOERIER)!;
      if (eigenaar !== speler) {
        tafel.familie(speler).geld -= KOERIERSLOON;
        tafel.familie(eigenaar).geld += KOERIERSLOON;
      }
      bezet(tafel, speler, KOERIERTEGEL);
      tafel.meld("werkplaats", `${tafel.huis(speler)} gebruikt de Koeriersdienst${eigenaar === speler ? "" : ` voor ${KOERIERSLOON} geld aan ${tafel.huis(eigenaar)}`}`, speler);
      tafel.geef(speler, [{ soort: "invloedskaarten", aantal: 1 }], "de Koeriersdienst");
      vervul(tafel, speler, { soort: "tegel", actie: "gebruiken", tegel: KOERIERTEGEL });
    },
  },

  corporatiekaart: {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (tafel.familie(speler).acties.includes("corporatiekaart") ? [{ soort: "corporatiekaart", speler }] : []),
    weiger(tafel, { speler }) {
      if (!tafel.familie(speler).acties.includes("corporatiekaart")) return "Je hebt geen Corporatiekaart gewonnen";
      return tafel.staat.eventdecks.Corporatie!.length === 0 ? "Er zijn geen Corporatiekaarten meer" : null;
    },
    voer(tafel, { speler }) {
      const familie = tafel.familie(speler);
      const kaart = tafel.staat.eventdecks.Corporatie!.shift()!;
      familie.acties.splice(familie.acties.indexOf("corporatiekaart"), 1);
      familie.vp += 1;
      tafel.staat.tijdlijn.splice(1, 0, { kaart, plaatser: speler });
      tafel.onthuld = true;
      tafel.meld("event", `${tafel.huis(speler)} plaatst ${tafel.inhoud.events.get(kaart)!.naam} op de tijdlijn en krijgt 1 VP`, speler);
    },
  },

  /** Herstellen en de tegel gebruiken zijn samen je hoofdactie (§7). */
  "gilde-herstel": {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) =>
      [...(heeftActie(tafel, speler, "reparatie") ? ["reparatie" as const] : []), ...(heeftAbility(tafel, speler, GILDE) ? [GILDE as typeof GILDE] : [])]
        .flatMap((bron) => tafel.staat.tegels.filter((t) => !t.actief).map(({ id }) => ({ soort: "gilde-herstel" as const, speler, tegel: id, bron }))),
    weiger(tafel, { speler, tegel, bron }) {
      if (bron === "reparatie" ? !heeftActie(tafel, speler, bron) : bron !== GILDE || !heeftAbility(tafel, speler, bron)) {
        return bron === "reparatie" ? "Je hebt de Actie Reparatie niet gewonnen" : "Je hebt de basis ability van het Technisch Gilde niet, of al gebruikt";
      }
      return tafel.staat.tegels.some((t) => t.id === tegel && !t.actief) ? null : "Deze tegel is niet ondergelopen";
    },
    voer(tafel, { speler, tegel, bron }) {
      if (bron === "reparatie") verbruikActie(tafel, speler, bron);
      else gebruikAbility(tafel, speler, bron);
      tafel.zetTegel(tegel, true);
      tafel.meld("herstel", `${tafel.huis(speler)} herstelt ${tafel.tegel(tegel).naam} met ${bron === "reparatie" ? "Reparatie" : "de Noodreparatie van het Technisch Gilde"}`, speler);
      tafel.eerst({ doe: "tegelgebruik", speler, tegel });
      vervul(tafel, speler, { soort: "tegel", actie: "herstellen", tegel });
    },
  },

  "versnelde-bouw": {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (heeftActie(tafel, speler, "versnelde-bouw") ? tafel.staat.aanbod.map((tegel) => ({ soort: "versnelde-bouw", speler, tegel })) : []),
    weiger(tafel, { speler, tegel: id }) {
      if (!heeftActie(tafel, speler, "versnelde-bouw")) return "Je hebt de Actie Versnelde Bouw niet gewonnen";
      if (!tafel.staat.aanbod.includes(id)) return "Deze tegel is niet te koop";
      const { voorwaarde, level, aanschafMaterialen } = tafel.tegel(id);
      const familie = tafel.familie(speler);
      return (
        tafel.tekort(speler, voorwaarde) ??
        (plekVrij(tafel, level) ? null : `Er is geen plek meer op level ${level}`) ??
        genoeg(familie.geld, tegelprijs(tafel, id), "geld") ??
        genoeg(familie.materialen, aanschafMaterialen, "materialen")
      );
    },
    voer(tafel, { speler, tegel }) {
      verbruikActie(tafel, speler, "versnelde-bouw");
      tafel.eerst({ doe: "tegelgebruik", speler, tegel });
      koopTussendoor(tafel, speler, tegel);
    },
  },

  brownout: {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (heeftActie(tafel, speler, "gerichte-brownout") ? tafel.staat.tegels.map(({ id }) => ({ soort: "brownout", speler, tegel: id })) : []),
    weiger(tafel, { speler, tegel }) {
      if (!heeftActie(tafel, speler, "gerichte-brownout")) return "Je hebt de Actie Gerichte Brownout niet gewonnen";
      if (!tafel.staat.tegels.some((t) => t.id === tegel)) return "Deze tegel is niet in het spel";
      return tafel.staat.brownout.includes(tegel) ? "Deze tegel is al dicht door een Brownout" : null;
    },
    voer(tafel, { speler, tegel }) {
      verbruikActie(tafel, speler, "gerichte-brownout");
      tafel.staat.brownout.push(tegel);
      tafel.meld("factie", `${tafel.huis(speler)} legt ${tafel.tegel(tegel).naam} deze biedfase plat met een Gerichte Brownout`, speler);
    },
  },

  /** TESTAANNAME: een ondergelopen tegel mag ook, een werkplaats niet (README, vraag 79 en 93). */
  herstructurering: {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (heeftActie(tafel, speler, HERSTRUCTURERING) ? tafel.staat.tegels.filter((t) => t.id !== WERF && !isWerkplaats(t.id)).flatMap(({ id }) =>
      [-1, 1].map((stap) => tafel.tegel(id).level + stap).filter((naar) => naar >= 1 && naar <= HOOGSTE_LEVEL).map((naar) => ({ soort: HERSTRUCTURERING, speler, tegel: id, naar }))) : []),
    weiger(tafel, { speler, tegel, naar }) {
      if (!heeftActie(tafel, speler, HERSTRUCTURERING)) return "Je hebt de Actie Herstructurering niet gewonnen";
      if (!tafel.staat.tegels.some((t) => t.id === tegel)) return "Deze tegel is niet in het spel";
      if (tegel === WERF || isWerkplaats(tegel)) return `${tafel.tegel(tegel).naam} kun je niet verplaatsen`;
      if (![1, 2, 3, 4].includes(naar) || Math.abs(naar - tafel.tegel(tegel).level) !== 1) return "Een tegel gaat precies 1 level omhoog of omlaag";
      return plekVrij(tafel, naar) ? null : `Er is geen plek meer op level ${naar}`;
    },
    voer(tafel, { speler, tegel: id, naar }) {
      verbruikActie(tafel, speler, HERSTRUCTURERING);
      const tegel = tafel.staat.tegels.find((t) => t.id === id)!;
      const { naam, level } = tafel.tegel(id);
      tafel.meld("factie", `${tafel.huis(speler)} verplaatst ${naam} van level ${level} naar level ${naar} met Herstructurering`, speler);
      tegel.verschoven = (tegel.verschoven ?? 0) + naar - level;
    },
  },

  /** De kaart komt in je huis en telt als een aankoop voor 0 geld; alleen de T-voorwaarde geldt (§7). */
  prowess: {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => (heeftActie(tafel, speler, PROWESS) ? tafel.staat.lijn.map((kaart) => ({ soort: "prowess", speler, kaart })) : []),
    weiger(tafel, { speler, kaart }) {
      if (!heeftActie(tafel, speler, PROWESS)) return "Je hebt de Actie Technological Prowess niet gewonnen";
      const plek = weigerPlek(tafel, kaart);
      if (plek) return plek;
      const { voorwaarde, opbrengst } = tafel.kaart(kaart);
      if (!voorwaarde.T) return "Deze kaart heeft geen technologievoorwaarde";
      const effect = koopeffect(tafel, kaart);
      return (
        tafel.tekort(speler, { T: voorwaarde.T }, voordeel(tafel, speler, "voorwaardekorting")) ??
        (opbrengst || effect ? null : "De motor kan het effect van deze kaart nog niet uitvoeren") ??
        effect?.weiger?.(tafel, speler) ??
        null
      );
    },
    voer(tafel, { speler, kaart }) {
      verbruikActie(tafel, speler, PROWESS);
      tafel.meld("factie", `${tafel.huis(speler)} koopt ${tafel.kaart(kaart).naam} voor 0 geld met Technological Prowess`, speler);
      haalVanLijn(tafel, kaart);
      voerKoopeffect(tafel, speler, kaart);
    },
  },

  "loge-wegsturen": {
    paragraaf: "§14",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) =>
      tafel.familie(speler).bezoek.filter((b) => b.loge).map(({ kaart }) => ({ soort: "loge-wegsturen", speler, kaart })),
    weiger: (tafel, { speler, kaart }) =>
      tafel.familie(speler).bezoek.some((b) => b.loge && b.kaart === kaart) ? null : "Dit personage is niet bij je ingetrokken",
    voer(tafel, { speler, kaart }) {
      const familie = tafel.familie(speler);
      familie.bezoek = familie.bezoek.filter((b) => b.kaart !== kaart);
      tafel.staat.aflegstapel.push(kaart);
      tafel.meld("loge", `${tafel.huis(speler)} stuurt ${tafel.kaart(kaart).naam} weg`, speler);
    },
  },

  blokje: {
    paragraaf: "§14",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) =>
      tafel.staat.opBord.filter((p) => bordregel(tafel, p.kaart).blokjes > 0).map(({ kaart }) => ({ soort: "blokje", speler, kaart })),
    weiger: (tafel, { speler, kaart }) => weigerBlokje(tafel, speler, kaart),
    voer: (tafel, { speler, kaart }) => legBlokje(tafel, speler, kaart),
  },

  "koop-techniek": inWerkplaats({
    paragraaf: "§10",
    kost: ({ subactie }) => (subactie ? null : "hoofdactie"),
    kandidaten(tafel, speler) {
      const metSubactie = subactierecht(tafel.familie(speler).sporen.T).aantal > 0 ? [false, true] : [false];
      const schepen = eigenSchepen(tafel, speler).map((x) => x.id);
      return tafel.staat.tegels.flatMap(({ id }) =>
        [...tafel.inhoud.techniek.values()].filter((t) => t.tegel === id).flatMap((techniek) =>
          (techniek.soort === "fiche" ? [...schepen, null] : [null]).flatMap((schip) =>
            metSubactie.map((subactie) => ({ soort: "koop-techniek" as const, speler, techniek: techniek.id, schip, subactie })),
          ),
        ),
      );
    },
    weiger(tafel, { speler, techniek: id, schip: schipId, subactie }) {
      const techniek = tafel.inhoud.techniek.get(id);
      if (!techniek) return "Onbekende upgrade, technologiefiche of enginekaart";
      const familie = tafel.familie(speler);
      const tegel = tafel.staat.tegels.find((t) => t.id === techniek.tegel);
      if (!tegel) return "Deze tegel is niet in het spel";
      const dicht = weigerTegel(tafel, speler, tegel.id);
      if (dicht) return dicht;
      const tekort = tafel.tekort(speler, techniek.eis, technischeKorting(tafel) + (techniek.soort === "fiche" ? voordeel(tafel, speler, "voorwaardekorting") : 0));
      if (tekort) return tekort;
      if (!techniek.werking) return "De motor kan het effect van deze aankoop nog niet uitvoeren";
      if (subactie) {
        const recht = subactierecht(familie.sporen.T);
        if (familie.subacties >= recht.aantal) return "Je hebt deze generatie geen technische subactie meer";
        if (recht.alleenFiches && techniek.soort !== "fiche") return "Met T 2 t/m 4 koop je als subactie alleen een technologiefiche";
      }
      if (techniek.soort === "fiche" && schipId !== null) {
        const schip = eigenSchepen(tafel, speler).find((x) => x.id === schipId);
        if (!schip) return "Een technologiefiche komt op een eigen schip";
        if (schip.fiche) return "Dit schip heeft al een technologiefiche";
      } else if (techniek.soort !== "fiche") {
        if (schipId !== null) return "Alleen een technologiefiche komt op een schip";
        if (familie.techniek.includes(id)) return "Je hebt deze al";
        if (isDicht(tafel, id, tegel.id) && !kanDenktank(tafel, speler) && (subactie || !heropener(tafel, speler, id))) return "Deze is deze biedfase al verkocht";
      }
      return voorraad(tafel, techniek) < 1 ? "De voorraad is op" : genoeg(familie.P, populatieVoor(tafel, techniek), "P") ?? genoeg(familie.geld, activeringsprijs(tafel, speler, techniek.tegel, prijsVan(tafel, speler, techniek), techniek.soort), "geld");
    },
    voer(tafel, { speler, techniek: id, schip, subactie }) {
      const techniek = tafel.inhoud.techniek.get(id)!;
      const { soort, tegel, tekst } = techniek;
      const familie = tafel.familie(speler);
      const s = tafel.staat;
      const betaald = betaalActivering(tafel, speler, tegel, prijsVan(tafel, speler, techniek), soort);
      const P = populatieVoor(tafel, techniek);
      familie.P -= P;
      if (subactie) familie.subacties += 1;
      if (soort === "fiche") legFiche(tafel, speler, id, schip);
      else {
        if (isDicht(tafel, id, tegel)) {
          if (kanDenktank(tafel, speler)) gebruikAbility(tafel, speler, DENKTANK);
          else draaiOm(tafel, speler, heropener(tafel, speler, id)!);
        }
        bezet(tafel, speler, id);
        s.verkocht[id] = (s.verkocht[id] ?? 0) + 1;
        familie.techniek.push(id);
      }
      tafel.meld("techniek", `${tafel.huis(speler)} koopt voor ${[...(P > 0 ? [`${P} P`] : []), ...(betaald > 0 || P === 0 ? [`${betaald} geld`] : [])].join(" en ")}: ${tekst}`, speler);
      if (betaald > 0 || P > 0) wetNaActivering(tafel, speler, tegel);
      wetNaTechniek(tafel, speler);
      vervul(tafel, speler, { soort: "tegel", actie: "gebruiken", tegel: plaatsVan(tafel, tegel) });
    },
  }),

  "p-tegel": inWerkplaats({
    paragraaf: "§9",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => tafel.staat.tegels.filter((t) => isPTegel(t.id)).map(({ id }) => ({ soort: "p-tegel", speler, tegel: id })),
    weiger: (tafel, { speler, tegel }) => weigerPTegel(tafel, speler, tegel, false),
    voer: (tafel, { speler, tegel }) => gebruikPTegel(tafel, speler, tegel, false),
  }),

  herstel: {
    paragraaf: "§13",
    kost: () => null,
    kandidaten: (tafel, speler) =>
      tafel.staat.tegels.filter((t) => !t.actief).map(({ id }) => ({ soort: "herstel", speler, tegel: id })),
    weiger(tafel, { speler, tegel }) {
      if (!tafel.staat.tegels.some((t) => t.id === tegel && !t.actief)) return "Deze tegel is niet ondergelopen";
      return genoeg(tafel.familie(speler).geld, tafel.tegel(tegel).level + 2, "geld");
    },
    voer(tafel, { speler, tegel }) {
      const { level, naam } = tafel.tegel(tegel);
      tafel.familie(speler).geld -= level + 2;
      tafel.staat.pot += level + 2;
      tafel.zetTegel(tegel, true);
      tafel.meld("herstel", `${tafel.huis(speler)} herstelt ${naam} voor ${level + 2} geld aan de pot`, speler);
      vervul(tafel, speler, { soort: "tegel", actie: "herstellen", tegel });
    },
  },

  /** Kost alleen de hoofdactie en kan altijd, ook als het Pompstation gebruikt of dicht is (§13). */
  leegpompen: {
    paragraaf: "§13",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) => tafel.staat.beurtvolgorde.filter((id) => tafel.familie(id).ondergelopen).map((huis) => ({ soort: "leegpompen", speler, huis })),
    weiger(tafel, { speler, huis }) {
      if (!tafel.staat.families[huis]?.ondergelopen) return "Dit huis staat niet onder water";
      return tafel.familie(speler).ondergelopen && huis !== speler ? "Pomp eerst je eigen huis leeg" : null;
    },
    voer(tafel, { speler, huis }) {
      tafel.familie(huis).ondergelopen = false;
      tafel.meld("leegpompen", `${tafel.huis(speler)} pompt ${huis === speler ? "het eigen huis" : tafel.huis(huis)} leeg`, speler);
    },
  },

  "legitimiteit-omzetten": {
    paragraaf: "§8",
    kost: () => null,
    kandidaten: (_, speler) => [{ soort: "legitimiteit-omzetten", speler }],
    weiger(tafel, { speler }) {
      const { legitimiteit, sporen } = tafel.familie(speler);
      return genoeg(legitimiteit, 1, "legitimiteit") ?? (sporen.I >= 10 ? "Je I-spoor staat al op 10" : null);
    },
    voer(tafel, { speler }) {
      tafel.familie(speler).legitimiteit -= 1;
      tafel.token(speler, "I", 1);
      tafel.meld("legitimiteit", `${tafel.huis(speler)} zet 1 legitimiteit om in 1 stap op het I-spoor`, speler);
    },
  },

  activeer: {
    paragraaf: "§11",
    kost: () => "gridactie",
    kandidaten: (tafel, speler) =>
      vlotenVan(tafel, speler).flatMap(({ vak }) => (vak !== null && laagVan(vak) > 1 && kaartOp(tafel, vak)?.soort === "hemellichaam" ? [{ soort: "activeer", speler, vak }] : [])),
    weiger(tafel, { speler, vak }) {
      if (!vlotenVan(tafel, speler).some((v) => v.vak === vak)) return "Je hebt hier geen schip";
      if (laagVan(vak) === 1) return "In de Dokring kun je niet activeren; je krijgt er alleen een bonus als je aankomt";
      return vrijeBonussen(tafel, vak).length > 0 ? null : "Op dit hemellichaam is geen bonus meer over";
    },
    voer: (tafel, { speler, vak }) => kiesBonus(tafel, speler, vak),
  },
  beweeg: {
    paragraaf: "§11",
    kost: ({ fiches }, tafel) => (fiches && alleSchepen(tafel.staat).some((x) => fiches.includes(x.id) && ficheVan(tafel, x)?.actie === "stuwers") ? null : "gridactie"),
    kandidaten: (tafel, speler) =>
      vlotenVan(tafel, speler).flatMap((vloot) =>
        // Van de routes staat alleen het vertrek met een deel van de vloot erbij: alle tussenstops zijn er te veel. Ze mogen wel (README).
        vertrekgroepen(tafel, vloot).flatMap((mee, i) => {
          const schepen = vloot.schepen.filter((x) => mee.includes(x.id));
          return deelverzamelingen(schepen.filter((x) => heeftReisfiche(tafel, x)).map((x) => x.id)).flatMap((fiches) => {
            // Van een deel van de vloot staan alleen de vakjes erbij die ze kan bereiken.
            const doelen = i === 0 ? (["basis", ...Array(VAKKEN).keys()] as const) : bestemmingen(tafel, vloot, gridsnelheid(tafel, vloot), beweeghulp(tafel, { ...vloot, schepen }, fiches));
            return doelen.flatMap((doel) =>
              [undefined, ...eigenVlotenOp(tafel, speler, vloot, doel)].map((bij) => ({
                soort: "beweeg" as const, speler, vloot: vloot.id, doel,
                ...(fiches.length > 0 && { fiches }),
                ...(i > 0 && { route: [{ vak: vloot.vak, mee }] }),
                ...(bij && { bij }),
              })),
            );
          });
        }),
      ),
    weiger(tafel, { speler, vloot: id, doel, fiches = [], route = [], bij }) {
      const vloot = eigenVloot(tafel, speler, id);
      if (!vloot) return "Dit is niet jouw vloot";
      const nee = weigerRoute(tafel, vloot, doel, route, bij);
      if (nee) return nee;
      const via = viaVan(vloot, route);
      if (!Array.isArray(fiches) || new Set(fiches).size !== fiches.length) return "Onbekend technologiefiche";
      // Alleen schepen die vanaf het begin meegaan, kunnen hun fiche inzetten.
      const mee = vertrekkers(tafel, vloot, route);
      const inzet = fiches.map((x) => mee.find((schip) => schip.id === x));
      if (!inzet.every((schip) => schip && heeftReisfiche(tafel, schip))) return "Dit schip heeft geen technologiefiche voor een beweging";
      const stuwers = fiches.filter((_, i) => ficheVan(tafel, inzet[i]!)!.actie === "stuwers");
      if (stuwers.length > 1) return "Eén keer RCS Stuwers per beweging is genoeg";
      const stappen = gridsnelheid(tafel, vloot);
      const hulp = (met: string[]) => beweeghulp(tafel, { ...vloot, schepen: mee }, met);
      const zonderLoods = (met: string[]) => bereik(tafel, vloot, stappen, hulp(met), via).has(doel);
      // Lukt het met deze fiches alleen, dan mag je zo de Smokkelaarsloods sparen.
      const kan = zonderLoods(fiches) ? zonderLoods : (met: string[]) => bestemmingen(tafel, vloot, stappen, hulp(met), via).includes(doel);
      if (fiches.length === stuwers.length && kan([])) return null;
      const overbodig = fiches.some((x) => !stuwers.includes(x) && kan(fiches.filter((y) => y !== x)));
      if (overbodig) return "Je hebt dit technologiefiche hier niet nodig";
      return kan(fiches) ? null : teVer(stappen);
    },
    voer(tafel, { speler, vloot: id, doel, fiches = [], route = [], bij }) {
      const beurt = tafel.staat.beurt!;
      const vloot = eigenVloot(tafel, speler, id)!;
      const snelheid = gridsnelheid(tafel, vloot);
      const mee = vertrekkers(tafel, vloot, route);
      const hulp = beweeghulp(tafel, { ...vloot, schepen: mee }, fiches);
      for (const effect of ["IE-naverbrander", "IE-smokkelroute"]) gebruikKlaar(tafel, speler, effect);
      for (const schip of mee) if (fiches.includes(schip.id)) verbruikFiche(tafel, speler, schip);
      beurt.snelheid = 0;
      beweeg(tafel, vloot, doel, snelheid, snelheid, { hulp, route, ...(bij !== undefined && { bij }) });
    },
  },

  "laad-fiche": {
    paragraaf: "§10",
    kost: () => null,
    kandidaten: (tafel, speler) =>
      [...new Set(tafel.familie(speler).fiches)].flatMap((fiche) => eigenSchepen(tafel, speler).map((x) => ({ soort: "laad-fiche" as const, speler, fiche, schip: x.id }))),
    weiger(tafel, { speler, fiche, schip: id }) {
      if (!tafel.familie(speler).fiches.includes(fiche)) return "Dit fiche ligt niet op je familiebord";
      const schip = eigenSchepen(tafel, speler).find((x) => x.id === id);
      if (!schip) return "Een fiche komt op een eigen schip";
      const vloot = vlootMet(tafel, speler, id);
      if (vloot && !magLos(vloot.vak)) return "Een fiche van je familiebord komt op een schip in je basis, de Dokring of op de Scheepswerf";
      return schip.fiche ? "Dit schip heeft al een fiche" : null;
    },
    voer(tafel, { speler, fiche, schip }) {
      const familie = tafel.familie(speler);
      familie.fiches.splice(familie.fiches.indexOf(fiche), 1);
      legFiche(tafel, speler, fiche, schip);
      tafel.meld("fiche", `${tafel.huis(speler)} legt een fiche van het familiebord op een schip: ${tafel.inhoud.techniek.get(fiche)!.tekst}`, speler);
    },
  },

  "plaats-werk": {
    paragraaf: "§11",
    kost: () => null,
    kandidaten: (tafel, speler) =>
      vlotenVan(tafel, speler)
        .flatMap((v) => v.schepen)
        .filter((x) => x.fiche === VERDEDIGINGSWERK)
        .map((x) => ({ soort: "plaats-werk", speler, schip: x.id })),
    weiger(tafel, { speler, schip: id }) {
      const vloot = vlootMet(tafel, speler, id);
      if (vloot?.schepen.find((x) => x.id === id)!.fiche !== VERDEDIGINGSWERK) return "Dit schip heeft geen verdedigingswerk bij zich";
      return vloot.vak === null ? "Een verdedigingswerk komt op een hemellichaam in laag 2 of 3" : weigerWerk(tafel, speler, vloot.vak);
    },
    voer(tafel, { speler, schip: id }) {
      const vloot = vlootMet(tafel, speler, id)!;
      plaatsWerk(tafel, speler, vloot.vak!, vloot.schepen.find((x) => x.id === id)!);
    },
  },

  dronehangar: {
    paragraaf: "§10",
    kost: () => null,
    kandidaten: (tafel, speler) =>
      vlotenVan(tafel, speler)
        .flatMap((v) => v.schepen)
        .filter((x) => ficheVan(tafel, x)?.actie === "drone")
        .map((x) => ({ soort: "dronehangar", speler, schip: x.id })),
    weiger(tafel, { speler, schip: id }) {
      const vloot = vlootMet(tafel, speler, id);
      const schip = vloot?.schepen.find((x) => x.id === id);
      if (!schip || ficheVan(tafel, schip)?.actie !== "drone") return "Dit schip heeft geen technologiefiche Dronehangar";
      return vloot!.schepen.length >= MAX_SCHEPEN ? "Een vloot heeft hooguit 3 schepen" : null;
    },
    voer(tafel, { speler, schip: id }) {
      const vloot = vlootMet(tafel, speler, id)!;
      verbruikFiche(tafel, speler, vloot.schepen.find((x) => x.id === id)!);
      vloot.schepen.push({ ...maakSchip(tafel, "1-1"), drone: true });
    },
  },

  snelheid: {
    paragraaf: "§11",
    kost: () => null,
    kandidaten: (tafel, speler) => [
      ...(tafel.familie(speler).abilities.includes("FA-prospecteerders") || heeftAbility(tafel, speler, "FA-prospecteerders") ? [{ soort: "snelheid" as const, speler, bron: "FA-prospecteerders" as const }] : []),
      ...(heeftSnelheidsbord(tafel, speler) ? [{ soort: "snelheid" as const, speler, bron: "familiebord" as const }] : []),
    ],
    weiger(tafel, { speler, bron }) {
      const familie = tafel.familie(speler);
      const heeft = bron === "familiebord" ? heeftSnelheidsbord(tafel, speler) : bron === "FA-prospecteerders" && (familie.abilities.includes(bron) || heeftAbility(tafel, speler, bron));
      if (!heeft) return bron === "familiebord" ? "Je familiebord geeft geen snelheid" : "Je hebt deze ability niet";
      if (bron === "familiebord" ? familie.gebruikt.includes(bron) : !heeftAbility(tafel, speler, bron)) return "Deze bonus is al gebruikt";
      return !kanBewegen(tafel) ? "Je gridactie van deze beurt is al gebruikt" : null;
    },
    voer(tafel, { speler, bron }) {
      if (bron === "familiebord") tafel.familie(speler).gebruikt.push(bron);
      else gebruikAbility(tafel, speler, bron);
      tafel.staat.beurt!.snelheid += 1;
      tafel.meld("snelheid", `${tafel.huis(speler)} geeft zijn vloot +1 snelheid in deze gridactie`, speler);
    },
  },

  scheepswerf: inWerkplaats<ZetVan<"scheepswerf">>({
    paragraaf: "§11",
    kost: () => "gridactie",
    kandidaten(tafel, speler) {
      const werf = deelverzamelingen(tafel.familie(speler).werf.map((x) => x.id)).filter((terug) => terug.length <= MAX_SCHEPEN);
      // Een verdedigingswerk samen met schepen kopen mag ook; dat stelt het scherm zelf samen (README).
      const losseWerken = [1, 2].map((werken) => ({ soort: "scheepswerf" as const, speler, vloot: "geen", vak: null, koop: [], terug: [], werken }));
      const metSchepen = dokplekken(tafel, speler).flatMap((plek) =>
        werf.flatMap((terug) =>
          SCHEEPSAANKOPEN.filter((koop) => koop.length + terug.length >= 1 && koop.length + terug.length <= MAX_SCHEPEN).map((koop) => ({
            soort: "scheepswerf" as const, speler, ...plek, koop, terug,
          })),
        ),
      );
      return [...metSchepen, ...losseWerken];
    },
    weiger(tafel, { speler, vloot: id, vak, koop, terug, werken = 0 }) {
      const familie = tafel.familie(speler);
      const inFabriek = tafel.werkplaats?.soort === "vashti-fabriek";
      const dicht = weigerTegel(tafel, speler, WERF);
      if (dicht) return dicht;
      if (inFabriek && (terug.length > 0 || werken > 0)) return "In de Vashti Fabriek koop je alleen schepen";
      if (!Array.isArray(koop) || !Array.isArray(terug) || !Number.isInteger(werken) || werken < 0) return "Onbekende aankoop";
      if (werken > 0 && !kanWerkKopen(tafel, speler)) return `Voor een verdedigingswerk heb je de upgrade ${WERKUPGRADE} nodig`;
      const aantal = koop.length + terug.length;
      const alleenWerken = aantal === 0 && werken > 0;
      if ((aantal < 1 && !alleenWerken) || aantal > MAX_SCHEPEN) return "Koop of haal 1 tot en met 3 schepen per gridactie";
      if (!koop.every((type) => Object.hasOwn(SCHEEPSPRIJS, type))) return "Dit schip is niet te koop";
      if (new Set(terug).size !== terug.length || !terug.every((x) => familie.werf.some((s) => s.id === x))) return "Dit schip ligt niet op de Scheepswerf";
      return (
        (alleenWerken ? null : weigerDokplek(tafel, speler, id, vak, aantal)) ??
        genoeg(familie.geld, werfprijs(tafel, speler, koop, werken), "geld") ??
        genoeg(familie.materialen, koop.length + werken, "materialen")
      );
    },
    voer(tafel, { speler, vloot: id, vak, koop, terug, werken = 0 }) {
      const familie = tafel.familie(speler);
      if (koop.length + werken > 0) betaalActivering(tafel, speler, WERF, scheepsprijs(tafel, speler, koop, werken), null);
      if (tafel.werkplaats) vervul(tafel, speler, { soort: "tegel", actie: "gebruiken", tegel: plaatsVan(tafel, WERF) });
      familie.materialen -= koop.length + werken;
      if (werken > 0) {
        familie.fiches.push(...Array<string>(werken).fill(VERDEDIGINGSWERK));
        tafel.meld("scheepswerf", `${tafel.huis(speler)} koopt ${werken === 1 ? "een verdedigingswerk" : `${werken} verdedigingswerken`}`, speler);
      }
      if (koop.length + terug.length === 0) return;
      const schepen = [...koop.map((type) => maakSchip(tafel, type)), ...familie.werf.filter((x) => terug.includes(x.id))];
      familie.werf = familie.werf.filter((x) => !terug.includes(x.id));
      brengNaarDokring(tafel, speler, id, vak, schepen);
    },
  }),

  verkenningsmissie: {
    paragraaf: "§7",
    kost: () => "hoofdactie",
    kandidaten: (tafel, speler) =>
      (["verkenningsmissie-1", "verkenningsmissie-2"] as const)
        .filter((missie) => tafel.familie(speler).acties.includes(missie))
        .flatMap((missie) => ([2, 3] as const).map((laag) => ({ soort: "verkenningsmissie" as const, speler, missie, laag }))),
    weiger(tafel, { speler, missie, laag }) {
      if (!["verkenningsmissie-1", "verkenningsmissie-2"].includes(missie) || !tafel.familie(speler).acties.includes(missie)) {
        return "Je hebt deze Verkenningsmissie niet gewonnen";
      }
      if (laag !== 2 && laag !== 3) return "Kies het deck van laag 2 of laag 3";
      const diepste = reach(tafel, speler);
      if (laag > diepste) return `Je Reach is ${diepste}`;
      return tafel.staat.laagdecks[laag].length === 0 ? "Dit laagdeck is leeg" : null;
    },
    voer(tafel, { speler, missie, laag }) {
      const { acties } = tafel.familie(speler);
      acties.splice(acties.indexOf(missie), 1);
      const groot = missie === "verkenningsmissie-2";
      tafel.onthuld = true;
      tafel.meld("verkenning", `${tafel.huis(speler)} bekijkt kaarten uit het deck van laag ${laag}`, speler);
      tafel.eerst({ doe: "verkenning", speler, laag, kaarten: tafel.staat.laagdecks[laag].slice(0, groot ? 2 : 1), vp: groot });
    },
  },

  incentive: {
    paragraaf: "§14",
    kost: () => null,
    kandidaten: incentivezetten,
    weiger: (tafel, zet) => weigerIncentive(tafel, zet),
    voer: (tafel, zet) => plaatsIncentive(tafel, zet),
  },

  /** Het eenmalige effect van Huis Sarra (§4, §19.2). */
  herstemming: {
    paragraaf: "§19",
    kost: () => null,
    kandidaten: (tafel, speler) => (tafel.bordOver(speler, "herstemming") ? tafel.staat.wetten.aangenomen.map(({ wet }) => ({ soort: "herstemming", speler, wet })) : []),
    weiger(tafel, { speler, wet }) {
      const { generatie, wetten } = tafel.staat;
      if (!tafel.bordOver(speler, "herstemming")) return "Je familiebord geeft geen herstemming, of je hebt haar al gebruikt";
      if (generatie < HERSTEMMING_VANAF) return `Dit kan vanaf generatie ${HERSTEMMING_VANAF}`;
      if (!wetten.aangenomen.some((w) => w.wet === wet)) return "Deze wet geldt niet";
      return herstembaar(tafel).includes(wet) ? null : "Over deze wet is er deze generatie al een herstemming";
    },
    voer(tafel, { speler, wet }) {
      tafel.gebruikBord(speler);
      beginHerstemming(tafel, speler, wet);
    },
  },

  /** Het koloniale arbeidsstatuut, wet 5 midden en rechts. */
  arbeid: {
    paragraaf: "§19",
    kost: (_, tafel) => (arbeid(tafel)?.hoofdactie ? "hoofdactie" : null),
    kandidaten: (tafel, speler) => (arbeid(tafel) ? [{ soort: "arbeid", speler }] : []),
    weiger(tafel, { speler }) {
      const prijs = arbeid(tafel);
      const familie = tafel.familie(speler);
      if (!prijs) return "Er is geen wet die dit toestaat";
      if (familie.arbeid) return "Dit mag één keer per generatie";
      return genoeg(familie.geld, prijs.geld, "geld") ?? weigerInvloed(tafel, speler, prijs.invloed, prijs.geld);
    },
    voer(tafel, { speler }) {
      const { geld, invloed } = arbeid(tafel)!;
      const familie = tafel.familie(speler);
      familie.geld -= geld;
      tafel.eerst(...betaalInvloed(tafel, speler, invloed));
      familie.arbeid = true;
      tafel.geef(speler, [{ soort: "P", aantal: 1 }], "Het koloniale arbeidsstatuut");
    },
  },

  invloedskaart: {
    paragraaf: "§14",
    kost: () => null,
    kandidaten: (tafel, speler) => kaartzetten(tafel, speler),
    weiger: (tafel, zet) => weigerKaart(tafel, zet),
    voer: (tafel, zet) => speelKaart(tafel, zet),
  },

  "beeindig-beurt": {
    paragraaf: "§6",
    kost: () => null,
    kandidaten: (_, speler) => [{ soort: "beeindig-beurt", speler }],
    weiger: () => null,
    voer(tafel, { speler }) {
      tafel.staat.beurt = null;
      tafel.meld("beurt", `${tafel.huis(speler)} beëindigt de beurt`, speler);
    },
  },
};

function vind(soort: string): Handeling<Beurtzet> {
  if (!Object.hasOwn(HANDELINGEN, soort)) throw new Regelfout(`Onbekende zet: ${soort}`);
  return HANDELINGEN[soort as Beurtzet["soort"]] as unknown as Handeling<Beurtzet>;
}

/** Wat een ondergelopen huis nog mag: leegpompen, de gridactie met alles wat erbij hoort, en een invloedskaart als middel of op het grid (§13). */
const ONDER_WATER: Beurtzet["soort"][] = ["leegpompen", "beweeg", "activeer", "scheepswerf", "snelheid", "laad-fiche", "plaats-werk", "dronehangar", "handel", "beeindig-beurt"];
const magOnderWater = (zet: Beurtzet) => (zet.soort === "invloedskaart" ? zet.gebruik !== "bord" : ONDER_WATER.includes(zet.soort));

function reden(tafel: Tafel, handeling: Handeling<Beurtzet>, zet: Beurtzet): string | null {
  const kost = handeling.kost(zet, tafel);
  if (kost === "hoofdactie" && tafel.staat.beurt!.hoofdacties < 1) return "Je hoofdactie van deze beurt is al gebruikt";
  if (kost === "gridactie" && !(zet.soort === "beweeg" ? kanBewegen(tafel) : tafel.staat.beurt!.gridacties > 0)) {
    return tafel.staat.zonnevlam === "nu" ? "Door De Grote Zonnevlam doet niemand deze ronde een gridactie" : "Je gridactie van deze beurt is al gebruikt";
  }
  if (tafel.familie(zet.speler).ondergelopen && !magOnderWater(zet)) return "Je huis staat onder water: op de kolonie kun je alleen leegpompen";
  return handeling.weiger(tafel, zet);
}

/**
 * Alles wat deze familie nu op deze tegel kan doen, ook als de tegel deze biedfase al gebruikt is.
 * De Scheepswerf kost ook dan je gridactie (§14, Amara).
 */
export function tegelzetten(tafel: Tafel, speler: string, tegel: string, zonderP = false): Tegelgebruik[] {
  Object.assign(tafel, { vrijeTegel: tegel, zonderP });
  const zetten = (["p-tegel", "koop-techniek", "scheepswerf"] as const).flatMap((soort) =>
    (vind(soort).kandidaten(tafel, speler) as Tegelgebruik[]).filter((zet) => {
      if (zet.werkplaats || (zet.soort === "koop-techniek" && zet.subactie)) return false;
      const waar = tegelVan(tafel, zet);
      if (soort === "scheepswerf" && tafel.staat.beurt!.gridacties < 1) return false;
      return waar === tegel && vind(soort).weiger(tafel, zet) === null;
    }),
  );
  Object.assign(tafel, { vrijeTegel: null, zonderP: false });
  return zetten;
}

export function gebruikTegel(tafel: Tafel, tegel: string, zet: Tegelgebruik, zonderP = false): void {
  Object.assign(tafel, { vrijeTegel: tegel, zonderP });
  vind(zet.soort).voer(tafel, zet);
  if (zet.soort === "scheepswerf") {
    tafel.staat.beurt!.gridacties -= 1;
    verbruik(tafel, zet.speler, "grid-sneller");
  }
  Object.assign(tafel, { vrijeTegel: null, zonderP: false });
}

/** Alle zetten van de familie die aan de beurt is, met de reden als iets niet mag. */
export function beurtzetten(tafel: Tafel): MogelijkeZet[] {
  const { speler } = tafel.staat.beurt!;
  return Object.keys(HANDELINGEN).flatMap((soort) => {
    const handeling = vind(soort);
    return handeling
      .kandidaten(tafel, speler)
      .map((zet) => ({ zet, reden: reden(tafel, handeling, zet), paragraaf: handeling.paragraaf }));
  });
}

/** Waarom deze zet nu niet mag, ook voor een zet die niet in `beurtzetten` staat, zoals een route met tussenstops. */
export const weigerBeurtzet = (tafel: Tafel, zet: Beurtzet): string | null => reden(tafel, vind(zet.soort), zet);

export function voerBeurtzetUit(tafel: Tafel, zet: Beurtzet): void {
  const handeling = vind(zet.soort);
  const { beurt } = tafel.staat;
  if (!beurt || beurt.speler !== zet.speler) throw new Regelfout("Je bent niet aan de beurt");
  const nee = weigerBeurtzet(tafel, zet);
  if (nee) throw new Regelfout(`${nee} (${handeling.paragraaf})`);
  const kost = handeling.kost(zet, tafel);
  if (kost === "hoofdactie") beurt.hoofdacties -= 1;
  // Met Extra vlucht spaar je je gewone gridactie.
  if (kost === "gridactie" && !(zet.soort === "beweeg" && gebruikKlaar(tafel, zet.speler, VLUCHT))) beurt.gridacties -= 1;
  // Nog een keer speel je meteen na je hoofdactie op een tegel; andere invloedskaarten mogen daar tussen.
  if (kost === "hoofdactie" && zet.soort === "p-tegel") beurt.laatsteTegel = zet.tegel;
  else if (kost === "hoofdactie" && zet.soort === "koop-techniek") beurt.laatsteTegel = tafel.inhoud.techniek.get(zet.techniek)!.tegel;
  else if (zet.soort !== "invloedskaart") beurt.laatsteTegel = null;
  handeling.voer(tafel, zet);
  // Ook de extra beweging met RCS Stuwers is een gridactie.
  if (kost === "gridactie" || zet.soort === "beweeg") verbruik(tafel, zet.speler, "grid-sneller");
}

/** Wie in de statusfase aan de beurt is, mag er ook een Incentive plaatsen (§14). */
export function statusIncentives(tafel: Tafel): MogelijkeZet[] {
  const { speler, incentive } = tafel.staat.vraag!;
  if (!incentive) return [];
  return incentivezetten(tafel, speler).map((zet) => ({ zet, reden: weigerIncentive(tafel, zet), paragraaf: "§14" }));
}
