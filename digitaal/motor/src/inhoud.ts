import { leesCsv, type Rij } from "./csv.ts";
import { leesTechniek, LOSSE_FICHES, type Techniek } from "./techniek.ts";
import { leesBaat, leesOpbrengst, leesVerval, type Baat, type Spoor, type Verval } from "./opbrengst.ts";

export type Voorwaarde = Partial<Record<Spoor | "legitimiteit", number>>;

export interface Ontwikkelingskaart {
  id: string;
  naam: string;
  categorie: string;
  prijs: number;
  /** Alternatieve koopprijs in populatie, als de kaart die noemt. */
  prijsP: number | null;
  voorwaarde: Voorwaarde;
  effecttekst: string;
  /** Alles wat de koper krijgt, of null als de motor het effect nog niet kan uitvoeren. */
  opbrengst: Baat[] | null;
  /** Het tokenveld apart, voor kaarten met een bijzonder effect. */
  tokens: Baat[];
  afkoopprijs: number;
  /** Wat afkopen geeft; leeg is niets, null is een bijzonder effect (`afkoop.ts`). */
  afkoopbonus: Baat[] | null;
  afkooptekst: string;
  /** Rood verval kost iets, groen verval geeft iets (§14). */
  kleur: "rood" | "groen";
  zoekt: string;
  vervaltekst: string;
  verval: Verval | null;
}

export interface Tegel {
  id: string;
  naam: string;
  level: number;
  aanschafGeld: number;
  aanschafMaterialen: number;
  voorwaarde: Voorwaarde;
  /** Wat de eigen actie van deze tegel kost; null als de tegel die niet heeft. */
  activering: { P: number; geld: number; invloed: number } | null;
  /** De voorwaarde om die actie te gebruiken. */
  gebruik: Voorwaarde | null;
  tokens: Baat[];
}

export interface Event {
  id: string;
  deck: string;
  naam: string;
  /** Wat de kaart aan de pot geeft (§12, §14). */
  waarde: Potdeel;
  effecttekst: string;
}

export type Versnellerstap = "bouwploeg" | "headhunter" | "talentscout" | "enginekaart" | "upgrade" | "havenrechten" | "loodsen" | "agendazetter" | "achterkamer" | "leerwerkplaats";

export interface Versneller {
  naam: string;
  prijs: number;
  effecttekst: string;
  opbrengst: Baat[] | null;
  /** Een versneller die een vraag stelt in plaats van iets te geven. */
  stap: Versnellerstap | null;
}

export interface Missie {
  id: string;
  naam: string;
  /** VP per linkerpositie; de laatste waarde geldt voor elke volgende positie. */
  vpPerPositie: number[];
  /** Geld per linkerpositie; de laatste waarde geldt voor elke volgende positie. */
  prijsPerPositie: number[];
  legitimiteit: number;
  versnellers: Versneller[];
  /** Wat er van elk gevuld linkervakje en elke versneller naar de pot gaat; de rest gaat naar de bank (§8). */
  naarPot: number;
  /** Wat er bij een volle barometer gebeurt (Bijlage B); de tekst is leeg als de kaart geen resultaat heeft. */
  resultaattekst: string;
  resultaat: "missie-tegel" | "missie-haven" | null;
}

export type Bordeffect = "ruil" | "aanschafkorting" | "snelheid" | "gelijke-stand" | "herstemming";
export interface Familiebord {
  id: string;
  naam: string;
  starttekst: string;
  startbonus: Baat[] | null;
  /** Wat het bord één keer per spel doet. */
  eenmalig: Bordeffect | null;
}

export type Richting = "N" | "NO" | "O" | "ZO" | "Z" | "ZW" | "W" | "NW";
const RICHTINGEN: Richting[] = ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"];

