import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { begin, doe, HALDEN, motor, ORSINI, reden, SARRA, vloot, volgendeBeurt } from "./hulp.ts";

const POMP = "IN-pompstation-l1";
const pomp = (speler: string, huis: string): Zet => ({ soort: "leegpompen", speler, huis });

/** Orsini is aan de beurt; deze huizen staan onder water. */
function nat(...huizen: string[]): Staat {
  const s = begin();
  for (const id of huizen) s.families[id]!.ondergelopen = true;
  Object.assign(s.families[ORSINI]!, { geld: 20, materialen: 10, P: 5, invloed: 5 });
  return s;
}
const soorten = (s: Staat) => new Set(motor.zetten(s).filter((z) => !z.reden).map((z) => z.zet.soort));

test("§13 leegpompen kost alleen een hoofdactie en maakt het huis weer vrij", () => {
  const s = nat(ORSINI);
  const na = doe(s, pomp(ORSINI, ORSINI));
  const { ondergelopen: voor, ...rest } = s.families[ORSINI]!;
  const { ondergelopen, ...over } = na.families[ORSINI]!;
  assert.deepEqual([voor, ondergelopen, na.beurt!.hoofdacties], [true, false, 0]);
  assert.deepEqual(over, rest, "geen geld, P of materialen");
  assert.match(reden(na, pomp(ORSINI, ORSINI))!, /hoofdactie/);
  na.beurt!.hoofdacties = 1;
  assert.match(reden(na, pomp(ORSINI, ORSINI))!, /niet onder water/);
  assert.equal(reden(na, { soort: "p-tegel", speler: ORSINI, tegel: POMP }), null);
});

test("§13 een ondergelopen huis doet op de kolonie niets anders, maar wel een gridactie", () => {
  const s = nat(ORSINI);
  s.families[ORSINI]!.sporen.T = 3;
  const mag = soorten(s);
  assert.ok(mag.has("leegpompen") && mag.has("scheepswerf"), [...mag].join());
  const metVloot = structuredClone(s);
  vloot(metVloot, ORSINI, null, "1-1");
  assert.ok(soorten(metVloot).has("beweeg"));
  for (const soort of ["bied", "koop-kaart", "missie-links", "p-tegel", "ruil", "koop-techniek", "legitimiteit-omzetten"]) assert.ok(!mag.has(soort as Zet["soort"]), soort);
  assert.match(reden(s, { soort: "p-tegel", speler: ORSINI, tegel: POMP })!, /onder water/);
  s.families[ORSINI]!.ondergelopen = false;
  assert.ok(soorten(s).has("bied") || soorten(s).has("koop-kaart"), "droog mag het weer");
});

test("§13 een ander huis mag het leegpompen; tot dan doet het Pompstation niets anders", () => {
  const s = nat(HALDEN);
  assert.match(reden(s, { soort: "p-tegel", speler: ORSINI, tegel: POMP })!, /alleen om leeg te pompen/);
  const na = doe(s, pomp(ORSINI, HALDEN));
  assert.equal(na.families[HALDEN]!.ondergelopen, false);
  na.beurt!.hoofdacties = 1;
  assert.equal(reden(na, { soort: "p-tegel", speler: ORSINI, tegel: POMP }), null);
  assert.match(reden(nat(ORSINI, HALDEN), pomp(ORSINI, HALDEN))!, /eigen huis/);
});

test("§13 leegpompen kan ook als het Pompstation al gebruikt is of stilligt", () => {
  const s = nat(ORSINI);
  s.bezet[POMP] = [SARRA];
  s.brownout = [POMP];
  assert.equal(reden(s, pomp(ORSINI, ORSINI)), null);
});

test("§13 het water blijft staan tot iemand pompt", () => {
  assert.equal(volgendeBeurt(nat(ORSINI)).families[ORSINI]!.ondergelopen, true);
});
