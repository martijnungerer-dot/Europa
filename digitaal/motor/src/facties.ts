import { LIVIABOD, meebieder } from "./bordpersonages.ts";
import { betaalInvloed, weigerInvloed } from "./invloedskaarten.ts";
import type { Baat } from "./opbrengst.ts";
import type { Tafel } from "./tafel.ts";
import { som } from "./techniek.ts";

/** Eén onderdeel van een factiebeloning (§7). */
interface Onderdeel {
  tekst: string;
  baten?: Baat[];
  actie?: string;
  ability?: true;
  /** Losse invloed die je betaalt. */
  invloed?: number;
  latereP?: number;
}

interface Beloning {
  vast: Onderdeel[];
  keuze?: { aantal: number; uit: Record<string, Onderdeel> };
  /** Wat de winnaar uit `vast` mag weggeven met Coalitiebestuur; een Actie uit `keuze` mag ook (§19.4). */
  geeft?: Record<string, Onderdeel>;
}

const EUROPA_VERENIGD = "europa-verenigd";
const RAAD_VP = 2;

const token = (spoor: "G" | "T" | "D" | "I", aantal: number): Baat => ({ soort: "token", spoor, aantal });
const middel = (soort: "geld" | "materialen" | "invloed" | "invloedskaarten", aantal: number): Baat => ({ soort, aantal });
const ABILITY: Onderdeel = { tekst: "de basis ability", ability: true };
const actie = (id: string, tekst: string): Onderdeel => ({ tekst, actie: id });

const CORPORATIE = {
  direct: { tekst: "4 geld en 2 invloed", baten: [middel("geld", 4), middel("invloed", 2)] },
  indirect: { tekst: "1 geldontwikkeling", baten: [token("G", 1)] },
  actie: actie("corporatiekaart", "een Corporatiekaart plaatsen"),
};
const DENKTANK = {
  direct: { tekst: "1 technologie- en 1 invloedontwikkeling", baten: [token("T", 1), token("I", 1)] },
  indirect: { tekst: "1 invloed en 1 invloedskaart", baten: [middel("invloed", 1), middel("invloedskaarten", 1)] },
};
const DENKTANKACTIES = {
  "technological-prowess": actie("technological-prowess", "Technological Prowess"),
  "deep-space-integratie": actie("deep-space-integratie", "Deep Space Integratie"),
};
const PROSPECTEERDERS = {
  direct: { tekst: "2 geld en 2 materialen", baten: [middel("geld", 2), middel("materialen", 2)] },
  indirect: { tekst: "1 Deep Space- en 1 technologieontwikkeling", baten: [token("D", 1), token("T", 1)] },
  actie: actie("verkenningsmissie-2", "Verkenningsmissie (2)"),
};
const GILDE = { direct: { tekst: "1 technologie- en 1 invloedontwikkeling en 1 invloedskaart", baten: [token("T", 1), token("I", 1), middel("invloedskaarten", 1)] } };
const VAKBOND: Onderdeel = { tekst: "Vrienden in de Vakbond: 3 invloed voor 1 tijdelijke P", invloed: 3, latereP: 1 };
const GILDEACTIES = {
  reparatie: actie("reparatie", "Reparatie"),
  "versnelde-bouw": actie("versnelde-bouw", "Versnelde Bouw"),
  "gerichte-brownout": actie("gerichte-brownout", "Gerichte Brownout"),
  herstructurering: actie("herstructurering", "Herstructurering"),
};

export const BELONINGEN: Record<string, [Beloning, Beloning, Beloning]> = {
  "FA-corporatie": [
    { vast: [...Object.values(CORPORATIE), ABILITY], geeft: CORPORATIE },
    { vast: [], keuze: { aantal: 1, uit: { ...CORPORATIE, ability: ABILITY } } },
    { vast: [ABILITY] },
  ],
  "FA-denktank": [
    { vast: [...Object.values(DENKTANK), ABILITY], keuze: { aantal: 1, uit: DENKTANKACTIES }, geeft: DENKTANK },
    { vast: [], keuze: { aantal: 1, uit: { ...DENKTANK, ...DENKTANKACTIES, ability: ABILITY } } },
    { vast: [ABILITY] },
  ],
  "FA-kolonistenraad": [
    // De ability van deze factie is 1 tijdelijke P na de reset.
    { vast: [{ ...ABILITY, latereP: 1 }, actie(EUROPA_VERENIGD, "Europa Verenigd")] },
    {
      vast: [],
      keuze: {
        aantal: 1,
        uit: {
          "direct-en-indirect": { tekst: "1 invloed en 1 invloedontwikkeling", baten: [middel("invloed", 1), token("I", 1)] },
          vakbond: VAKBOND,
        },
      },
    },
    { vast: [], keuze: { aantal: 1, uit: { invloed: { tekst: "1 invloed", baten: [middel("invloed", 1)] }, vakbond: VAKBOND } } },
  ],
  "FA-prospecteerders": [
    {
      vast: [
        ABILITY, ...Object.values(PROSPECTEERDERS)],
      geeft: PROSPECTEERDERS,
    },
    {
      vast: [ABILITY],
      keuze: {
        aantal: 1,
        uit: {
          "deep-space": { tekst: "1 Deep Space-ontwikkeling", baten: [token("D", 1)] },
          "verkenningsmissie-1": actie("verkenningsmissie-1", "Verkenningsmissie (1)"),
        },
      },
    },
    { vast: [], keuze: { aantal: 1, uit: { geld: { tekst: "1 geldontwikkeling", baten: [token("G", 1)] }, ability: ABILITY } } },
  ],
  "FA-technisch-gilde": [
    {
      vast: [ABILITY, GILDE.direct],
      keuze: { aantal: 3, uit: GILDEACTIES },
      geeft: GILDE,
    },
    { vast: [ABILITY], keuze: { aantal: 1, uit: GILDEACTIES } },
    { vast: [], keuze: { aantal: 1, uit: { invloed: { tekst: "1 invloed", baten: [middel("invloed", 1)] }, ability: ABILITY } } },
  ],
};

