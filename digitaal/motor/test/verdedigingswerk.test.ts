import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Staat, Zet } from "../src/staat.ts";
import { VERDEDIGINGSWERK } from "../src/techniek.ts";
import { begin, beantwoord, doe, ga, HALDEN, inhoud, leg, motor, naarStatusfase, ORSINI, reden, SARRA, sporen, vak, van, vloot, volgendeBeurt } from "./hulp.ts";

const RAILGUN = "IN-engineering-bay-l1:upgrade";
const STUWERS = "IN-engineering-bay-l1:fiche";
const ROMP = [...inhoud.techniek.values()].find((t) => t.tekst.startsWith("Verstevigde Romp"))!.id;
const open = [...inhoud.hemellichamen.values()].filter((k) => k.laag === 2 && k.soort === "hemellichaam" && k.lanes.length >= 5).map((k) => k.id);
const [MAAN, DOEL] = [open[0]!, open[1]!];
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
const schip = (s: Staat, id: string, i = 0) => van(s, id)!.schepen[i]!;

function tafel(): Staat {
  const s = begin();
  for (const id of Object.keys(s.families)) {
    Object.assign(f(s, id), { geld: 50, materialen: 20 });
    sporen(s, id, 6, 6, 6);
  }
  s.vloten = [];
  return s;
}
/** Halden houdt dit vakje bezet met een verdedigingswerk. */
function bewaak(s: Staat, plek: number, eigenaar: string = HALDEN): void {
  leg(s, plek, plek === vak(3, 2) ? DOEL : MAAN);
  Object.assign(s.grid[plek]!, {
    bezetter: eigenaar, ingenomen: [eigenaar],
    werk: { id: `S${s.teller++}`, aanval: 1, verdediging: 3, schade: 0, fiche: null, drone: false },
  });
}
const werf = (extra: Partial<Extract<Zet, { soort: "scheepswerf" }>>): Zet => ({
  soort: "scheepswerf", speler: ORSINI, vloot: "geen", vak: null, koop: [], terug: [], ...extra,
});
const laad = (s: Staat, fiche: string, naar: string): Zet => ({ soort: "laad-fiche", speler: s.beurt!.speler, fiche, schip: naar });
const plaats = (id: string): Zet => ({ soort: "plaats-werk", speler: ORSINI, schip: id });

test("§10 een technologiefiche zonder schip ligt gesloten op het familiebord: anderen zien alleen hoeveel", () => {
  let s = tafel();
  s = doe(s, { soort: "koop-techniek", speler: ORSINI, techniek: STUWERS, schip: null, subactie: false });
  assert.deepEqual(f(s).fiches, [STUWERS]);
  assert.deepEqual(motor.zicht(s, ORSINI).families[ORSINI]!.fiches, [STUWERS]);
  assert.deepEqual(motor.zicht(s, HALDEN).families[ORSINI]!.fiches, [null]);
});

test("§10 een bewaard fiche telt mee voor de voorraad", () => {
  const s = tafel();
  f(s, HALDEN).fiches = [STUWERS, STUWERS, STUWERS];
  assert.match(reden(s, { soort: "koop-techniek", speler: ORSINI, techniek: STUWERS, schip: null, subactie: false })!, /voorraad/);
});

test("§10 laden: gratis, op een schip zonder fiche in de basis, de Dokring of op de Scheepswerf", () => {
  let s = tafel();
  leg(s, vak(2, 1), MAAN);
  const thuis = vloot(s, ORSINI, null, "2-1");
  const ver = vloot(s, ORSINI, vak(2, 1), "2-1");
  f(s).fiches = [STUWERS, VERDEDIGINGSWERK];
  assert.match(reden(s, laad(s, STUWERS, schip(s, ver).id))!, /basis, de Dokring/);
  s = doe(s, laad(s, STUWERS, schip(s, thuis).id));
  assert.deepEqual([schip(s, thuis).fiche, f(s).fiches, s.beurt!.hoofdacties, s.beurt!.gridacties], [STUWERS, [VERDEDIGINGSWERK], 1, 1]);
  assert.match(reden(s, laad(s, VERDEDIGINGSWERK, schip(s, thuis).id))!, /al een fiche/);
  assert.match(reden(s, laad(s, STUWERS, schip(s, thuis).id))!, /niet op je familiebord/);
});

test("§11 kopen: alleen met Railgun-sloten, 1 geld en 1 materiaal, met of zonder schip, en het gaat naar het familiebord", () => {
  let s = tafel();
  assert.match(reden(s, werf({ werken: 1 }))!, /Railgun-sloten/);
  f(s).techniek.push(RAILGUN);
  assert.match(reden(s, werf({}))!, /1 tot en met 3/);
  assert.match(reden(s, werf({ werken: -1 }))!, /Onbekende/);
  const los = doe(s, werf({ werken: 2 }));
  assert.deepEqual([f(los).geld, f(los).materialen, f(los).fiches, los.beurt!.gridacties, los.vloten.length], [48, 18, [VERDEDIGINGSWERK, VERDEDIGINGSWERK], 0, 0]);
  s = doe(s, werf({ vloot: "nieuw", vak: 0, koop: ["2-1", "2-1", "1-2"], werken: 1 }));
  assert.deepEqual([f(s).geld, f(s).materialen, s.vloten[0]!.schepen.length], [43, 16, 3]);
  s = doe(s, laad(s, VERDEDIGINGSWERK, s.vloten[0]!.schepen[0]!.id));
  assert.equal(s.vloten[0]!.schepen[0]!.fiche, VERDEDIGINGSWERK);
});

