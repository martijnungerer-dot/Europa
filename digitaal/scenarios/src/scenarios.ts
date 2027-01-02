import type { Gebeurtenis, Motor, Staat } from "../../motor/src/index.ts";
import { Loper, zetStand } from "./basis.ts";
import s1 from "./scenarios/1-eerste-ronde.ts";
import s2 from "./scenarios/2-kaart-kopen.ts";
import s3 from "./scenarios/3-techniek-keten.ts";
import s4 from "./scenarios/4-ontdekken.ts";
import s5 from "./scenarios/5-gevecht.ts";
import s6 from "./scenarios/6-bezet-houden.ts";
import s7 from "./scenarios/7-missie-incentive.ts";
import s8 from "./scenarios/8-facties.ts";
import s9 from "./scenarios/9-noodprotocol.ts";
import s10 from "./scenarios/10-einde.ts";
import type { Scenario } from "./soort.ts";

export const SCENARIOS: Scenario[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
/** De stand na `aantal` stappen, met wat er in de laatste stap gebeurde. */
export function naStap(motor: Motor, scenario: Scenario, aantal: number): { staat: Staat; gebeurtenissen: Gebeurtenis[] } {
  let { staat, gebeurtenissen } = typeof scenario.begin === "function" ? scenario.begin(motor) : zetStand(motor, `scenario-${scenario.id}`, scenario.begin);
  for (const stap of scenario.stappen.slice(0, aantal)) {
    const loper = new Loper(motor, staat);
    stap.doe?.(loper);
    staat = loper.staat;
    // Een stap om alleen naar te kijken laat staan wat er net gebeurde.
    if (loper.gebeurtenissen.length > 0) gebeurtenissen = loper.gebeurtenissen;
  }
  return { staat, gebeurtenissen };
}
