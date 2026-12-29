import assert from "node:assert/strict";
import { test } from "node:test";
import type { Incentivedoel, Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, leg, LINDQVIST, motor, ORSINI, pas, reden, SARRA, vak, vloot } from "./hulp.ts";

const BAY = "IN-engineering-bay-l1";
const plaats = (doel: Incentivedoel, ultiem = false, deelnemers: string[] = [HALDEN, SARRA], speler: string = ORSINI): Zet => ({
  soort: "incentive", speler, doel, ultiem, deelnemers,
});
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;

/** Orsini heeft I-stand `I`; iedereen is rijk. */
function tafel(I = 1): Staat {
  const s = begin();
  for (const x of Object.values(s.families)) Object.assign(x, { geld: 50, materialen: 9 });
  f(s).sporen.I = I;
  return s;
}
/** Geeft de beurt aan een andere familie, zonder de ronde af te maken. */
function beurtVan(s: Staat, speler: string): Staat {
  s.beurt = { speler, hoofdacties: 1, gridacties: 1, snelheid: 0, commando: false, klaar: [], laatsteTegel: null };
  return s;
}

const LINKS: Incentivedoel = { soort: "missie", kant: "links" };
const RECHTS: Incentivedoel = { soort: "missie", kant: "rechts" };

test("§14 plaatsen: 2 geld aan de bank, zonder hoofdactie, voor minstens 2 andere families", () => {
  const s = tafel();
  assert.match(reden(s, plaats(LINKS, false, [HALDEN]))!, /2 andere families/);
  assert.match(reden(s, plaats(LINKS, false, [HALDEN, HALDEN]))!, /2 andere families/);
  assert.match(reden(s, plaats(LINKS, false, [HALDEN, ORSINI]))!, /andere families/);
  f(s).geld = 1;
  assert.match(reden(s, plaats(LINKS))!, /2 geld/);
  f(s).geld = 50;
  const na = doe(s, plaats(LINKS));
  assert.deepEqual([f(na).geld, na.pot, na.beurt!.hoofdacties], [48, s.pot, 1]);
  assert.deepEqual(na.incentives.map(({ id: _, ...x }) => x), [{ eigenaar: ORSINI, doel: LINKS, deelnemers: [HALDEN, SARRA], beloning: 2 }]);
});

test("§14 drempels: beloning 2 tot 5, en 1, 1, 2 en 3 gewone tegelijk open", () => {
  assert.match(reden(tafel(0), plaats(LINKS))!, /I-spoor/);
  for (const [I, open, beloning] of [[1, 1, 2], [3, 1, 2], [4, 1, 3], [7, 2, 4], [10, 3, 5]] as const) {
    let s = tafel(I);
    for (let i = 0; i < open; i++) s = doe(s, plaats(LINKS));
    assert.deepEqual(s.incentives.map((x) => x.beloning), Array(open).fill(beloning), `I ${I}`);
    assert.match(reden(s, plaats(RECHTS))!, /liggen al/, `I ${I}`);
    f(s).sporen.I = 0;
    assert.equal(s.incentives[0]!.beloning, beloning, "ligt vast bij het plaatsen");
  }
});

test("§14 vervullen: alleen een toegelaten familie, betaald door de bank, alle Incentives tegelijk", () => {
  let s = tafel(7);
  s = doe(s, plaats(LINKS), plaats(LINKS, false, [HALDEN, LINDQVIST]));
  const mis = doe(beurtVan(structuredClone(s), LINDQVIST), { soort: "missie-links", speler: LINDQVIST });
  assert.equal(mis.incentives.length, 1);
  const pot = s.pot;
  let na = doe(beurtVan(s, HALDEN), { soort: "missie-links", speler: HALDEN });
  assert.deepEqual([na.incentives.length, f(na, HALDEN).geld, na.pot], [0, 50 - 12 + 4 + 4, pot + 2]);
  na = beurtVan(na, ORSINI);
  assert.equal(doe(na, plaats(LINKS), plaats(RECHTS)).incentives.length, 2, "een vervulde mag in dezelfde generatie opnieuw");
});