test("§11 plaatsen in je beurt: alleen waar je fiche ligt, hooguit één per hemellichaam en twee per familie", () => {
  const s = tafel();
  const plek = vak(2, 1);
  leg(s, plek, MAAN);
  const id = vloot(s, ORSINI, plek, "2-1", "2-1");
  for (const x of van(s, id)!.schepen) x.fiche = VERDEDIGINGSWERK;
  const [een, twee] = van(s, id)!.schepen.map((x) => x.id);
  assert.match(reden(s, plaats(een!))!, /niet bezet/);
  s.grid[plek]!.bezetter = ORSINI;
  const na = doe(s, plaats(een!));
  assert.deepEqual([na.grid[plek]!.werk!.verdediging, schip(na, id).fiche, na.beurt!.gridacties], [3, null, 1]);
  assert.match(reden(na, plaats(twee!))!, /al een verdedigingswerk/);
  bewaak(s, vak(3, 1), ORSINI);
  bewaak(s, vak(3, 2), ORSINI);
  assert.match(reden(s, plaats(een!))!, /2 verdedigingswerken/);
});

test("§11 plaatsen bij inname in stap 4", () => {
  let s = tafel();
  const plek = vak(2, 1);
  leg(s, plek, MAAN);
  const id = vloot(s, ORSINI, plek, "2-1");
  schip(s, id).fiche = VERDEDIGINGSWERK;
  const eigen = schip(s, id).id;
  s = naarStatusfase(s);
  s = beantwoord(s, (x) => {
    if (x.vraag!.soort !== "werk-plaatsen") return x.vraag!.opties[0]!;
    assert.deepEqual(x.vraag!.opties, ["niet", eigen]);
    return eigen;
  });
  assert.deepEqual([s.grid[plek]!.bezetter, s.grid[plek]!.werk?.verdediging], [ORSINI, 3]);
});

test("§11 het verdedigingswerk vecht zonder vloot: het doet 1 schade en gaat kapot bij 3", () => {
  let s = tafel();
  bewaak(s, vak(2, 1));
  const id = vloot(s, ORSINI, vak(1, 1), "2-1", "1-2");
  s = ga(s, id, vak(2, 1));
  assert.equal(s.vraag!.speler, ORSINI, "alleen de aanvaller heeft iets te verdelen");
  s = beantwoord(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.werk, s.gevecht, van(s, id)!.schepen.length, van(s, id)!.vak], [null, null, 1, vak(2, 1)]);
});

test("§11 lukt het niet in één ronde, dan moet de aanvaller terug en blijft de schade tot stap 9", () => {
  let s = tafel();
  bewaak(s, vak(2, 1));
  const id = vloot(s, ORSINI, vak(1, 1), "2-2");
  s = ga(s, id, vak(2, 1));
  s = beantwoord(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.werk!.schade, s.gevecht], [2, null]);
  assert.ok(van(s, id)!.vak! < 3);
  s = beantwoord(naarStatusfase(s));
  assert.equal(s.grid[vak(2, 1)]!.werk!.schade, 0);
  assert.equal(s.grid[vak(2, 1)]!.bezetter, HALDEN);
});

/** Orsini valt met deze schepen een vloot en een verdedigingswerk van Halden aan. */
function samen(aanvaller: string[], verdediger: string[], vooraf: (s: Staat) => void = () => {}): { s: Staat; v: string; a: string; w: string } {
  const s = tafel();
  bewaak(s, vak(2, 1));
  const a = vloot(s, ORSINI, vak(1, 1), ...aanvaller);
  const v = vloot(s, HALDEN, vak(2, 1), ...verdediger);
  vooraf(s);
  return { s: ga(s, a, vak(2, 1)), a, v, w: s.grid[vak(2, 1)]!.werk!.id };
}
const schades = (s: Staat) => s.vraag!.opties.map((o) => (o as { schade: Record<string, number> }).schade);

test("§11 samen met de vloot: de verdediger verdeelt de schade over beide, zonder dat er iets verloren gaat", () => {
  const { s, v, w } = samen(["2-2", "1-2"], ["2-1"]);
  const x = schip(s, v).id;
  assert.deepEqual(schades(s), [{ [x]: 1, [w]: 2 }, { [w]: 3 }], "3 schade: op het schip past er maar 1");
});

test("§10 Verstevigde Romp werkt alleen voor het deel van de vloot", () => {
  const { s, v, w } = samen(["2-1"], ["2-2"], (t) => void f(t, HALDEN).techniek.push(ROMP));
  const x = schip(s, v).id;
  assert.deepEqual(schades(s), [{ [x]: 1 }, { [x]: 1, [w]: 1 }, { [w]: 2 }]);
});

