import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Staat, Zet } from "../src/staat.ts";
import { Partij } from "../src/partij.ts";
import {
  antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, leg, LINDQVIST, MAREK, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot,
} from "./hulp.ts";

const beweegReden = (s: Staat, id: string, doel: number | "basis") =>
  reden(s, { soort: "beweeg", speler: s.beurt!.speler, vloot: id, doel });

/** Een beurt zonder gevolgen: geen events en een verval dat niets doet. */
function stil(s: Staat): Staat {
  s.tijdlijn = [];
  s.lijn[8] = "OK-smokkelaarsloods";
  return pas(s).staat;
}

/** Laat de rest van de generatie voorbijgaan en stop bij de eerste vraag van deze soort, of bij de volgende beurt. */
function totVraag(s: Staat, soort: string): Staat {
  s.pot = 60;
  while (s.beurt) s = stil(s);
  while (s.vraag && s.vraag.soort !== soort) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  return s;
}

/** Speelt één statusfase en geeft de staat aan het begin van de volgende biedfase. */
function volgendeGeneratie(s: Staat, kies?: (s: Staat) => Keuze): Staat {
  s.pot = 60;
  while (s.beurt) s = stil(s);
  return beantwoord(s, kies ?? ((x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.soort === "toezegging" ? { geld: 0 } : x.vraag!.opties[0]!)));
}

test("§11 opzet: 18 vakjes, 3 van de 5 Dokringkaarten, laagdecks zonder wetkaarten", () => {
  const s = begin();
  assert.equal(s.grid.length, 18);
  assert.ok(s.grid.slice(0, 3).every((v) => inhoud.hemellichamen.get(v.kaart!)!.laag === 1));
  assert.ok(s.grid.slice(3).every((v) => v.kaart === null));
  assert.deepEqual([s.laagdecks["2"].length, s.laagdecks["3"].length], [20, 12]);
  assert.deepEqual(s.vloten, []);
});

test("data: elk hemellichaam is leesbaar; alleen het technologiefiche van Labowrak Praxidike blijft open", () => {
  const open = [...inhoud.hemellichamen.values()].filter((h) => h.open.length > 0).map((h) => h.id);
  assert.deepEqual(open, ["H2-13"]);
  assert.equal([...inhoud.hemellichamen.values()].filter((h) => h.bonus).length, 6);
});

test("§4: Huis Marek begint met een schip naar keuze in de Dokring", () => {
  const s = begin([MAREK, ORSINI, HALDEN]);
  assert.equal(s.vloten.length, 1);
  assert.equal(s.vloten[0]!.eigenaar, MAREK);
  assert.ok(s.vloten[0]!.vak! < 3);
  assert.equal(s.vloten[0]!.schepen.length, 1);
});

test("§11 Scheepswerf: tot 3 schepen voor één vloot, met de gridactie en niet met de hoofdactie", () => {
  let s = begin();
  s.families[ORSINI]!.materialen = 5;
  const koop = (aantal: number): Zet => ({ soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 1, koop: Array(aantal).fill("2-2"), terug: [] });
  assert.match(reden(s, koop(4))!, /3 schepen/);
  s = doe(s, koop(3));
  const f = s.families[ORSINI]!;
  assert.deepEqual([f.geld, f.materialen], [22 - 12, 2]);
  assert.deepEqual([s.vloten[0]!.vak, s.vloten[0]!.schepen.length], [1, 3]);
  assert.deepEqual([s.beurt!.hoofdacties, s.beurt!.gridacties], [1, 0]);
  assert.match(reden(s, koop(1))!, /gridactie/);
});

test("§11 vlootlimiet: een 2e vloot vraagt I ≥ 3 en D ≥ 2; Deep Space Integratie geeft er één extra", () => {
  const s = begin();
  vloot(s, ORSINI, 0, "2-1");
  const koop: Zet = { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["1-2"], terug: [] };
  assert.match(reden(s, koop)!, /1 vloot/);
  s.families[ORSINI]!.acties.push("deep-space-integratie");
  assert.equal(reden(s, koop), null);
  s.families[ORSINI]!.acties = [];
  sporen(s, ORSINI, 1, 2, 3);
  assert.equal(reden(s, koop), null);
});

test("§11: vervalt de extra vloot, dan kiest de speler welke schepen naar de Scheepswerf gaan; terughalen is gratis", () => {
  let s = begin();
  const a = vloot(s, ORSINI, null, "2-1");
  const b = vloot(s, ORSINI, null, "1-2");
  s.families[ORSINI]!.acties.push("deep-space-integratie");
  s = totVraag(s, "vloot-weg");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, [a, b]]);
  s = antwoord(s, b);
  assert.equal(van(s, b), undefined);
  const schip = s.families[ORSINI]!.werf[0]!;
  assert.deepEqual([schip.aanval, schip.verdediging], [1, 2]);
  s = beantwoord(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  while (s.beurt!.speler !== ORSINI) s = pas(s).staat;
  van(s, a)!.vak = 0;
  const geld = s.families[ORSINI]!.geld;
  s = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: a, vak: null, koop: [], terug: [schip.id] });
  assert.equal(van(s, a)!.schepen.length, 2);
  assert.deepEqual([s.families[ORSINI]!.werf.length, s.families[ORSINI]!.geld], [0, geld]);
});

test("§11 bewegen: één stap vanuit de basis naar de Dokring; laag 2 vraagt Reach 2", () => {
  let s = begin();
  const v = vloot(s, ORSINI, null, "2-1");
  assert.match(beweegReden(s, v, vak(2, 1))!, /Reach/);
  assert.match(beweegReden(s, v, "basis")!, /al/);
  s = ga(s, v, vak(1, 2));
  assert.equal(van(s, v)!.vak, 1);
  assert.match(beweegReden(s, v, 0)!, /gridactie/);
});

