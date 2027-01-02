import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { tegelplekken } from "../src/aanschaf.ts";
import { isWerkplaats } from "../src/inhoud.ts";
import { antwoord, doe, HALDEN, inhoud, LINDQVIST, motor, naarStatusfase, ORSINI, reden, SARRA, sporen } from "./hulp.ts";
import { f, koop, tafel } from "./personagehulp.ts";

const nieuweActie = (s: Staat): Staat => {
  s.beurt!.hoofdacties = 1;
  s.beurt!.gridacties = 1;
  return s;
};
const aanBeurt = (s: Staat, speler: string): Staat => {
  s.beurt!.speler = speler;
  return nieuweActie(s);
};
function tot(s: Staat, klaar: (s: Staat) => boolean): Staat {
  for (let i = 0; s.vraag && !klaar(s) && i < 400; i++) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  return s;
}

test("Marktspeculant: tot 3 materialen aan de pot voor 3 geld elk, zonder ruilactie", () => {
  let s = koop("OK-marktspeculant");
  s.pot = 20;
  const zet = (aantal: number): Zet => ({ soort: "speculeer", speler: ORSINI, aantal });
  const geld = f(s).geld;
  s = doe(s, zet(2));
  assert.deepEqual([f(s).geld, f(s).materialen, s.pot, f(s).ruilacties], [geld + 6, 7, 14, 0]);
  assert.match(reden(s, zet(2))!, /nog 1/);
  const krap = doe({ ...structuredClone(s), pot: 2 }, zet(1));
  assert.deepEqual([f(krap).geld - f(s).geld, f(krap).materialen, krap.pot], [2, 6, 0], "je krijgt wat er nog in de pot zit");
  assert.match(reden({ ...s, pot: 0 }, zet(1))!, /De pot is leeg/);
  s = doe(s, zet(1));
  assert.match(reden(s, zet(1))!, /Marktspeculant/);
  assert.match(reden(tafel(), zet(1))!, /Marktspeculant/);
});

test("Monopolist Vance: ruilen zonder marge en zonder limiet op het aantal, wel één ruilactie", () => {
  const s = nieuweActie(koop("OK-monopolist-vance"));
  s.pot = 50;
  const voor = structuredClone(f(s));
  const conversies = ["materiaal-kopen", "materiaal-kopen", "invloed-voor-geld", "invloed-voor-geld", "materiaal-verkopen"] as const;
  const na = doe(s, { soort: "ruil", speler: ORSINI, conversies: [...conversies] });
  assert.deepEqual([f(na).geld - voor.geld, f(na).materialen - voor.materialen, f(na).invloed - voor.invloed], [-4 + 6 + 2, 1, -2]);
  assert.match(reden(tafel(), { soort: "ruil", speler: ORSINI, conversies: [...conversies] })!, /1 tot en met 3/);
});

test("§13 Crisismanager Dahl: zijn eigenaar kiest eerst, de rest schuift op, hooguit drie", () => {
  const start = koop("OK-crisismanager-dahl", (x) => {
    f(x, HALDEN).bijdrage = 6;
    f(x, LINDQVIST).biedingen.push({ factie: "FA-technisch-gilde", munt: 3 });
    f(x, SARRA).sporen.I = 8;
  });
  start.pot = 0;
  start.tegels = [...inhoud.tegels.values()].filter((t) => t.level === 1).map((t) => ({ id: t.id, actief: true }));
  // Het onderhoud is zo 5 geld: een tekort waarbij de posities om de beurt aanwijzen.
  Object.assign(start, { populatieGratis: true, onderhoudsverlaging: start.tegels.length });
  let s = naarStatusfase(start);
  s = tot(s, (x) => x.stappen[0]!.doe === "aanwijzen");
  const stap = s.stappen[0]!;
  assert.deepEqual(stap.doe === "aanwijzen" && stap.posities, [ORSINI, HALDEN, LINDQVIST]);
});

