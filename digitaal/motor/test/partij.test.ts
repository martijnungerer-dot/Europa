import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij } from "../src/partij.ts";
import type { Staat } from "../src/staat.ts";
import { HALDEN, inhoud, LINDQVIST, MAREK, motor, ORSINI, SARRA, willekeurig } from "./hulp.ts";

const ALLE = [ORSINI, HALDEN, MAREK, LINDQVIST, SARRA];

function speelUit(zaad: string, families: string[], controle: (s: Staat) => void = () => {}, vooraf: (s: Staat) => void = () => {}): Partij {
  const partij = Partij.nieuw(motor, { zaad, families });
  vooraf(partij.staat);
  const kies = willekeurig(zaad);
  for (let i = 0; partij.staat.fase !== "einde"; i++) {
    assert.ok(i < 5000, "partij eindigt niet");
    partij.doe(kies(partij.staat));
    controle(partij.staat);
  }
  return partij;
}

/** De regels van §11 die na elke zet moeten kloppen. */
function bewaakGrid(s: Staat): void {
  const opStapel = s.stappen.flatMap((stap) => (stap.doe === "leg-kaart" ? [stap.kaart] : []));
  const hand = Object.values(s.families).flatMap((f) => f.verkenning.map((k) => k.kaart));
  const kaarten = [...s.grid.flatMap((v) => v.kaart ?? []), ...s.laagdecks["2"], ...s.laagdecks["3"], ...s.hemelWeg, ...hand, ...opStapel];
  assert.deepEqual(kaarten.sort(), [...inhoud.hemellichamen.keys()].sort(), "elke hemellichaamkaart ligt op precies één plek");
  const n = s.beurtvolgorde.length;
  assert.ok(s.grid.slice(3, 9).filter((v) => v.kaart).length <= Math.min(6, n + 2));
  assert.ok(s.grid.slice(9).filter((v) => v.kaart).length <= Math.min(9, n + 5));
  for (const v of s.vloten) {
    assert.ok(v.schepen.length >= 1 && v.schepen.length <= 3);
    if (!s.gevecht) assert.ok(v.schepen.every((x) => x.schade < x.verdediging), "een gesneuveld schip blijft niet liggen");
  }
  for (const f of Object.values(s.families)) {
    const vloten = s.vloten.filter((v) => v.eigenaar === f.id);
    assert.ok(vloten.length <= 5);
    const diep = vloten.filter((v) => v.vak !== null && v.vak >= 3).map((v) => v.vak);
    assert.equal(new Set(diep).size, diep.length, "twee eigen vloten samen mag alleen in de Dokring");
  }
  if (s.gevecht) return;
  s.grid.forEach((vak, i) => {
    if (i < 3 || (vak.kaart && inhoud.hemellichamen.get(vak.kaart)!.soort === "safe haven")) return;
    assert.ok(s.vloten.filter((v) => v.vak === i).length <= 1, "vijandige vloten liggen nooit samen buiten een gevecht");
  });
}

function bewaakt(s: Staat): void {
  assert.ok(s.pot >= 0);
  assert.equal(s.lijn.length, 9);
  const kaarten = [...s.lijn, ...s.ontwikkelstapel, ...s.aflegstapel, ...s.uitSpel];
  for (const f of Object.values(s.families)) {
    for (const veld of ["geld", "materialen", "invloed", "legitimiteit", "P", "vp"] as const) assert.ok(f[veld] >= 0, veld);
    assert.ok(f.sporen.G <= 9 && f.sporen.T <= 9 && f.sporen.D <= 10 && f.sporen.I <= 10);
    kaarten.push(...f.kaarten, ...f.bezoek.map((b) => b.kaart));
  }
  assert.deepEqual(kaarten.sort(), [...inhoud.ontwikkelingskaarten.keys()].sort(), "elke kaart ligt op precies één plek");
  bewaakGrid(s);
  assert.deepEqual([...s.beurtvolgorde].sort(), Object.keys(s.families).sort());
  // Er is altijd precies één ding aan de hand: een beurt, een vraag of het einde.
  assert.ok(motor.zetten(s).some((z) => z.reden === null) || s.fase === "einde");
}

