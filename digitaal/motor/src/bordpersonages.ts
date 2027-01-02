import { werkplaatstegel } from "./inhoud.ts";
import type { Baat } from "./opbrengst.ts";
import { tapbaar, vervaleffect } from "./personages.ts";
import type { Bordpersonage } from "./staat.ts";
import { POMPSTATION, RONDES, type Tafel } from "./tafel.ts";

/** Wat een personage doet zolang het op het bord ligt (§14, Personages die op het bord blijven liggen). */
export interface Bordregel {
  effect: "open" | "duurder" | "een-winst" | "meebieden" | "dicht";
  plek: "tegel" | "level" | "factie" | "facties";
  /** Zoveel blokjes tot de kaart weggaat; 0 is een personage dat vanzelf vertrekt. */
  blokjes: number;
  /** De blokjes zijn van verschillende families; de laatste gebruikt de tegel, de anderen krijgen de beloning. */
  verschillend?: true;
  beloning?: Baat[];
}

const BIJ_FACTIES = "facties";
export const LIVIABOD = 6;
const KAANTOL = 1;

export const bordregel = (tafel: Tafel, kaart: string): Bordregel => vervaleffect(tafel, kaart)!.bord!;

/** Waar dit personage nu kan liggen; op een tegel ligt er hooguit één. */
export function bordplekken(tafel: Tafel, kaart: string): string[] {
  const { tegels, opBord } = tafel.staat;
  switch (bordregel(tafel, kaart).plek) {
    case "tegel":
      return tegels.filter((t) => t.actief && !opBord.some((p) => p.plek === t.id)).map((t) => t.id);
    case "level":
      return [1, 2].filter((level) => tegels.some((t) => tafel.tegel(t.id).level === level)).map((level) => `level ${level}`);
    case "factie":
      return tafel.inhoud.facties.map((f) => f.id);
    case "facties":
      return [BIJ_FACTIES];
  }
}

const zoek = (tafel: Tafel, effect: Bordregel["effect"], plek: string): Bordpersonage | undefined =>
  tafel.staat.opBord.find((p) => p.plek === plek && bordregel(tafel, p.kaart).effect === effect);

/** Wie in ronde 5 valt, telt bij de facties pas mee in de volgende generatie. */
const teltBijFacties = ({ generatie, ronde }: Bordpersonage, tafel: Tafel) => generatie !== tafel.staat.generatie || ronde !== RONDES;

export function heeftEenWinst(tafel: Tafel): boolean {
  const noor = zoek(tafel, "een-winst", BIJ_FACTIES);
  return noor !== undefined && teltBijFacties(noor, tafel);
}

/** De kaart die met een eigen bod meedoet aan deze factie. */
export function meebieder(tafel: Tafel, factie: string): string | null {
  const livia = zoek(tafel, "meebieden", factie);
  return livia && teltBijFacties(livia, tafel) ? livia.kaart : null;
}

/** Waar je de handeling doet: op de tegel zelf, of in de werkplaats die hetzelfde kan. Alles wat op een tegel ligt of hem raakt, geldt alleen daar. */
export const plaatsVan = (tafel: Tafel, tegel: string): string => (tafel.werkplaats ? werkplaatstegel(tafel.werkplaats.soort) : tegel);

/** Waarom deze familie deze tegel niet kan gebruiken, of null. */
export function weigerTegel(tafel: Tafel, speler: string, waar: string): string | null {
  const tegel = plaatsVan(tafel, waar);
  if (!tafel.staat.tegels.some((t) => t.id === tegel && t.actief)) return "Deze tegel is ondergelopen";
  if (tafel.staat.brownout.includes(tegel)) return "Door een Gerichte Brownout gebruikt niemand deze tegel in deze biedfase";
  if (tegel === POMPSTATION && Object.values(tafel.staat.families).some((f) => f.ondergelopen)) return "Er staat een huis onder water; het Pompstation is nu alleen om leeg te pompen";
  const { exclusief } = tafel.staat;
  if (exclusief?.tegels.includes(tegel) && exclusief.speler !== speler) return `Door Exclusieve Rechten gebruikt alleen ${tafel.huis(exclusief.speler)} deze tegel in deze generatie`;
  const amara = zoek(tafel, "dicht", tegel);
  return amara ? `${tafel.kaart(amara.kaart).naam} ligt op deze tegel; niemand kan hem gebruiken` : null;
}

