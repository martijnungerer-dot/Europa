import { bezet, heropener, isDicht, plaatsVan, weigerTegel } from "./bordpersonages.ts";
import { hemellagen } from "./hemel.ts";
import { vervul } from "./incentives.ts";
import { betaalInvloed, weigerInvloed } from "./invloedskaarten.ts";
import { tol } from "./bordpersonages.ts";
import { activeringsprijs, betaalActivering, draaiOm } from "./personages.ts";
import { SPOREN } from "./opbrengst.ts";
import { kaartOp, laagVan, MAX_VLOTEN, reach, vlotenVan } from "./grid.ts";
import { Tafel } from "./tafel.ts";
import { tegelzetten } from "./biedfase.ts";
import { wetNaActivering } from "./wetten.ts";

interface Actie {
  /** Waarom deze actie nu niet kan, los van de prijs en de voorwaarde. Het geld is er dan al af. */
  weiger?(tafel: Tafel, speler: string): string | null;
  voer(tafel: Tafel, speler: string): void;
}

/** De lagen waar het Diepteboorstation nu een kaart kan leggen. */
const boorlagen = (tafel: Tafel, speler: string) => hemellagen(tafel).filter((laag) => laag <= reach(tafel, speler));

/** Schepen in de basis; een schip uit een grotere vloot wordt een nieuwe vloot. */
export const boorschepen = (tafel: Tafel, speler: string) => {
  const vloten = vlotenVan(tafel, speler);
  return vloten
    .filter((v) => v.vak === null && (v.schepen.length === 1 || vloten.length < MAX_VLOTEN))
    .flatMap((v) => v.schepen.map((x) => x.id));
};

const GETIJDENCENTRALE = "IN-getijdencentrale-l4";
const NIET_VIA_GETIJDEN = ["IN-pompstation-l1", "IN-scheepswerf-l1", GETIJDENCENTRALE];
/** Van het geld voor het Kredietkantoor gaat 2 naar de pot (§9, Bijlage A). */
const KREDIETKANTOOR = "IN-kredietkantoor-l1";
const KREDIET_NAAR_POT = 2;
const [KELPGELD, KELPMAXIMUM] = [4, 16];

/** De tegels die deze familie via de Getijdencentrale nog kan gebruiken, zonder P (Bijlage A). */
export const andereTegels = (tafel: Tafel, speler: string, gebruikt: string[]): string[] =>
  tafel.staat.tegels
    .map((t) => t.id)
    .filter((id) => !NIET_VIA_GETIJDEN.includes(id) && !gebruikt.includes(id) && tegelzetten(tafel, speler, id, true).length > 0);

const ACTIES: Record<string, Actie> = {
  "IN-pompstation-l1": { voer: (tafel, speler) => tafel.eerst({ doe: "pompstation", speler }) },
  "IN-diepteboorstation-l1": {
    weiger(tafel, speler) {
      if (boorlagen(tafel, speler).length === 0) return "Er is geen laag binnen je Reach waar een hemellichaam bij kan";
      return boorschepen(tafel, speler).length === 0 ? "Je hebt geen schip in de basis dat hierheen kan" : null;
    },
    voer: (tafel, speler) => tafel.eerst({ doe: "boorlaag", speler, lagen: boorlagen(tafel, speler) }),
  },
  "IN-onderhoudscorps-l2": {
    voer(tafel, speler) {
      tafel.staat.onderhoudsverlaging += 4;
      tafel.geef(speler, [{ soort: "keuzetoken", uit: ["G", "T", "D", "I"], aantal: 2 }], "Onderhoudscorps");
    },
  },
  "IN-diplomatiek-kantoor-l1": { voer: (tafel, speler) => tafel.geef(speler, [{ soort: "invloedskaarten", aantal: 2 }], "Diplomatiek Kantoor") },
  "IN-inlichtingendienst-l2": { voer: (tafel, speler) => tafel.geef(speler, [{ soort: "invloedskaarten", aantal: 3 }], "Inlichtingendienst") },
  "IN-academie-l3": { voer: (tafel, speler) => tafel.eerst({ doe: "kies-token", speler, uit: [...SPOREN], aantal: 3, hooguit: 1 }) },
  [KREDIETKANTOOR]: { voer: (tafel, speler) => tafel.geef(speler, [{ soort: "token", spoor: "G", aantal: 1 }], "Kredietkantoor") },
  "IN-kelpkoepel-l3": {
    voer(tafel, speler) {
      const { grid, vloten } = tafel.staat;
      tafel.staat.populatieGratis = true;
      const bevoorraad = grid.filter((_, vak) => laagVan(vak) > 1 && kaartOp(tafel, vak)?.soort === "hemellichaam" && vloten.some((v) => v.vak === vak && v.eigenaar));
      const geld = Math.min(KELPMAXIMUM, KELPGELD * bevoorraad.length);
      if (geld > 0) tafel.geef(speler, [{ soort: "geld", aantal: geld }], "Kelpkoepel");
    },
  },
  "IN-de-grote-sluis-l4": {
    voer(tafel, speler) {
      // TESTAANNAME: de sluis telt één keer, ook als hij twee keer wordt gebruikt (README, vraag 45).
      tafel.staat.snelheid = 1;
      tafel.eerst({ doe: "sluisvloot", speler });
    },
  },
  [GETIJDENCENTRALE]: {
    weiger: (tafel, speler) => (andereTegels(tafel, speler, []).length === 0 ? "Er is geen andere tegel die je hierna kunt gebruiken" : null),
    voer: (tafel, speler) => tafel.eerst({ doe: "andere-tegels", speler, gebruikt: [] }),
  },
  "IN-rekruteringscentrum-l2": {
    voer: (tafel, speler) => tafel.eerst({ doe: "wegleggen", speler, gekozen: [] }, { doe: "reserveer", speler }),
  },
};

