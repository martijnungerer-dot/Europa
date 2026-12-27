import { bezet, heropener, isDicht, weigerTegel } from "./bordpersonages.ts";
import { hemellagen } from "./hemel.ts";
import { vervul } from "./incentives.ts";
import { activeringsprijs, betaalActivering, draaiOm } from "./personages.ts";
import { MAX_VLOTEN, reach, vlotenVan } from "./grid.ts";
import type { Tafel } from "./tafel.ts";

interface Actie {
  /** Waarom deze actie nu niet kan, los van P en de voorwaarde. */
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
  "IN-rekruteringscentrum-l2": {
    voer: (tafel, speler) => tafel.eerst({ doe: "wegleggen", speler, gekozen: [] }, { doe: "reserveer", speler }),
  },
};

export const isPTegel = (tegel: string) => Object.hasOwn(ACTIES, tegel);

/** Mag deze familie de actie van deze P-tegel nu gebruiken (§9)? Amara heropent een tegel alleen als hoofdactie. */
export function weigerPTegel(tafel: Tafel, speler: string, tegel: string, hoofdactie: boolean): string | null {
  if (!isPTegel(tegel)) return "Deze tegel heeft geen actie voor P";
  const opBord = tafel.staat.tegels.find((t) => t.id === tegel);
  if (!opBord) return "Deze tegel is niet in het spel";
  if (!opBord.actief) return "Deze tegel is ondergelopen";
  const amara = weigerTegel(tafel, tegel);
  if (amara) return amara;
  if (isDicht(tafel, tegel, tegel) && !(hoofdactie && heropener(tafel, speler, tegel))) return "Deze tegel is deze biedfase al gebruikt";
  const toeslag = activeringsprijs(tafel, speler, tegel, 0, false);
  return (
    tafel.tekort(speler, tafel.tegel(tegel).gebruik!) ??
    (tafel.familie(speler).P < 1 ? "Dit kost 1 P; je hebt er 0" : null) ??
    (tafel.familie(speler).geld < toeslag ? `Dit kost nu ook ${toeslag} geld; je hebt er ${tafel.familie(speler).geld}` : null) ??
    ACTIES[tegel]!.weiger?.(tafel, speler) ??
    null
  );
}

export function gebruikPTegel(tafel: Tafel, speler: string, tegel: string): void {
  if (isDicht(tafel, tegel, tegel)) draaiOm(tafel, speler, heropener(tafel, speler, tegel)!);
  tafel.familie(speler).P -= 1;
  betaalActivering(tafel, speler, tegel, 0, false);
  bezet(tafel, speler, tegel);
  tafel.meld("p-tegel", `${tafel.huis(speler)} gebruikt ${tafel.tegel(tegel).naam} voor 1 P`, speler);
  vervul(tafel, speler, { soort: "tegel", actie: "gebruiken", tegel });
  ACTIES[tegel]!.voer(tafel, speler);
}

