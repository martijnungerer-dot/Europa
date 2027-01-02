import type { Motor, Gebeurtenis, Staat } from "../../motor/src/index.ts";
import type { Loper, Stand } from "./basis.ts";

export interface Stap {
  kop: string;
  /** Wat er gebeurt en waarom. */
  tekst: string;
  regels: string[];
  /** Wat het bord hier moet laten zien. */
  bord: string;
  /** Wat nog niet werkt, of waar een lezing van Claude onder zit. */
  let?: string;
  /** Kaarten die volledig in beeld horen: IK-… (invloedskaart), OK-… (personage) of EV… (event). */
  kaarten?: string[];
  /** 0 is de kolonie, 1 is Deep Space. */
  scherm: 0 | 1;
  /** Zonder: een stap om alleen naar te kijken. */
  doe?(loper: Loper): void;
}
export interface Scenario {
  id: string;
  titel: string;
  doel: string;
  raakt: string[];
  begin: Stand | ((motor: Motor) => { staat: Staat; gebeurtenissen: Gebeurtenis[] });
  scherm: 0 | 1;
  stappen: Stap[];
}

export const CORP = "FA-corporatie", DENK = "FA-denktank", RAAD = "FA-kolonistenraad", PROS = "FA-prospecteerders", GILDE = "FA-technisch-gilde";
export const RAILGUN = "IN-engineering-bay-l1:upgrade";
export const vlootOp = (s: Staat, speler: string, plek: number) => s.vloten.find((v) => v.eigenaar === speler && v.vak === plek)!;
export const schade = (o: unknown) => (o as { schade: Record<string, number> }).schade;
