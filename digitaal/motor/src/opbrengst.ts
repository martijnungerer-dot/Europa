export type Spoor = "G" | "T" | "D" | "I";
export const SPOREN: readonly Spoor[] = ["G", "T", "D", "I"];

export type Middel = "geld" | "materialen" | "invloed" | "legitimiteit" | "invloedskaarten" | "P";

export type Baat =
  | { soort: Middel; aantal: number }
  | { soort: "token"; spoor: Spoor; aantal: number }
  /** `verschillend`: elk token op een ander spoor. */
  | { soort: "keuzetoken"; uit: Spoor[]; aantal: number; verschillend?: true }
  /** Een gratis schip 2-1 of 1-2 in de Dokring. */
  | { soort: "schip" };

export type Verval =
  | { soort: "krijg"; baten: Baat[] }
  | { soort: "verlies"; baten: Baat[]; naarPot: boolean }
  /** De bezochte familie kiest wat zij kwijtraakt. */
  | { soort: "keuze"; opties: Boete[] }
  /** Het personage trekt in en kost elke ronde geld. */
  | { soort: "loge" };

export interface Boete {
  baat: { soort: Exclude<Middel, "invloedskaarten">; aantal: number };
  naarPot: boolean;
}

const SPOORNAMEN: Record<string, Spoor> = {
  geld: "G", g: "G",
  technologie: "T", tech: "T", t: "T",
  "deep space": "D", d: "D",
  invloed: "I", i: "I",
};

const MIDDELEN: [RegExp, Middel][] = [
  [/^geld$/, "geld"],
  [/^materia(?:al|len)$/, "materialen"],
  [/^(?:losse )?invloed(?: \(resource\))?$/, "invloed"],
  [/^legitimiteitstokens?$/, "legitimiteit"],
  [/^(?:extra )?invloedskaart(?:en)?$/, "invloedskaarten"],
  [/^tijdelijke (?:p|populatie)$/, "P"],
];

export function leesBaat(deel: string): Baat | null {
  const gelezen = /^\+?(\d+) (.+)$/.exec(deel.trim().toLowerCase());
  if (!gelezen) return null;
  const aantal = Number(gelezen[1]);
  const wat = gelezen[2]!;
  if (aantal === 1 && /^(?:schip 2-1 of 1-2 |basisschip naar keuze in de dokring$)/.test(wat)) return { soort: "schip" };
  if (aantal === 1 && wat === "ontwikkelingstoken t, d of g naar keuze") return { soort: "keuzetoken", uit: ["T", "D", "G"], aantal };
  if (wat === "verschillende ontwikkelingstokens naar keuze") return { soort: "keuzetoken", uit: [...SPOREN], aantal, verschillend: true };
  if (/^non-populatietokens? naar keuze$/.test(wat) || (aantal === 1 && wat === "ontwikkelingstoken naar keuze")) {
    return { soort: "keuzetoken", uit: [...SPOREN], aantal };
  }
  for (const [patroon, soort] of MIDDELEN) if (patroon.test(wat)) return { soort, aantal };
  const token = /^(.+?)[- ]?(?:ontwikkeling(?:stokens?)?|tokens?)$/.exec(wat);
  const spoor = token && SPOORNAMEN[token[1]!];
  return spoor ? { soort: "token", spoor, aantal } : null;
}

/**
 * Leest een opbrengst uit de kaarttekst in `data/`. Alles of niets: is een deel van
 * de tekst niet te lezen, dan is het antwoord null en voert de motor niets half uit.
 */
export function leesOpbrengst(tekst: string): Baat[] | null {
  const kern = tekst
    .trim()
    .replace(/\.$/, "")
    .replace(/^(?:ontvang direct|plaats) /i, "")
    .replace(/, direct$/, "");
  const baten = kern.split(/ \+ | én | en |, (?=\+)/).map(leesBaat);
  return baten.every((b) => b !== null) ? baten : null;
}

function leesBoete(tekst: string): Boete | null {
  const delen = /^(?:betaal|verlies|lever) (.+?)( aan de pot| in)?$/.exec(tekst);
  const baat = delen && leesBaat(delen[1]!);
  if (!baat || baat.soort === "token" || baat.soort === "keuzetoken" || baat.soort === "schip" || baat.soort === "invloedskaarten") return null;
  return { baat: { ...baat, soort: baat.soort }, naarPot: delen[2] === " aan de pot" };
}

export function leesVerval(tekst: string): Verval | null {
  if (/^(?:Hij|Zij|Ze) trek(?:t|ken) bij je in\. Je betaalt vanzelf 1 geld aan het einde van elke ronde\. Wegsturen kost een hoofdactie\.$/.test(tekst)) {
    return { soort: "loge" };
  }
  const kies = /^Kies: (.+) of (.+)\.$/.exec(tekst);
  if (kies) {
    const opties = [kies[1]!, kies[2]!].map(leesBoete);
    return opties.every((o) => o !== null) ? { soort: "keuze", opties } : null;
  }
  const beide = /^(Betaal [^.]+?) en (lever [^.]+ in)\.$/.exec(tekst)?.slice(1).map((deel) => leesBoete(deel.toLowerCase()));
  if (beide?.every((b) => b !== null)) return { soort: "verlies", baten: beide.map((b) => b.baat), naarPot: false };
  const zin = /^(?:[^.:]*\. )?(Krijg|Verlies|Betaal) ([^.]+?)( aan [^.]+)?\.$/.exec(tekst);
  if (!zin) return null;
  const baten = leesOpbrengst(zin[2]!);
  if (!baten) return null;
  if (zin[1] === "Krijg") return { soort: "krijg", baten };
  return { soort: "verlies", baten, naarPot: zin[3] === " aan de pot" };
}