test("§11 snelheid: basis 1; de ability van de Prospecteerders geeft één gridactie per biedfase +1", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  const v = vloot(s, ORSINI, null, "2-1");
  assert.match(beweegReden(s, v, vak(2, 1))!, /1 stap/);
  s.families[ORSINI]!.abilities.push("FA-prospecteerders");
  s = doe(s, { soort: "snelheid", speler: ORSINI, bron: "FA-prospecteerders" });
  assert.equal(reden(s, { soort: "snelheid", speler: ORSINI, bron: "FA-prospecteerders" }) === null, false);
  assert.equal(beweegReden(s, v, vak(2, 1)), null);
  assert.equal(van(ga(s, v, vak(2, 1)), v)!.vak, vak(2, 1));
});

test("§4: Huis Marek mag één keer per spel +1 snelheid gebruiken", () => {
  let s = begin([MAREK, ORSINI, HALDEN]);
  const zet: Zet = { soort: "snelheid", speler: MAREK, bron: "familiebord" };
  s = doe(s, zet);
  assert.equal(s.beurt!.snelheid, 1);
  assert.notEqual(reden(s, zet), null);
  s = volgendeGeneratie(s);
  while (s.beurt!.speler !== MAREK) s = pas(s).staat;
  assert.notEqual(reden(s, zet), null);
  assert.match(reden(begin(), { soort: "snelheid", speler: ORSINI, bron: "familiebord" })!, /familiebord/i);
});

test("§11 hyperlanes: beide kaarten moeten aansluiten; een halve slag draait de lanes mee", () => {
  const s = begin();
  sporen(s, ORSINI, 6, 4);
  const v = vloot(s, ORSINI, vak(3, 2), "2-1");
  leg(s, vak(3, 2), "H2-02"); // alle 8
  leg(s, vak(4, 2), "H3-03"); // alleen Z
  leg(s, vak(4, 1), "H3-04"); // Z, ZW, ZO
  assert.equal(beweegReden(s, v, vak(4, 2)), null);
  assert.equal(beweegReden(s, v, vak(4, 1)), null, "ZO wijst naar rij 3, kolom 2");
  leg(s, vak(4, 2), "H3-03", true); // nu alleen N
  assert.match(beweegReden(s, v, vak(4, 2))!, /hyperlane/);
});

test("§11 blokkade: een vak met een vijandelijke vloot kun je niet passeren, een eigen vloot wel", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  s.beurt!.snelheid = 1;
  const v = vloot(s, ORSINI, vak(2, 1), "2-1");
  // Sluit alle wegen naar rij 3 kolom 3 af, behalve via rij 2 kolom 2.
  const midden = vloot(s, HALDEN, vak(2, 2), "1-2");
  const boven = vloot(s, HALDEN, vak(3, 2), "1-2");
  assert.match(beweegReden(s, v, vak(3, 3))!, /bereikbaar/);
  van(s, midden)!.eigenaar = ORSINI;
  assert.equal(beweegReden(s, v, vak(3, 3)), null);
  assert.match(beweegReden(s, v, vak(2, 2))!, /eigen vloot/);
  assert.ok(boven);
});

test("§11 ontdekken: trek de bovenste kaart, kies de stand; het vakje daarna heeft die kaart", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = ["H2-01", ...s.laagdecks["2"].filter((k) => k !== "H2-01")];
  const v = vloot(s, ORSINI, 0, "2-1");
  const uit = motor.doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(2, 1) });
  assert.ok(uit.onthuld);
  assert.deepEqual(uit.staat.vraag!.opties, ["rechtop", "gedraaid"]);
  s = antwoord(uit.staat, "gedraaid");
  assert.deepEqual([s.grid[vak(2, 1)]!.kaart, s.grid[vak(2, 1)]!.gedraaid], ["H2-01", true]);
  assert.equal(s.beurt!.speler, ORSINI);
});

test("§11: bij het maximum van een laag kun je niet ontdekken, dus ook niet op een leeg vakje eindigen (N + 2 in laag 2)", () => {
  const s = begin([ORSINI, HALDEN, LINDQVIST]);
  sporen(s, ORSINI, 3, 2);
  ["H2-01", "H2-02", "H2-03", "H2-04", "H2-05"].forEach((k, i) => leg(s, 4 + i, k));
  const v = vloot(s, ORSINI, 0, "2-1");
  assert.match(beweegReden(s, v, vak(2, 1))!, /leeg vakje/);
  // Erdoorheen vliegen mag wel.
  s.beurt!.snelheid = 1;
  assert.equal(beweegReden(s, v, vak(3, 1)), null);
});

test("§11: is het laagdeck leeg, dan kun je niet op een leeg vakje eindigen", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = [];
  assert.match(beweegReden(s, vloot(s, ORSINI, 0, "2-1"), vak(2, 1))!, /leeg vakje/);
});

/** Orsini ontdekt vanaf `van` een blanco non-kaart op rij 3, kolom 2. */
function nonKaart(van: number | null, pas: (s: Staat) => void = () => {}, schepen = ["2-1", "2-1"]) {
  const s = begin();
  for (const f of [ORSINI, HALDEN]) sporen(s, f, 3, 2);
  s.laagdecks["2"] = ["N2-02", ...s.laagdecks["2"].filter((k) => k !== "N2-02")];
  pas(s);
  const v = vloot(s, ORSINI, van, ...schepen);
  return { s: ga(s, v, vak(3, 2)), v };
}
const vakken = (...lijst: number[]) => lijst.map((plek) => ({ vak: plek }));

test("§11 non-kaart: de vloot gaat gratis naar een vakje ernaast met een kaart, terug of door", () => {
  const { s, v } = nonKaart(vak(2, 2), (x) => {
    leg(x, vak(2, 2), "H2-02");
    leg(x, vak(3, 1), "H2-06");
    leg(x, vak(2, 1), "H2-08"); // NO is dicht
    leg(x, vak(4, 1), "H3-05"); // laag 3: buiten Reach 2
  });
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["uitwijk", vakken(vak(2, 2), vak(3, 1))]);
  const door = antwoord(s, { vak: vak(3, 1) });
  assert.deepEqual([van(door, v)!.vak, door.vraag, door.grid[vak(3, 2)]!.kaart, door.beurt!.gridacties], [vak(3, 1), null, null, 0]);
});

