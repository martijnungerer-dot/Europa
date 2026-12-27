import assert from "node:assert/strict";
import { test } from "node:test";
import type { Incentivedoel, Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, ga, HALDEN, LINDQVIST, motor, ORSINI, pas, reden, SARRA, vak, vloot } from "./hulp.ts";

const BAY = "IN-engineering-bay-l1";
const plaats = (doel: Incentivedoel, inzet = 3, deelnemers: string[] = [HALDEN], speler: string = ORSINI): Zet => ({
  soort: "incentive", speler, doel, inzet, deelnemers,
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
  s.beurt = { speler, hoofdacties: 1, gridacties: 1, snelheid: 0, commando: false };
  return s;
}

test("§14 plaatsen: gratis, zonder hoofdactie, met een inzet van minstens 1 en andere families als deelnemer", () => {
  const s = tafel();
  const links: Incentivedoel = { soort: "missie", kant: "links" };
  assert.match(reden(s, plaats(links, 0))!, /minstens 1/);
  assert.match(reden(s, plaats(links, 1.5))!, /minstens 1/);
  assert.match(reden(s, plaats(links, 51))!, /geld/);
  assert.match(reden(s, plaats(links, 1, []))!, /familie/);
  assert.match(reden(s, plaats(links, 1, [ORSINI]))!, /familie/);
  const na = doe(s, plaats(links));
  assert.deepEqual([f(na).geld, na.beurt!.hoofdacties, na.incentives.length], [47, 1, 1]);
  assert.deepEqual({ ...na.incentives[0], id: "" }, { id: "", eigenaar: ORSINI, doel: links, deelnemers: [HALDEN], inzet: 3, bonus: 2 });
});

test("§14 drempels: aantal per generatie en tegelijk open, en de bonus ligt vast bij het plaatsen", () => {
  assert.match(reden(tafel(0), plaats({ soort: "missie", kant: "links" }))!, /I-spoor/);
  let s = doe(tafel(1), plaats({ soort: "missie", kant: "links" }));
  assert.match(reden(s, plaats({ soort: "missie", kant: "rechts" }))!, /1 Incentive/);
  f(s).sporen.I = 10;
  s = doe(s, plaats({ soort: "missie", kant: "rechts" }));
  assert.deepEqual(s.incentives.map((x) => x.bonus), [2, 5]);
  s = doe(s, { soort: "incentive-weg", speler: ORSINI, incentive: s.incentives[0]!.id });
  assert.deepEqual([s.incentives.length, f(s).geld], [1, 44], "de inzet komt niet terug");
  f(s).sporen.I = 4;
  assert.match(reden(s, plaats({ soort: "missie", kant: "links" }))!, /2 Incentives/, "weghalen geeft geen nieuw plaatsingsrecht");
});

test("§14 vervullen: alleen een aangewezen familie, inzet plus bonus van de bank, meer contracten tegelijk", () => {
  let s = tafel(4);
  const doel: Incentivedoel = { soort: "missie", kant: "links" };
  s = doe(s, plaats(doel, 3), plaats(doel, 5, [HALDEN, SARRA]));
  const mis = doe(beurtVan(structuredClone(s), LINDQVIST), { soort: "missie-links", speler: LINDQVIST });
  assert.equal(mis.incentives.length, 2);
  const pot = s.pot;
  const na = doe(beurtVan(s, HALDEN), { soort: "missie-links", speler: HALDEN });
  assert.equal(na.incentives.length, 0);
  assert.equal(f(na, HALDEN).geld, 50 - 12 + (3 + 3) + (5 + 3));
  assert.equal(na.pot, pot + 12);
});

test("§6, §14 open bod van 5: alleen voor een Incentive, openbaar en direct betaald", () => {
  let s = tafel();
  const bod: Zet = { soort: "bied", speler: HALDEN, factie: "FA-denktank", munt: 5, open: true };
  assert.match(reden(beurtVan(structuredClone(s), HALDEN), bod)!, /Incentive/);
  s = beurtVan(doe(s, plaats({ soort: "factie", factie: "FA-denktank" })), HALDEN);
  assert.match(reden(s, { ...bod, munt: 3 } as Zet)!, /5/);
  assert.equal(doe(s, { soort: "bied", speler: HALDEN, factie: "FA-denktank", munt: 5 }).incentives.length, 1, "een geheim bod vervult niets");
  const uit = motor.doe(s, bod);
  assert.equal(f(uit.staat, HALDEN).geld, 50 - 5 + 5);
  assert.deepEqual(motor.zicht(uit.staat, ORSINI).families[HALDEN]!.biedingen, [{ factie: "FA-denktank", munt: 5, open: true }]);
  assert.ok(uit.gebeurtenissen.some((g) => !g.alleenVoor && /Denktank/.test(g.tekst)));
});

test("§14 doelen: een kaart kopen, een tegel gebruiken en een vloot naar een vakje", () => {
  let s = tafel(10);
  s.lijn[5] = "OK-dr-yuen";
  s = doe(s,
    plaats({ soort: "kaart", actie: "kopen", kaart: "OK-dr-yuen" }, 1),
    plaats({ soort: "tegel", actie: "gebruiken", tegel: BAY }, 1),
    plaats({ soort: "vakje", vak: vak(2, 1) }, 1),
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

test("§14: een tegel kopen vervult het contract, en stap 9 geeft het plaatsingsrecht terug", () => {
  let s = tafel();
  const tegel = s.aanbod.find((id) => id.endsWith("-l1"))!;
  s = doe(s, plaats({ soort: "tegel", actie: "kopen", tegel }));
  for (const x of Object.values(s.families)) Object.assign(x.sporen, { T: 3, D: 3 });
  while (s.beurt) {
    s.pot = 80;
    s.tijdlijn = [];
    s = pas(s).staat;
    if (s.fase === "biedfase") s = beantwoord(s);
  }
  while (s.vraag!.soort !== "aanschaf") s = antwoord(s, s.vraag!.opties[0]!);
  while (s.vraag!.speler !== HALDEN) s = antwoord(s, "pas");
  const geld = f(s, HALDEN).geld;
  s = antwoord(s, tegel);
  assert.deepEqual([s.incentives.length, f(s, HALDEN).geld], [0, geld - 2 + 5]);
  assert.equal(f(s).incentives, 1);
  s = beantwoord(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.equal(f(s).incentives, 0);
});

test("zetten: de motor biedt elk doel op het bord aan", () => {
  const doelen = motor.zetten(tafel()).flatMap(({ zet }) => (zet.soort === "incentive" ? [zet.doel.soort] : []));
  assert.deepEqual([...new Set(doelen)].sort(), ["factie", "kaart", "missie", "tegel", "vakje"]);
  assert.match(reden(tafel(), plaats({ soort: "tegel", actie: "kopen", tegel: BAY }))!, /doel/);
});