/** De unieke bonus van een hemellichaam in laag 3. */
export type Laagbonus = "aanschaf" | "bod" | "gridactie" | "invloedskaart" | "schip";
const LAAGBONUS: Record<string, Laagbonus> = {
  "Je mag deze generatiewissel 1 infrastructuurtegel kopen": "aanschaf",
  "volgende generatie één factiebod van 1 zonder hoofdactie": "bod",
  "volgende generatie één extra gridactie in ronde 1": "gridactie",
  "trek direct 1 extra invloedskaart (handlimiet 5 blijft)": "invloedskaart",
  "neem gratis 1 basisschip (2-1 of 1-2), dat de volgende generatie in de Dokring komt": "schip",
};

/** Geld en materialen die naar de pot gaan of eruit komen (§12). */
export interface Potdeel {
  geld: number;
  materialen: number;
}

/** Eén bonus op een hemellichaam: baten, of een gratis technologiefiche van dit level. */
export interface Hemelbonus {
  tekst: string;
  baten: Baat[];
  fiche: number | null;
}

export interface Hemellichaam {
  id: string;
  /** Laag 1 is de Dokring. */
  laag: 1 | 2 | 3;
  soort: "hemellichaam" | "safe haven" | "non-kaart";
  naam: string;
  /** De bonussen links: bij aankomst of activeren kies je er één (§11). */
  keuzes: Hemelbonus[];
  /** De onderste balk; alleen in laag 3. */
  balk: Laagbonus | null;
  /** De VP bij je eerste inname. */
  vp: number;
  /** De VP voor de bezitter in elke volgende generatie. */
  vpBezit: number;
  potwaarde: Potdeel;
  /** Actieve hyperlanes als de kaart rechtop ligt. */
  lanes: Richting[];
  effecttekst: string;
  /** Wat je op een Safe Haven met een ander mag ruilen; leeg bij de andere kaarten. */
  ruil: string;
  /** Zit alleen in het deck als wet 11 rechts geldt (§19). */
  wet: boolean;
}

export interface Factie {
  id: string;
  naam: string;
}

/** Een invloedskaart: je gebruikt het middel, het bordeffect of het grideffect (§14). */
export interface Invloedskaart {
  id: string;
  aantal: number;
  middel: { soort: "geld" | "materialen" | "invloed"; aantal: number };
  bord: string;
  grid: string;
}

export interface Invloedseffect {
  id: string;
  naam: string;
  plek: "bord" | "grid";
  topeffect: boolean;
  spelmoment: string;
  voorwaarde: string;
  tekst: string;
}

/** Een onderdeel van het generatieschip; elk onderdeel is er één keer (§9). */
export interface Schipdeel {
  id: string;
  naam: string;
  spoor: Spoor;
  niveau: number;
  /** Wat het kost: geld of populatie. */
  geld: number;
  P: number;
  vp: number;
  sfeertekst: string;
}

export interface Inhoud {
  ontwikkelingskaarten: Map<string, Ontwikkelingskaart>;
  tegels: Map<string, Tegel>;
  /** Upgrades, technologiefiches en enginekaarten, op `<tegel>:<soort>`. */
  techniek: Map<string, Techniek>;
  events: Map<string, Event>;
  missies: Missie[];
  facties: Factie[];
  families: Familiebord[];
  hemellichamen: Map<string, Hemellichaam>;
  invloedskaarten: Map<string, Invloedskaart>;
  invloedseffecten: Map<string, Invloedseffect>;
  generatieschip: Map<string, Schipdeel>;
}

export const BESTANDEN = [
  "ontwikkelingskaarten.csv",
  "infrastructuur.csv",
  "eventkaarten.csv",
  "missiekaarten.csv",
  "missiechassis.csv",
  "facties.csv",
  "familieborden.csv",
  "hemellichamen.csv",
  "invloedskaarten.csv",
  "invloedseffecten.csv",
  "generatieschip.csv",
] as const;