export const isPTegel = (tegel: string) => Object.hasOwn(ACTIES, tegel);

type Prijs = { P: number; geld: number; invloed: number };

/** Een tegel via het Pompstation kost geen geld, wel P en invloed; via de Getijdencentrale is het omgekeerd (§9, Bijlage A). */
function kosten(tafel: Tafel, tegel: string, gratis: boolean): Prijs {
  const { P, geld, invloed } = tafel.tegel(tegel).activering!;
  return { P: tafel.zonderP ? 0 : P, geld: gratis ? 0 : geld, invloed };
}

/** Een kopie van de tafel nadat deze familie de activatie heeft betaald, met de kaarten die daarbij opraken. */
function naBetaling(tafel: Tafel, speler: string, tegel: string, prijs: Prijs): Tafel {
  // Een wet kan ook geld naar een andere familie brengen, dus alle families gaan mee in de kopie.
  const kopie = new Tafel({ ...tafel.staat, families: structuredClone(tafel.staat.families) }, tafel.inhoud);
  kopie.werkplaats = tafel.werkplaats;
  betaalActivering(kopie, speler, tegel, prijs.geld, null);
  if (prijs.P > 0 || prijs.geld > 0 || prijs.invloed > 0) wetNaActivering(kopie, speler, tegel);
  return kopie;
}

/** Mag deze familie de eigen actie van deze tegel nu gebruiken (§9)? `gratis`: via het Pompstation. Amara heropent een tegel alleen als hoofdactie. */
export function weigerPTegel(tafel: Tafel, speler: string, tegel: string, gratis: boolean): string | null {
  if (!isPTegel(tegel)) return "Deze tegel heeft geen actie";
  const opBord = tafel.staat.tegels.find((t) => t.id === tegel);
  if (!opBord) return "Deze tegel is niet in het spel";
  const amara = weigerTegel(tafel, speler, tegel);
  if (amara) return amara;
  if (isDicht(tafel, tegel, tegel) && (gratis || !heropener(tafel, speler, tegel))) return "Deze tegel is deze biedfase al gebruikt";
  const prijs = kosten(tafel, tegel, gratis);
  const geld = activeringsprijs(tafel, speler, tegel, prijs.geld, null);
  const familie = tafel.familie(speler);
  return (
    tafel.tekort(speler, tafel.tegel(tegel).gebruik!) ??
    (familie.P < prijs.P ? `Dit kost ${prijs.P} P; je hebt er ${familie.P}` : null) ??
    (familie.geld < geld ? `Dit kost nu ${prijs.P > 0 ? "ook " : ""}${geld} geld; je hebt er ${familie.geld}` : null) ??
    weigerInvloed(tafel, speler, prijs.invloed, geld) ??
    ACTIES[tegel]!.weiger?.(naBetaling(tafel, speler, tegel, prijs), speler) ??
    null
  );
}

export function gebruikPTegel(tafel: Tafel, speler: string, tegel: string, gratis: boolean): void {
  if (isDicht(tafel, tegel, tegel)) draaiOm(tafel, speler, heropener(tafel, speler, tegel)!);
  const prijs = kosten(tafel, tegel, gratis);
  tafel.familie(speler).P -= prijs.P;
  const keuze = betaalInvloed(tafel, speler, prijs.invloed);
  const geld = betaalActivering(tafel, speler, tegel, prijs.geld, null);
  // Het geld van Kaan ging al naar de pot.
  if (tegel === KREDIETKANTOOR) tafel.staat.pot += Math.min(KREDIET_NAAR_POT, Math.max(0, geld - tol(tafel, tegel)));
  bezet(tafel, speler, tegel);
  const betaald = [...(prijs.P > 0 ? [`${prijs.P} P`] : []), ...(geld > 0 ? [`${geld} geld`] : []), ...(prijs.invloed > 0 ? [`${prijs.invloed} invloed`] : [])].join(" en ");
  tafel.meld("p-tegel", `${tafel.huis(speler)} gebruikt ${tafel.tegel(tegel).naam}${betaald ? ` voor ${betaald}` : ""}`, speler);
  if (betaald) wetNaActivering(tafel, speler, tegel);
  vervul(tafel, speler, { soort: "tegel", actie: "gebruiken", tegel: plaatsVan(tafel, tegel) });
  // Eerst betalen, dan pas zien wat de tegel oplevert.
  if (keuze.length > 0) tafel.eerst(...keuze, { doe: "tegelactie", speler, tegel });
  else voerTegelactie(tafel, speler, tegel);
}
export const voerTegelactie = (tafel: Tafel, speler: string, tegel: string): void => ACTIES[tegel]!.voer(tafel, speler);
