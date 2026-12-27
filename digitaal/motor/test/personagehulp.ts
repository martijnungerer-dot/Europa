import type { Staat } from "../src/staat.ts";
import { beantwoord, begin, doe, HALDEN, inhoud, LINDQVIST, ORSINI, pas, SARRA, van } from "./hulp.ts";

export const VIER = [ORSINI, HALDEN, LINDQVIST, SARRA];
export const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
export const schipVan = (s: Staat, id: string, i = 0) => van(s, id)!.schepen[i]!;

export function legKaart(s: Staat, plek: number, id: string): void {
  const oud = s.lijn[plek - 1]!;
  const lijn = s.lijn.indexOf(id);
  if (lijn >= 0) s.lijn[lijn] = oud;
  else s.ontwikkelstapel[s.ontwikkelstapel.indexOf(id)] = oud;
  s.lijn[plek - 1] = id;
}
export function tafel(): Staat {
  const s = begin();
  s.tijdlijn = [];
  for (const x of Object.values(s.families)) Object.assign(x, { geld: 50, materialen: 9, invloed: 3 });
  return s;
}
/** Laat deze kaart aan het einde van de ronde vallen; Orsini krijgt het bezoek. Stopt bij de eerste vraag of in de volgende ronde. */
export function valt(kaart: string, vooraf: (s: Staat) => void = () => {}): Staat {
  let s = tafel();
  const zoekt = inhoud.ontwikkelingskaarten.get(kaart)!.zoekt;
  const spoor = zoekt[0] as "G" | "T" | "D" | "I";
  if (/vooraan$/.test(zoekt)) f(s).sporen[spoor] = 3;
  if (/achteraan$/.test(zoekt)) for (const id of VIER.slice(1)) f(s, id).sporen[spoor] = 3;
  vooraf(s);
  while (s.beurt) {
    const laatste = s.beurt.speler === SARRA;
    if (laatste) legKaart(s, 9, kaart);
    s = pas(s).staat;
    if (laatste) return s;
  }
  return s;
}
/** Koopt deze kaart met Orsini, die aan alle voorwaarden voldoet. */
export function koop(kaart: string, vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  f(s).legitimiteit = 3;
  f(s).sporen = { G: 4, T: 4, D: 4, I: 0 };
  vooraf(s);
  legKaart(s, 6, kaart);
  return doe(s, { soort: "koop-kaart", speler: ORSINI, kaart, betaal: "geld" });
}
/** Volgende beurt van Orsini, zonder dat er iets anders gebeurt. */
export function verder(s: Staat): Staat {
  do {
    s.tijdlijn = [];
    legKaart(s, 9, "OK-magistraat-corwin");
    s = beantwoord(pas(s).staat);
  } while (s.beurt && s.beurt.speler !== ORSINI);
  return s;
}
