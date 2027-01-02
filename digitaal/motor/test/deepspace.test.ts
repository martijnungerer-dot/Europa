import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Staat, Zet } from "../src/staat.ts";
import { Partij } from "../src/partij.ts";
import { Toeval } from "../src/toeval.ts";
import {
  antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, leg, LINDQVIST, MAREK, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot, volgendeBeurt,
} from "./hulp.ts";

const beweegReden = (s: Staat, id: string, doel: number) =>
  reden(s, { soort: "beweeg", speler: s.beurt!.speler, vloot: id, doel });

/** Een beurt zonder gevolgen: geen events en een verval dat niets doet. */
function stil(s: Staat): Staat {
  s.tijdlijn = [];
  s.lijn[5] = "OK-smokkelaarsloods";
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
  return beantwoord(s, kies ?? ((x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!)));
}

test("§11 opzet: 18 vakjes, 3 van de 5 Dokringkaarten, laagdecks zonder wetkaarten", () => {
  const s = begin();
  assert.equal(s.grid.length, 18);
  assert.ok(s.grid.slice(0, 3).every((v) => inhoud.hemellichamen.get(v.kaart!)!.laag === 1));
  assert.ok(s.grid.slice(3).every((v) => v.kaart === null));
  assert.deepEqual([s.laagdecks["2"].length, s.laagdecks["3"].length], [20, 12]);
  assert.deepEqual(s.vloten, []);
});

test("data: de zes hemellichamen van laag 3 hebben een onderste balk", () => {
  assert.deepEqual([...inhoud.hemellichamen.values()].filter((h) => h.balk).map((h) => h.laag), [3, 3, 3, 3, 3, 3]);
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
  Object.assign(s.families[ORSINI]!, { materialen: 5, sporen: { ...s.families[ORSINI]!.sporen, D: 3 } });
  const koop = (aantal: number): Zet => ({ soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 1, koop: Array(aantal).fill("2-3") });
  assert.match(reden(s, koop(4))!, /3 schepen/);
  s = doe(s, koop(3));
  const f = s.families[ORSINI]!;
  assert.deepEqual([f.geld, f.materialen], [22 - 12, 2]);
  assert.deepEqual([s.vloten[0]!.vak, s.vloten[0]!.schepen.length], [1, 3]);
  assert.deepEqual([s.beurt!.hoofdacties, s.beurt!.gridacties], [1, 0]);
  assert.match(reden(s, koop(1))!, /gridactie/);
});

test("§11 de elite is een 2-3 voor 4 geld + 1 materiaal en vraagt D 3; een 2-2 is niet te koop", () => {
  const s = begin();
  const koop = (...schepen: string[]) => ({ soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: schepen }) as Zet;
  const f = s.families[ORSINI]!;
  f.sporen.D = 2;
  assert.match(reden(s, koop("2-1", "2-3"))!, /D ≥ 3/);
  assert.equal(reden(s, koop("2-1")), null);
  f.sporen.D = 3;
  assert.match(reden(s, koop("2-2"))!, /niet te koop/);
  const na = doe(s, koop("2-3"));
  const schip = na.vloten.find((v) => v.eigenaar === ORSINI)!.schepen[0]!;
  assert.deepEqual([schip.aanval, schip.verdediging], [2, 3]);
  assert.deepEqual([f.geld - na.families[ORSINI]!.geld, f.materialen - na.families[ORSINI]!.materialen], [4, 1]);
});

test("§11 vlootlimiet: een 2e vloot vraagt I ≥ 3 en D ≥ 2; Deep Space Integratie geeft er één extra", () => {
  const s = begin();
  vloot(s, ORSINI, 0, "2-1");
  const koop: Zet = { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["1-2"] };
  assert.match(reden(s, koop)!, /1 vloot/);
  s.families[ORSINI]!.acties.push("deep-space-integratie");
  assert.equal(reden(s, koop), null);
  s.families[ORSINI]!.acties = [];
  sporen(s, ORSINI, 1, 2, 3);
  assert.equal(reden(s, koop), null);
});

test("§11: vervalt de extra vloot, dan vernietig je schepen naar keuze tot het weer klopt, ook in de Dokring", () => {
  const stand = (plek: number, ...schepen: string[]) => {
    const s = begin();
    const a = vloot(s, ORSINI, 0, "2-1", "2-1");
    const b = vloot(s, ORSINI, plek, ...schepen);
    s.families[ORSINI]!.acties.push("deep-space-integratie");
    return { s, a, b };
  };
  const { s: t, a, b } = stand(1, "1-2", "2-2");
  let s = totVraag(t, "vloot-weg");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, [a, b].flatMap((id) => van(s, id)!.schepen.map((x) => x.id))]);
  s = antwoord(s, van(s, b)!.schepen[0]!.id);
  assert.equal(s.vraag!.soort, "vloot-weg", "er zijn nog steeds twee vloten");
  s = antwoord(s, van(s, b)!.schepen[0]!.id);
  assert.deepEqual([van(s, b), van(s, a)!.schepen.length], [undefined, 2]);
  // Op hetzelfde vakje passen ze samen in één vloot: dan gaat er niets verloren.
  const samen = stand(0, "1-2");
  let na = samen.s;
  while (na.generatie === 1) na = na.vraag ? antwoord(na, na.vraag.opties.includes("pas") ? "pas" : na.vraag.opties[0]!) : volgendeBeurt(Object.assign(na, { tijdlijn: [], pot: 80 }));
  assert.deepEqual(na.vloten.filter((v) => v.eigenaar === ORSINI).map((v) => v.schepen.length), [3]);
});

test("§11 bewegen: één stap naar een ander vakje in de Dokring; laag 2 vraagt Reach 2", () => {
  let s = begin();
  const v = vloot(s, ORSINI, 0, "2-1");
  assert.match(beweegReden(s, v, vak(2, 1))!, /Reach/);
  assert.match(beweegReden(s, v, 0)!, /al/);
  s = ga(s, v, vak(1, 2));
  assert.equal(van(s, v)!.vak, 1);
  assert.match(beweegReden(s, v, 0)!, /gridactie/);
});