export function leesVoorwaarde(tekst: string): Voorwaarde {
  const uit: Voorwaarde = {};
  const rest = tekst
    .replace(/(G|T|D|I|Legitimiteit) ≥ (\d+)/g, (_, naam: string, waarde: string) => {
      uit[naam === "Legitimiteit" ? "legitimiteit" : (naam as Spoor)] = Number(waarde);
      return "";
    })
    .replace(/[\s,—]/g, "");
  if (rest !== "") throw new Error(`Onleesbare voorwaarde: ${tekst}`);
  return uit;
}

function lees(patroon: RegExp, tekst: string, waar: string): RegExpExecArray {
  const gevonden = patroon.exec(tekst);
  if (!gevonden) throw new Error(`Onleesbare tekst bij ${waar}: "${tekst}"`);
  return gevonden;
}

function leesKaart(rij: Rij): Ontwikkelingskaart {
  const id = rij.id!;
  const prijs = lees(/^(\d+)(?: of (\d+) pop)?$/, rij.prijs!, id);
  const afkoop = lees(/^(\d+) → (.+)$/, rij.afkoop!, id);
  const kleur = ({ geeft: "groen", kost: "rood", bijzonder: "rood" } as const)[rij.verval_soort as "kost"];
  if (!kleur) throw new Error(`Onbekend verval bij ${id}: "${rij.verval_soort}"`);
  // Het effectveld en het tokenveld gelden samen; "—" betekent dat het veld leeg is.
  const leesVeld = (veld: string) => (veld === "—" || veld === "" ? [] : leesOpbrengst(veld));
  const [effect, tokens] = [leesVeld(rij.effect!), leesVeld(rij.tokens!)];
  if (!tokens) throw new Error(`Onleesbare tokens bij ${id}: "${rij.tokens}"`);
  return {
    id,
    naam: rij.naam!,
    categorie: rij.categorie!,
    prijs: Number(prijs[1]),
    prijsP: prijs[2] ? Number(prijs[2]) : null,
    voorwaarde: leesVoorwaarde(rij.voorwaarde!),
    effecttekst: rij.effect!,
    opbrengst: effect && [...effect, ...tokens],
    tokens,
    afkoopprijs: Number(afkoop[1]),
    afkoopbonus: afkoop[2] === "niets" ? [] : leesOpbrengst(afkoop[2]!),
    afkooptekst: afkoop[2]!,
    kleur,
    zoekt: rij.zoekt!,
    vervaltekst: rij.verval!,
    verval: leesVerval(rij.verval!),
  };
}

/** Renn, Vashti en de Tinkerer leggen een werkplaats neer: gewone infrastructuur van level 1, buiten de plekken per level (§9, Bijlage C). */
const WERKPLAATSEN = { koeriersdienst: "Koeriersdienst", "vashti-fabriek": "Vashti Fabriek", tinkerwerkplaats: "Tinkerwerkplaats" };
export function werkplaatstegel(soort: keyof typeof WERKPLAATSEN): string {
  return `WP-${soort}`;
}
const WERKPLAATSTEGELS = Object.entries(WERKPLAATSEN).map(([soort, naam]): Tegel => ({
  id: werkplaatstegel(soort as keyof typeof WERKPLAATSEN), naam, level: 1, aanschafGeld: 0, aanschafMaterialen: 0, voorwaarde: {}, activering: null, gebruik: null, tokens: [],
}));
export const isWerkplaats = (tegel: string): boolean => WERKPLAATSTEGELS.some((t) => t.id === tegel);

