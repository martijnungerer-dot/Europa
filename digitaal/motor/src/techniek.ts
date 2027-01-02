import { laagVan } from "./grid.ts";
import { koopeffect } from "./personages.ts";
import type { Spoor } from "./opbrengst.ts";
import type { Schip, Staat } from "./staat.ts";
import type { Tafel } from "./tafel.ts";

/** Wat een upgrade of enginekaart blijvend geeft, of wat een technologiefiche één keer doet (§10). */
export interface Doorlopend {
  /** Per vloot, per gevechtsronde. */
  aanval?: number;
  aanvalBijDrie?: number;
  /** Verstevigde Romp: er komt altijd minstens 1 schade door. */
  negeer?: number;
  negeerEersteRonde?: number;
  snelheid?: number;
  claimMateriaal?: number;
  claimGeld?: number;
  /** Geld per hemellichaam in die laag, bij inname en bij bezetting. */
  laag2Geld?: number;
  laag3Geld?: number;
  laag3Bonus?: number;
  werfkorting?: number;
  afkoopkorting?: number;
  /** 1 geld korting op plek 1 t/m 3 van de ontwikkelingslijn (Bijlage A). */
  lijnkorting?: number;
  naWinst?: number;
  mandaat?: number;
  /** Alleen van gekochte personages, dus voor één generatie (Bijlage C). */
  negeerAlsVerdediger?: number;
  reach?: number;
  gelijkspel?: number;
  stemkracht?: number;
  ruilacties?: number;
  voorwaardekorting?: number;
  activeringskorting?: number;
  zonderRood?: number;
  /** Crisismanager Dahl: als eerste aan de beurt in het Noodprotocol. */
  eerstInNood?: number;
  /** Monopolist Vance: ruilen zonder marge en zonder limiet op het aantal conversies. */
  margevrij?: number;
  /** Signaalonderschepping: 1× per generatie gesloten biedingen bekijken. */
  afluisteren?: number;
  /** Juridisch Vetorecht: zoveel stemkracht minder voor één variant. */
  vetorecht?: number;
}
export type Ficheactie = "stuwers" | "navigator" | "blokkade" | "drone" | "decoy" | "schild" | "torpedo" | "emp" | "noodschild" | "verdedigingswerk";
export type Werking = { soort: "doorlopend"; geeft: Doorlopend } | { soort: "fiche"; actie: Ficheactie; aantal: number };

export interface Techniek {
  /** Tegel en soort samen, bijvoorbeeld "IN-engineering-bay-l1:upgrade". */
  id: string;
  soort: "upgrade" | "fiche" | "engine";
  tegel: string;
  level: number;
  /** Precies één spoor: wat je moet hebben om dit te kopen (§10). */
  eis: Partial<Record<Spoor, number>>;
  tekst: string;
  /** De prijs in geld; een upgrade kost ook `P` (§10). */
  prijs: number;
  P: number;
  /** null als de motor de tekst nog niet kan uitvoeren. */
  werking: Werking | null;
}

const geeft = (deel: Doorlopend): Werking => ({ soort: "doorlopend", geeft: deel });
const fiche = (actie: Ficheactie, aantal = 1): Werking => ({ soort: "fiche", actie, aantal });