/** Deze acties geven 1 VP; na de laatste generatie komt die bij de eindtelling (§7). */
const VP_ACTIES = ["corporatiekaart", "verkenningsmissie-2"];

const BODBONUS = 2;

/** Alle bieders op een factie, van hoog naar laag: totaalbod, Onderonsje, familiebord, invloed, beurtvolgorde (§6). Ook Livia, als haar kaart hier ligt. */
export function bieders(tafel: Tafel, factie: string): { speler: string; bod: number }[] {
  const s = tafel.staat;
  const livia = meebieder(tafel, factie);
  const families = s.beurtvolgorde.map((speler) => {
    const f = tafel.familie(speler);
    const bod = f.biedingen.filter((b) => b.factie === factie).reduce((som, b) => som + b.munt, f.bodbonus === factie ? BODBONUS : 0);
    return { speler, bod, onderonsje: f.onderonsje ? 1 : 0, bord: f.gelijkstand === factie ? 1 : 0, invloed: f.sporen.I + f.invloed + som(tafel, speler, "gelijkspel") + (f.mandaat === factie ? som(tafel, speler, "mandaat") : 0) };
  });
  // Bij een gelijk bod gaat elke familie voor Livia (§14).
  return [...families, ...(livia ? [{ speler: livia, bod: LIVIABOD, onderonsje: 0, bord: 0, invloed: -1 }] : [])]
    .filter((f) => f.bod > 0)
    .sort((a, b) => b.bod - a.bod || b.onderonsje - a.onderonsje || b.bord - a.bord || b.invloed - a.invloed)
    .map(({ speler, bod }) => ({ speler, bod }));
}

/** Plaats 1 t/m 3. Een 2e plaats vraagt een bod van 3; met minder schuif je naar plaats 3 (§7). */
export function plaatsen(volgorde: { speler: string; bod: number }[]): (string | null)[] {
  const [eerste, tweede, derde] = volgorde;
  if (tweede && tweede.bod < 3) return [eerste!.speler, null, tweede.speler];
  return [eerste?.speler ?? null, tweede?.speler ?? null, derde?.speler ?? null];
}

/** De facties waar deze familie beter staat als haar bord de gelijke stand beslist (§4). */
export function gelijkeStanden(tafel: Tafel, speler: string): string[] {
  const familie = tafel.familie(speler);
  // Bij het Technisch Gilde telt de hele rij, ook na plaats 3 (§13).
  const plek = (id: string) => {
    const rij = bieders(tafel, id);
    return id === "FA-technisch-gilde" ? rij.map((b) => b.speler).indexOf(speler) : plaatsen(rij).indexOf(speler);
  };
  return tafel.inhoud.facties.map((f) => f.id).filter((id) => {
    const nu = plek(id);
    familie.gelijkstand = id;
    const dan = plek(id);
    familie.gelijkstand = null;
    return nu !== dan;
  });
}

/** Legt plaats 1 t/m 3 van deze factie vast. De plaats van Livia is bezet: niemand krijgt daar iets (§14). */
export function bepaalRangorde(tafel: Tafel, factie: string): void {
  const s = tafel.staat;
  const isFamilie = (id: string) => Object.hasOwn(s.families, id);
  const volgorde = bieders(tafel, factie);
  s.rangorde[factie] = plaatsen(volgorde).map((id) => (id && isFamilie(id) ? id : null));
  if (factie === "FA-technisch-gilde") s.gildevolgorde = volgorde.map((b) => b.speler).filter(isFamilie);
  const livia = plaatsen(volgorde).findIndex((id) => id && !isFamilie(id));
  if (livia >= 0) tafel.meld("factie", `${tafel.kaart(meebieder(tafel, factie)!).naam} bezet plaats ${livia + 1} bij ${tafel.factie(factie)}`);
}