test("Consul Baret: de basis ability van een factie waar je niet in de top 3 staat", () => {
  const start = koop("OK-consul-baret", (x) => {
    f(x).biedingen.push({ factie: "FA-corporatie", munt: 5 });
    f(x, HALDEN).biedingen.push({ factie: "FA-denktank", munt: 5 });
  });
  let s = tot(naarStatusfase(start), (x) => x.vraag!.soort === "basis-ability");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, inhoud.facties.map((x) => x.id).filter((id) => id !== "FA-corporatie")]);
  s = antwoord(s, "FA-denktank");
  assert.deepEqual(f(s).abilities.sort(), ["FA-corporatie", "FA-denktank"]);
  assert.equal(s.vraag!.soort === "basis-ability", false);
});

const dienst = (speler: string): Zet => ({ soort: "koeriersdienst", speler });
test("Koerier Renn: de Koeriersdienst werkt één keer per biedfase, voor wie het eerst komt", () => {
  const s = koop("OK-koerier-renn");
  assert.deepEqual(s.werkplaatsen, [{ soort: "koeriersdienst", eigenaar: ORSINI }]);
  const eigen = doe(nieuweActie(structuredClone(s)), dienst(ORSINI));
  assert.deepEqual([f(eigen).geld, f(eigen).invloedskaarten.length, eigen.beurt!.hoofdacties], [f(s).geld, 1, 0]);
  const ander = doe(aanBeurt(s, HALDEN), dienst(HALDEN));
  assert.deepEqual([f(ander, HALDEN).geld, f(ander).geld - f(s).geld, f(ander, HALDEN).invloedskaarten.length], [48, 2, 1]);
  assert.match(reden(aanBeurt(ander, SARRA), dienst(SARRA))!, /al gebruikt/);
  assert.match(reden(tafel(), dienst(ORSINI))!, /ligt niet/);
});

test("de Koeriersdienst blijft liggen en gaat elke biedfase weer open", () => {
  let s = doe(nieuweActie(koop("OK-koerier-renn")), dienst(ORSINI));
  s.pot = 90;
  s = tot(naarStatusfase(s), (x) => x.generatie === 2 && x.beurt !== null);
  assert.equal(s.werkplaatsen.length, 1);
  assert.equal(reden(aanBeurt(s, ORSINI), dienst(ORSINI)), null);
});

test("Tycoon Vashti: tweede Scheepswerf, 1 geld korting per aankoop en 1 geld voor de eigenaar als een ander koopt", () => {
  const s = koop("OK-tycoon-vashti");
  s.tegels.find((t) => t.id === "IN-scheepswerf-l1")!.actief = false;
  const zet = (speler: string, deel = {}): Zet => ({ soort: "scheepswerf", speler, vloot: "nieuw", vak: 0, koop: ["2-1", "2-1"], terug: [], werkplaats: "vashti-fabriek", ...deel });
  const [eigenaar, ander] = [f(s).geld, f(s, HALDEN).geld];
  const eigen = doe(nieuweActie(structuredClone(s)), zet(ORSINI));
  assert.deepEqual([eigenaar - f(eigen).geld, eigen.beurt!.gridacties], [3, 0]);
  const na = doe(aanBeurt(structuredClone(s), HALDEN), zet(HALDEN));
  assert.deepEqual([ander - f(na, HALDEN).geld, f(na).geld - eigenaar], [3, 1]);
  assert.match(reden(nieuweActie(structuredClone(s)), zet(ORSINI, { werkplaats: undefined }))!, /ondergelopen/);
  assert.match(reden(nieuweActie(structuredClone(s)), zet(ORSINI, { koop: [], werken: 1 }))!, /alleen schepen/);
  assert.ok(motor.zetten(nieuweActie(s)).some((z) => !z.reden && z.zet.soort === "scheepswerf" && z.zet.werkplaats));
});