/** De hele tekst moet kloppen: verandert een kaart in `data/`, dan doet de motor niet alsof hij haar nog kent. */
const TEKSTEN: [RegExp, (getal: number, tweede: number, derde: number) => Werking][] = [
  [/^Signaalonderschepping 1× per generatie in je eigen beurt: bekijk de gesloten biedingen van 1 tegenstander op 1 factie$/, () => geeft({ afluisteren: 1 })],
  [/^Juridisch Vetorecht 1× per generatie, bij een wetstemming, nadat de gesloten inzetten zijn onthuld: kies één variant\. Die telt (\d) stemkracht minder\.$/, (n) => geeft({ vetorecht: n })],
  [/^Railgun-sloten \+(\d) aanval voor elk van je vloten$/, (n) => geeft({ aanval: n })],
  [/^Snelle Reactieprotocollen \+(\d) snelheid voor elk van je vloten \(stapelt over L1–L3 tot snelheid 4\)$/, (n) => geeft({ snelheid: n })],
  [/^Gevechtscoördinatie AI \+(\d) aanval voor elke vloot met 3 schepen \(tel aan het begin van elke gevechtsronde\)$/, (n) => geeft({ aanvalBijDrie: n })],
  [/^Gevechtscoördinatie AI II Nog eens \+(\d) aanval voor elke vloot met 3 schepen \(stapelt met AI: samen \+2\)$/, (n) => geeft({ aanvalBijDrie: n })],
  [/^Verstevigde Romp Elk van je vloten negeert (\d) (?:extra )?schade per gevechtsronde(?: \(stapelt met het Wapendepot: samen 2\))?; er komt altijd minstens 1 schade door$/, (n) => geeft({ negeer: n })],
  [/^Reactive Armor Elk van je vloten negeert in de eerste ronde van een gevecht (\d) schade$/, (n) => geeft({ negeerEersteRonde: n })],
  [/^Mijnbouwlaser Elke claim van je vloten levert (\d) materiaal extra$/, (n) => geeft({ claimMateriaal: n })],
  [/^Fabricator Unit De onderste balk van een hemellichaam in laag 3 krijg je twee keer$/, () => geeft({ laag3Bonus: 1 })],
  [/^Efficiënte Aandrijving (\d) geld korting per aankoop op de Scheepswerf \(permanent\)$/, (n) => geeft({ werfkorting: n })],
  [/^Industriële Extractie Elke claim van je vloten levert (\d) geld extra$/, (n) => geeft({ claimGeld: n })],
  [/^Predictive Analysis Personages op plek 1 t\/m 3 van de ontwikkelingslijn kosten jou ook 1 geld minder$/, () => geeft({ lijnkorting: 1 })],
  [/^Onderhandelingsmandaat \+(\d) invloed bij gelijke stand op 1 factie naar keuze per biedfase$/, (n) => geeft({ mandaat: n })],
  [/^Propaganda-array Betaal (\d) geld minder bij afkopen ontwikkelingskaart$/, (n) => geeft({ afkoopkorting: n })],
  [
    /^Deep Space Raffinage Elk hemellichaam in laag 2 dat je in generatiewissel stap 4 inneemt of bezet houdt, levert jou (\d) geld extra$/,
    (n) => geeft({ laag2Geld: n }),
  ],
  [
    /^Strategisch Commando Wint een vloot van jou als aanvaller een gevecht, dan mag die vloot direct een extra gridactie doen om te bewegen; hooguit één keer per beurt$/,
    () => geeft({ naWinst: 1 }),
  ],
  [
    /^Monopolie-positie (\d) geld korting per aankoop op de Scheepswerf\. Elk hemellichaam in laag 2 of 3 dat je in generatiewissel stap 4 inneemt of bezet houdt, levert jou (\d) geld extra \(stapelt met Deep Space Raffinage\)\. Een ontwikkelingskaart afkopen kost jou (\d) geld minder$/,
    (werf, laag, afkoop) => geeft({ werfkorting: werf, laag2Geld: laag, laag3Geld: laag, afkoopkorting: afkoop }),
  ],
  [/^RCS Stuwers Eenmalig: de vloot van dit schip doet direct een extra gridactie om te bewegen$/, () => fiche("stuwers")],
  [/^Phase Navigator L\d Beweeg via (\d) niet-bestaande hyperlane-verbinding(?:en)? \(eenmalig\)$/, (n) => fiche("navigator", n)],
  [/^Whisperdrive Eenmalig: de vloot van dit schip passeert een blokkade$/, () => fiche("blokkade")],
  [
    /^Dronehangar Eenmalig: plaats een gratis 1-1-drone in de vloot van dit schip, als er plaats is; de drone verdwijnt aan het einde van de generatie$/,
    () => fiche("drone"),
  ],
  [/^Decoy Suite Eenmalig: verdedigt dit schip als enige schip van zijn vloot, dan \+(\d) verdediging in dat gevecht$/, (n) => fiche("decoy", n)],
  [
    /^Schildgenerator Eenmalig: dit schip negeert alle schade in één gevechtsronde, maar doet die ronde zelf geen schade \(geen overkill: de rest gaat naar de andere schepen\)$/,
    () => fiche("schild"),
  ],
  [/^Torpedobay Eenmalig: \+(\d) aanval in één gevechtsronde$/, (n) => fiche("torpedo", n)],
  [/^EMP Burst Eenmalig: de tech van 1 vijandelijk schip werkt dit gevecht niet$/, () => fiche("emp")],
];

/** Fiches die een gevallen personage neerlegt; ze zijn niet te koop. De tekst staat in Bijlage C, niet in `data/`. */
export const RICHTLASER = "OK-kapitein-generaal-osei:fiche";
export const NOODSCHILD = "OK-veteraan-kade:fiche";
/** Geen technologiefiche, maar het neemt op een schip en op het familiebord dezelfde plek in (§11). */
export const VERDEDIGINGSWERK = "verdedigingswerk";
export const LOSSE_FICHES: Techniek[] = [
  { id: RICHTLASER, tekst: "Richtlaser Eenmalig: +1 aanval in één gevechtsronde", werking: fiche("torpedo") },
  { id: NOODSCHILD, tekst: "Noodschild Eenmalig: negeer 1 schade", werking: fiche("noodschild") },
  { id: VERDEDIGINGSWERK, tekst: "Verdedigingswerk 1-3", werking: fiche("verdedigingswerk") },
].map((x) => ({ ...x, soort: "fiche", tegel: "", level: 0, eis: {}, prijs: 0, P: 0 }));

const UPGRADE_T = [1, 3, 5, 7];
const ENGINE_T = [1, 3, 6, 9];
/** Een fiche vraagt D gelijk aan het level, een upgrade en een enginekaart T; een enginekaart op een tegel zonder T-eis vraagt de I van die tegel (§10). */
const eisVan = (soort: Techniek["soort"], level: number, tegel: Partial<Record<Spoor, number>>): Techniek["eis"] =>
  soort === "fiche" ? { D: level } : soort === "upgrade" ? { T: UPGRADE_T[level - 1]! } : tegel.T === undefined ? { I: tegel.I! } : { T: ENGINE_T[level - 1]! };