test("§11 non-kaart: ligt er een vloot van een ander op het vakje ernaast, dan volgt een gevecht", () => {
  let doel = "";
  const { s, v } = nonKaart(vak(2, 2), (x) => {
    leg(x, vak(2, 2), "H2-02");
    leg(x, vak(3, 1), "H2-06");
    doel = vloot(x, HALDEN, vak(3, 1), "1-2");
  });
  const na = beantwoord(antwoord(s, { vak: vak(3, 1) }));
  assert.equal(van(na, doel), undefined);
  assert.equal(van(na, v)!.vak, vak(3, 1));
});

test("§11 non-kaart: een patstelling op het vakje ernaast brengt de vloot terug naar waar de beweging begon", () => {
  const { s, v } = nonKaart(vak(2, 2), (x) => {
    for (const f of [ORSINI, HALDEN]) x.families[f]!.techniek = ["IN-schildfaciliteit-l2:upgrade"];
    leg(x, vak(2, 2), "H2-02");
    leg(x, vak(3, 1), "H2-06");
    vloot(x, HALDEN, vak(3, 1), "1-2");
  }, ["1-2"]);
  const na = antwoord(s, { vak: vak(3, 1) });
  assert.deepEqual([na.gevecht, van(na, v)!.vak], [null, vak(2, 2)]);
});

test("§11 non-kaart: een Safe Haven ernaast telt mee en geeft een extra hoofdactie, behalve als je er vandaan kwam", () => {
  const { s, v } = nonKaart(vak(2, 2), (x) => {
    leg(x, vak(2, 2), "S2-01");
    leg(x, vak(3, 1), "S2-02");
    vloot(x, HALDEN, vak(3, 1), "1-2");
  });
  const [door, terug] = [antwoord(s, { vak: vak(3, 1) }), antwoord(s, { vak: vak(2, 2) })];
  assert.deepEqual([van(door, v)!.vak, door.gevecht, door.beurt!.hoofdacties], [vak(3, 1), null, 2]);
  assert.deepEqual([van(terug, v)!.vak, terug.beurt!.hoofdacties], [vak(2, 2), 1]);
});

test("§11 non-kaart: ligt er niets bereikbaars naast, dan gaat de vloot terug naar waar de beweging begon", () => {
  const { s, v } = nonKaart(vak(1, 1), (x) => (x.beurt!.snelheid = 1));
  assert.deepEqual([van(s, v)!.vak, s.vraag], [vak(1, 1), null]);
  const basis = nonKaart(null, (x) => (x.beurt!.snelheid = 2));
  assert.equal(van(basis.s, basis.v)!.vak, null);
});

test("§11 non-kaart na een doorbraak: de vloot gaat terug naar waar de hele beweging begon", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.beurt!.snelheid = 1;
  s.laagdecks["2"] = ["N2-02", ...s.laagdecks["2"].filter((k) => k !== "N2-02")];
  const v = vloot(s, ORSINI, 0, "9-9");
  van(s, vloot(s, HALDEN, vak(2, 1), "1-1"))!.eigenaar = null;
  s = ga(s, v, vak(2, 1));
  assert.equal(s.vraag!.soort, "doorbraak");
  s = antwoord(s, { vak: vak(3, 1) });
  assert.deepEqual([van(s, v)!.vak, s.vraag], [0, null]);
});

test("§11 Safe Haven: wie na een doorbraak terugkeert naar de Safe Haven waar de beweging begon, krijgt geen extra hoofdactie", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.beurt!.snelheid = 1;
  leg(s, vak(2, 2), "S2-01");
  leg(s, vak(3, 2), "H2-02");
  const v = vloot(s, ORSINI, vak(2, 2), "9-9");
  vloot(s, HALDEN, vak(3, 2), "1-1");
  s = antwoord(ga(s, v, vak(3, 2)), { vak: vak(2, 2) });
  assert.deepEqual([van(s, v)!.vak, s.beurt!.hoofdacties], [vak(2, 2), 1]);
});

test("§11 non-kaart: kost het verval van Kolonel Reyk het laatste schip, dan is er geen vloot meer die doorgaat", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = ["N2-01", ...s.laagdecks["2"].filter((k) => k !== "N2-01")];
  const reyk = "OK-kolonel-reyk";
  for (const stapel of [s.lijn, s.ontwikkelstapel]) {
    const plek = stapel.indexOf(reyk);
    if (plek >= 0) stapel[plek] = s.lijn[8]!;
  }
  s.lijn[8] = reyk;
  const v = vloot(s, ORSINI, 0, "2-1");
  const schip = van(s, v)!.schepen[0]!.id;
  for (const f of Object.values(s.families)) f.sporen.D = f.id === ORSINI ? 2 : 1;
  s = ga(s, v, vak(2, 1));
  assert.equal(s.vraag!.soort, "soldij");
  s = antwoord(s, s.vraag!.opties.find((o) => JSON.stringify(o).includes(schip))!);
  assert.deepEqual([van(s, v), s.vraag, s.beurt!.speler], [undefined, null, ORSINI]);
});

test("§11 non-kaart: naar een vakje met een eigen vloot kan niet", () => {
  const { s, v } = nonKaart(vak(2, 2), (x) => {
    leg(x, vak(2, 2), "H2-02");
    leg(x, vak(3, 1), "H2-06");
    vloot(x, ORSINI, vak(3, 1), "1-2");
  });
  assert.deepEqual([van(s, v)!.vak, s.vraag], [vak(2, 2), null]);
});

