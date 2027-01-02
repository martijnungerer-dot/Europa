import assert from "node:assert/strict";
import { test } from "node:test";
import { tegelprijs } from "../src/wetten.ts";
import { Tafel } from "../src/tafel.ts";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, doe, HALDEN, inhoud, LINDQVIST, naarStatusfase, ORSINI, reden, SARRA } from "./hulp.ts";
import { f, tafel } from "./personagehulp.ts";

const verkoop: Zet = { soort: "ruil", speler: ORSINI, conversies: ["materiaal-verkopen"] };
const extraActie = (s: Staat) => {
  s.beurt!.hoofdacties = 1;
  return s;
};
/** Beantwoordt alles met de eerste optie, tot deze vraag er ligt. */
function tot(s: Staat, soort: string): Staat {
  while (s.vraag && s.vraag.soort !== soort) s = antwoord(s, s.vraag.opties[0]!);
  return s;
}

test("§4 Huis Orsini: één keer per spel een ruil die je ruilactie niet kost", () => {
  let s = tafel();
  s.pot = 20;
  s = extraActie(doe(s, verkoop));
  assert.deepEqual(f(s).gebruikt, []);
  s = extraActie(doe(s, verkoop));
  assert.deepEqual([f(s).gebruikt, f(s).ruilacties, f(s).materialen], [["familiebord"], 1, 7]);
  assert.match(reden(s, verkoop)!, /één keer per biedfase/);
});

test("§12: een ander huis ruilt één keer per biedfase", () => {
  let s = tafel();
  s.pot = 20;
  s.beurt!.speler = HALDEN;
  const zet: Zet = { ...verkoop, speler: HALDEN };
  s = extraActie(doe(s, zet));
  assert.match(reden(s, zet)!, /één keer per biedfase/);
});

const prijs = (s: Staat, id: string) => tegelprijs(new Tafel(s, inhoud), id);
function aanschaf(geld: number): { s: Staat; tegel: string } {
  const start = tafel();
  start.pot = 50; // geen tekort, dus ook geen huis onder water
  let s = tot(naarStatusfase(start), "aanschaf");
  const tegel = s.aanbod.find((id) => inhoud.tegels.get(id)!.level === 1 && inhoud.tegels.get(id)!.aanschafGeld >= 2 && !inhoud.tegels.get(id)!.voorwaarde.D)!;
  Object.assign(f(s, HALDEN), { sporen: { G: 3, T: 3, D: 3, I: 3 }, materialen: 20, geld: prijs(s, tegel) + geld });
  assert.equal(s.vraag!.speler, ORSINI);
  return { s: antwoord(s, "pas"), tegel };
}

test("§4 Huis Halden: één keer per spel 2 geld korting op een tegel in stap 7a, als je dat wilt", () => {
  const { s, tegel } = aanschaf(5);
  const vraag = antwoord(s, tegel);
  assert.deepEqual([vraag.vraag!.soort, vraag.vraag!.opties], ["bordkorting", ["niet", "familiebord"]]);
  const niet = antwoord(vraag, "niet");
  assert.deepEqual([f(niet, HALDEN).geld, f(niet, HALDEN).gebruikt], [5, []]);
  const wel = antwoord(vraag, "familiebord");
  assert.deepEqual([f(wel, HALDEN).geld, f(wel, HALDEN).gebruikt], [7, ["familiebord"]]);
  assert.ok(wel.tegels.some((t) => t.id === tegel && t.koper === HALDEN));
});

test("§4 Huis Halden: met te weinig geld gaat de korting er vanzelf af", () => {
  const { s, tegel } = aanschaf(-2);
  assert.ok(s.vraag!.opties.includes(tegel));
  const na = antwoord(s, tegel);
  assert.deepEqual([f(na, HALDEN).geld, f(na, HALDEN).gebruikt, na.tegels.some((t) => t.id === tegel)], [0, ["familiebord"], true]);
  // Eén geld minder en er is niets meer te koop; dan slaat de motor de vraag over.
  assert.notEqual(aanschaf(-3).s.vraag!.speler, HALDEN);
});

function gelijk(vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  for (const [id, munt] of [[ORSINI, 3], [LINDQVIST, 3], [SARRA, 5]] as const) f(s, id).biedingen.push({ factie: "FA-corporatie", munt });
  f(s, LINDQVIST).biedingen.push({ factie: "FA-denktank", munt: 3 });
  f(s).invloed = 9;
  vooraf(s);
  return tot(naarStatusfase(s), "gelijke-stand");
}

test("§4 Huis Lindqvist: één keer per spel win je een gelijke stand die je anders op invloed verliest", () => {
  const s = gelijk();
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [LINDQVIST, ["niet", "FA-corporatie"]]);
  const wel = antwoord(s, "FA-corporatie");
  assert.deepEqual([wel.rangorde["FA-corporatie"], f(wel, LINDQVIST).gebruikt], [[SARRA, LINDQVIST, ORSINI], ["familiebord"]]);
  const niet = antwoord(s, "niet");
  assert.deepEqual([niet.rangorde["FA-corporatie"], f(niet, LINDQVIST).gebruikt], [[SARRA, ORSINI, LINDQVIST], []]);
});

test("§4 Huis Lindqvist: kaarteffecten gaan voor, en zonder gelijke stand komt er geen vraag", () => {
  const nooit = (vooraf: (s: Staat) => void) => assert.notEqual(gelijk(vooraf).vraag?.soort, "gelijke-stand");
  nooit((s) => (f(s).onderonsje = true));
  nooit((s) => (f(s, LINDQVIST).invloed = 20));
  nooit((s) => (f(s, LINDQVIST).gebruikt = ["familiebord"]));
});
