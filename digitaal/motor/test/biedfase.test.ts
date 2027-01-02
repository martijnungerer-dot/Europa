import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat } from "../src/staat.ts";
import { begin, beantwoord, doe, HALDEN, inhoud, LINDQVIST, motor, naarStatusfase, ORSINI, pas, SARRA, volgendeBeurt } from "./hulp.ts";

const redenVan = (staat: Staat, zet: object) =>
  motor.zetten(staat).find((z) => Object.entries(zet).every(([k, v]) => JSON.stringify((z.zet as never)[k]) === JSON.stringify(v)))?.reden;

const legLijn = (staat: Staat, plek: number, id: string) => {
  const stapel = staat.ontwikkelstapel.indexOf(id);
  const lijn = staat.lijn.indexOf(id);
  const oud = staat.lijn[plek - 1]!;
  if (lijn >= 0) staat.lijn[lijn] = oud;
  else staat.ontwikkelstapel[stapel] = oud;
  staat.lijn[plek - 1] = id;
};

test("§5 opzet: startmiddelen, startbonus van het familiebord, lijn van 6 en 5 events", () => {
  const s = begin([ORSINI, HALDEN, LINDQVIST, SARRA]);
  assert.equal(s.families[ORSINI]!.geld, 22);
  assert.equal(s.families[HALDEN]!.materialen, 4);
  assert.equal(s.families[LINDQVIST]!.legitimiteit, 1);
  assert.deepEqual([s.families[SARRA]!.invloed, motor.nieuwSpel({ zaad: "sarra", families: [ORSINI, HALDEN, SARRA] }).staat.families[SARRA]!.invloedskaarten.length], [1, 1]);
  assert.deepEqual(s.families[HALDEN]!.sporen, { G: 0, T: 1, D: 1, I: 0 });
  assert.deepEqual([s.families[HALDEN]!.P, s.families[HALDEN]!.vasteP, s.pot], [2, 2, 0]);
  assert.equal(s.lijn.length, 6);
  assert.equal(s.tijdlijn.length, 5);
  assert.ok(s.tijdlijn.every((e) => e.kaart.startsWith("EV1-")));
  assert.deepEqual([...s.tegels].map((t) => t.id).sort(), ["IN-engineering-bay-l1", "IN-pompstation-l1", "IN-scheepswerf-l1"]);
});

test("§9 opzet: het aanbod past in de plekken per level", () => {
  const s = begin();
  const perLevel = [0, 0, 0, 0];
  for (const id of [...s.tegels.map((t) => t.id), ...s.aanbod]) perLevel[inhoud.tegels.get(id)!.level - 1]!++;
  assert.deepEqual(perLevel, [8, 5, 3, 2]);
});

test("opzet: alleen 3 tot en met 5 verschillende families", () => {
  assert.throws(() => motor.nieuwSpel({ zaad: "x", families: [ORSINI, HALDEN] }), /3 tot en met 5/);
  assert.throws(() => motor.nieuwSpel({ zaad: "x", families: [ORSINI, ORSINI, HALDEN] }), /verschillende/);
  assert.throws(() => motor.nieuwSpel({ zaad: "x", families: [ORSINI, "FB-99", HALDEN] }), /FB-99/);
});

test("§6: vijf rondes, elke familie één beurt per ronde in beurtvolgorde", () => {
  let s = begin();
  const beurten: string[] = [];
  while (s.beurt) {
    beurten.push(`${s.ronde}:${s.beurt.speler}`);
    s = volgendeBeurt(s);
  }
  const volgorde = [ORSINI, HALDEN, LINDQVIST, SARRA];
  assert.deepEqual(beurten, [1, 2, 3, 4, 5].flatMap((r) => volgorde.map((f) => `${r}:${f}`)));
});

test("§6: één hoofdactie per beurt, en alleen wie aan de beurt is", () => {
  const s = doe(begin(), { soort: "bied", speler: ORSINI, factie: "FA-denktank", munt: 3 });
  assert.throws(() => doe(s, { soort: "publieke-werken", speler: ORSINI }), /hoofdactie/);
  assert.throws(() => doe(s, { soort: "beeindig-beurt", speler: HALDEN }), /niet aan de beurt/);
  assert.throws(() => doe(s, { soort: "onzin", speler: ORSINI } as never), /Onbekende zet/);
});