test("§11, §14 non-kaart Verdwaalde koerier: het vakje blijft leeg en plek 9 valt meteen", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = ["N2-01", ...s.laagdecks["2"].filter((k) => k !== "N2-01")];
  const lijn = [...s.lijn];
  const v = vloot(s, ORSINI, 0, "2-1");
  s = beantwoord(ga(s, v, vak(2, 1)));
  assert.ok(van(s, v)!.vak! < 3, "alleen in de Dokring liggen kaarten");
  assert.equal(s.grid[vak(2, 1)]!.kaart, null);
  assert.equal(s.lijn.length, 9);
  assert.ok(!s.lijn.includes(lijn[8]!));
});

test("§14 non-kaart Noodsignaal: een kaart van het hoogste fasedeck van deze generatie, achter het actieve event", () => {
  let s = begin();
  sporen(s, ORSINI, 6, 4);
  s.generatie = 2;
  s.laagdecks["3"] = ["N3-01", ...s.laagdecks["3"].filter((k) => k !== "N3-01")];
  const verwacht = s.eventdecks["Fase II"]![0]!;
  const v = vloot(s, ORSINI, vak(3, 1), "2-1");
  s = beantwoord(ga(s, v, vak(4, 1)));
  assert.equal(s.tijdlijn[1]!.kaart, verwacht);
});

/** Een gevecht op rij 2, kolom 2, met Orsini als aanvaller vanuit de Dokring. */
function gevecht(aanval: string[], verdediging: string[], pas: (s: Staat) => void = () => {}) {
  const s = begin();
  for (const f of [ORSINI, HALDEN]) sporen(s, f, 3, 2);
  leg(s, vak(2, 2), "H2-02");
  const a = vloot(s, ORSINI, 1, ...aanval);
  const v = vloot(s, HALDEN, vak(2, 2), ...verdediging);
  pas(s);
  return { s: ga(s, a, vak(2, 2)), a, v };
}

test("§11 gevecht: het voorbeeld uit de regels (2-1 en 2-2 tegen twee keer 1-2)", () => {
  const uit = gevecht(["2-1", "2-2"], ["1-2", "1-2"]);
  let { s } = uit;
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["schade", ORSINI]);
  const [klein, groot] = van(s, uit.a)!.schepen;
  s = antwoord(s, { schade: { [klein!.id]: 1, [groot!.id]: 1 } });
  assert.equal(van(s, uit.v), undefined);
  assert.deepEqual(van(s, uit.a)!.schepen.map((x) => [x.aanval, x.verdediging, x.schade]), [[2, 2, 1]]);
  assert.equal(van(s, uit.a)!.vak, vak(2, 2));
  assert.equal(s.gevecht, null);
});

test("§11 geen overkill: een schip krijgt nooit meer schade dan nodig om te sneuvelen", () => {
  const { s, v } = gevecht(["2-2", "1-2"], ["1-2", "1-2"]);
  // De verdediger krijgt 3 schade: 2 + 1; gelijke schepen geven geen dubbele keuze, dus dat gaat vanzelf.
  assert.equal(s.vraag!.speler, ORSINI);
  assert.ok(s.vraag!.opties.every((o) => typeof o === "object" && "schade" in o && Object.values(o.schade).every((n) => n <= 2)));
  assert.ok(van(s, v));
});

test("§11: sneuvelen beide vloten in dezelfde ronde, dan blijft het vak leeg", () => {
  const { s } = gevecht(["2-1"], ["2-1"]);
  assert.deepEqual(s.vloten, []);
  assert.equal(s.vraag, null);
  assert.equal(s.beurt!.speler, ORSINI);
});

test("§11: doodt de aanvaller niets, dan moet hij terug, via een ontdekt vak in de rij eronder", () => {
  const { s, a, v } = gevecht(["1-2"], ["1-2"]);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties], ["terugtocht", ORSINI, [0, 1, 2].map((plek) => ({ vak: plek }))]);
  const na = antwoord(s, { vak: 0 });
  assert.equal(van(na, a)!.vak, 0);
  assert.equal(van(na, a)!.schepen[0]!.schade, 1, "schade blijft liggen");
  assert.equal(van(na, v)!.vak, vak(2, 2));
});

test("§11: een leeg vakje is geen weg terug; dan gaat het gevecht door tot een kant op is", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) sporen(s, f, 3, 2);
  const a = vloot(s, ORSINI, vak(2, 2), "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2");
  s = ga(s, a, vak(3, 2)); // rij 2 is niet ontdekt
  assert.deepEqual([van(s, a), van(s, v)], [undefined, undefined]);
});

/** Twee 1-2's met Reactive Armor: in de eerste ronde krijgt niemand schade. */
function patstelling(terugweg: boolean) {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) {
    sporen(s, f, 3, 2);
    s.families[f]!.techniek = ["IN-schildfaciliteit-l2:upgrade"];
  }
  leg(s, vak(3, 2), "H2-06");
  leg(s, vak(2, 2), "H2-08"); // N is open, dus de vloot kan hiervandaan aanvallen
  if (terugweg) leg(s, vak(2, 1), "H2-02");
  const a = vloot(s, ORSINI, vak(2, 2), "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2");
  return { s: ga(s, a, vak(3, 2)), a, v };
}

test("§11 niemand raakt iemand: de aanvaller gaat terug naar waar hij vandaan kwam", () => {
  const { s, a, v } = patstelling(false);
  assert.deepEqual([s.gevecht, s.vraag, van(s, a)!.vak, van(s, v)!.vak], [null, null, vak(2, 2), vak(3, 2)]);
});

test("§11 niemand raakt iemand: ook als er een gewone terugweg is", () => {
  const { s, a, v } = patstelling(true);
  assert.deepEqual([s.gevecht, van(s, a)!.vak, van(s, v)!.vak], [null, vak(2, 2), vak(3, 2)]);
});