test("§11 snelheid: 1 stap; de ability van de Prospecteerders geeft één gridactie per biedfase +1", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 2), "H2-02");
  leg(s, vak(3, 2), "H2-06");
  const v = vloot(s, ORSINI, 1, "2-1");
  assert.match(beweegReden(s, v, vak(3, 2))!, /1 stap/);
  s.families[ORSINI]!.abilities.push("FA-prospecteerders");
  s = doe(s, { soort: "snelheid", speler: ORSINI, bron: "FA-prospecteerders" });
  assert.notEqual(reden(s, { soort: "snelheid", speler: ORSINI, bron: "FA-prospecteerders" }), null);
  assert.equal(beweegReden(s, v, vak(3, 2)), null);
  assert.equal(van(ga(s, v, vak(3, 2)), v)!.vak, vak(3, 2));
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
function nonKaart(van: number, pas: (s: Staat) => void = () => {}, schepen = ["2-1", "2-1"]) {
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
  assert.deepEqual([van(door, v)!.vak, door.vraag!.soort, door.grid[vak(3, 2)]!.kaart, door.beurt!.gridacties], [vak(3, 1), "hemelbonus", null, 0]);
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

test("§11 non-kaart: na een patstelling op het vakje ernaast trekt de aanvaller een rij terug", () => {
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
    if (plek >= 0) stapel[plek] = s.lijn[5]!;
  }
  s.lijn[5] = reyk;
  const v = vloot(s, ORSINI, 0, "2-1");
  const schip = van(s, v)!.schepen[0]!.id;
  for (const f of Object.values(s.families)) f.sporen.D = f.id === ORSINI ? 2 : 1;
  s = ga(s, v, vak(2, 1));
  assert.equal(s.vraag!.soort, "soldij");
  s = antwoord(s, s.vraag!.opties.find((o) => JSON.stringify(o).includes(schip))!);
  assert.deepEqual([van(s, v), s.vraag, s.beurt!.speler], [undefined, null, ORSINI]);
});

test("§11 non-kaart: naar een eigen vloot kan alleen als het samen past", () => {
  const stand = (...eigen: string[]) => nonKaart(vak(2, 2), (x) => {
    leg(x, vak(2, 2), "H2-02");
    leg(x, vak(3, 1), "H2-06");
    vloot(x, ORSINI, vak(3, 1), ...eigen);
  });
  const vol = stand("1-2", "1-2", "1-2");
  assert.deepEqual([van(vol.s, vol.v)!.vak, vol.s.vraag], [vak(2, 2), null]);
  const past = stand("1-2");
  const na = antwoord(past.s, { vak: vak(3, 1) });
  assert.deepEqual([van(na, past.v)!.vak, van(na, past.v)!.schepen.length], [vak(3, 1), 3]);
});

test("§11, §14 non-kaart Verdwaalde koerier: het vakje blijft leeg en plek 6 valt meteen", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = ["N2-01", ...s.laagdecks["2"].filter((k) => k !== "N2-01")];
  const lijn = [...s.lijn];
  const v = vloot(s, ORSINI, 0, "2-1");
  s = beantwoord(ga(s, v, vak(2, 1)));
  assert.ok(van(s, v)!.vak! < 3, "alleen in de Dokring liggen kaarten");
  assert.equal(s.grid[vak(2, 1)]!.kaart, null);
  assert.equal(s.lijn.length, 6);
  assert.ok(!s.lijn.includes(lijn[5]!));
});

test("§14 non-kaart Noodsignaal: de onderste kaart van de stapel, achter het actieve event", () => {
  let s = begin();
  sporen(s, ORSINI, 6, 4);
  s.generatie = 2;
  s.laagdecks["3"] = ["N3-01", ...s.laagdecks["3"].filter((k) => k !== "N3-01")];
  const verwacht = s.eventdecks.Gebeurtenissen!.at(-1)!;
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

/** Twee 1-2's met Reactive Armor: in de eerste ronde krijgt niemand schade. De aanval komt van opzij, uit dezelfde rij. */
function patstelling(terugweg: boolean, afgesneden = false, zet?: (s: Staat) => void) {
  const s = begin();
  for (const f of [ORSINI, HALDEN]) {
    sporen(s, f, 3, 2);
    s.families[f]!.techniek = ["IN-schildfaciliteit-l2:upgrade"];
  }
  leg(s, vak(3, 2), "H2-06");
  if (terugweg) leg(s, vak(2, 2), "H2-02");
  if (afgesneden) s.families[HALDEN]!.invloedskaarten = ["IK-05"];
  zet?.(s);
  const a = vloot(s, ORSINI, vak(3, 1), "1-2");
  const v = vloot(s, HALDEN, vak(3, 2), "1-2");
  return { s: ga(s, a, vak(3, 2)), a, v };
}

test("§11 niemand raakt iemand: zonder weg terug en zonder open tegel gaat de aanvaller naar de Dokring", () => {
  const { s, a, v } = patstelling(false);
  // Vanaf het middelste vakje is elk vakje van de Dokring even ver.
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties], ["terugtocht", ORSINI, vakken(0, 1, 2)]);
  const na = beantwoord(antwoord(s, { vak: 1 }));
  assert.deepEqual([na.gevecht, van(na, a)!.vak, van(na, v)!.vak], [null, 1, vak(3, 2)]);
});

test("§11 niemand raakt iemand: zonder weg terug gaat de aanvaller naar de dichtstbijzijnde open tegel", () => {
  const { s, a, v } = patstelling(false, false, (s) => {
    leg(s, vak(2, 1), "H2-03"); // geen hyperlane naar het gevecht, geen vijand
    leg(s, vak(2, 3), "H2-01"); // ook geen hyperlane, en bezet
    vloot(s, HALDEN, vak(2, 3), "1-2");
  });
  assert.deepEqual([s.gevecht, s.vraag, van(s, a)!.vak, van(s, v)!.vak], [null, null, vak(2, 1), vak(3, 2)]);
});

test("§11 niemand raakt iemand: met een weg terug gaat de aanvaller een rij richting de Dokring, net als de verdediger", () => {
  const { s, a, v } = patstelling(true);
  assert.deepEqual([s.gevecht, s.vraag, van(s, a)!.vak, van(s, v)!.vak], [null, null, vak(2, 2), vak(3, 2)]);
});