test("doe verandert de oude staat niet", () => {
  const s = begin();
  const voor = JSON.stringify(s);
  doe(s, { soort: "publieke-werken", speler: ORSINI });
  assert.equal(JSON.stringify(s), voor);
});

test("§6 blind bieden: een ander ziet alleen dát er geboden is, niet waar en niet hoeveel; wat iemand in voorraad heeft, is altijd geheim", () => {
  const uit = motor.doe(begin(), { soort: "bied", speler: ORSINI, factie: "FA-denktank", munt: 5 });
  assert.equal(uit.staat.families[ORSINI]!.geld, 17);
  const ander = motor.zicht(uit.staat, HALDEN).families[ORSINI]!;
  assert.deepEqual([ander.biedingen, ander.geld], [[{ factie: null, munt: null }], null]);
  const eigen = motor.zicht(uit.staat, ORSINI).families[ORSINI]!;
  assert.deepEqual([eigen.biedingen, eigen.geld], [[{ factie: "FA-denktank", munt: 5 }], 17]);
  const openbaar = uit.gebeurtenissen.filter((g) => !g.alleenVoor);
  assert.ok(openbaar.some((g) => g.tekst.endsWith("doet een blind bod")));
  assert.ok(!openbaar.some((g) => /denktank|[135] geld/i.test(JSON.stringify(g))));
  assert.deepEqual([ander.materialen, ander.invloed, ander.legitimiteit], [null, null, null]);
  assert.equal(ander.P, uit.staat.families[ORSINI]!.P, "de pionnetjes zijn open");
  uit.staat.biedingenOpen = true;
  const open = motor.zicht(uit.staat, HALDEN).families[ORSINI]!;
  assert.deepEqual([open.biedingen[0]!.munt, open.geld], [5, null], "de biedingen gaan open, de voorraad niet");
  assert.equal(motor.zicht({ ...uit.staat, fase: "einde" }, HALDEN).families[ORSINI]!.geld, 17, "na afloop mag alles open");
});

test("§9 generatieschip: een onderdeel bouwen is een hoofdactie, per spoor één per familie en elk onderdeel één keer", () => {
  const rijk = (P = 2) => {
    const s = begin();
    for (const id of [ORSINI, HALDEN]) Object.assign(s.families[id]!, { geld: 40, P, sporen: { G: 6, T: 5, D: 8, I: 8 } });
    return s;
  };
  const mag = (s: ReturnType<typeof begin>) => motor.zetten(s).flatMap(({ zet, reden }) => (zet.soort === "schipdeel" && !reden ? [zet.deel] : []));
  const bouw = (s: ReturnType<typeof begin>, speler: string, deel: string) => doe(s, { soort: "schipdeel", speler, deel });
  let s = rijk();
  assert.deepEqual(mag(s), ["GS-motor", "GS-roboticsbay", "GS-terraformingkamer", "GS-brug", "GS-generatieraad"], "3 VP vraagt spoor 8, 2 VP spoor 6");
  assert.deepEqual(mag(rijk(0)), ["GS-roboticsbay", "GS-terraformingkamer", "GS-generatieraad"], "zonder populatie alleen de onderdelen voor geld");
  s = bouw(s, ORSINI, "GS-motor");
  const { vp, P, geld } = s.families[ORSINI]!;
  assert.deepEqual([vp, P, geld], [3, 1, 40], "3 VP kost alleen 1 P");
  assert.throws(() => bouw(s, ORSINI, "GS-brug"), /hoofdactie/);
  s = volgendeBeurt(s);
  assert.throws(() => bouw(s, HALDEN, "GS-motor"), /al gebouwd/);
  s = bouw(s, HALDEN, "GS-roboticsbay");
  assert.deepEqual([s.families[HALDEN]!.vp, s.families[HALDEN]!.P, s.families[HALDEN]!.geld], [2, 2, 32], "2 VP kost alleen 8 geld");
  assert.deepEqual(s.generatieschip, [{ deel: "GS-motor", familie: ORSINI }, { deel: "GS-roboticsbay", familie: HALDEN }]);
  while (s.ronde === 1) s = volgendeBeurt(s);
  assert.deepEqual(mag(s), ["GS-terraformingkamer", "GS-brug", "GS-generatieraad"], "Orsini heeft op Deep Space al een onderdeel");
});

