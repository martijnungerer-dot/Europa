import { leesCsv, type Rij } from "./csv.ts";
import { leesOpbrengst, leesVerval, type Baat, type Spoor, type Verval } from "./opbrengst.ts";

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
  afkoopprijs: number;
  afkoopbonus: Baat[];
  kant: "rat" | "held";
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
  tokens: Baat[];
}

export interface Event {
  id: string;
  deck: string;
  naam: string;
  waarde: number;
  effecttekst: string;
  plaatser: Baat[] | null;
}

export interface Versneller {
  naam: string;
  prijs: number;
  effecttekst: string;
  opbrengst: Baat[] | null;
}

export interface Missie {
  id: string;
  naam: string;
  /** VP per linkerpositie; de laatste waarde geldt voor elke volgende positie. */
  vpPerPositie: number[];
  prijsPerVp: number;
  legitimiteit: number;
  versnellers: Versneller[];
}

export interface Familiebord {
  id: string;
  naam: string;
  starttekst: string;
  startbonus: Baat[] | null;
}

export interface Factie {
  id: string;
  naam: string;
}

export interface Inhoud {
  ontwikkelingskaarten: Map<string, Ontwikkelingskaart>;
  tegels: Map<string, Tegel>;
  events: Map<string, Event>;
  missies: Missie[];
  facties: Factie[];
  families: Familiebord[];
}

export const BESTANDEN = [
  "ontwikkelingskaarten.csv",
  "infrastructuur.csv",
  "eventkaarten.csv",
  "missiekaarten.csv",
  "missiechassis.csv",
  "facties.csv",
  "familieborden.csv",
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
  const afkoop = lees(/^(\d+) → (.+?)(?: \(.*\))?$/, rij.afkoop!, id);
  const afkoopbonus = leesOpbrengst(afkoop[2]!);
  if (!afkoopbonus) throw new Error(`Onleesbare afkoopbonus bij ${id}: "${rij.afkoop}"`);
  if (rij.kant !== "rat" && rij.kant !== "held") throw new Error(`Onbekende kant bij ${id}: "${rij.kant}"`);
  // Het effectveld en het tokenveld gelden samen; "—" betekent dat het veld leeg is.
  const delen = [rij.effect!, rij.tokens!].filter((t) => t !== "—" && t !== "").map(leesOpbrengst);
  return {
    id,
    naam: rij.naam!,
    categorie: rij.categorie!,
    prijs: Number(prijs[1]),
    prijsP: prijs[2] ? Number(prijs[2]) : null,
    voorwaarde: leesVoorwaarde(rij.voorwaarde!),
    effecttekst: rij.effect!,
    opbrengst: delen.every((d) => d !== null) ? delen.flat() : null,
    afkoopprijs: Number(afkoop[1]),
    afkoopbonus,
    kant: rij.kant,
    zoekt: rij.zoekt!,
    vervaltekst: rij.verval!,
    verval: leesVerval(rij.verval!),
  };
}

function leesTegel(rij: Rij): Tegel {
  const id = rij.id!;
  const level = Number(rij.level);
  // P-tegels hebben in data/ geen aanschafprijs of koopvoorwaarde; daar geldt de tabel in §9.
  const prijs = lees(/^(\d+) geld \+ (\d+) mat\.$/, rij.aanschaf || `${level * 2} geld + ${level} mat.`, id);
  const drempel = [1, 3, 6, 9][level - 1]!;
  const tokens = rij.ontw_token
    ? rij.ontw_token.split(" + ").map((deel): Baat => {
        const [, aantal, naam] = lees(/^(\d+) (Tech|Deep Space|Invloed|Geld)$/, deel, id);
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
    voorwaarde: leesVoorwaarde(rij.koopvoorwaarde || `T ≥ ${drempel}`),
    tokens,
  };
}

function leesEvent(rij: Rij): Event {
  const effecttekst = rij.effect!;
  const plaatser = /^De speler die deze kaart heeft geplaatst, ontvangt (.+) van de bank\.$/.exec(effecttekst)
    ?? /^De speler die deze kaart heeft geplaatst, ontvangt (.+)\.$/.exec(effecttekst);
  return {
    id: rij.id!,
    deck: rij.deck!,
    naam: rij.naam!,
    waarde: Number(rij.waarde),
    effecttekst,
    plaatser: plaatser ? leesOpbrengst(plaatser[1]!) : null,
  };
}

function leesMissie(rij: Rij, chassis: Map<string, Rij>): Missie {
  const id = rij.id!;
  const basis = chassis.get(rij.chassis!);
  if (!basis) throw new Error(`Onbekend chassis bij ${id}: "${rij.chassis}"`);
  const posities = lees(/^([\d; ]+)(?: \(elke volgende positie \d+\))?$/, basis.vp_per_positie!, basis.id!);
  return {
    id,
    naam: rij.naam!,
    vpPerPositie: posities[1]!.split(";").map((v) => Number(v)),
    prijsPerVp: Number(lees(/^(\d+) geld$/, basis.prijs_per_vp!, basis.id!)[1]),
    legitimiteit: Number(basis.legitimiteit_per_bijdrage),
    versnellers: [rij.versneller_1!, rij.versneller_2!].map((tekst) => {
      const [, naam, prijs, effect] = lees(/^(.+?) — (\d+) geld: (.+)$/, tekst, id);
      return { naam: naam!, prijs: Number(prijs), effecttekst: effect!, opbrengst: leesOpbrengst(effect!) };
    }),
  };
}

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
    tegels: opId(rijen("infrastructuur.csv").map(leesTegel)),
    events: opId(rijen("eventkaarten.csv").map(leesEvent)),
    missies: rijen("missiekaarten.csv").map((r) => leesMissie(r, chassis)),
    facties: rijen("facties.csv").map((r) => ({ id: r.id!, naam: r.naam! })),
    families: rijen("familieborden.csv").map((r) => ({
      id: r.id!,
      naam: r.naam!,
      starttekst: r.startbonus!,
      startbonus: leesOpbrengst(r.startbonus!.replace(/ \(start [^)]*\)$/, "")),
    })),
  };
}