function leesTegel(rij: Rij): Tegel {
  const id = rij.id!;
  const level = Number(rij.level);
  const prijs = lees(/^(\d+) geld \+ (\d+) mat\.$/, rij.aanschaf!, id);
  const activering = rij.activeringsprijs ? lees(/^(\d+) (P|geld|invloed)$/, rij.activeringsprijs, id) : null;
  const voorwaarde = leesVoorwaarde(rij.koopvoorwaarde!);
  const tokens = rij.ontw_token
    ? rij.ontw_token.split(" + ").map((deel): Baat => {
        const [, aantal, naam] = lees(/^(\d+) (Tech|Deep Space|Invloed|Geld|Tech, Deep Space of Geld naar keuze)$/, deel, id);
        if (naam!.endsWith("naar keuze")) return { soort: "keuzetoken", uit: ["T", "D", "G"], aantal: Number(aantal) };
        const spoor = ({ Tech: "T", "Deep Space": "D", Invloed: "I", Geld: "G" } as const)[naam as "Tech"];
        return { soort: "token", spoor, aantal: Number(aantal) };
      })
    : [];
  return {
    id,
    naam: rij.naam!,
    level,
    aanschafGeld: Number(prijs[1]),
    aanschafMaterialen: Number(prijs[2]),
    voorwaarde,
    activering: activering && { P: 0, geld: 0, invloed: 0, [activering[2]!]: Number(activering[1]) },
    // TESTAANNAME: voor een actie voor geld geldt dezelfde voorwaarde als bij het kopen (README, vraag 44).
    gebruik: rij.voorwaarde ? leesVoorwaarde(rij.voorwaarde) : activering && voorwaarde,
    tokens,
  };
}

function leesEvent(rij: Rij): Event {
  return {
    id: rij.id!,
    deck: rij.deck!,
    naam: rij.naam!,
    waarde: { geld: Number(rij.waarde), materialen: Number(rij.materialen) },
    effecttekst: rij.effect!,
  };
}

/** De eenmalige effecten van de familieborden (§4), letterlijk uit `data/`. */
const BORDEFFECT: Record<string, Bordeffect> = {
  "Eén keer per spel: doe een ruil met de pot zonder dat het je ruilactie van die biedfase kost.": "ruil",
  "Eén keer per spel: 2 geld korting op een persoonlijke infrastructuuraanschaf in generatiewissel stap 7a.": "aanschafkorting",
  "Eén keer per spel: één gridactie geeft je vloot +1 snelheid.": "snelheid",
  "Eén keer per spel: win één gelijke stand bij de factieresolutie (na kaarteffecten, vóór de invloedsvergelijking).": "gelijke-stand",
  "Eén keer per spel, vanaf generatie 3, in je eigen beurt: laat de tafel aan het einde van de ronde opnieuw stemmen over één geldende wet.": "herstemming",
};

/** Versnellers en resultaten die niet als opbrengst te lezen zijn, letterlijk uit `data/`. */
const VERSNELLERSTAP: Record<string, Versnellerstap> = {
  "koop direct een infrastructuurtegel volgens de gewone regels": "bouwploeg",
  "plaats 1 schip 2-3 in de Dokring of op een Safe Haven; krijg deze beurt 1 extra gridactie": "havenrechten",
  "bekijk 2 gridkaarten van een laag die je kunt bereiken en houd ze in je hand; speel ze als je ontdekt; krijg deze beurt 1 extra gridactie": "loodsen",
  "laat opnieuw stemmen over een geldende wet, met 3 stemkracht extra voor jou": "agendazetter",
  "win deze generatie alle gelijke standen bij de factieresolutie": "achterkamer",
  "koop direct 1 kaart van de ontwikkelingslijn, met 4 geld korting": "headhunter",
  "bekijk de bovenste 3 kaarten van de ontwikkelingsstapel; je mag er direct 1 kopen, met 2 geld korting": "talentscout",
  "neem 1 enginekaart van level 1": "enginekaart",
  "neem 1 upgrade van level 1": "upgrade",
  "gebruik direct een vrije P-tegel, zonder P te betalen": "leerwerkplaats",
};
const MISSIERESULTAAT: Record<string, "missie-tegel" | "missie-haven"> = {
  "De eerste bijdrager legt een P-tegel naar keuze op het bord, van hooguit level 3 en niet hoger dan de generatie. Geen tokens.": "missie-tegel",
  "De eerste bijdrager legt een Safe Haven naar keuze uit het laag 2-deck op een leeg vakje in laag 2.": "missie-haven",
};