test("150 willekeurige partijen lopen van opzet tot einde, met geldige standen na elke zet", () => {
  let uitgespeeld = 0;
  for (let i = 0; i < 150; i++) {
    const { staat } = speelUit(`partij-${i}`, ALLE.slice(0, 3 + (i % 3)), bewaakt);
    if (!staat.uitslag!.verloren) {
      uitgespeeld++;
      assert.equal(staat.generatie, 5);
      assert.equal(staat.uitslag!.stand.length, 3 + (i % 3));
    }
  }
  assert.ok(uitgespeeld > 0, "minstens één partij haalt de eindtelling");
});

test("60 willekeurige partijen met veel vloten: het hele grid komt aan bod en blijft kloppen", () => {
  const gezien = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const { logboek } = speelUit(`ruimte-${i}`, ALLE.slice(0, 3 + (i % 3)), bewaakt, (s) => {
      for (const f of Object.values(s.families)) {
        Object.assign(f, { geld: 200, materialen: 60 });
        Object.assign(f.sporen, { T: 6, D: 7, I: 8 });
      }
      s.pot = 300;
    });
    for (const g of logboek) gezien.add(g.soort);
  }
  for (const soort of ["ontdekking", "gevecht", "gesneuveld", "terugtocht", "claim", "inname", "bezetting", "safe-haven", "piraat"]) {
    assert.ok(gezien.has(soort), `${soort} komt voor`);
  }
});

test("elke zet die de motor aanbiedt, lukt ook echt; elke geweigerde zet niet", () => {
  const partij = Partij.nieuw(motor, { zaad: "volledig", families: ALLE });
  const kies = willekeurig("volledig");
  for (let i = 0; i < 60 && partij.staat.fase !== "einde"; i++) {
    for (const { zet, reden } of motor.zetten(partij.staat)) {
      if (reden === null) motor.doe(partij.staat, zet);
      else assert.throws(() => motor.doe(partij.staat, zet), (fout: Error) => fout.message.includes(reden));
    }
    partij.doe(kies(partij.staat));
  }
});

test("opslaan en terugspelen geeft precies dezelfde stand", () => {
  const partij = speelUit("terugspelen", ALLE);
  const terug = Partij.laad(motor, JSON.parse(JSON.stringify(partij.opslaan())));
  assert.deepEqual(terug.staat, partij.staat);
  assert.deepEqual(terug.logboek, partij.logboek);
});

test("logboek: een ander ziet geen geheim bod", () => {
  const partij = Partij.nieuw(motor, { zaad: "log", families: ALLE });
  while (partij.staat.vraag) partij.doe({ soort: "antwoord", speler: partij.staat.vraag.speler, keuze: partij.staat.vraag.opties[0]! });
  const speler = partij.staat.beurt!.speler;
  partij.doe({ soort: "bied", speler, factie: "FA-denktank", munt: 1 });
  const ander = ALLE.find((f) => f !== speler)!;
  assert.match(JSON.stringify(partij.logboekVoor(speler)), /Denktank/);
  assert.doesNotMatch(JSON.stringify(partij.logboekVoor(ander)), /Denktank/);
});

test("ongedaan maken: binnen de beurt, niet voorbij nieuwe informatie of het einde van de beurt", () => {
  const partij = Partij.nieuw(motor, { zaad: "terug", families: ALLE });
  while (partij.staat.vraag) partij.doe({ soort: "antwoord", speler: partij.staat.vraag.speler, keuze: partij.staat.vraag.opties[0]! });
  assert.equal(partij.kanOngedaan, false);
  const speler = partij.staat.beurt!.speler;
  const voor = partij.staat;
  const regels = partij.logboek.length;
  partij.doe({ soort: "bied", speler, factie: "FA-denktank", munt: 1 });
  assert.equal(partij.kanOngedaan, true);
  partij.maakOngedaan();
  assert.deepEqual(partij.staat, voor);
  assert.equal(partij.logboek.length, regels);
  const kaart = partij.staat.lijn[8]!;
  partij.doe({ soort: "koop-af", speler, kaart }); // trekt een nieuwe kaart
  assert.equal(partij.kanOngedaan, false);
  assert.throws(() => partij.maakOngedaan(), /ongedaan/);
  partij.doe({ soort: "beeindig-beurt", speler });
  assert.equal(partij.kanOngedaan, false);
});

test("een opgeslagen partij van een andere motorversie wordt geweigerd", () => {
  const partij = Partij.nieuw(motor, { zaad: "v", families: ALLE });
  assert.throws(() => Partij.laad(motor, { ...partij.opslaan(), versie: 999 }), /versie/);
});