test("§11 niemand raakt iemand: ook Vergeten Station Eurydome, van boven aangevallen", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) {
    sporen(s, f, 6, 4);
    s.families[f]!.techniek = ["IN-schildfaciliteit-l2:upgrade"];
  }
  leg(s, vak(4, 2), "H3-03", true);
  leg(s, vak(5, 2), "H3-05");
  const a = vloot(s, ORSINI, vak(5, 2), "1-2");
  const v = vloot(s, HALDEN, vak(4, 2), "1-2");
  s = ga(s, a, vak(4, 2));
  assert.deepEqual([s.gevecht, van(s, a)!.vak, van(s, v)!.vak], [null, vak(5, 2), vak(4, 2)]);
});

test("§11 niemand raakt iemand: na een terugtocht ligt de winnaar op het oude vakje, dus gaat de vloot naar de basis", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) {
    sporen(s, f, 3, 2);
    s.families[f]!.techniek = ["IN-schildfaciliteit-l2:upgrade", "IN-interjovian-motion-systems-l1:upgrade"];
  }
  leg(s, vak(3, 2), "H2-06");
  leg(s, vak(2, 2), "H2-02");
  const a = vloot(s, ORSINI, vak(3, 1), "1-2");
  const sterk = vloot(s, HALDEN, vak(3, 2), "2-2");
  const zwak = vloot(s, HALDEN, vak(2, 2), "1-2");
  // 1 schade en niets gedood: verplicht terug, en daar kan niemand iemand raken.
  s = ga(s, a, vak(3, 2));
  assert.deepEqual([s.gevecht, van(s, a)!.vak, van(s, a)!.schepen[0]!.schade], [null, null, 1]);
  assert.deepEqual([van(s, sterk)!.vak, van(s, zwak)!.vak], [vak(3, 2), vak(2, 2)]);
});

test("§11: twee 1-2's met Verstevigde Romp raken elkaar wel en sneuvelen na ronde 2", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) {
    sporen(s, f, 3, 2);
    s.families[f]!.techniek = ["IN-wapendepot-l2:upgrade"];
  }
  const a = vloot(s, ORSINI, vak(2, 2), "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2");
  s = ga(s, a, vak(3, 2)); // geen weg terug
  assert.deepEqual([van(s, a), van(s, v)], [undefined, undefined]);
});

test("§11: een vloot op een Safe Haven blokkeert de doorgang niet", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2);
  s.families[ORSINI]!.techniek = ["IN-interjovian-motion-systems-l1:upgrade"];
  for (const [kolom, kaart] of [[1, "H2-02"], [2, "S2-01"], [3, "H2-06"]] as const) {
    leg(s, vak(2, kolom), kaart);
    vloot(s, HALDEN, vak(2, kolom), "2-1");
  }
  const a = vloot(s, ORSINI, vak(1, 2), "2-1");
  assert.equal(beweegReden(s, a, vak(3, 2)), null);
  leg(s, vak(2, 2), "H2-09");
  assert.notEqual(beweegReden(s, a, vak(3, 2)), null);
});

test("§11: eerst zegt de aanvaller of hij terugtrekt, daarna de verdediger; anders volgt een ronde", () => {
  const { s, a, v } = gevecht(["2-2", "1-2"], ["1-2", "1-2"]);
  const klein = van(s, a)!.schepen[1]!.id;
  const groot = van(s, a)!.schepen[0]!.id;
  let na = antwoord(s, { schade: { [groot]: 1, [klein]: 1 } });
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler, na.vraag!.opties[0]], ["terugtocht", ORSINI, "doorvechten"]);
  na = antwoord(na, "doorvechten");
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler], ["terugtocht", HALDEN]);
  const weg = antwoord(na, { vak: 2 });
  assert.equal(van(weg, v)!.vak, 2);
  assert.equal(van(weg, a)!.vak, vak(2, 2));
  const door = beantwoord(antwoord(na, "doorvechten"));
  assert.equal(van(door, v), undefined);
});

test("§11 cascade: terugtrekken op een vijand geeft een nieuw gevecht zonder extra stappen", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN, LINDQVIST]) sporen(s, f, 3, 2);
  leg(s, vak(2, 2), "H2-02");
  leg(s, vak(3, 2), "H2-06");
  const a = vloot(s, ORSINI, vak(3, 1), "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2");
  const derde = vloot(s, LINDQVIST, vak(2, 2), "2-1");
  s = ga(s, a, vak(3, 2)); // niets gedood; de enige weg terug leidt naar Lindqvist
  assert.deepEqual([van(s, a), van(s, derde)], [undefined, undefined], "schade 1 + 2 doodt de 1-2, en 1 doodt de 2-1");
  assert.equal(van(s, v)!.vak, vak(3, 2));
  assert.equal(s.gevecht, null);
});

test("§11 doorbraak: na winst mag de vloot met de resterende stappen door", () => {
  const { s, a } = gevecht(["2-2", "2-2"], ["1-2"], (x) => {
    x.beurt!.snelheid = 1;
    x.laagdecks["2"] = ["H2-01", ...x.laagdecks["2"].filter((k) => k !== "H2-01")];
  });
  const na = s.vraag!.soort === "schade" ? antwoord(s, s.vraag!.opties[0]!) : s;
  assert.equal(na.vraag!.soort, "doorbraak");
  assert.equal(na.vraag!.opties[0], "blijven");
  const door = antwoord(na, { vak: vak(3, 3) });
  assert.equal(van(door, a)!.vak, vak(3, 3));
  assert.equal(door.vraag!.soort, "leg-kaart");
});

test("§11: in een gevecht na een doorbraak trekt de vloot terug met haar volle snelheid", () => {
  const { s } = gevecht(["2-2", "2-2"], ["1-2"], (x) => {
    x.beurt!.snelheid = 1;
    leg(x, vak(3, 2), "H2-06");
    vloot(x, LINDQVIST, vak(3, 2), "1-3", "1-3");
  });
  assert.equal(s.vraag!.soort, "doorbraak");
  const na = antwoord(s, { vak: vak(3, 2) });
  assert.deepEqual([na.gevecht!.vak, na.gevecht!.terug.aanvaller], [vak(3, 2), 2]);
});