test("§11 niemand raakt iemand: ook met Afgesneden vluchtroute gaat de aanvaller terug", () => {
  let { s, a } = patstelling(true, true);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["kaartmoment", HALDEN]);
  s = antwoord(s, s.vraag!.opties.find((o) => typeof o === "object" && "speelt" in o)!);
  s = beantwoord(s);
  assert.deepEqual([s.gevecht, van(s, a)!.vak], [null, vak(2, 2)]);
});

test("§11 gevecht: fiches, personages en kaarten gaan om en om, de aanvaller eerst, tot beiden na elkaar passen", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) sporen(s, f, 3, 2);
  leg(s, vak(2, 1), "H2-02");
  const a = vloot(s, ORSINI, 0, "1-9", "1-9");
  const v = vloot(s, HALDEN, vak(2, 1), "1-9");
  for (const x of [...van(s, a)!.schepen, ...van(s, v)!.schepen]) x.fiche = "IN-wapenarsenaal-l3:fiche";
  s = ga(s, a, vak(2, 1));
  const wie: string[] = [];
  while (s.vraag?.soort === "kaartmoment" && s.gevecht!.ronde === 1) {
    wie.push(s.vraag.speler);
    // De verdediger past eerst één keer, en mag daarna toch nog inzetten omdat de aanvaller dat ook deed.
    s = antwoord(s, wie.length === 2 ? "pas" : s.vraag.opties.find((o) => typeof o === "object") ?? "pas");
  }
  assert.deepEqual(wie, [ORSINI, HALDEN, ORSINI, HALDEN]);
});

test("§11 niemand raakt iemand: van boven aangevallen mag de aanvaller niet terug omhoog", () => {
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
  assert.ok(s.vraag!.opties.every((o) => (o as { vak: number }).vak < vak(4, 1)));
  s = antwoord(s, { vak: 0 });
  assert.deepEqual([s.gevecht, van(s, a)!.vak, van(s, v)!.vak], [null, 0, vak(4, 2)]);
});

test("§11 niemand raakt iemand: zijn na een terugtocht de stappen op, dan gaat de vloot naar de Dokring", () => {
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
  while (s.vraag?.soort === "terugtocht") s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.gevecht, Math.floor(van(s, a)!.vak / 3), van(s, a)!.schepen[0]!.schade], [null, 0, 1]);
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

const ids = (s: Staat, id: string) => van(s, id)!.schepen.map((x) => x.id);
const plekken = (s: Staat, speler: string) =>
  s.vloten.filter((v) => v.eigenaar === speler).map((v) => `${v.vak ?? "basis"}:${v.schepen.length}`).sort();

/** Snelheid 3 met alle Reach, en kaarten met alle hyperlanes open in de middelste kolom. */
function route(I: number, D: number): Staat {
  const s = begin();
  sporen(s, ORSINI, 6, D, I);
  s.beurt!.snelheid = 2;
  for (const [rij, kaart] of [[2, "S2-01"], [3, "S2-02"], [4, "S3-01"]] as const) leg(s, vak(rij, 2), kaart);
  return s;
}

test("§11 achterlaten: een vloot wordt er onderweg drie, en de vlootlimiet telt aan het einde", () => {
  const s = route(6, 4);
  const v = vloot(s, ORSINI, 1, "2-1", "1-2", "2-2");
  const [a, b, c] = ids(s, v) as [string, string, string];
  const zet = { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(4, 2), route: [{ vak: vak(2, 2), mee: [b, c] }, { vak: vak(3, 2), mee: [c] }] } as const;
  const na = doe(s, structuredClone(zet) as unknown as Zet);
  assert.deepEqual(plekken(na, ORSINI), [`${vak(2, 2)}:1`, `${vak(3, 2)}:1`, `${vak(4, 2)}:1`].sort());
  assert.deepEqual(ids(na, v), [c]);
  assert.ok(na.vloten.some((x) => x.vak === vak(2, 2) && x.schepen[0]!.id === a));
  sporen(s, ORSINI, 6, 4, 3);
  assert.match(reden(s, structuredClone(zet) as unknown as Zet)!, /Je mag 2 vloten/);
});

test("§11 oppikken: drie vloten worden er één, met de stappen van de vloot die beweegt", () => {
  const s = route(6, 4);
  const v = vloot(s, ORSINI, 1, "2-1");
  const [b, c] = [vloot(s, ORSINI, vak(2, 2), "1-2"), vloot(s, ORSINI, vak(4, 2), "2-2")];
  van(s, b)!.schepen[0]!.schade = 1;
  const mee = [...ids(s, v), ...ids(s, b)];
  const na = doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(4, 2), route: [{ vak: vak(2, 2), mee }] });
  assert.deepEqual(plekken(na, ORSINI), [`${vak(4, 2)}:3`]);
  assert.deepEqual(ids(na, v), [...mee, ...ids(s, c)]);
  assert.equal(van(na, v)!.schepen[1]!.schade, 1, "schade blijft bij het schip");
  s.beurt!.snelheid = 0;
  assert.match(reden(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(3, 2), route: [{ vak: vak(2, 2), mee }] })!, /1 stap/);
});

test("§11 heen en terug: laat een schip achter en eindig waar je begon", () => {
  const s = route(3, 4);
  const v = vloot(s, ORSINI, vak(2, 2), "2-1", "1-2");
  const [a] = ids(s, v) as [string];
  const na = doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(2, 2), route: [{ vak: vak(3, 2), mee: [a] }] });
  assert.deepEqual(plekken(na, ORSINI), [`${vak(2, 2)}:1`, `${vak(3, 2)}:1`].sort());
  assert.equal(na.beurt!.hoofdacties, 1, "waar je begon kom je niet aan, en onderweg achterlaten geeft niets");
});