function leesMissie(rij: Rij, chassis: Map<string, Rij>): Missie {
  const id = rij.id!;
  const basis = chassis.get(rij.chassis!);
  if (!basis) throw new Error(`Onbekend chassis bij ${id}: "${rij.chassis}"`);
  const posities = (tekst: string) => lees(/^([\d; ]+)(?: \(elke volgende positie \d+\))?$/, tekst, basis.id!)[1]!.split(";").map(Number);
  return {
    id,
    naam: rij.naam!,
    vpPerPositie: posities(basis.vp_per_positie!),
    prijsPerPositie: posities(basis.prijs_per_positie!),
    legitimiteit: Number(basis.legitimiteit_per_bijdrage),
    versnellers: [rij.versneller_1!, rij.versneller_2!].map((tekst) => {
      const [, naam, prijs, effect] = lees(/^(.+?) — (\d+) geld: (.+)$/, tekst, id);
      return { naam: naam!, prijs: Number(prijs), effecttekst: effect!, opbrengst: leesOpbrengst(effect!), stap: VERSNELLERSTAP[effect!] ?? null };
    }),
    naarPot: Number(lees(/^links (\d+) geld per gevuld vakje naar de gemeenschapspot/, basis.geldbestemming!, basis.id!)[1]),
    resultaattekst: rij.barometer_resultaat!,
    resultaat: MISSIERESULTAAT[rij.barometer_resultaat!] ?? null,
  };
}

function leesPotwaarde(tekst: string, id: string): Potdeel {
  if (tekst === "—") return { geld: 0, materialen: 0 };
  const [, aantal, soort] = lees(/^(\d+) (geld|materiaal|materialen)$/, tekst, id);
  return soort === "geld" ? { geld: Number(aantal), materialen: 0 } : { geld: 0, materialen: Number(aantal) };
}

function leesHemelbonus(tekst: string, id: string): Hemelbonus {
  const fiche = /^1 L(\d)-technologiefiche naar keuze uit de voorraad$/.exec(tekst);
  const baten = fiche ? [] : leesOpbrengst(tekst);
  if (!baten) throw new Error(`Onleesbare bonus bij ${id}: "${tekst}"`);
  return { tekst, baten, fiche: fiche && Number(fiche[1]) };
}

function leesHemellichaam(rij: Rij): Hemellichaam {
  const id = rij.id!;
  const laag = ({ Dokring: 1, "Laag 2": 2, "Laag 3": 3 } as const)[rij.deck as "Dokring"];
  const wet = rij.soort === "wetkaart-extra";
  const soort = wet ? "non-kaart" : (rij.soort as Hemellichaam["soort"]);
  if (!laag || !["hemellichaam", "safe haven", "non-kaart"].includes(soort)) throw new Error(`Onbekend deck of soort bij ${id}`);
  const [links, balktekst] = rij.links!.split("; bonus: ");
  const balk = balktekst ? LAAGBONUS[balktekst] : null;
  if (balk === undefined) throw new Error(`Onleesbare onderste balk bij ${id}: "${balktekst}"`);
  const lanes = rij.hyperlanes_open === "Alle 8" ? RICHTINGEN : rij.hyperlanes_open!.split(", ").filter(Boolean);
  if (!lanes.every((r) => RICHTINGEN.includes(r as Richting))) throw new Error(`Onleesbare hyperlanes bij ${id}`);
  return {
    id,
    laag,
    soort,
    naam: rij.naam!,
    keuzes: links === "" ? [] : links!.split(" / ").map((tekst) => leesHemelbonus(tekst, id)),
    balk,
    ruil: rij.ruil ?? "",
    vp: Number(rij.vp),
    vpBezit: Number(rij.vp_bezit),
    potwaarde: leesPotwaarde(rij.rechts!, id),
    lanes: lanes as Richting[],
    effecttekst: rij.effect!,
    wet,
  };
}