test("§11 Dokring en Safe Haven: geen gevechten", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 1), "S2-01");
  const a = vloot(s, ORSINI, 0, "2-2");
  const v = vloot(s, HALDEN, vak(2, 1), "2-2");
  s = ga(s, a, vak(2, 1));
  assert.deepEqual([van(s, a)!.vak, van(s, v)!.vak], [vak(2, 1), vak(2, 1)]);
  assert.equal(s.beurt!.hoofdacties, 2, "aankomst op een Safe Haven geeft een extra hoofdactie");
});

test("§11 Safe Haven: geen extra hoofdactie als er al een eigen vloot ligt", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  leg(s, 0, "HD-05");
  leg(s, 1, "HD-01");
  const a = vloot(s, ORSINI, 1, "2-1");
  assert.equal(ga(s, a, 0).beurt!.hoofdacties, 2);
  vloot(s, ORSINI, 0, "2-1");
  s = ga(s, a, 0);
  assert.equal(s.beurt!.hoofdacties, 1);
});

test("§11 vloot wisselen: schepen ruilen tussen eigen vloten op aangrenzende vakken", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  const a = vloot(s, ORSINI, 0, "2-1", "2-2");
  const b = vloot(s, ORSINI, vak(2, 1), "1-2");
  const ver = vloot(s, ORSINI, vak(3, 3), "1-2");
  const [, groot] = van(s, a)!.schepen;
  assert.match(reden(s, { soort: "vloot-wisselen", speler: ORSINI, van: a, naar: ver, geef: [groot!.id], neem: [] })!, /aangrenzend/);
  s = doe(s, { soort: "vloot-wisselen", speler: ORSINI, van: a, naar: b, geef: [groot!.id], neem: [] });
  assert.deepEqual([van(s, a)!.schepen.length, van(s, b)!.schepen.length], [1, 2]);
  assert.equal(s.beurt!.gridacties, 0);
});

test("§11 herstel: een vloot in de basis herstelt één schip aan het begin van je beurt", () => {
  let s = begin();
  const v = vloot(s, HALDEN, null, "2-2", "1-2");
  for (const schip of van(s, v)!.schepen) schip.schade = 1;
  s = pas(s).staat;
  assert.equal(s.beurt!.speler, HALDEN);
  assert.deepEqual(van(s, v)!.schepen.map((x) => x.schade), [0, 1]);
});

test("§11 Dokring: wie het eerst aankwam claimt, en die vloot keert terug naar de basis", () => {
  let s = begin();
  leg(s, 0, "HD-02"); // 3 geld
  leg(s, 1, "HD-05");
  const eerste = vloot(s, HALDEN, 0, "2-1");
  const tweede = vloot(s, ORSINI, 0, "2-1");
  s = totVraag(s, "terugkeer");
  assert.equal(van(s, eerste)!.vak, null);
  assert.equal(van(s, tweede)!.vak, 0);
  assert.equal(s.grid[0]!.kaart, "HD-02");
  assert.equal(s.families[HALDEN]!.geld - 18, 3);
});