test("§11 indelen: niet op een leeg vakje, niet met te veel schepen en niet zonder eigen schip", () => {
  const s = route(6, 4);
  s.grid[vak(3, 2)] = { ...s.grid[vak(3, 2)]!, kaart: null };
  const v = vloot(s, ORSINI, vak(2, 2), "2-1", "1-2");
  const vol = vloot(s, ORSINI, vak(4, 2), "2-1", "1-2");
  const [a, b] = ids(s, v) as [string, string];
  const weg = (doel: number, ...stops: { vak: number; mee: string[] }[]) => reden(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel, route: stops })!;
  assert.match(weg(vak(4, 2), { vak: vak(3, 2), mee: [a] }), /leeg vakje/);
  assert.match(weg(vak(4, 2)), /meer dan 3 schepen/);
  assert.match(weg(1, { vak: vak(4, 2), mee: ids(s, vol) }), /Minstens één schip/);
  assert.match(weg(1, { vak: vak(2, 2), mee: [a, b] }), /verandert niets/);
  assert.match(weg(1, { vak: vak(2, 2), mee: ["S999"] }), /liggen hier niet/);
  assert.match(reden(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(3, 1), bij: vol })!, /vanzelf samen/);
  const na = doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(4, 2), route: [{ vak: vak(2, 2), mee: [a] }] });
  assert.deepEqual(plekken(na, ORSINI), [`${vak(2, 2)}:1`, `${vak(4, 2)}:3`].sort());
});

test("§11 Dokring: los ernaast of erbij, en bij een eigen vloot op een Safe Haven krijg je niets extra", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  leg(s, 0, "HD-05");
  const [a, b] = [vloot(s, ORSINI, 1, "2-1"), vloot(s, ORSINI, 0, "1-2")];
  assert.deepEqual(plekken(ga(s, a, 0), ORSINI), ["0:1", "0:1"]);
  const na = doe(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: 0, bij: b });
  assert.deepEqual(plekken(na, ORSINI), ["0:2"]);
  assert.equal(na.beurt!.hoofdacties, 1);
});

test("§11 Safe Haven in laag 2: samengaan met een eigen vloot geeft geen extra hoofdactie", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  leg(s, vak(2, 1), "S2-01");
  const [a, b] = [vloot(s, ORSINI, 0, "2-1"), vloot(s, ORSINI, vak(2, 1), "1-2")];
  const na = ga(s, a, vak(2, 1));
  assert.deepEqual([van(na, a)!.schepen.length, van(na, b)], [2, undefined]);
  assert.equal(na.beurt!.hoofdacties, 1);
});

test("§11 oppikken op het eindvak: zelfde Safe Haven-regel als gewoon samengaan", () => {
  const s = begin();
  sporen(s, ORSINI, 3, 2, 3);
  leg(s, 0, "HD-02");
  const [a, b] = [vloot(s, ORSINI, 1, "2-1"), vloot(s, ORSINI, 0, "1-2")];
  vloot(s, HALDEN, 0, "2-1");
  const dok = doe(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: 0, route: [{ vak: 0, mee: [...ids(s, a), ...ids(s, b)] }] });
  assert.deepEqual(plekken(dok, ORSINI), ["0:2"]);

  const haven = (vak: number, kaart: string, eigenErbij: boolean) => {
    const t = begin();
    sporen(t, ORSINI, 3, 2, 3);
    leg(t, vak, kaart);
    const v = vloot(t, ORSINI, vak === 0 ? 1 : 0, "2-1", "1-2");
    const mee = eigenErbij ? [...ids(t, v), ...ids(t, vloot(t, ORSINI, vak, "1-2"))] : ids(t, v).slice(0, 1);
    return doe(t, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak, route: [{ vak, mee }] }).beurt!.hoofdacties;
  };
  for (const [plek, kaart] of [[vak(2, 1), "S2-01"], [0, "HD-05"]] as const) {
    assert.equal(haven(plek, kaart, true), 1, `${kaart}: er lag al een eigen vloot`);
    assert.equal(haven(plek, kaart, false), 2, `${kaart}: er lag nog geen eigen vloot`);
  }
});

test("§11 willekeurige routes: geen schip raakt weg en geen vloot wordt te groot", () => {
  const toeval = new Toeval(Toeval.begin("routes"));
  const uit = <T>(lijst: T[]) => lijst[toeval.getal(lijst.length)]!;
  const eigen = (x: Staat) => x.vloten.filter((v) => v.eigenaar === ORSINI);
  const schepen = (x: Staat) => eigen(x).flatMap((v) => v.schepen.map((y) => y.id)).sort();
  let gelukt = 0;
  for (let ronde = 0; ronde < 20; ronde++) {
    let s = route(6, 4);
    for (const plek of [0, 1, vak(3, 2)]) vloot(s, ORSINI, plek, ...["2-1", "1-2", "2-2"].slice(0, 1 + toeval.getal(3)));
    const vooraf = schepen(s);
    for (let i = 0; i < 150; i++) {
      Object.assign(s.beurt!, { gridacties: 1, snelheid: 2 });
      const v = uit(eigen(s));
      const onderweg = [...v.schepen];
      const stops = [...Array(1 + toeval.getal(2))].map(() => {
        const plek = uit([v.vak, 0, 1, vak(2, 2), vak(3, 2), vak(4, 2)]);
        for (const w of eigen(s)) if (w !== v && w.vak === plek) onderweg.push(...w.schepen);
        return { vak: plek, mee: onderweg.filter(() => toeval.getal(3) > 0).map((x) => x.id) };
      });
      const zet: Zet = { soort: "beweeg", speler: ORSINI, vloot: v.id, doel: uit([0, 1, vak(2, 2), vak(3, 2), vak(4, 2)]), route: stops };
      if (reden(s, zet) !== null) continue;
      s = doe(s, zet);
      gelukt += 1;
      assert.deepEqual(schepen(s), vooraf);
      assert.ok(eigen(s).length <= 3 && eigen(s).every((x) => x.schepen.length >= 1 && x.schepen.length <= 3));
      const diep = eigen(s).filter((x) => x.vak !== null && x.vak > 2).map((x) => x.vak);
      assert.equal(new Set(diep).size, diep.length, "op één vakje ligt één vloot");
      if (!s.beurt || s.vraag) break;
    }
  }
  assert.ok(gelukt > 100, `${gelukt} routes gelukt`);
});