export function leesTechniek(veld: string, soort: Techniek["soort"], tegel: string, level: number, tegeleis: Partial<Record<Spoor, number>>): Techniek[] {
  if (veld === "" || veld === "—") return [];
  const gelezen = /^(.+?) (?:(\d+) P)?(?: \+ )?(?:(\d+) geld)?$/.exec(veld);
  if (!gelezen || !(gelezen[2] ?? gelezen[3])) throw new Error(`Onleesbare prijs bij ${tegel}: "${veld}"`);
  const tekst = gelezen[1]!;
  let werking: Werking | null = null;
  for (const [patroon, maak] of TEKSTEN) {
    const [, een, twee, drie] = patroon.exec(tekst) ?? [null];
    if (patroon.test(tekst)) werking = maak(Number(een), Number(twee), Number(drie));
  }
  return [{ id: `${tegel}:${soort}`, soort, tegel, level, eis: eisVan(soort, level, tegeleis), tekst, prijs: Number(gelezen[3] ?? 0), P: Number(gelezen[2] ?? 0), werking }];
}

/** De som van een blijvend voordeel over alle upgrades, enginekaarten en gekochte personages van deze familie. */
export function som(tafel: Tafel, speler: string | null, wat: keyof Doorlopend): number {
  if (!speler) return 0;
  const { techniek, kaarten } = tafel.familie(speler);
  const vanTechniek = techniek.map((id) => {
    const werking = tafel.inhoud.techniek.get(id)!.werking;
    return werking?.soort === "doorlopend" ? werking.geeft[wat] : 0;
  });
  return [...vanTechniek, ...kaarten.map((id) => koopeffect(tafel, id)?.geeft?.[wat])].reduce<number>((totaal, n) => totaal + (n ?? 0), 0);
}

/**
 * De vaste volgorde bij elke gelijke stand: de meeste invloed (I-spoor plus losse invloed, met de
 * Ceremoniemeester), daarna de beurtvolgorde (§2). Sorteren is stabiel. De einduitslag heeft een eigen regel.
 */
export function voorrang(tafel: Tafel): string[] {
  const invloed = (id: string) => tafel.familie(id).sporen.I + tafel.familie(id).invloed + som(tafel, id, "gelijkspel");
  return [...tafel.staat.beurtvolgorde].sort((a, b) => invloed(b) - invloed(a));
}

/** De familie met de hoogste waarde; bij een gelijke stand de eerste in deze volgorde. */
export const eerste = (volgorde: string[], waarde: (id: string) => number): string =>
  volgorde.reduce((beste, id) => (waarde(id) > waarde(beste) ? id : beste));

/** Wat het ongebruikte fiche op dit schip kan, of null. */
export function ficheVan(tafel: Tafel, schip: Schip): Extract<Werking, { soort: "fiche" }> | null {
  const werking = schip.fiche ? tafel.inhoud.techniek.get(schip.fiche)!.werking : null;
  return werking?.soort === "fiche" ? werking : null;
}

export const alleSchepen = (staat: Staat): Schip[] => [
  ...staat.vloten.flatMap((v) => v.schepen),
];

export const eigenSchepen = (tafel: Tafel, speler: string): Schip[] => [
  ...tafel.staat.vloten.filter((v) => v.eigenaar === speler).flatMap((v) => v.schepen),
];

/** De eigen schepen in de Dokring: alleen daar gaat een fiche op een schip (§10). */
export const dokschepen = (tafel: Tafel, speler: string): Schip[] =>
  tafel.staat.vloten.filter((v) => v.eigenaar === speler && laagVan(v.vak) === 1).flatMap((v) => v.schepen);

/** Legt een fiche op een eigen schip, of gesloten op het familiebord als `schip` null is (§10). */
export function legFiche(tafel: Tafel, speler: string, fiche: string, schip: string | null): void {
  if (schip === null) tafel.familie(speler).fiches.push(fiche);
  else eigenSchepen(tafel, speler).find((x) => x.id === schip)!.fiche = fiche;
}

/** N − level, minstens 1 (§10). */
export function voorraad(tafel: Tafel, techniek: Techniek): number {
  const begin = Math.max(1, tafel.staat.beurtvolgorde.length - techniek.level);
  // Voorraad technologiefiches: dezelfde formule als bij upgrades (§10).
  const weg = techniek.soort === "fiche"
    ? [...alleSchepen(tafel.staat).map((x) => x.fiche), ...Object.values(tafel.staat.families).flatMap((f) => f.fiches)].filter((x) => x === techniek.id).length
    : (tafel.staat.verkocht[techniek.id] ?? 0);
  return begin - weg;
}

/** Hoeveel technische subacties deze T-stand per generatie geeft, en of ze alleen voor fiches gelden (§10). */
export function subactierecht(T: number): { aantal: number; alleenFiches: boolean } {
  return { aantal: T >= 8 ? 2 : T >= 2 ? 1 : 0, alleenFiches: T < 5 };
}