function leesInvloedskaart(rij: Rij): Invloedskaart {
  const middel = leesBaat(rij.middel!);
  if (!middel || !["geld", "materialen", "invloed"].includes(middel.soort)) throw new Error(`Onleesbaar middel bij ${rij.id}: "${rij.middel}"`);
  return { id: rij.id!, aantal: Number(rij.aantal), middel: middel as Invloedskaart["middel"], bord: rij.bord!, grid: rij.grid! };
}

const leesInvloedseffect = (rij: Rij): Invloedseffect => ({
  id: rij.id!,
  naam: rij.naam!,
  plek: rij.plek as "bord" | "grid",
  topeffect: rij.soort === "topeffect",
  spelmoment: rij.spelmoment!,
  voorwaarde: rij.voorwaarde === "—" ? "" : rij.voorwaarde!,
  tekst: rij.effect!,
});

function opId<T extends { id: string }>(lijst: T[]): Map<string, T> {
  const uit = new Map(lijst.map((x) => [x.id, x]));
  if (uit.size !== lijst.length) throw new Error("Dubbel ID in data/");
  return uit;
}

/** Bouwt de spelinhoud uit de tekst van de CSV-bestanden (sleutel = bestandsnaam). */
export function laadInhoud(bestanden: Record<string, string>): Inhoud {
  const rijen = (naam: (typeof BESTANDEN)[number]): Rij[] => {
    const tekst = bestanden[naam];
    if (tekst === undefined) throw new Error(`Bestand ontbreekt: data/${naam}`);
    return leesCsv(tekst);
  };
  const kaarten = rijen("ontwikkelingskaarten.csv").map(leesKaart);
  const chassis = new Map(rijen("missiechassis.csv").map((r) => [r.id!, r]));
  return {
    ontwikkelingskaarten: opId(kaarten),
    tegels: opId([...rijen("infrastructuur.csv").map(leesTegel), ...WERKPLAATSTEGELS]),
    techniek: opId([
      ...rijen("infrastructuur.csv").flatMap((r) => [
        ...leesTechniek(r.upgrade!, "upgrade", r.id!, Number(r.level), leesVoorwaarde(r.koopvoorwaarde!)),
        ...leesTechniek(r.technologiefiche!, "fiche", r.id!, Number(r.level), leesVoorwaarde(r.koopvoorwaarde!)),
        ...leesTechniek(r.enginekaart!, "engine", r.id!, Number(r.level), leesVoorwaarde(r.koopvoorwaarde!)),
      ]),
      ...LOSSE_FICHES,
    ]),
    events: opId(rijen("eventkaarten.csv").map(leesEvent)),
    missies: rijen("missiekaarten.csv").map((r) => leesMissie(r, chassis)),
    facties: rijen("facties.csv").map((r) => ({ id: r.id!, naam: r.naam! })),
    families: rijen("familieborden.csv").map((r) => ({
      id: r.id!,
      naam: r.naam!,
      starttekst: r.startbonus!,
      startbonus: leesOpbrengst(r.startbonus!.replace(/ \(start [^)]*\)$/, "")),
      eenmalig: BORDEFFECT[r.eenmalig_effect!] ?? null,
    })),
    hemellichamen: opId(rijen("hemellichamen.csv").map(leesHemellichaam)),
    invloedskaarten: opId(rijen("invloedskaarten.csv").map(leesInvloedskaart)),
    invloedseffecten: opId(rijen("invloedseffecten.csv").map(leesInvloedseffect)),
    generatieschip: opId(rijen("generatieschip.csv").map((r) => ({
      id: r.id!,
      naam: r.naam!,
      spoor: r.spoor as Spoor,
      niveau: Number(r.spoorniveau),
      geld: Number(r.geld),
      P: Number(r.populatie),
      vp: Number(r.vp),
      sfeertekst: r.sfeertekst!,
    }))),
  };
}