/** Het extra geld per activatie of aankoop op deze tegel. */
export const tol = (tafel: Tafel, tegel: string): number => (zoek(tafel, "duurder", `level ${tafel.tegel(plaatsVan(tafel, tegel)).level}`) ? KAANTOL : 0);

/** Een werkplaats heeft een eigen gebruik per biedfase, los van de tegel waar je hetzelfde doet (Bijlage C). */
const plekje = (tafel: Tafel, id: string) => (tafel.werkplaats ? `${id}@${tafel.werkplaats.soort}` : id);

/** Is deze P-tegel, upgrade of enginekaart deze biedfase al gebruikt, en sluit de tegel daardoor? */
export const isDicht = (tafel: Tafel, id: string, tegel: string): boolean =>
  tafel.staat.bezet[plekje(tafel, id)] !== undefined && tafel.vrijeTegel !== tegel && !zoek(tafel, "open", plaatsVan(tafel, tegel));

/** De gekochte kaart waarmee deze familie toch mag gebruiken wat een ander al gebruikte. */
export const heropener = (tafel: Tafel, speler: string, id: string): string | undefined =>
  tafel.staat.bezet[plekje(tafel, id)]?.some((wie) => wie !== speler) ? tapbaar(tafel, speler, "dichte-tegel")[0] : undefined;

export function bezet(tafel: Tafel, speler: string, id: string): void {
  (tafel.staat.bezet[plekje(tafel, id)] ??= []).push(speler);
}

export function weigerBlokje(tafel: Tafel, speler: string, kaart: string): string | null {
  const personage = tafel.staat.opBord.find((p) => p.kaart === kaart);
  if (!personage) return "Dit personage ligt niet op het bord";
  const { blokjes, verschillend } = bordregel(tafel, kaart);
  if (blokjes === 0) return "Dit personage gaat vanzelf weg; daar komt geen blokje op";
  return verschillend && personage.blokjes.includes(speler) ? "Het volgende blokje moet van een andere familie zijn" : null;
}

export function legBlokje(tafel: Tafel, speler: string, kaart: string): void {
  const s = tafel.staat;
  const personage = s.opBord.find((p) => p.kaart === kaart)!;
  const { blokjes, verschillend, beloning } = bordregel(tafel, kaart);
  const { naam } = tafel.kaart(kaart);
  personage.blokjes.push(speler);
  tafel.meld("blokje", `${tafel.huis(speler)} legt een blokje op ${naam} (${personage.blokjes.length} van ${blokjes})`, speler);
  if (personage.blokjes.length < blokjes) return;
  haalVanBord(tafel, [personage]);
  const families = [...new Set(personage.blokjes)];
  for (const id of verschillend ? families.filter((x) => x !== speler) : families) tafel.geef(id, beloning!, naam);
  if (verschillend) tafel.eerst({ doe: "tegelgebruik", speler, tegel: personage.plek });
}

function haalVanBord(tafel: Tafel, weg: Bordpersonage[]): void {
  const s = tafel.staat;
  s.opBord = s.opBord.filter((p) => !weg.includes(p));
  for (const { kaart } of weg) {
    s.aflegstapel.push(kaart);
    tafel.meld("vertrek", `${tafel.kaart(kaart).naam} gaat van het bord`);
  }
}

/** Statusfase stap 9: groen verval vertrekt, behalve wat in ronde 5 van deze generatie viel (§5, §14). */
export function ruimBordOp(tafel: Tafel): void {
  const { generatie, opBord } = tafel.staat;
  haalVanBord(tafel, opBord.filter((p) => bordregel(tafel, p.kaart).blokjes === 0 && !(p.generatie === generatie && p.ronde === RONDES)));
}