test("§11 doorreizen na winst: een deel mag achterblijven", () => {
  let s = route(3, 4);
  const v = vloot(s, ORSINI, 1, "2-2", "2-2");
  leg(s, vak(2, 2), "H2-01");
  vloot(s, HALDEN, vak(2, 2), "1-1");
  const [a, b] = ids(s, v) as [string, string];
  s = doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(2, 2) });
  while (s.vraag && !s.vraag.opties.includes("blijven")) s = antwoord(s, s.vraag.opties[0]!);
  s = antwoord(s, { doel: vak(3, 2), mee: [a] });
  assert.deepEqual(ids(s, v), [a]);
  assert.deepEqual(s.vloten.find((x) => x.vak === vak(2, 2))!.schepen.map((x) => x.id), [b]);
});

/** Orsini wint in laag 2 van een 1-1 en mag doorreizen; twee vakjes verder is nog bereikbaar. */
function gewonnen(...schepen: string[]) {
  let s = route(6, 4);
  s.beurt!.snelheid = 3;
  leg(s, vak(2, 2), "H2-01");
  const v = vloot(s, ORSINI, 1, ...schepen);
  vloot(s, HALDEN, vak(2, 2), "1-1");
  s = doe(s, { soort: "beweeg", speler: ORSINI, vloot: v, doel: vak(2, 2) });
  while (s.vraag && !s.vraag.opties.includes("blijven")) s = antwoord(s, s.vraag.opties[0]!);
  return { s, v };
}

test("§11 doorreizen na winst: onderweg schepen achterlaten en oppikken", () => {
  const { s, v } = gewonnen("2-2", "2-2");
  const [a, b] = ids(s, v) as [string, string];
  assert.deepEqual([s.vraag!.soort, s.vraag!.reis!.vloot], ["doorbraak", v]);
  const achter = antwoord(s, { doel: vak(4, 2), route: [{ vak: vak(3, 2), mee: [a] }] });
  assert.deepEqual(plekken(achter, ORSINI), [`${vak(3, 2)}:1`, `${vak(4, 2)}:1`].sort());
  assert.deepEqual(ids(achter, v), [a]);
  const heen = antwoord(s, { doel: vak(2, 2), route: [{ vak: vak(3, 2), mee: [b] }] });
  assert.deepEqual(plekken(heen, ORSINI), [`${vak(2, 2)}:1`, `${vak(3, 2)}:1`].sort());
  const t = structuredClone(s);
  const wacht = vloot(t, ORSINI, vak(3, 2), "1-2");
  const op = antwoord(t, { doel: vak(4, 2), route: [{ vak: vak(3, 2), mee: [a, b, ...ids(t, wacht)] }] });
  assert.deepEqual(plekken(op, ORSINI), [`${vak(4, 2)}:3`]);
});

test("§11 doorreizen na winst: een route die niet kan, wordt geweigerd met de reden", () => {
  const { s, v } = gewonnen("2-2", "2-2");
  const [a] = ids(s, v) as [string];
  const nee = (keuze: Keuze) => reden(s, { soort: "antwoord", speler: ORSINI, keuze })!;
  const over = s.vraag!.reis!.stappen;
  assert.match(nee({ doel: vak(3, 2), route: [{ vak: vak(4, 2), mee: ["S999"] }] }), /liggen hier niet/);
  assert.match(nee({ doel: vak(2, 2), route: [] }), /ligt daar al/);
  assert.match(nee({ doel: 99, route: [{ vak: vak(3, 2), mee: [a] }] }), /bestaat niet/);
  assert.match(nee({ doel: vak(3, 2), route: [{ vak: 99, mee: [a] }] }), /bestaat niet/);
  s.stappen.forEach((x) => "over" in x && (x.over = 1));
  s.vraag!.reis!.stappen = 1;
  assert.match(nee({ doel: vak(4, 2), route: [{ vak: vak(3, 2), mee: [a] }] }), /1 stap/);
  assert.ok(over >= 2);
});

test("§11 terugtrekken naar een eigen vloot: ze worden er samen één", () => {
  let s = begin();
  for (const f of [ORSINI, HALDEN]) sporen(s, f, 6, 4, 3);
  leg(s, vak(4, 2), "H3-04");
  leg(s, vak(3, 1), "H2-02");
  leg(s, vak(3, 3), "S2-01");
  const thuis = vloot(s, ORSINI, vak(3, 1), "2-2");
  const a = vloot(s, ORSINI, vak(3, 3), "1-2", "1-2");
  vloot(s, HALDEN, vak(4, 2), "1-3");
  s = antwoord(ga(s, a, vak(4, 2)), { vak: vak(3, 1) });
  assert.deepEqual([van(s, a)!.schepen.length, van(s, a)!.vak, van(s, thuis)], [3, vak(3, 1), undefined]);
});

test("§11 herstel: alles wat aan het begin van je beurt in de Dokring ligt, is hersteld; verder weg niet", () => {
  let s = begin();
  leg(s, vak(2, 1), "H2-02");
  const v = vloot(s, HALDEN, 0, "2-2", "1-2");
  const ver = vloot(s, HALDEN, vak(2, 1), "2-2");
  for (const schip of [...van(s, v)!.schepen, ...van(s, ver)!.schepen]) schip.schade = 1;
  s = pas(s).staat;
  assert.equal(s.beurt!.speler, HALDEN);
  assert.deepEqual([v, ver].map((id) => van(s, id)!.schepen.map((x) => x.schade)), [[0, 0], [1]]);
});

test("§11 Dokring: wie het eerst aankomt krijgt meteen de bonus, de vloot blijft liggen en de volgende generatie is hij er weer", () => {
  let s = begin();
  leg(s, 0, "HD-02"); // 3 geld
  const [a, b] = [vloot(s, ORSINI, 1, "2-1"), vloot(s, HALDEN, 1, "2-1")];
  const geld = (x: Staat) => [ORSINI, HALDEN].map((id) => x.families[id]!.geld);
  const [o, h] = geld(s) as [number, number];
  s = ga(s, a, 0);
  assert.deepEqual([geld(s), s.families[ORSINI]!.claims], [[o + 3, h], 1]);
  assert.match(reden({ ...s, beurt: { ...s.beurt!, gridacties: 1 } }, { soort: "activeer", speler: ORSINI, vak: 0 })!, /Dokring/);
  s = ga(volgendeBeurt(s), b, 0);
  assert.deepEqual(geld(s), [o + 3, h], "de bonus is deze generatie al weg");
  s = volgendeGeneratie(s);
  assert.deepEqual([van(s, a)!.vak, van(s, b)!.vak, s.grid[0]!.gebruikt], [0, 0, []]);
});