test("§11 trekt de vloot terug, dan vecht het verdedigingswerk alleen door", () => {
  const start = samen(["2-2", "2-2"], ["1-2", "1-2"]);
  const { a, v, w } = start;
  const gewond = schip(start.s, v).id;
  const vragen: string[] = [];
  const s = beantwoord(start.s, (x): Keuze => {
    const { soort, speler, opties } = x.vraag!;
    vragen.push(`${soort} ${speler}`);
    if (soort === "schade" && speler === HALDEN) return { schade: { [gewond]: 2, [w]: 2 } };
    if (soort === "terugtocht" && speler === HALDEN) return opties.find((o) => o !== "doorvechten")!;
    return opties[0]!;
  });
  assert.deepEqual(vragen.filter((x) => x.startsWith("terugtocht")), [`terugtocht ${ORSINI}`, `terugtocht ${HALDEN}`]);
  // In ronde 2 kosten het laatste schip en het verdedigingswerk elkaar de kop.
  assert.deepEqual([van(s, v)!.schepen.length, van(s, v)!.vak! < 3, van(s, a), s.grid[vak(2, 1)]!.werk, s.gevecht], [1, true, undefined, null, null]);
});

test("§11 trekt de vloot terug naar een vakje met een vijand, dan komt dat gevecht eerst en gaat het eerste daarna verder", () => {
  let s = tafel();
  // Kaarten met alle acht hyperlanes, zodat de terugweg vaststaat.
  const [een, twee, drie] = ["HD-01", "HD-02", "HD-03"];
  bewaak(s, vak(3, 2));
  leg(s, vak(2, 1), een!);
  leg(s, vak(2, 2), twee!);
  s.grid[vak(3, 2)]!.kaart = drie!;
  const a = vloot(s, ORSINI, vak(2, 1), "2-2", "2-2", "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2", "1-2");
  const derde = vloot(s, SARRA, vak(2, 2), "2-1");
  const [een1, een2] = van(s, v)!.schepen.map((x) => x.id);
  const w = s.grid[vak(3, 2)]!.werk!.id;
  s = ga(s, a, vak(3, 2));
  s = beantwoord(s, (x): Keuze => {
    const { soort, speler, opties } = x.vraag!;
    if (soort === "schade" && speler === HALDEN && x.gevecht!.verdediger === v) return { schade: { [een1!]: 2, [een2!]: 1, [w]: 2 } };
    if (soort === "terugtocht" && speler === HALDEN) return opties.find((o) => (o as { vak?: number }).vak === vak(2, 2)) ?? opties[0]!;
    return opties[0]!;
  });
  assert.equal(s.gevecht, null);
  assert.deepEqual([van(s, derde), van(s, v)], [undefined, undefined], "de twee vechten het uit op rij 2");
  assert.deepEqual([s.grid[vak(3, 2)]!.werk, van(s, a)?.vak], [null, vak(3, 2)], "daarna wint de aanvaller van het verdedigingswerk");
});

test("§11 geen blokkade: anderen vliegen erlangs, en een eigen vloot mag erbij", () => {
  let s = tafel();
  bewaak(s, vak(2, 1));
  leg(s, vak(3, 1), DOEL);
  f(s).techniek.push([...inhoud.techniek.values()].find((t) => t.tekst.startsWith("Snelle Reactieprotocollen"))!.id);
  s.grid[vak(2, 1)]!.kaart = MAAN;
  const id = vloot(s, ORSINI, vak(1, 1), "2-1");
  s = ga(s, id, vak(3, 1));
  assert.deepEqual([van(s, id)!.vak, s.gevecht, s.grid[vak(2, 1)]!.werk!.schade], [vak(3, 1), null, 0]);
  s = tafel();
  bewaak(s, vak(2, 1), ORSINI);
  const eigen = vloot(s, ORSINI, vak(1, 1), "2-1");
  s = ga(s, eigen, vak(2, 1));
  assert.deepEqual([s.gevecht, van(s, eigen)!.vak], [null, vak(2, 1)]);
});

test("§11 sneuvelt het schip, dan is het verdedigingswerk dat het meenam weg", () => {
  let s = tafel();
  bewaak(s, vak(2, 1));
  const id = vloot(s, ORSINI, vak(1, 1), "2-1", "2-1");
  schip(s, id).fiche = VERDEDIGINGSWERK;
  const drager = schip(s, id).id;
  s = ga(s, id, vak(2, 1));
  s = beantwoord(s, (x) => (x.vraag!.soort === "schade" ? { schade: { [drager]: 1 } } : x.vraag!.opties[0]!));
  assert.ok(van(s, id)!.schepen.every((x) => x.id !== drager && x.fiche === null));
  assert.deepEqual(f(s).fiches, []);
});

test("na de beurt blijft een verdedigingswerk staan; een andere familie ziet het", () => {
  let s = tafel();
  bewaak(s, vak(2, 1));
  s = volgendeBeurt(s);
  assert.ok(motor.zicht(s, SARRA).grid[vak(2, 1)]!.werk);
});