test("§14 ultieme Incentive: 8 geld, vanaf I 4, naast de gewone, één keer per generatie; de uitvoerder kiest een stap", () => {
  assert.match(reden(tafel(3), plaats(LINKS, true))!, /I ≥ 4/);
  let s = tafel(4);
  f(s).geld = 7;
  assert.match(reden(s, plaats(LINKS, true))!, /8 geld/);
  f(s).geld = 50;
  s = doe(s, plaats(RECHTS), plaats(LINKS, true));
  assert.deepEqual([f(s).geld, s.incentives[1]!.beloning], [40, "stap"]);
  const G = f(s, HALDEN).sporen.G;
  s = doe(beurtVan(s, HALDEN), { soort: "missie-links", speler: HALDEN });
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties, f(s, HALDEN).geld], [HALDEN, ["G", "T", "D", "I"], 38]);
  s = beurtVan(antwoord(s, "G"), ORSINI);
  assert.equal(f(s, HALDEN).sporen.G, G + 1);
  assert.match(reden(s, plaats(LINKS, true))!, /per generatie/);
  f(s).ultiem = false;
  assert.equal(reden(s, plaats(LINKS, true)), null);
});

test("§14: een ultieme Incentive die nog open ligt, houdt een tweede tegen", () => {
  const s = doe(tafel(4), plaats(LINKS, true));
  f(s).ultiem = false;
  assert.match(reden(s, plaats(RECHTS, true))!, /nog open/);
});

/** Speelt door tot de gevraagde stap in de statusfase. */
function tot(s: Staat, soort: string): Staat {
  while (s.beurt) {
    s.pot = 80;
    s.tijdlijn = [];
    s = pas(s).staat;
    if (s.fase === "biedfase") s = beantwoord(s);
  }
  while (s.vraag!.soort !== soort) s = antwoord(s, s.vraag!.opties.includes("pas") ? "pas" : s.vraag!.opties[0]!);
  return s;
}

test("§14 weghalen: alleen in stap 9, alleen je eigen, zonder geld terug", () => {
  let s = tafel(7);
  s = doe(s, plaats(LINKS), plaats(RECHTS), plaats(LINKS, true));
  assert.ok(!motor.zetten(s).some(({ zet }) => (zet.soort as string) === "incentive-weg"));
  s.incentives.push({ id: "IX", eigenaar: HALDEN, doel: LINKS, deelnemers: [ORSINI, SARRA], beloning: 2 });
  s = tot(s, "incentive-weg");
  const [een, twee, drie] = s.incentives.map((x) => x.id);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["klaar", een, twee, drie]]);
  const geld = f(s).geld;
  s = antwoord(s, twee!);
  assert.deepEqual([f(s).geld, s.vraag!.opties], [geld, ["klaar", een, drie]]);
  s = antwoord(s, "klaar");
  while (s.vraag!.soort === "terugkeer") s = antwoord(s, "klaar");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, ["klaar", "IX"]]);
  s = antwoord(s, "klaar");
  assert.deepEqual([s.incentives.map((x) => x.id), f(s).ultiem, s.generatie], [[een, drie, "IX"], false, 2]);
});

test("§14: in de statusfase plaats je een Incentive als je aan de beurt bent bij de aanschaf, ook als er niets te koop is", () => {
  let s = tafel();
  for (const x of Object.values(s.families)) x.sporen.T = 0;
  s = tot(s, "aanschaf");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["pas"]], "de anderen kunnen niets en passen vanzelf");
  const geld = f(s).geld;
  assert.ok(motor.zetten(s).some(({ zet, reden }) => zet.soort === "incentive" && reden === null));
  assert.throws(() => doe(s, plaats(LINKS, false, [ORSINI, SARRA], HALDEN)), /niet voor jou/);
  assert.throws(() => doe(s, { soort: "beeindig-beurt", speler: ORSINI }), /Beantwoord/);
  assert.throws(() => doe(s, plaats(LINKS, false, [HALDEN])), /2 andere families/);
  let elders = tafel();
  leg(elders, vak(2, 1), [...inhoud.hemellichamen.values()].find((h) => h.laag === 2 && h.soort === "hemellichaam")!.id);
  vloot(elders, ORSINI, vak(2, 1), "2-1");
  elders = tot(elders, "terugkeer");
  assert.throws(() => doe(elders, plaats(LINKS, false, [HALDEN, SARRA], elders.vraag!.speler)), /Beantwoord/, "alleen in je eigen beurt");
  s = doe(s, plaats(LINKS));
  assert.deepEqual([s.incentives.length, f(s).geld], [1, geld - 2]);
  assert.notEqual(s.vraag?.soort, "aanschaf", "daarna kan ook Orsini niets meer");
});