const KANTOOR = "IN-diplomatiek-kantoor-l1";
const onderhoud = (s: Staat) => {
  s.pot = 90;
  return 90 - tot(naarStatusfase(s), (x) => x.vraag!.soort === "aanschaf").pot;
};
test("een werkplaats is gewone infrastructuur: level 1, 1 onderhoud, buiten de plekken", () => {
  const s = koop("OK-koerier-renn");
  const tegel = s.tegels.at(-1)!;
  assert.deepEqual(tegel, { id: "WP-koeriersdienst", actief: true, koper: ORSINI });
  const zonder = structuredClone(s);
  zonder.tegels.pop();
  assert.equal(onderhoud(structuredClone(s)) - onderhoud(structuredClone(zonder)), 1);
  const vrij = (x: Staat) => tegelplekken(4)[0]! - x.tegels.filter((t) => inhoud.tegels.get(t.id)!.level === 1 && !isWerkplaats(t.id)).length;
  assert.equal(vrij(s), vrij(zonder));
});

test("een werkplaats kan onderlopen; herstellen kost 3 en dan werkt zij weer", () => {
  const s = nieuweActie(koop("OK-koerier-renn"));
  s.tegels.at(-1)!.actief = false;
  assert.match(reden(s, dienst(ORSINI))!, /ondergelopen/);
  const na = doe(s, { soort: "herstel", speler: ORSINI, tegel: "WP-koeriersdienst" });
  assert.deepEqual([f(s).geld - f(na).geld, na.pot - s.pot, reden(na, dienst(ORSINI))], [3, 3, null]);
  const fabriek = nieuweActie(koop("OK-tycoon-vashti"));
  fabriek.tegels.at(-1)!.actief = false;
  assert.match(reden(fabriek, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [], werkplaats: "vashti-fabriek" })!, /ondergelopen/);
});

test("een werkplaats krijgt een Incentive zoals elke tegel", () => {
  for (const [kaart, zet] of [
    ["OK-koerier-renn", dienst(ORSINI)],
    ["OK-tycoon-vashti", { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [], werkplaats: "vashti-fabriek" }],
  ] as [string, Zet][]) {
    const s = nieuweActie(koop(kaart));
    const tegel = s.tegels.at(-1)!.id;
    const doel = { soort: "tegel", actie: "gebruiken", tegel } as const;
    assert.ok(motor.zetten(aanBeurt(structuredClone(s), HALDEN)).some((z) => z.zet.soort === "incentive" && "tegel" in z.zet.doel! && z.zet.doel.tegel === tegel), kaart);
    s.incentives = [{ eigenaar: HALDEN, doel, beloning: 3, deelnemers: [ORSINI] } as never];
    assert.deepEqual(doe(s, zet).incentives, [], kaart);
  }
});

test("koopt een ander het personage later, dan neemt die familie de werkplaats over", () => {
  for (const kaart of ["OK-koerier-renn", "OK-tycoon-vashti", "OK-de-tinkerer"]) {
    const s = koop(kaart, (x) => {
      const soort = { "OK-koerier-renn": "koeriersdienst", "OK-tycoon-vashti": "vashti-fabriek", "OK-de-tinkerer": "tinkerwerkplaats" }[kaart]!;
      x.werkplaatsen = [{ soort, eigenaar: HALDEN, ...(soort === "tinkerwerkplaats" && { tegel: "IN-engineering-bay-l1" }) } as never];
      x.tegels.push({ id: `WP-${soort}`, actief: false, koper: HALDEN });
    });
    assert.equal(s.vraag, null);
    assert.deepEqual([s.werkplaatsen.map((w) => w.eigenaar), s.tegels.at(-1)!.koper, s.tegels.at(-1)!.actief], [[ORSINI], ORSINI, false], kaart);
  }
});