test("zicht: geen zaad, toeval of volgorde van stapels", () => {
  const zicht = motor.zicht(begin(), HALDEN) as unknown as Record<string, unknown>;
  for (const veld of ["zaad", "toeval", "stappen"]) assert.ok(!(veld in zicht), veld);
  assert.equal(zicht.ontwikkelstapel, 50);
  assert.deepEqual(zicht.eventdecks, { Gebeurtenissen: 29, Corporatie: 4 });
  assert.equal(zicht.missiestapel, 7);
});

test("§14 kopen: prijs naar de bank, tokens tellen direct, de lijn schuift door", () => {
  const s = begin();
  legLijn(s, 2, "OK-propagandist-ilva");
  const ernaast = s.lijn[0];
  const na = doe(s, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-propagandist-ilva", betaal: "geld" });
  const f = na.families[ORSINI]!;
  assert.deepEqual([f.geld, f.legitimiteit, f.invloed, na.pot], [17, 1, 1, 0]);
  assert.deepEqual(f.kaarten, ["OK-propagandist-ilva"]);
  assert.equal(na.lijn.length, 6);
  assert.equal(na.lijn[1], ernaast);
  assert.deepEqual(na.lijn.slice(2), s.lijn.slice(2));
});

test("§14: alle 6 kaarten zijn te koop, plek 4 t/m 6 kosten 1 geld minder", () => {
  const s = begin();
  for (const [plek, over] of [[1, 17], [3, 17], [4, 18], [6, 18]] as const) {
    legLijn(s, plek, "OK-propagandist-ilva");
    assert.equal(doe(s, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-propagandist-ilva", betaal: "geld" }).families[ORSINI]!.geld, over, `plek ${plek}`);
  }
  assert.equal(redenVan(s, { soort: "koop-af", kaart: s.lijn[0]! }), null);
});

test("§14: een voorwaarde blokkeert kopen, maar niet afkopen", () => {
  const s = begin();
  legLijn(s, 3, "OK-investeerder-solari");
  assert.match(redenVan(s, { soort: "koop-kaart", kaart: "OK-investeerder-solari" })!, /T ≥ 3/);
  const na = doe(s, { soort: "koop-af", speler: ORSINI, kaart: "OK-investeerder-solari" });
  assert.deepEqual([na.families[ORSINI]!.geld, na.pot], [22 - 5, 2]);
  assert.ok(na.uitSpel.includes("OK-investeerder-solari"));
});

test("een kaart waarvan de motor het effect niet kent, is niet te koop maar wel af te kopen", () => {
  const s = begin();
  legLijn(s, 3, "OK-propagandist-ilva");
  const kaart = inhoud.ontwikkelingskaarten.get("OK-propagandist-ilva")!;
  const echt = { ...kaart };
  try {
    // Alsof deze tekst in data/ is veranderd.
    Object.assign(kaart, { effecttekst: "Iets nieuws.", opbrengst: null });
    assert.match(redenVan(s, { soort: "koop-kaart", kaart: kaart.id })!, /effect/);
    assert.equal(redenVan(s, { soort: "koop-af", kaart: kaart.id }), null);
  } finally {
    Object.assign(kaart, echt);
  }
});

test("§4: tokens naar keuze worden één voor één gevraagd, tot het maximum van een spoor", () => {
  const s = begin();
  legLijn(s, 3, "OK-dr-yuen");
  s.families[ORSINI]!.sporen.T = 9;
  let na = doe(s, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-dr-yuen", betaal: "geld" });
  assert.equal(na.vraag!.speler, ORSINI);
  assert.deepEqual(na.vraag!.opties, ["G", "D", "I"]);
  assert.throws(() => doe(na, { soort: "beeindig-beurt", speler: ORSINI }), /vraag/);
  assert.throws(() => doe(na, { soort: "antwoord", speler: ORSINI, keuze: "T" }), /keuze/);
  na = doe(na, { soort: "antwoord", speler: ORSINI, keuze: "D" }, { soort: "antwoord", speler: ORSINI, keuze: "G" });
  assert.deepEqual(na.families[ORSINI]!.sporen, { G: 1, T: 9, D: 2, I: 0 });
  assert.equal(na.beurt!.speler, ORSINI);
});

test("§8 links: 7, 4 en 2 geld voor 4, 2 en 1 VP, 2 geld per vakje naar de pot, alles op de barometer, 1 legitimiteit", () => {
  let s = begin();
  s = doe(s, { soort: "missie-links", speler: ORSINI });
  assert.deepEqual([s.families[ORSINI]!.geld, s.pot, s.missie.barometer, s.families[ORSINI]!.legitimiteit], [15, 2, 7, 1]);
  s = doe(pas(s).staat, { soort: "missie-links", speler: HALDEN });
  s = doe(pas(s).staat, { soort: "missie-links", speler: LINDQVIST });
  assert.deepEqual([s.families[HALDEN]!.geld, s.families[LINDQVIST]!.geld, s.pot, s.missie.barometer], [14, 16, 6, 13]);
  assert.equal(s.families[ORSINI]!.vp, 0);
  assert.match(redenVan(pas(s).staat, { soort: "missie-links" })!, /vakjes/);
});

test("§8 rechts: van een versneller gaat 2 geld naar de pot en alles op de barometer; hij geeft geen legitimiteit", () => {
  const s = begin();
  s.missie.id = "MI-het-ganymedes-akkoord";
  const na = doe(s, { soort: "missie-rechts", speler: ORSINI, versneller: 0 });
  const f = na.families[ORSINI]!;
  assert.deepEqual([f.geld, f.materialen, f.legitimiteit, na.pot, na.missie.barometer], [18, 5, 0, 2, 4]);
});

test("§9 Publieke Werken: 1 P voor 1 VP, 1 materiaal en 3 minder onderhoud", () => {
  const na = doe(begin(), { soort: "publieke-werken", speler: ORSINI });
  const f = na.families[ORSINI]!;
  assert.deepEqual([f.P, f.vasteP, f.vp, f.materialen, na.onderhoudsverlaging], [1, 2, 1, 3, 3]);
});

test("§12 ruilen: koersen, hooguit 3 conversies en 1 ruilactie per biedfase", () => {
  let s = begin();
  s.pot = 10;
  Object.assign(s.families[ORSINI]!, { invloed: 1, gebruikt: ["familiebord"] });
  s = doe(s, { soort: "ruil", speler: ORSINI, conversies: ["materiaal-verkopen", "materiaal-kopen", "invloed-voor-geld"] });
  const f = s.families[ORSINI]!;
  assert.deepEqual([f.geld, f.materialen, f.invloed, s.pot], [22 + 2 - 3 + 2, 2, 0, 10 - 2 + 3 - 2]);
  for (let i = 0; i < 4; i++) s = volgendeBeurt(s);
  assert.match(redenVan(s, { soort: "ruil" })!, /één keer per biedfase/);
  assert.throws(() => doe(begin(), { soort: "ruil", speler: ORSINI, conversies: Array(4).fill("materiaal-kopen") }), /3/);
  assert.throws(() => doe(begin(), { soort: "ruil", speler: ORSINI, conversies: [] }), /1 tot en met 3/);
});

test("§12 ruilen: is de pot bijna leeg, dan krijg je wat er nog in zit en betaal je de volle prijs", () => {
  const s = begin();
  s.pot = 3;
  Object.assign(s.families[ORSINI]!, { geld: 10, materialen: 3 });
  const na = doe(s, { soort: "ruil", speler: ORSINI, conversies: ["materiaal-verkopen", "materiaal-verkopen", "materiaal-verkopen"] });
  assert.deepEqual([na.families[ORSINI]!.geld, na.families[ORSINI]!.materialen, na.pot], [13, 0, 0]);
  s.pot = 0;
  assert.throws(() => doe(s, { soort: "ruil", speler: ORSINI, conversies: ["materiaal-verkopen"] }), /De pot is leeg/);
  const samen = doe(s, { soort: "ruil", speler: ORSINI, conversies: ["materiaal-verkopen", "materiaal-kopen"] });
  assert.deepEqual([samen.families[ORSINI]!.geld, samen.pot], [9, 1], "eerst wat je aan de pot betaalt");
});

test("§13 herstellen: level + 2 aan de pot, geen hoofdactie", () => {
  const s = begin();
  s.tegels.find((t) => t.id === "IN-pompstation-l1")!.actief = false;
  const na = doe(s, { soort: "herstel", speler: ORSINI, tegel: "IN-pompstation-l1" });
  assert.deepEqual([na.families[ORSINI]!.geld, na.pot, na.beurt!.hoofdacties], [19, 3, 1]);
  assert.ok(na.tegels.every((t) => t.actief));
});

test("§8 legitimiteit omzetten: +1 op het I-spoor, vrije handeling", () => {
  const s = begin([LINDQVIST, ORSINI, HALDEN]);
  const na = doe(s, { soort: "legitimiteit-omzetten", speler: LINDQVIST });
  assert.deepEqual([na.families[LINDQVIST]!.legitimiteit, na.families[LINDQVIST]!.sporen.I, na.beurt!.hoofdacties], [0, 1, 1]);
});

const rondeUit = (s: Staat) => {
  const ronde = s.ronde;
  while (s.beurt && s.ronde === ronde) s = beantwoord(pas(s).staat);
  return s;
};

test("§5 einde ronde: eventwaarde naar de pot, kaart op plek 6 valt, lijn weer 6", () => {
  const s = begin();
  s.tijdlijn[0]!.kaart = "EV1-04";
  legLijn(s, 6, "OK-investeerder-solari"); // G achteraan, krijgt 3 geld
  s.families[ORSINI]!.sporen.G = 1;
  s.families[HALDEN]!.sporen.G = 1;
  s.families[LINDQVIST]!.invloed = 9; // Sarra staat even laag
  const na = rondeUit(s);
  assert.equal(na.pot, 4);
  assert.equal(na.tijdlijn.length, 4);
  assert.deepEqual(na.lijn.slice(1), s.lijn.slice(0, 5));
  assert.equal(na.families[LINDQVIST]!.geld, 18 + 3);
  assert.deepEqual(na.families[LINDQVIST]!.bezoek.map((b) => b.kaart), ["OK-investeerder-solari"]);
});

test("§14 verval: vooraan op het spoor, bij gelijke stand de meeste invloed en dan de beurtvolgorde; geven wat je hebt", () => {
  const s = begin();
  legLijn(s, 6, "OK-marktspeculant"); // G vooraan, verlies 3 geld
  s.families[HALDEN]!.sporen.G = 2;
  s.families[SARRA]!.sporen.G = 2;
  s.families[HALDEN]!.geld = s.families[SARRA]!.geld = 1;
  const raakt = (halden: number, sarra: number) => {
    Object.assign(s.families[HALDEN]!, { invloed: halden });
    Object.assign(s.families[SARRA]!, { invloed: sarra });
    s.families[HALDEN]!.sporen.I = s.families[SARRA]!.sporen.I = 0;
    const na = rondeUit(s);
    return [HALDEN, SARRA].filter((id) => na.families[id]!.geld === 0);
  };
  assert.deepEqual([raakt(2, 3), raakt(3, 2), raakt(2, 2)], [[SARRA], [HALDEN], [HALDEN]]);
});

test("§14 Onyx haalt de laatste Politicus of Magnaat van de lijn, zonder verval", () => {
  const s = begin();
  for (const [i, id] of s.lijn.entries()) {
    if (["Politici", "Magnaten"].includes(inhoud.ontwikkelingskaarten.get(id)!.categorie)) {
      const ander = s.ontwikkelstapel.find((k) => inhoud.ontwikkelingskaarten.get(k)!.categorie === "Wetenschappers")!;
      legLijn(s, i + 1, ander);
    }
  }
  legLijn(s, 6, "OK-premiejager-onyx");
  legLijn(s, 1, "OK-marktspeculant");
  legLijn(s, 3, "OK-propagandist-ilva");
  const na = rondeUit(s);
  assert.equal(na.lijn.length, 6);
  assert.ok(na.lijn.includes("OK-marktspeculant"));
  assert.ok(!na.lijn.includes("OK-propagandist-ilva"));
  assert.ok(na.aflegstapel.includes("OK-propagandist-ilva"));
});

test("§14 logé: betaalt vanaf het einde van de volgende ronde, wegsturen kost een hoofdactie", () => {
  let s = begin();
  legLijn(s, 6, "OK-raadsdelegatie"); // G vooraan
  s.families[ORSINI]!.invloed = 9; // iedereen staat gelijk
  legLijn(s, 5, "OK-de-tinkerer");
  legLijn(s, 4, "OK-smokkelaarsloods");
  s = rondeUit(s);
  assert.equal(s.families[ORSINI]!.geld, 22);
  s = rondeUit(s);
  assert.equal(s.families[ORSINI]!.geld, 21);
  s = doe(s, { soort: "loge-wegsturen", speler: ORSINI, kaart: "OK-raadsdelegatie" });
  assert.equal(s.beurt!.hoofdacties, 0);
  assert.equal(rondeUit(s).families[ORSINI]!.geld, 21);
});

test("§7 Corporatiekaart: direct achter het actieve event, 1 VP, effect voor de plaatser", () => {
  const s = begin();
  s.families[ORSINI]!.acties = ["corporatiekaart"];
  s.eventdecks.Corporatie = ["EC-04", "EC-01", "EC-02", "EC-03"];
  let na = doe(s, { soort: "corporatiekaart", speler: ORSINI });
  assert.deepEqual([na.families[ORSINI]!.vp, na.tijdlijn[1]!.kaart, na.tijdlijn.length], [1, "EC-04", 6]);
  assert.deepEqual(na.families[ORSINI]!.acties, []);
  na.lijn[5] = na.lijn[4] = "OK-smokkelaarsloods";
  na = rondeUit(na);
  na.pot = 6;
  na = rondeUit(na);
  assert.equal(na.pot, 2);
  assert.equal(na.families[ORSINI]!.geld, 26);
  assert.equal(na.eventdecks.Corporatie!.at(-1), "EC-04");
});

test("na ronde 5 begint de statusfase", () => {
  assert.equal(naarStatusfase(begin()).fase, "statusfase");
});

/** De beurt van Orsini met De Open Bouwplaats als missie en genoeg voor een tegel van level 1. */
function bouwploeg(aanbod = ["IN-datacentrum-l1", "IN-sensorpost-l1", "IN-wapendepot-l2"]): Staat {
  const s = begin();
  s.missie.id = "MI-de-open-bouwplaats";
  s.aanbod = aanbod;
  return s;
}
const BOUWPLOEG = { soort: "missie-rechts", speler: ORSINI, versneller: 0 } as const;

test("Bijlage B Bouwploeg: koop direct een tegel volgens de gewone regels; hij telt niet mee voor je 2 tegels", () => {
  const s = bouwploeg();
  let na = doe(s, BOUWPLOEG);
  assert.deepEqual([na.vraag!.speler, na.vraag!.opties, na.pot, na.missie.barometer], [ORSINI, ["IN-datacentrum-l1", "IN-sensorpost-l1"], 2, 3]);
  na = doe(na, { soort: "antwoord", speler: ORSINI, keuze: "IN-datacentrum-l1" });
  const [voor, f] = [s.families[ORSINI]!, na.families[ORSINI]!];
  assert.deepEqual([f.geld, f.materialen, f.extraAanschaf], [voor.geld - 3 - 2, voor.materialen - 1, 0]);
  assert.deepEqual(na.tegels.at(-1), { id: "IN-datacentrum-l1", actief: true, nieuw: true, koper: ORSINI });
  assert.deepEqual(na.aanbod, ["IN-sensorpost-l1", "IN-wapendepot-l2"]);
});

test("Bijlage B Bouwploeg: niet zonder tegel die je na de 3 geld kunt betalen, maar wel na 2 tegels", () => {
  assert.match(redenVan(bouwploeg(["IN-wapendepot-l2"]), BOUWPLOEG)!, /tegel/);
  const arm = bouwploeg();
  arm.families[ORSINI]!.geld = 4;
  assert.match(redenVan(arm, BOUWPLOEG)!, /tegel/);
  const klaar = bouwploeg();
  klaar.families[ORSINI]!.extraAanschaf = -2;
  assert.equal(redenVan(klaar, BOUWPLOEG), null);
});