test("§11 Dokring: schepen kopen is geen aankomst", () => {
  const s = begin();
  leg(s, 0, "HD-02");
  const na = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"] });
  assert.deepEqual([na.families[ORSINI]!.geld, na.grid[0]!.gebruikt], [s.families[ORSINI]!.geld - 2, []]);
});

test("§11 aankomen en activeren: kies telkens één bonus die nog vrij is, tot ze op zijn", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 1), "H2-03"); // 4 geld / 3 materialen
  const v = vloot(s, ORSINI, 0, "2-1");
  const activeer: Zet = { soort: "activeer", speler: ORSINI, vak: vak(2, 1) };
  assert.match(reden(s, activeer)!, /geen schip/);
  const { geld, materialen } = s.families[ORSINI]!;
  s = ga(s, v, vak(2, 1));
  assert.deepEqual(s.vraag!.opties, ["4 geld", "3 materialen"]);
  s = antwoord(s, "3 materialen");
  assert.deepEqual([s.families[ORSINI]!.materialen - materialen, s.grid[vak(2, 1)]!.gebruikt, s.families[ORSINI]!.claims], [3, [1], 0], "in laag 2 is pas de inname een claim");
  assert.match(reden(s, activeer)!, /gridactie/);
  s.beurt!.gridacties = 1;
  s = doe(s, activeer); // er is er nog één over, dus er valt niets te kiezen
  assert.deepEqual([s.families[ORSINI]!.geld - geld, s.beurt!.gridacties], [4, 0]);
  s.beurt!.gridacties = 1;
  assert.match(reden(s, activeer)!, /geen bonus meer/);
});

test("§11: ontdekken geeft de eerste keuze; twee dezelfde bonussen tellen los", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  s.laagdecks["2"] = ["H2-12", ...s.laagdecks["2"].filter((k) => k !== "H2-12")]; // 6 geld / 4 materialen / 4 materialen
  s = ga(s, vloot(s, ORSINI, 0, "2-1"), vak(2, 1));
  while (s.vraag!.soort !== "hemelbonus") s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual(s.vraag!.opties, ["6 geld", "4 materialen"]);
  s = antwoord(s, "4 materialen");
  s.beurt!.gridacties = 1;
  s = doe(s, { soort: "activeer", speler: ORSINI, vak: vak(2, 1) });
  assert.deepEqual(s.vraag!.opties, ["6 geld", "4 materialen"]);
  assert.deepEqual(antwoord(s, "4 materialen").grid[vak(2, 1)]!.gebruikt, [1, 2]);
});

test("§11: wie een aanval wint en blijft kiest een bonus, wie als verdediger wint niet", () => {
  const na = (aanvaller: string, verdediger: string) => {
    let s = begin();
    for (const id of [ORSINI, HALDEN]) sporen(s, id, 3, 2);
    leg(s, vak(2, 1), "H2-03");
    const a = vloot(s, ORSINI, 0, aanvaller);
    vloot(s, HALDEN, vak(2, 1), verdediger);
    s = ga(s, a, vak(2, 1));
    while (s.vraag && s.vraag.soort !== "hemelbonus") s = antwoord(s, s.vraag.opties[0]!);
    return s.vraag?.speler ?? null;
  };
  assert.equal(na("4-3", "1-1"), ORSINI);
  assert.equal(na("1-1", "4-3"), null);
});

test("§11: elk hemellichaam heeft bonussen; laag 2 en 3 geven de bezitter 1, 2 of 3 VP per generatie", () => {
  const kaarten = [...inhoud.hemellichamen.values()].filter((h) => h.soort === "hemellichaam");
  assert.ok(kaarten.every((h) => (h.laag === 1 ? h.keuzes.length === 1 && h.vpBezit === 0 : h.keuzes.length === (h.vp > 0 ? 2 : 3))));
  const aantal = (vp: number) => kaarten.filter((h) => h.laag > 1 && h.vpBezit === vp).length;
  assert.deepEqual([1, 2, 3].map(aantal), [13, 5, 2]);
});