test("§11 laag 2: inname geeft kaart, VP en 2 geld pot; bezetting 2 geld, VP en 1 geld pot, ook zonder vloot", () => {
  let s = begin();
  sporen(s, HALDEN, 3, 2);
  leg(s, vak(2, 1), "H2-02"); // 2 materialen, 1 VP
  const v = vloot(s, HALDEN, vak(2, 1), "2-1");
  const stand = (x: Staat) => [x.families[HALDEN]!.materialen, x.families[HALDEN]!.geld, x.families[HALDEN]!.vp];
  s = volgendeGeneratie(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.deepEqual(stand(s), [6, 18, 1]);
  assert.equal(van(s, v)!.vak, vak(2, 1), "de vloot blijft staan");
  s = volgendeGeneratie(s);
  assert.deepEqual(stand(s), [6, 20, 2]);
  van(s, v)!.vak = null;
  s = volgendeGeneratie(s);
  assert.equal(s.grid[vak(2, 1)]!.bezetter, HALDEN, "het familiefiche blijft liggen");
  assert.deepEqual(stand(s), [6, 22, 3]);
});

test("§11 familiefiche: een ander neemt een onbewaakt hemellichaam in, en terugnemen is een nieuwe inname", () => {
  let s = begin();
  leg(s, vak(2, 1), "H2-02"); // 2 materialen, 1 VP
  s.grid[vak(2, 1)]!.bezetter = HALDEN;
  const vp = (x: Staat) => [ORSINI, HALDEN].map((id) => x.families[id]!.vp);
  const a = vloot(s, ORSINI, vak(2, 1), "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [ORSINI, [1, 0]]);
  van(s, a)!.vak = null;
  const h = vloot(s, HALDEN, vak(2, 1), "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [HALDEN, [1, 1]]);
  van(s, h)!.vak = null;
  van(s, a)!.vak = vak(2, 1);
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [ORSINI, [2, 1]], "terugnemen geeft opnieuw de VP");
});

test("§11 familiefiche: onder een piratenschip keert het hemellichaam niet uit, maar het fiche blijft liggen", () => {
  let s = begin();
  leg(s, vak(2, 1), "H2-02");
  s.grid[vak(2, 1)]!.bezetter = HALDEN;
  vloot(s, null, vak(2, 1), "4-3");
  s = volgendeGeneratie(s);
  assert.deepEqual([s.families[HALDEN]!.vp, s.grid[vak(2, 1)]!.bezetter], [0, HALDEN]);
});

test("§11, §12: de potwaarde gaat bij inname naar de pot", () => {
  const pot = (metVloot: boolean) => {
    const s = begin();
    leg(s, vak(2, 1), "H2-02");
    if (metVloot) vloot(s, HALDEN, vak(2, 1), "2-1");
    return volgendeGeneratie(s).pot;
  };
  assert.equal(pot(true) - pot(false), 2);
});

test("§11 laag 3, bonussen: een extra gridactie in ronde 1 en een factiebod van 1 zonder hoofdactie", () => {
  let s = begin();
  leg(s, vak(4, 1), "H3-03");
  leg(s, vak(4, 3), "H3-02");
  vloot(s, ORSINI, vak(4, 1), "2-1");
  vloot(s, HALDEN, vak(4, 3), "2-1");
  s = volgendeGeneratie(s);
  assert.equal(s.families[ORSINI]!.vp, 3);
  while (s.beurt!.speler !== ORSINI) s = pas(s).staat;
  assert.equal(s.beurt!.gridacties, 2);
  while ((s.beurt!.speler as string) !== HALDEN) s = pas(s).staat;
  const bod: Zet = { soort: "bied", speler: HALDEN, factie: "FA-denktank", munt: 1, gratis: true };
  s = doe(s, bod);
  assert.equal(s.beurt!.hoofdacties, 1);
  assert.notEqual(reden(s, bod), null);
});

test("§11 Safe Haven afkopen: samen betalen aan de pot, anders blijft hij liggen", () => {
  const opzet = () => {
    const s = begin();
    leg(s, vak(2, 2), "S2-02"); // Markt van Eukelade, 3 geld
    return totVraag(s, "toezegging");
  };
  let s = opzet();
  assert.equal(s.vraag!.speler, ORSINI);
  let betaald = antwoord(s, { geld: 1 });
  betaald = antwoord(betaald, { geld: 2 });
  assert.notEqual(betaald.vraag?.soort, "toezegging");
  assert.equal(betaald.grid[vak(2, 2)]!.kaart, null);
  assert.equal(betaald.families[ORSINI]!.geld, s.families[ORSINI]!.geld - 1);
  const { geld } = s.families[ORSINI]!;
  s = antwoord(s, { geld: 1 });
  while (s.vraag?.soort === "toezegging") s = antwoord(s, { geld: 0 });
  assert.equal(s.families[ORSINI]!.geld, geld, "te weinig: niemand betaalt");
  assert.equal(s.grid[vak(2, 2)]!.kaart, "S2-02");
  s = volgendeGeneratie(s);
  assert.equal(totVraag(s, "toezegging").vraag!.speler, s.beurtvolgorde[0], "elke generatie kan het opnieuw");
});

test("§11 stap 9: vloten mogen gratis naar de basis en alle schade verdwijnt", () => {
  let s = begin();
  const v = vloot(s, ORSINI, vak(2, 1), "2-2");
  van(s, v)!.schepen[0]!.schade = 1;
  s = totVraag(s, "terugkeer");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["klaar", v]]);
  s = beantwoord(antwoord(s, v));
  assert.equal(van(s, v)!.vak, null);
  assert.equal(van(s, v)!.schepen[0]!.schade, 0);
});

test("§7 Verkenningsmissie: kies geheim een kaart, speel haar bij een ontdekking en krijg 1 VP extra bij de claim", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.families[ORSINI]!.acties.push("verkenningsmissie-2");
  s.laagdecks["2"] = ["H2-04", "H2-02", ...s.laagdecks["2"].filter((k) => !["H2-04", "H2-02"].includes(k))];
  const zet = (laag: 2 | 3): Zet => ({ soort: "verkenningsmissie", speler: ORSINI, missie: "verkenningsmissie-2", laag });
  assert.match(reden(s, zet(3))!, /Reach/);
  s = doe(s, zet(2));
  assert.deepEqual(s.vraag!.opties, ["H2-04", "H2-02"]);
  assert.doesNotMatch(JSON.stringify(motor.zicht(s, HALDEN)), /H2-04|H2-02/);
  assert.match(JSON.stringify(motor.zicht(s, ORSINI)), /H2-04/);
  s = antwoord(s, "H2-02");
  assert.equal(s.laagdecks["2"][0], "H2-04");
  assert.doesNotMatch(JSON.stringify(motor.zicht(s, HALDEN)), /H2-02/);
  const v = vloot(s, ORSINI, 0, "2-1");
  s = ga(s, v, vak(2, 1));
  assert.deepEqual(s.vraag!.opties, ["ontdekken", "H2-02"]);
  assert.doesNotMatch(JSON.stringify(motor.zicht(s, HALDEN)), /H2-02/);
  s = antwoord(s, "H2-02");
  assert.equal(s.grid[vak(2, 1)]!.kaart, "H2-02");
  s = volgendeGeneratie(s);
  assert.equal(s.families[ORSINI]!.vp, 2);
});

test("een antwoord van een tegenstander in jouw beurt kun je niet meer terugdraaien", () => {
  const partij = Partij.nieuw(motor, { zaad: "gevecht", families: [ORSINI, HALDEN, SARRA] });
  while (partij.staat.vraag) partij.doe({ soort: "antwoord", speler: partij.staat.vraag.speler, keuze: partij.staat.vraag.opties[0]! });
  const speler = partij.staat.beurt!.speler;
  const ander = [ORSINI, HALDEN, SARRA].find((f) => f !== speler)!;
  for (const f of [speler, ander]) sporen(partij.staat, f, 3, 2);
  leg(partij.staat, vak(2, 2), "H2-02");
  const a = vloot(partij.staat, speler, 1, "2-2", "1-2");
  vloot(partij.staat, ander, vak(2, 2), "1-2", "1-2");
  partij.doe({ soort: "beweeg", speler, vloot: a, doel: vak(2, 2) });
  assert.equal(partij.kanOngedaan, true);
  while (partij.staat.vraag!.speler === speler) {
    const { opties } = partij.staat.vraag!;
    partij.doe({ soort: "antwoord", speler, keuze: opties.includes("doorvechten") ? "doorvechten" : opties.at(-1)! });
  }
  partij.doe({ soort: "antwoord", speler: ander, keuze: partij.staat.vraag!.opties[0]! });
  assert.equal(partij.kanOngedaan, false);
});

