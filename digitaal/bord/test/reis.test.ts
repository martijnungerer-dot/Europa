import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij, type Staat } from "../../motor/src/index.ts";
import { beginReis, bezwaar, doorreizen, eindes, schepenHier, stop, tussenstops, wissel } from "../src/reis.ts";
import { keuzetekst, zettekst } from "../src/teksten.ts";
import { dobbel, motor } from "./hulp.ts";

const { inhoud } = motor;
const schip = (id: string) => ({ id, aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false });

/** Een eigen beurt met een vloot van 3 in de Dokring en een schip in laag 2, met Reach 2 en snelheid 3. */
function stand(): { s: Staat; speler: string } {
  const partij = Partij.nieuw(motor, { zaad: "reis", families: ["FB-01", "FB-02", "FB-04"] });
  const kies = dobbel(3);
  while (!partij.staat.beurt) {
    const kan = motor.zetten(partij.staat).filter((z) => !z.reden);
    partij.doe(kan[kies(kan.length)]!.zet);
  }
  const s = structuredClone(partij.staat);
  const { speler } = s.beurt!;
  Object.assign(s.families[speler]!.sporen, { T: 3, D: 4, I: 6 });
  s.snelheid = 2;
  const leeg = { eigenaar: speler, aankomst: 1, tot: null, extra: false };
  s.vloten = [
    { ...leeg, id: "V1", vak: 1, schepen: [schip("A"), schip("B"), schip("C")] },
    { ...leeg, id: "V2", vak: 4, schepen: [schip("D")] },
  ];
  // Kaarten met alle routes open in de middelste kolom van laag 2.
  s.grid[4]!.kaart = "S2-01";
  return { s, speler };
}
const doelen = (s: Staat, reis: ReturnType<typeof beginReis>) => [...new Set(eindes(inhoud, s, reis).map((z) => z.doel))];

test("een deel van de vloot vertrekt, de rest blijft liggen", () => {
  const { s } = stand();
  const reis = wissel(wissel(beginReis(s, "V1"), "B"), "C");
  const zet = eindes(inhoud, s, reis).find((z) => z.doel === 4)!;
  assert.deepEqual(zet.route, [{ vak: 1, mee: ["A"] }]);
  const na = motor.doe(s, zet).staat;
  assert.deepEqual(na.vloten.map((v) => [v.vak, v.schepen.map((x) => x.id).sort()]), [[4, ["A", "D"]], [1, ["B", "C"]]]);
});

test("splitsen boven de vlootlimiet kan nergens heen, met de reden", () => {
  const { s, speler } = stand();
  Object.assign(s.families[speler]!.sporen, { D: 2, I: 0 });
  s.vloten.pop();
  const reis = wissel(beginReis(s, "V1"), "A");
  assert.deepEqual(eindes(inhoud, s, reis), []);
  assert.equal(bezwaar(inhoud, s, reis), "Je mag 1 vloot hebben");
  assert.equal(bezwaar(inhoud, s, beginReis(s, "V1")), null);
});

test("onderweg oppikken: na een tussenstop vliegen de schepen die daar lagen mee", () => {
  const { s } = stand();
  s.vloten[0]!.schepen.pop();
  let reis = beginReis(s, "V1");
  assert.ok(tussenstops(inhoud, s, reis).includes(4));
  reis = stop(reis, 4);
  assert.deepEqual(schepenHier(s, reis).map((x) => x.id), ["A", "B", "D"]);
  // Zonder wijziging is het gewoon een beweging zonder tussenstop.
  assert.ok(eindes(inhoud, s, reis).every((z) => z.route === undefined));
  reis = wissel(reis, "D");
  const zet = eindes(inhoud, s, reis).find((z) => z.doel === 0)!;
  assert.deepEqual(zet.route, [{ vak: 4, mee: ["A", "B", "D"] }]);
  const na = motor.doe(s, zet).staat;
  assert.deepEqual(na.vloten.map((v) => [v.vak, v.schepen.length]), [[0, 3]]);
  assert.match(zettekst(inhoud, s, zet), /vanaf Vrijplaats Mneme met /);
});

test("zonder schepen kun je nergens heen, en een vijand is geen tussenstop", () => {
  const { s } = stand();
  const leeg = ["A", "B", "C"].reduce(wissel, beginReis(s, "V1"));
  assert.deepEqual([doelen(s, leeg), tussenstops(inhoud, s, leeg)], [[], []]);
  s.grid[4]!.kaart = [...inhoud.hemellichamen.values()].find((h) => h.laag === 2 && h.soort === "hemellichaam")!.id;
  s.vloten[1]!.eigenaar = s.beurtvolgorde.find((f) => f !== s.beurt!.speler)!;
  assert.equal(tussenstops(inhoud, s, beginReis(s, "V1")).includes(4), false);
});

test("doorreizen na een gevecht: met een tussenstop, met dezelfde knoppen als een gewone beweging", () => {
  const { s, speler } = stand();
  s.vloten.pop();
  s.vloten[0]!.vak = 4;
  s.grid[7]!.kaart = "S2-02";
  s.stappen.unshift({ doe: "commando", vloot: "V1" });
  s.vraag = { soort: "commando", speler, tekst: "", opties: ["blijven"], reis: { vloot: "V1", stappen: 2 } };
  let reis = beginReis(s, "V1");
  assert.ok(tussenstops(inhoud, s, reis).includes(7));
  reis = wissel(stop(reis, 7), "A");
  const keuze = doorreizen(inhoud, s, reis).find((k) => k.doel === 4)!;
  assert.deepEqual(keuze.route, [{ vak: 7, mee: ["B", "C"] }]);
  assert.match(keuzetekst(inhoud, motor.zicht(s, speler), keuze), /^Naar .*, vanaf .* met /);
  const na = motor.doe(s, { soort: "antwoord", speler, keuze }).staat;
  assert.deepEqual(na.vloten.map((v) => [v.vak, v.schepen.map((x) => x.id)]), [[4, ["B", "C"]], [7, ["A"]]]);
  assert.deepEqual(doorreizen(inhoud, { ...s, vraag: null }, reis), []);
});