/** De marker gaat 1 plaats hoger; wie daar stond, schuift 1 plaats terug (§7). */
export function schuifMarkerOp(tafel: Tafel, speler: string, factie: string): void {
  const s = tafel.staat;
  const rangorde = s.rangorde[factie]!;
  const plaats = rangorde.indexOf(speler);
  const ander = rangorde[plaats - 1]!;
  rangorde[plaats - 1] = speler;
  rangorde[plaats] = ander;
  // TESTAANNAME: ook in het Noodprotocol telt de nieuwe plaats in het Technisch Gilde (README, vraag 34).
  if (factie === "FA-technisch-gilde" && ander) {
    s.gildevolgorde = s.gildevolgorde.map((id) => (id === speler ? ander : id === ander ? speler : id));
  }
  tafel.meld("factie", `${tafel.huis(speler)} gaat bij ${tafel.factie(factie)} van plaats ${plaats + 1} naar ${plaats}`, speler);
}

function keerUit(tafel: Tafel, speler: string, factie: string, onderdeel: Onderdeel): void {
  const familie = tafel.familie(speler);
  if (onderdeel.invloed) tafel.eerst(...betaalInvloed(tafel, speler, onderdeel.invloed));
  familie.latereP += onderdeel.latereP ?? 0;
  if (onderdeel.ability) familie.abilities.push(factie);
  if (onderdeel.baten) tafel.geef(speler, onderdeel.baten, tafel.factie(factie));
  else tafel.meld("factiebeloning", `${tafel.huis(speler)} krijgt van ${tafel.factie(factie)}: ${onderdeel.tekst}`, speler);
  if (!onderdeel.actie) return;
  // Europa Verenigd geeft altijd meteen 2 VP; de wet kiest de winnaar bij het klaarleggen van de volgende tijdlijn (§7, §19.1).
  if (onderdeel.actie === EUROPA_VERENIGD) {
    familie.vp += RAAD_VP;
    familie.vpPolitiek += RAAD_VP;
    return tafel.meld("vp", `${tafel.huis(speler)} krijgt ${RAAD_VP} VP als winnaar van de Kolonistenraad`, speler);
  }
  familie.acties.push(onderdeel.actie);
}

/** Na de laatste generatie komt er geen biedfase meer: een Actie met een VP-haak geeft dan bij de eindtelling haar VP (§7). */
export function verzilverActies(tafel: Tafel): void {
  for (const speler of tafel.staat.beurtvolgorde) {
    const familie = tafel.familie(speler);
    const aantal = familie.acties.filter((actie) => VP_ACTIES.includes(actie)).length;
    if (aantal === 0) continue;
    familie.vp += aantal;
    tafel.meld("vp", `${tafel.huis(speler)} krijgt ${aantal} VP voor gewonnen Acties die niet meer gebruikt worden`, speler);
  }
}

/** Consul Baret: de basis ability, los van de rangorde (§7). */
export const geefAbility = (tafel: Tafel, speler: string, factie: string): void =>
  keerUit(tafel, speler, factie, factie === "FA-kolonistenraad" ? { ...ABILITY, latereP: 1 } : ABILITY);

function combinaties(lijst: string[], aantal: number): string[][] {
  if (aantal === 0) return [[]];
  return lijst.flatMap((eerste, i) => combinaties(lijst.slice(i + 1), aantal - 1).map((rest) => [eerste, ...rest]));
}

/** Wat de winnaar van deze factie met Coalitiebestuur kan weggeven: Direct, Indirect of een Actie, nooit de basis ability (§19.4). */
export function weggeefbaar(factie: string): Record<string, Onderdeel> {
  const { geeft, keuze } = BELONINGEN[factie]![0];
  return geeft ? { ...geeft, ...keuze?.uit } : {};
}
export const geefGeschenk = (tafel: Tafel, speler: string, factie: string, deel: string): void => keerUit(tafel, speler, factie, weggeefbaar(factie)[deel]!);

/** `zonder`: wat de winnaar met Coalitiebestuur weggaf. */
export function beloon(tafel: Tafel, speler: string, factie: string, plaats: number, zonder?: string): void {
  const { vast: alles, keuze: vrij, geeft } = BELONINGEN[factie]![plaats - 1]!;
  const vast = zonder === undefined ? alles : alles.filter((x) => x !== geeft![zonder]);
  // Een weggegeven Actie telt mee voor het aantal dat de winnaar mag kiezen.
  const { [zonder ?? ""]: weg, ...uit } = vrij?.uit ?? {};
  const keuze = vrij && { aantal: vrij.aantal - (weg ? 1 : 0), uit };
  if (keuze && keuze.aantal > 0) {
    const haalbaar = Object.keys(keuze.uit).filter((id) => weigerInvloed(tafel, speler, keuze.uit[id]!.invloed ?? 0, 0) === null);
    const opties = combinaties(haalbaar, keuze.aantal).map((c) => c.join(" + "));
    tafel.eerst({ doe: "factiekeuze", speler, factie, plaats, opties });
  }
  for (const onderdeel of vast) keerUit(tafel, speler, factie, onderdeel);
}

export function kiesBeloning(tafel: Tafel, speler: string, factie: string, plaats: number, keuze: string): void {
  const { uit } = BELONINGEN[factie]![plaats - 1]!.keuze!;
  for (const id of keuze.split(" + ")) keerUit(tafel, speler, factie, uit[id]!);
}