test("§11 terugtocht: alleen langs actieve hyperlanes, en niet naar een vak met een eigen vloot", () => {
  const wegen = (kaart: string, eigen: boolean) => {
    const s = begin();
    for (const f of [ORSINI, HALDEN]) sporen(s, f, 6, 4, 3);
    leg(s, vak(4, 2), kaart);
    for (const [i, id] of ["H2-02", "H2-06", "S2-01"].entries()) leg(s, vak(3, i + 1), id);
    if (eigen) vloot(s, ORSINI, vak(3, 1), "2-2");
    const a = vloot(s, ORSINI, vak(3, 3), "1-2", "1-2");
    vloot(s, HALDEN, vak(4, 2), "1-3");
    return ga(s, a, vak(4, 2)).vraag!.opties;
  };
  const plekken = (...k: number[]) => k.map((kolom) => ({ vak: vak(3, kolom) }));
  assert.deepEqual(wegen("H3-04", false), plekken(1, 2, 3)); // Z, ZW, ZO
  assert.deepEqual(wegen("H3-04", true), plekken(2, 3));
  assert.deepEqual(wegen("H3-06", false), plekken(2, 3)); // Z, ZO
});

test("§11: vijf vloten is het maximum, ook met Deep Space Integratie", () => {
  const s = begin();
  sporen(s, ORSINI, 1, 10, 10);
  s.families[ORSINI]!.acties.push("deep-space-integratie");
  for (let i = 0; i < 5; i++) vloot(s, ORSINI, null, "2-1");
  assert.match(reden(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [] })!, /5 vloten/);
});

test("§7: de extra VP van een Verkenningsmissie komt maar één keer", () => {
  let s = begin();
  leg(s, vak(2, 1), "H2-02");
  s.grid[vak(2, 1)]!.verkend = ORSINI;
  const v = vloot(s, ORSINI, vak(2, 1), "2-1");
  s = volgendeGeneratie(s);
  assert.equal(s.families[ORSINI]!.vp, 2);
  s.grid[vak(2, 1)]!.bezetter = null; // alsof een ander het even had
  s = volgendeGeneratie(s);
  assert.equal(s.families[ORSINI]!.vp, 3, "alleen de VP op de kaart");
  assert.ok(van(s, v));
});

test("Safe Haven afgekocht: alle vloten gaan naar de basis (§11)", () => {
  const na = (...families: string[]) => {
    const s = begin();
    leg(s, vak(2, 2), "S2-02");
    const ids = families.map((f) => vloot(s, f, vak(2, 2), "2-1"));
    const uit = volgendeGeneratie(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties.at(x.vraag!.soort === "toezegging" ? -1 : 0)!));
    assert.equal(uit.grid[vak(2, 2)]!.kaart, null);
    return ids.map((id) => van(uit, id)!.vak);
  };
  assert.deepEqual(na(ORSINI), [null]);
  assert.deepEqual(na(ORSINI, HALDEN), [null, null]);
});

test("§11, §12: bezetting geeft de pot 1 geld; laag 3 geeft 4 geld", () => {
  const na = (bezet: boolean) => {
    const s = begin();
    leg(s, vak(4, 2), "H3-04");
    if (bezet) {
      vloot(s, HALDEN, vak(4, 2), "2-1");
      s.grid[vak(4, 2)]!.bezetter = HALDEN;
    }
    return volgendeGeneratie(s);
  };
  const [met, zonder] = [na(true), na(false)];
  assert.equal(met.pot - zonder.pot, 1);
  assert.equal(met.families[HALDEN]!.geld - zonder.families[HALDEN]!.geld, 4);
  assert.equal(met.families[HALDEN]!.vp, 3);
});

test("§11: in laag 3 liggen hooguit N + 5 kaarten", () => {
  const s = begin([ORSINI, HALDEN, LINDQVIST]);
  sporen(s, ORSINI, 6, 4);
  const kaarten = ["H3-01", "H3-02", "H3-03", "H3-04", "H3-05", "H3-06", "S3-01", "S3-02"];
  kaarten.forEach((k, i) => leg(s, 10 + i, k));
  const v = vloot(s, ORSINI, vak(3, 1), "2-1");
  assert.match(beweegReden(s, v, vak(4, 1))!, /leeg vakje/);
});

test("§11 Diepkern Sponde: één extra tegel kopen in stap 7", () => {
  const s = begin();
  leg(s, vak(4, 2), "H3-01");
  vloot(s, ORSINI, vak(4, 2), "2-1");
  Object.assign(s.families[ORSINI]!, { geld: 100, materialen: 50 });
  const tegels = s.tegels.length;
  const na = volgendeGeneratie(s, (x) => {
    const { opties, speler, soort } = x.vraag!;
    if (soort === "aanschaf") return speler === ORSINI ? opties.at(-1)! : "pas";
    return opties[0]!;
  });
  assert.equal(na.tegels.length - tegels, 3);
});

test("§11 Kometenstaart Iocaste: twee verschillende tokens", () => {
  let s = begin();
  leg(s, vak(2, 2), "H2-14");
  vloot(s, ORSINI, vak(2, 2), "2-1");
  s = totVraag(s, "kies-token");
  s = antwoord(s, "D");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["kies-token", ["G", "T", "I"]]);
});

test("§11: een ondergelopen Scheepswerf verkoopt niets, en een schip dat daar ligt herstelt in je beurt", () => {
  let s = begin();
  s.families[HALDEN]!.werf = [{ id: "S99", aanval: 2, verdediging: 2, schade: 1, fiche: null, drone: false }];
  s = pas(s).staat;
  assert.equal(s.families[HALDEN]!.werf[0]!.schade, 0);
  s.tegels.find((t) => t.id === "IN-scheepswerf-l1")!.actief = false;
  assert.match(reden(s, { soort: "scheepswerf", speler: HALDEN, vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [] })!, /ondergelopen/);
});