test("§11 laag 2: inname geeft de VP op de kaart en 2 geld pot; daarna de VP voor de bezitter en 1 geld pot, ook zonder vloot", () => {
  let s = begin();
  sporen(s, HALDEN, 3, 2);
  leg(s, vak(2, 1), "H2-02"); // 1 VP, daarna 2
  const v = vloot(s, HALDEN, vak(2, 1), "2-1");
  const stand = (x: Staat) => [x.families[HALDEN]!.materialen, x.families[HALDEN]!.geld, x.families[HALDEN]!.vp];
  s = volgendeGeneratie(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.deepEqual(stand(s), [4, 18, 1], "de statusfase geeft geen bonus en geen geld");
  assert.equal(van(s, v)!.vak, vak(2, 1), "de vloot blijft staan");
  s = volgendeGeneratie(s);
  assert.deepEqual(stand(s), [4, 18, 3]);
  van(s, v)!.vak = 0;
  s = volgendeGeneratie(s);
  assert.equal(s.grid[vak(2, 1)]!.bezetter, HALDEN, "het familiefiche blijft liggen");
  assert.deepEqual(stand(s), [4, 18, 5]);
});

test("§11 onderste balk: voor wie er in stap 4 met een schip ligt, ook als het hemellichaam al van hem was, en één keer per spel", () => {
  let s = begin();
  const plek = vak(4, 1);
  leg(s, plek, "H3-03"); // volgende generatie een extra gridactie
  s.grid[plek]!.bezetter = HALDEN;
  const bonussen = (x: Staat) => [ORSINI, HALDEN].map((id) => x.families[id]!.bonussen);
  s = volgendeGeneratie(s);
  assert.deepEqual([bonussen(s), s.grid[plek]!.balkOp], [[[], []], false], "een familiefiche zonder schip is niet genoeg");
  const h = vloot(s, HALDEN, plek, "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([bonussen(s), s.grid[plek]!.balkOp], [[[], ["gridactie"]], true]);
  van(s, h)!.vak = 0;
  vloot(s, ORSINI, plek, "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([bonussen(s), s.grid[plek]!.bezetter], [[[], []], ORSINI], "de balk is op");
});

test("§11 familiefiche: een ander neemt een onbewaakt hemellichaam in, en terugnemen is een nieuwe inname zonder VP", () => {
  let s = begin();
  leg(s, vak(2, 1), "H2-02"); // 3 materialen, 1 VP
  s.grid[vak(2, 1)]!.bezetter = HALDEN;
  const vp = (x: Staat) => [ORSINI, HALDEN].map((id) => x.families[id]!.vp);
  const a = vloot(s, ORSINI, vak(2, 1), "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [ORSINI, [1, 0]]);
  van(s, a)!.vak = 0;
  const h = vloot(s, HALDEN, vak(2, 1), "2-1");
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [HALDEN, [1, 1]]);
  van(s, h)!.vak = 0;
  van(s, a)!.vak = vak(2, 1);
  s = volgendeGeneratie(s);
  assert.deepEqual([s.grid[vak(2, 1)]!.bezetter, vp(s)], [ORSINI, [1, 1]], "terugnemen geeft niet opnieuw de VP");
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
  const pot = (kaart: string, metVloot: boolean) => {
    const s = begin();
    leg(s, vak(2, 1), kaart);
    if (metVloot) vloot(s, HALDEN, vak(2, 1), "2-1");
    const na = volgendeGeneratie(s);
    return [na.pot, na.potMaterialen] as const;
  };
  const erbij = (kaart: string) => [0, 1].map((i) => pot(kaart, true)[i]! - pot(kaart, false)[i]!);
  assert.deepEqual(erbij("H2-03"), [2, 0], "Zoutmeer Pasiphae: 2 geld");
  assert.deepEqual(erbij("H2-02"), [0, 1], "Kristalveld Carme: 1 materiaal");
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

test("§11 een Safe Haven blijft liggen, met de vloten erop, en niemand wordt om geld gevraagd", () => {
  let s = begin();
  leg(s, vak(2, 2), "S2-02");
  const ids = [ORSINI, HALDEN].map((f) => vloot(s, f, vak(2, 2), "2-1"));
  s = volgendeGeneratie(s);
  assert.equal(s.grid[vak(2, 2)]!.kaart, "S2-02");
  assert.deepEqual(ids.map((id) => van(s, id)!.vak), [vak(2, 2), vak(2, 2)]);
});

test("§11 stap 9: vloten mogen gratis naar een vakje in de Dokring en alle schade verdwijnt", () => {
  let s = begin();
  const v = vloot(s, ORSINI, vak(2, 1), "2-2");
  van(s, v)!.schepen[0]!.schade = 1;
  s = totVraag(s, "terugkeer");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["klaar", ...[0, 1, 2].map((plek) => ({ vloot: v, vak: plek }))]]);
  s = beantwoord(antwoord(s, { vloot: v, vak: 2 }));
  assert.equal(van(s, v)!.vak, 2);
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
  s = volgendeGeneratie(antwoord(s, "3 materialen"));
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
  vloot(partij.staat, ander, vak(2, 2), "1-3", "1-3");
  partij.doe({ soort: "beweeg", speler, vloot: a, doel: vak(2, 2) });
  assert.equal(partij.kanOngedaan, true);
  const vraag = () => partij.staat.vraag;
  while (vraag()?.speler === speler) {
    const { opties } = vraag()!;
    partij.doe({ soort: "antwoord", speler, keuze: ["pas", "doorvechten"].find((o) => opties.includes(o)) ?? opties.at(-1)! });
  }
  partij.doe({ soort: "antwoord", speler: ander, keuze: partij.staat.vraag!.opties[0]! });
  assert.equal(partij.kanOngedaan, false);
});

test("§11 terugtocht: alleen langs actieve hyperlanes, en naar een eigen vloot alleen als het past", () => {
  const wegen = (kaart: string, eigen: string[] = []) => {
    const s = begin();
    for (const f of [ORSINI, HALDEN]) sporen(s, f, 6, 4, 3);
    leg(s, vak(4, 2), kaart);
    for (const [i, id] of ["H2-02", "H2-06", "S2-01"].entries()) leg(s, vak(3, i + 1), id);
    if (eigen.length > 0) vloot(s, ORSINI, vak(3, 1), ...eigen);
    const a = vloot(s, ORSINI, vak(3, 3), "1-2", "1-2");
    vloot(s, HALDEN, vak(4, 2), "1-3");
    return ga(s, a, vak(4, 2)).vraag!.opties;
  };
  const plekken = (...k: number[]) => k.map((kolom) => ({ vak: vak(3, kolom) }));
  assert.deepEqual(wegen("H3-04"), plekken(1, 2, 3)); // Z, ZW, ZO
  assert.deepEqual(wegen("H3-04", ["2-2"]), plekken(1, 2, 3));
  assert.deepEqual(wegen("H3-04", ["2-2", "2-2"]), plekken(2, 3));
  assert.deepEqual(wegen("H3-06"), plekken(2, 3)); // Z, ZO
});

test("§11: vijf vloten is het maximum, ook met Deep Space Integratie", () => {
  const s = begin();
  sporen(s, ORSINI, 1, 10, 10);
  s.families[ORSINI]!.acties.push("deep-space-integratie");
  for (let i = 0; i < 5; i++) vloot(s, ORSINI, 0, "2-1");
  assert.match(reden(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"] })!, /5 vloten/);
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
  assert.equal(s.families[ORSINI]!.vp, 2, "terugnemen geeft geen VP meer");
  assert.ok(van(s, v));
});

test("§11, §12: bezetting geeft de pot 1 geld en de bezitter alleen VP", () => {
  const na = (bezet: boolean) => {
    const s = begin();
    leg(s, vak(4, 2), "H3-05");
    if (bezet) s.grid[vak(4, 2)]!.bezetter = HALDEN;
    return volgendeGeneratie(s);
  };
  const [met, zonder] = [na(true), na(false)];
  assert.equal(met.pot - zonder.pot, 1);
  assert.equal(met.families[HALDEN]!.geld, zonder.families[HALDEN]!.geld);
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

test("§11 Kometenstaart Iocaste: twee keer een stap naar keuze, die ook op hetzelfde spoor mag", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 2), "H2-14");
  s = ga(s, vloot(s, ORSINI, 0, "2-1"), vak(2, 2));
  s = antwoord(antwoord(s, "1 ontwikkelingstoken naar keuze"), "D");
  s.beurt!.gridacties = 1;
  s = antwoord(doe(s, { soort: "activeer", speler: ORSINI, vak: vak(2, 2) }), "1 ontwikkelingstoken naar keuze");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["kies-token", ["G", "T", "D", "I"]]);
});

test("§11: een ondergelopen Scheepswerf verkoopt niets", () => {
  let s = begin();
  s = pas(s).staat;
  s.tegels.find((t) => t.id === "IN-scheepswerf-l1")!.actief = false;
  assert.match(reden(s, { soort: "scheepswerf", speler: HALDEN, vloot: "nieuw", vak: 0, koop: ["2-1"] })!, /ondergelopen/);
});

/** De Nieuwe Vrijhaven als missie, met een Safe Haven in de Dokring en in laag 2. */
function vrijhaven(): Staat {
  const s = begin();
  s.missie.id = "MI-de-nieuwe-vrijhaven";
  s.grid[0]!.kaart = "HD-05";
  s.grid[1]!.kaart = "HD-01";
  sporen(s, HALDEN, 3, 2);
  return s;
}
const versneller = (nummer: number): Zet => ({ soort: "missie-rechts", speler: ORSINI, versneller: nummer });
const HAVEN2 = vak(2, 1);
/** Een Safe Haven in laag 2, met Reach 2 voor Orsini. */
function haven2(): Staat {
  const s = vrijhaven();
  sporen(s, ORSINI, 3, 4, 6);
  leg(s, HAVEN2, [...inhoud.hemellichamen.values()].find((h) => h.laag === 2 && h.soort === "safe haven")!.id);
  return s;
}
const havenkeuzes = (s: Staat) => (s.vraag!.opties as { schip: string; vloot: string; vak: number | null }[]);

test("Bijlage B Havenrechten: een schip 2-3 in de Dokring of op een Safe Haven, plus 1 gridactie, zonder de hoofdactie van een aankomst", () => {
  const s = haven2();
  const na = doe(s, versneller(0));
  assert.deepEqual([na.vraag!.soort, na.beurt!.gridacties, na.families[ORSINI]!.geld], ["schip", s.beurt!.gridacties + 1, s.families[ORSINI]!.geld - 3]);
  assert.deepEqual(havenkeuzes(na).map((p) => [p.schip, p.vloot, p.vak]), [0, 1, 2, HAVEN2].map((v) => ["2-3", "nieuw", v]));
  const op = antwoord(na, havenkeuzes(na).at(-1)!);
  assert.deepEqual(op.vloten.map((v) => [v.eigenaar, v.vak, v.schepen.map((x) => [x.aanval, x.verdediging])]), [[ORSINI, HAVEN2, [[2, 3]]]]);
  assert.equal(op.beurt!.hoofdacties, 0);
});

test("Bijlage B Havenrechten: niet op een Safe Haven buiten je Reach of waar een ander ligt; wel bij je eigen vloot, tot 3 schepen", () => {
  const opHaven = (vooraf: (s: Staat) => void) => {
    const s = haven2();
    vooraf(s);
    return havenkeuzes(doe(s, versneller(0))).filter((p) => p.vak === HAVEN2).map((p) => p.vloot);
  };
  assert.deepEqual(opHaven((s) => sporen(s, ORSINI, 0, 0)), []);
  assert.deepEqual(opHaven((s) => vloot(s, HALDEN, HAVEN2, "2-1")), []);
  let eigen = "";
  assert.deepEqual(opHaven((s) => (eigen = vloot(s, ORSINI, HAVEN2, "2-1", "2-1"))), [eigen]);
  assert.deepEqual(opHaven((s) => vloot(s, ORSINI, HAVEN2, "2-1", "2-1", "2-1")), []);
});

test("Bijlage B Loodsen: 2 gridkaarten uit een laag binnen je Reach in je hand, plus 1 gridactie", () => {
  const s = haven2();
  const boven = s.laagdecks["2"].slice(0, 2);
  const na = doe(s, versneller(1));
  assert.deepEqual(na.families[ORSINI]!.verkenning, boven.map((kaart) => ({ kaart, laag: 2, vp: false })));
  assert.deepEqual([na.laagdecks["2"], na.beurt!.gridacties], [s.laagdecks["2"].slice(2), s.beurt!.gridacties + 1]);
  const diep = structuredClone(s);
  sporen(diep, ORSINI, 6, 4);
  const keuze = doe(diep, versneller(1));
  assert.deepEqual([keuze.vraag!.soort, keuze.vraag!.opties], ["gridkaarten", [{ laag: 2 }, { laag: 3 }]]);
  // Met Reach 1 is er geen laag om uit te kiezen en krijg je alleen de gridactie.
  sporen(s, ORSINI, 0, 0);
  const klein = doe(s, versneller(1));
  assert.deepEqual([klein.vraag, klein.families[ORSINI]!.verkenning, klein.beurt!.gridacties], [null, [], s.beurt!.gridacties + 1]);
});

test("Bijlage B: tijdens de Zonnevlam geven Havenrechten en Loodsen geen gridactie", () => {
  const s = haven2();
  s.zonnevlam = "nu";
  s.beurt!.gridacties = 0;
  assert.deepEqual([0, 1].map((nummer) => doe(s, versneller(nummer)).beurt!.gridacties), [0, 0]);
  sporen(s, ORSINI, 0, 0);
  assert.match(reden(s, versneller(1))!, /Zonnevlam/);
});