test("De Tinkerer: een werkplaats naast een tegel van level 1 of 2, met een eigen gebruik per biedfase", () => {
  let s = koop("OK-de-tinkerer", (x) => x.tegels.push({ id: KANTOOR, actief: true }, { id: "IN-academie-l3", actief: true }));
  assert.equal(s.vraag!.soort, "tinkerplek");
  assert.ok(s.vraag!.opties.includes(KANTOOR) && !s.vraag!.opties.includes("IN-academie-l3"));
  s = antwoord(s, KANTOOR);
  assert.deepEqual(s.werkplaatsen, [{ soort: "tinkerwerkplaats", eigenaar: ORSINI, tegel: KANTOOR }]);
  const zet = (speler: string, werkplaats?: "tinkerwerkplaats"): Zet => ({ soort: "p-tegel", speler, tegel: KANTOOR, ...(werkplaats && { werkplaats }) });
  s = doe(aanBeurt(s, HALDEN), zet(HALDEN));
  const geld = f(s).geld;
  s = doe(aanBeurt(s, SARRA), zet(SARRA, "tinkerwerkplaats"));
  assert.deepEqual([f(s, SARRA).invloedskaarten.length, f(s).geld - geld], [2, 1]);
  assert.match(reden(aanBeurt(s, LINDQVIST), zet(LINDQVIST, "tinkerwerkplaats"))!, /al gebruikt/);
});

test("De Tinkerer: de werkplaats werkt ook als de tegel ernaast onder water staat of plat ligt", () => {
  const s = nieuweActie(antwoord(koop("OK-de-tinkerer", (x) => x.tegels.push({ id: KANTOOR, actief: true })), KANTOOR));
  const zet = (werkplaats?: "tinkerwerkplaats"): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel: KANTOOR, ...(werkplaats && { werkplaats }) });
  const plat = structuredClone(s);
  plat.brownout = [KANTOOR];
  assert.match(reden(plat, zet())!, /Brownout/);
  assert.equal(reden(plat, zet("tinkerwerkplaats")), null);
  s.tegels.find((t) => t.id === KANTOOR)!.actief = false;
  assert.match(reden(s, zet())!, /ondergelopen/);
  assert.equal(reden(s, zet("tinkerwerkplaats")), null);
  const BAY = "IN-engineering-bay-l1";
  s.werkplaatsen[0] = { soort: "tinkerwerkplaats", eigenaar: ORSINI, tegel: BAY };
  s.tegels = [...s.tegels.filter((t) => t.id !== BAY), { id: BAY, actief: false }];
  const upgrade = (extra = {}): Zet => ({ soort: "koop-techniek", speler: ORSINI, techniek: `${BAY}:upgrade`, schip: null, subactie: false, ...extra });
  assert.match(reden(s, upgrade())!, /ondergelopen/);
  assert.equal(reden(s, upgrade({ werkplaats: "tinkerwerkplaats" })), null);
});

test("De Tinkerer: in de werkplaats is een aankoop 1 geld goedkoper, en een ander item blijft open bij de tegel zelf", () => {
  const BAY = "IN-engineering-bay-l1";
  const start = koop("OK-de-tinkerer", (x) => {
    if (!x.tegels.some((t) => t.id === BAY)) x.tegels.push({ id: BAY, actief: true });
  });
  const s = nieuweActie(antwoord(start, BAY));
  const zet = (speler: string, extra = {}, soort = "upgrade"): Zet => ({ soort: "koop-techniek", speler, techniek: `${BAY}:${soort}`, schip: null, subactie: false, ...extra });
  const kost = (extra: object) => f(s).geld - f(doe(structuredClone(s), zet(ORSINI, extra, "fiche"))).geld;
  assert.deepEqual([kost({}), kost({ werkplaats: "tinkerwerkplaats" })], [4, 3]);
  const na = doe(s, zet(ORSINI, { werkplaats: "tinkerwerkplaats" }));
  assert.deepEqual([f(s).geld - f(na).geld, f(s).P - f(na).P], [0, 1], "een upgrade van level 1 kost alleen 1 P");
  sporen(na, HALDEN, 9, 9);
  assert.equal(reden(aanBeurt(na, HALDEN), zet(HALDEN)), null);
});