test("§6, §14 open bod van 5: alleen voor een Incentive, openbaar en direct betaald", () => {
  let s = tafel();
  const bod: Zet = { soort: "bied", speler: HALDEN, factie: "FA-denktank", munt: 5, open: true };
  assert.match(reden(beurtVan(structuredClone(s), HALDEN), bod)!, /Incentive/);
  s = beurtVan(doe(s, plaats({ soort: "factie", factie: "FA-denktank" })), HALDEN);
  assert.match(reden(s, { ...bod, munt: 3 } as Zet)!, /5/);
  assert.equal(doe(s, { soort: "bied", speler: HALDEN, factie: "FA-denktank", munt: 5 }).incentives.length, 1, "een geheim bod vervult niets");
  const uit = motor.doe(s, bod);
  assert.equal(f(uit.staat, HALDEN).geld, 50 - 5 + 2);
  assert.deepEqual(motor.zicht(uit.staat, ORSINI).families[HALDEN]!.biedingen, [{ factie: "FA-denktank", munt: 5, open: true }]);
  assert.ok(uit.gebeurtenissen.some((g) => !g.alleenVoor && /Denktank/.test(g.tekst)));
});

test("§14 doelen: een kaart kopen, een tegel gebruiken en een vloot naar een vakje", () => {
  let s = tafel(10);
  s.lijn[5] = "OK-dr-yuen";
  s = doe(s,
    plaats({ soort: "kaart", actie: "kopen", kaart: "OK-dr-yuen" }),
    plaats({ soort: "tegel", actie: "gebruiken", tegel: BAY }),
    plaats({ soort: "vakje", vak: vak(2, 1) }),
  );
  beurtVan(s, HALDEN);
  f(s, HALDEN).sporen = { G: 0, T: 3, D: 2, I: 0 };
  s = beantwoord(doe(s, { soort: "koop-kaart", speler: HALDEN, kaart: "OK-dr-yuen", betaal: "geld" }));
  assert.equal(s.incentives.length, 2);
  s.beurt!.hoofdacties = 1;
  s = doe(s, { soort: "koop-techniek", speler: HALDEN, techniek: `${BAY}:upgrade`, schip: null, subactie: false });
  assert.equal(s.incentives.length, 1);
  const id = vloot(s, HALDEN, vak(1, 1), "2-1");
  s = ga(s, id, vak(2, 1));
  assert.equal(s.incentives.length, 0);
});

test("§14: een tegel kopen in de statusfase vervult de Incentive", () => {
  let s = tafel();
  const tegel = s.aanbod.find((id) => id.endsWith("-l1"))!;
  s = doe(s, plaats({ soort: "tegel", actie: "kopen", tegel }));
  for (const x of Object.values(s.families)) Object.assign(x.sporen, { T: 3, D: 3 });
  f(s, HALDEN).gebruikt = ["familiebord"];
  s = tot(s, "aanschaf");
  while (s.vraag!.speler !== HALDEN) s = antwoord(s, "pas");
  const geld = f(s, HALDEN).geld;
  s = antwoord(s, tegel);
  assert.deepEqual([s.incentives.length, f(s, HALDEN).geld], [0, geld - 2 + 2]);
});

test("zetten: de motor biedt elk doel op het bord aan", () => {
  const doelen = motor.zetten(tafel()).flatMap(({ zet }) => (zet.soort === "incentive" ? [zet.doel.soort] : []));
  assert.deepEqual([...new Set(doelen)].sort(), ["factie", "kaart", "missie", "tegel", "vakje"]);
  assert.match(reden(tafel(), plaats({ soort: "tegel", actie: "kopen", tegel: BAY }))!, /doel/);
});
