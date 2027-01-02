import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Munt, Staat } from "../src/staat.ts";
import { begin, beantwoord, HALDEN, inhoud, LINDQVIST, motor, naarStatusfase, ORSINI, SARRA, volgendeBeurt } from "./hulp.ts";

/** Zet de staat vlak voor de statusfase: de laatste beurt van ronde 5, zonder events en met een onschuldige lijn. */
function laatsteBeurt(pas: (s: Staat) => void = () => {}, families?: string[]): Staat {
  let s = begin(families);
  while (s.ronde < 5 || s.beurt!.speler !== s.beurtvolgorde.at(-1)) {
    s = volgendeBeurt(s);
  }
  s.pot = 0;
  s.tijdlijn = [];
  s.lijn[5] = "OK-smokkelaarsloods"; // verval zonder middelen
  for (const f of Object.values(s.families)) Object.assign(f, { geld: 10, materialen: 2, invloed: 0, legitimiteit: 0, bezoek: [] });
  pas(s);
  s.pot += 1; // alsof er een event van 1 geld viel
  return s;
}
const bied = (s: Staat, speler: string, factie: string, ...munten: Munt[]) =>
  s.families[speler]!.biedingen.push(...munten.map((munt) => ({ factie: `FA-${factie}`, munt })));
const antwoord = (s: Staat, keuze: Keuze) => motor.doe(s, { soort: "antwoord", speler: s.vraag!.speler, keuze }).staat;
const tot = (s: Staat, soort: string) => {
  while (s.vraag && s.vraag.soort !== soort) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  return s;
};

test("§7 rangorde: totaalbod, dan I-spoor plus losse invloed, dan beurtvolgorde", () => {
  const s = laatsteBeurt((x) => {
    bied(x, ORSINI, "prospecteerders", 3);
    bied(x, HALDEN, "prospecteerders", 1, 3);
    bied(x, LINDQVIST, "prospecteerders", 3);
    bied(x, SARRA, "prospecteerders", 3);
    x.families[SARRA]!.sporen.I = 1;
    x.families[SARRA]!.invloed = 1;
    x.families[LINDQVIST]!.gebruikt = ["familiebord"];
  });
  const na = naarStatusfase(s);
  assert.deepEqual(na.rangorde["FA-prospecteerders"], [HALDEN, SARRA, ORSINI]);
});

test("§7: een 2e plaats met minder dan 3 geld wordt een 3e plaats; de volgende krijgt niets", () => {
  const na = naarStatusfase(laatsteBeurt((x) => {
    bied(x, ORSINI, "corporatie", 5);
    bied(x, HALDEN, "corporatie", 1, 1);
    bied(x, LINDQVIST, "corporatie", 1);
  }));
  assert.deepEqual(na.rangorde["FA-corporatie"], [ORSINI, null, HALDEN]);
});

test("§7 Corporatie: 1e krijgt alles, 2e kiest één onderdeel", () => {
  let na = naarStatusfase(laatsteBeurt((x) => {
    bied(x, ORSINI, "corporatie", 5);
    bied(x, HALDEN, "corporatie", 3);
  }));
  const eerste = na.families[ORSINI]!;
  assert.deepEqual([eerste.geld, eerste.invloed, eerste.sporen.G], [14, 2, 1]);
  assert.deepEqual(eerste.acties, ["corporatiekaart"]);
  assert.deepEqual(eerste.abilities, ["FA-corporatie"]);
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler, na.vraag!.opties.length], ["factiekeuze", HALDEN, 4]);
  na = antwoord(na, "indirect");
  assert.equal(na.families[HALDEN]!.sporen.G, 1);
  assert.deepEqual(na.families[HALDEN]!.abilities, []);
});

test("§7 Kolonistenraad: 1e geen losse invloed; Vrienden in de Vakbond kost 3 invloed en P komt na de reset", () => {
  let na = naarStatusfase(laatsteBeurt((x) => {
    bied(x, ORSINI, "kolonistenraad", 5);
    bied(x, HALDEN, "kolonistenraad", 3);
    x.families[HALDEN]!.invloed = 3;
    x.pot = 50;
  }));
  assert.deepEqual([na.families[ORSINI]!.invloed, na.families[ORSINI]!.vpPolitiek], [0, 2]);
  na = antwoord(na, "vakbond");
  assert.deepEqual([na.families[HALDEN]!.invloed, na.families[HALDEN]!.P], [0, 2]);
  na = tot(na, "beurtvolgorde");
  assert.deepEqual([na.families[ORSINI]!.P, na.families[HALDEN]!.P, na.families[LINDQVIST]!.P], [3, 3, 2]);
});

test("§7 Vakbond is geen optie zonder 3 losse invloed", () => {
  const na = naarStatusfase(laatsteBeurt((x) => {
    bied(x, ORSINI, "kolonistenraad", 5);
    bied(x, HALDEN, "kolonistenraad", 3);
    x.pot = 50;
  }));
  assert.equal(na.families[HALDEN]!.sporen.I, 1);
});

test("§7 Gilde: de 1e plaats kiest 3 van de 4 acties", () => {
  const na = naarStatusfase(laatsteBeurt((x) => bied(x, ORSINI, "technisch-gilde", 1)));
  assert.equal(na.vraag!.opties.length, 4);
  const keuze = na.vraag!.opties[0] as string;
  assert.equal(antwoord(na, keuze).families[ORSINI]!.acties.length, 3);
});

test("§15 inkomen volgens de tabel van het G-spoor", () => {
  const na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.families[ORSINI]!.sporen.G = 5;
    x.families[HALDEN]!.sporen.G = 9;
    x.pot = 50;
  })), "aanschaf");
  assert.deepEqual([na.families[ORSINI]!.geld, na.families[HALDEN]!.geld, na.families[SARRA]!.geld], [19, 28, 10]);
});

test("§13 geen tekort: 5 + vaste P + levels wordt betaald, verlaging telt mee", () => {
  const na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 20;
    x.onderhoudsverlaging = 3;
  })), "aanschaf");
  assert.equal(na.pot, 21 - (5 + 8 + 3 - 3));
});

test("§13 tekort: hoogste bijdrage, Gilde en I-spoor wijzen om beurten aan; beschermen kost level + 1", () => {
  let na = naarStatusfase(laatsteBeurt((x) => {
    x.tegels.push({ id: "IN-wapendepot-l2", actief: true }, { id: "IN-datacentrum-l1", actief: true });
    x.tegels.push({ id: "IN-sensorpost-l1", actief: true });
    x.pot = 14; // verschuldigd 5+8+7 = 20, beschikbaar 15, tekort 5
    x.missie.links = [SARRA];
    x.families[SARRA]!.bijdrage = 12;
    bied(x, HALDEN, "technisch-gilde", 1);
    x.families[ORSINI]!.sporen.I = 4;
  }));
  na = tot(na, "aanwijzen");
  assert.equal(na.vraag!.speler, SARRA);
  na = antwoord(na, "IN-wapendepot-l2");
  assert.equal(na.vraag!.speler, HALDEN);
  na = antwoord(na, "IN-datacentrum-l1");
  assert.equal(na.vraag!.speler, ORSINI);
  na = antwoord(na, "IN-sensorpost-l1");
  // Alleen de Engineering Bay is nog over en loopt dus vanzelf onder.
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler, na.pot], ["beschermen", ORSINI, 0]);
  const gilde = na.families[HALDEN]!.geld;
  na = antwoord(na, "IN-wapendepot-l2");
  assert.equal(na.families[ORSINI]!.geld, 10 - 3);
  assert.deepEqual([na.families[HALDEN]!.geld, na.pot], [gilde, 1], "de 1 geld gaat naar de pot");
  na = tot(na, "aanschaf");
  assert.deepEqual(na.tegels.filter((t) => !t.actief).map((t) => t.id).sort(), ["IN-datacentrum-l1", "IN-engineering-bay-l1", "IN-sensorpost-l1"]);
});

test("§13 aanwijzen: niet hoger dan het resterende tekort, anders het laagste level", () => {
  const na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.tegels = [{ id: "IN-wapendepot-l2", actief: true }, { id: "IN-hooggerechtshof-l3", actief: true }];
    x.pot = 16; // verschuldigd 18, beschikbaar 17, tekort 1
  })), "beschermen");
  assert.deepEqual(na.vraag!.opties, ["pas", "IN-wapendepot-l2"]);
});

/** Zes geld tekort: verschuldigd 5 + 8 + 3, beschikbaar 10. */
const grootTekort = (pas: (x: Staat) => void = () => {}) => naarStatusfase(laatsteBeurt((x) => { x.pot = 9; pas(x); }));
const onderWater = (s: Staat) => Object.values(s.families).filter((f) => f.ondergelopen).map((f) => f.id);

test("§13 het Pompstation en de Scheepswerf lopen nooit onder; wat dan nog ontbreekt, vervalt", () => {
  const na = tot(grootTekort(), "aanschaf");
  assert.deepEqual(na.tegels.filter((t) => !t.actief).map((t) => t.id), ["IN-engineering-bay-l1"]);
});

test("§13 vanaf 6 tekort loopt het huis met de minste legitimiteit onder; bij 5 niet", () => {
  const tokens = (x: Staat) => { for (const id of [ORSINI, LINDQVIST, SARRA]) x.families[id]!.legitimiteit = 1; };
  assert.deepEqual(onderWater(tot(grootTekort(tokens), "aanschaf")), [HALDEN]);
  assert.deepEqual(onderWater(tot(grootTekort((x) => { tokens(x); x.pot = 10; }), "aanschaf")), []);
});

test("§13 gelijke legitimiteit: de winnaar van het Technisch Gilde kiest, en anders telt de meeste invloed", () => {
  const gelijk = (x: Staat) => { x.families[SARRA]!.legitimiteit = 1; x.families[LINDQVIST]!.invloed = 3; };
  const gilde = tot(grootTekort((x) => { gelijk(x); bied(x, ORSINI, "technisch-gilde", 1); }), "huis-onder");
  assert.equal(gilde.vraag!.speler, ORSINI);
  assert.deepEqual([...gilde.vraag!.opties].sort(), [ORSINI, HALDEN, LINDQVIST].sort());
  assert.deepEqual(onderWater(antwoord(gilde, HALDEN)), [HALDEN]);
  assert.deepEqual(onderWater(tot(grootTekort(gelijk), "aanschaf")), [LINDQVIST]);
});

test("§13 een huis dat al onder water staat, telt niet mee; het koopt in stap 7a niets", () => {
  const na = tot(grootTekort((x) => {
    x.families[ORSINI]!.ondergelopen = true;
    for (const id of [LINDQVIST, SARRA]) x.families[id]!.legitimiteit = 1;
  }), "aanschaf");
  assert.deepEqual(onderWater(na).sort(), [ORSINI, HALDEN].sort());
  assert.equal(na.vraag!.speler, LINDQVIST);
});

test("§13 beschermen gaat om en om: wie eerst past, mag later toch nog", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.tegels.push({ id: "IN-datacentrum-l1", actief: true }, { id: "IN-wapendepot-l2", actief: true });
    x.pot = 14; // verschuldigd 19, beschikbaar 15, tekort 4
  })), "beschermen");
  assert.equal(na.vraag!.speler, ORSINI);
  na = antwoord(na, "pas");
  assert.equal(na.vraag!.speler, HALDEN);
  na = antwoord(na, "IN-wapendepot-l2");
  na = antwoord(antwoord(na, "pas"), "pas");
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler], ["beschermen", ORSINI]);
});

test("§13 overschot: de pot herstelt voor level + 2, tegels kosten dan geen onderhoud", () => {
  const na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.tegels[0]!.actief = false;
    x.pot = 5 + 8 + 2 + 3 - 1;
  })), "aanschaf");
  assert.deepEqual([na.pot, na.tegels.every((t) => t.actief)], [0, true]);
});

test("§5 stap 7a: voorwaarde, prijs, tokens tellen direct en hooguit 2 tegels per familie", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 50;
    x.aanbod = ["IN-datacentrum-l1", "IN-sensorpost-l1", "IN-raffinaderij-l2", "IN-mediastation-l1"];
    Object.assign(x.families[ORSINI]!, { geld: 20, materialen: 9 });
  })), "aanschaf");
  assert.equal(na.vraag!.speler, ORSINI);
  assert.deepEqual(na.vraag!.opties, ["pas", "IN-datacentrum-l1", "IN-sensorpost-l1", "IN-mediastation-l1"]);
  na = antwoord(na, "IN-datacentrum-l1");
  assert.deepEqual([na.families[ORSINI]!.geld, na.families[ORSINI]!.materialen, na.families[ORSINI]!.sporen.T], [18, 8, 2]);
  assert.equal(na.vraag!.speler, HALDEN);
  for (let i = 0; i < 3; i++) na = antwoord(na, "pas");
  na = antwoord(na, "IN-sensorpost-l1");
  // Orsini heeft er nu 2 en wordt niet meer gevraagd; de anderen mogen nog.
  const gevraagd = new Set<string>();
  while (na.vraag?.soort === "aanschaf") {
    gevraagd.add(na.vraag.speler);
    na = antwoord(na, "pas");
  }
  assert.deepEqual([...gevraagd], [HALDEN, LINDQVIST, SARRA]);
  assert.equal(na.tegels.length, 5);
});

const GILDE = "technisch-gilde";
/** Na stap 7a, met zoveel geld in de pot. */
function potbouw([pot, materialen]: [number, number], aanbod: string[], pas: (s: Staat) => void = (s) => bied(s, HALDEN, GILDE, 5)): Staat {
  let s = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 100;
    x.aanbod = aanbod;
    pas(x);
  })), "aanschaf");
  s.pot = pot;
  s.potMaterialen = materialen;
  while (s.vraag?.soort === "aanschaf") s = antwoord(s, "pas");
  return s;
}

test("§9 stap 7b: de winnaar van het Technisch Gilde bouwt met de pot, 2 geld + 1 materiaal per level; niemand krijgt de tokens", () => {
  let s = potbouw([7, 4], ["IN-datacentrum-l1", "IN-sensorpost-l1", "IN-mediastation-l1", "IN-constructiewerf-l1"]);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["pot-bouwt", HALDEN]);
  const { geld, materialen, sporen } = s.families[HALDEN]!;
  for (const [tegel, pot, mat] of [["IN-datacentrum-l1", 5, 3], ["IN-sensorpost-l1", 3, 2], ["IN-mediastation-l1", 1, 1]] as const) {
    s = antwoord(s, tegel);
    assert.deepEqual([s.pot, s.potMaterialen], [pot, mat]);
    assert.ok(s.tegels.some((t) => t.id === tegel && t.actief) && !s.aanbod.includes(tegel));
  }
  assert.notEqual(s.vraag?.soort, "pot-bouwt", "met 1 geld kan de pot niets meer betalen; drie tegels mag wel");
  assert.ok(s.families[HALDEN]!.geld >= geld && s.families[HALDEN]!.materialen >= materialen, "de familie betaalt zelf niets");
  assert.deepEqual(s.families[HALDEN]!.sporen, sporen);
});

test("§9 stap 7b: één familie die aan de voorwaarde voldoet is genoeg, en de pot moet het level kunnen betalen", () => {
  const aanbod = ["IN-raffinaderij-l2", "IN-datacentrum-l1"];
  const met = (T: number) => (s: Staat) => { bied(s, HALDEN, GILDE, 5); s.families[SARRA]!.sporen.T = T; };
  assert.deepEqual(potbouw([4, 2], aanbod, met(3)).vraag!.opties, ["pas", ...aanbod]);
  assert.deepEqual(potbouw([4, 2], aanbod, met(1)).vraag!.opties, ["pas", "IN-datacentrum-l1"]);
  assert.deepEqual(potbouw([3, 2], aanbod, met(3)).vraag!.opties, ["pas", "IN-datacentrum-l1"]);
  assert.deepEqual(potbouw([40, 1], aanbod, met(3)).vraag!.opties, ["pas", "IN-datacentrum-l1"], "te weinig materialen voor level 2");
  assert.notEqual(potbouw([40, 0], aanbod, met(3)).vraag?.soort, "pot-bouwt", "zonder materialen bouwt de pot niet");
});

test("§9 stap 7b: de winnaar mag stoppen, en zonder winnaar bouwt de pot niet", () => {
  const s = antwoord(potbouw([40, 5], ["IN-datacentrum-l1"]), "pas");
  assert.deepEqual([s.pot >= 40, s.aanbod], [true, ["IN-datacentrum-l1"]]);
  assert.notEqual(s.vraag?.soort, "pot-bouwt");
  assert.notEqual(potbouw([40, 5], ["IN-datacentrum-l1"], () => {}).vraag?.soort, "pot-bouwt");
});

test("§8 uitkering: 4/2/1 VP, en +1 per vakje als de barometer de drempel haalt", () => {
  const maak = (barometer: number) => tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 50;
    Object.assign(x.missie, { links: [SARRA, ORSINI], barometer });
  })), "beurtvolgorde");
  const zonder = maak(12);
  assert.deepEqual([zonder.families[SARRA]!.vp, zonder.families[ORSINI]!.vp], [4, 2]);
  const met = maak(13);
  assert.deepEqual([met.families[SARRA]!.vp, met.families[ORSINI]!.vp], [5, 3]);
});

test("§5 stap 9: P terug naar vast, 2 invloedskaarten met handlimiet 5, nieuwe missie en tijdlijn", () => {
  const na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 50;
    x.families[ORSINI]!.P = 4;
    x.families[HALDEN]!.P = 0;
    x.families[HALDEN]!.invloedskaarten = x.invloedstapel.splice(0, 5);
    x.families[ORSINI]!.kaarten = ["OK-dr-yuen"];
    x.families[ORSINI]!.bezoek = [
      { kaart: "OK-astrofysica-chen", generatie: 1, ronde: 2, loge: false, wacht: false },
      { kaart: "OK-wapensmid", generatie: 1, ronde: 5, loge: false, wacht: false },
    ];
  })), "beurtvolgorde");
  const f = na.families[ORSINI]!;
  assert.deepEqual([na.generatie, f.P, na.families[HALDEN]!.P], [2, 2, 2]);
  // De nieuwe kaarten komen pas als de beurtvolgorde vaststaat.
  assert.deepEqual([f.invloedskaarten.length, na.families[HALDEN]!.invloedskaarten.length], [0, 5]);
  assert.deepEqual(f.kaarten, []);
  assert.ok(na.aflegstapel.includes("OK-dr-yuen") && na.aflegstapel.includes("OK-astrofysica-chen"));
  assert.ok(f.bezoek.some((b) => b.kaart === "OK-wapensmid"));
  assert.deepEqual([na.missie.links, na.missie.barometer, na.onderhoudsverlaging, f.ruilacties], [[], 0, 0, 0]);
  const decks = na.tijdlijn.map((e) => inhoud.events.get(e.kaart)!.deck).sort();
  assert.deepEqual(decks, ["Fase I", "Fase I", "Fase I", "Fase II", "Fase II"]);
});

test("§5 stap 9: eerst de beurtvolgorde, daarna 2 invloedskaarten en de handlimiet in die volgorde", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 50;
    x.families[HALDEN]!.invloedskaarten = x.invloedstapel.splice(0, 5);
  })), "beurtvolgorde");
  while (na.vraag?.soort === "beurtvolgorde") na = antwoord(na, { plek: 1 });
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler, na.fase], ["handlimiet", HALDEN, "voorbereiding"]);
  assert.deepEqual([na.families[ORSINI]!, na.families[HALDEN]!].map((f) => f.invloedskaarten.length), [2, 7]);
  while (na.vraag?.soort === "handlimiet") na = antwoord(na, na.vraag.opties[0]!);
  assert.deepEqual([na.families[HALDEN]!.invloedskaarten.length, na.fase, na.ronde], [5, "biedfase", 1]);
});

test("§5 beurtvolgorde: minste invloed kiest eerst; een bezette plek schuift door", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 50;
    x.families[ORSINI]!.sporen.I = 3;
    x.families[HALDEN]!.sporen.I = 1;
  })), "beurtvolgorde");
  // Gelijke stand Lindqvist en Sarra (0): wie hoger stond, wint en kiest dus later.
  assert.equal(na.vraag!.speler, SARRA);
  na = antwoord(na, { plek: 1 });
  assert.equal(na.vraag!.speler, LINDQVIST);
  na = antwoord(na, { plek: 1 }); // Sarra naar 2
  assert.equal(na.vraag!.speler, HALDEN);
  na = antwoord(na, { plek: 1 }); // Lindqvist naar 2, Sarra naar 3
  assert.equal(na.vraag!.speler, ORSINI);
  na = antwoord(na, { plek: 2 }); // Lindqvist naar 3, Sarra naar 4
  assert.deepEqual(na.beurtvolgorde, [HALDEN, ORSINI, LINDQVIST, SARRA]);
  assert.deepEqual([na.fase, na.ronde, na.beurt!.speler], ["biedfase", 1, HALDEN]);
});

test("§5 beurtvolgorde: zijn beide kanten even ver, dan kiest de plaatser de richting", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => { x.pot = 50; })), "beurtvolgorde");
  na = antwoord(na, { plek: 2 });
  assert.deepEqual(na.vraag!.opties, [
    { plek: 1 }, { plek: 2, richting: "naar voren" }, { plek: 2, richting: "naar achteren" }, { plek: 3 }, { plek: 4 },
  ]);
});

test("§2 eindtelling na generatie 6: spoor-VP, en 1 VP voor een gewonnen Actie met een VP-haak", () => {
  const s = laatsteBeurt((x) => {
    x.generatie = 6;
    x.pot = 60;
    bied(x, SARRA, "corporatie", 1);
    x.families[ORSINI]!.sporen = { G: 5, T: 9, D: 8, I: 3 }; // 1 + 4 + 3 + 0
    x.families[HALDEN]!.vp = 8;
  });
  const na = beantwoord(naarStatusfase(s), (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.equal(na.fase, "einde");
  assert.equal(na.families[SARRA]!.vp, 1);
  assert.deepEqual(na.uitslag!.stand.map((r) => [r.speler, r.vp, r.spoorVp]), [
    [ORSINI, 8, 8], // gelijk met Halden, meer spoor-VP
    [HALDEN, 8, 0],
    [SARRA, 1, 0],
    [LINDQVIST, 0, 0],
  ]);
});

const pasOveral = (s: Staat): Staat => {
  while (s.vraag && s.fase !== "einde" && s.vraag.soort !== "vuist") s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  return s;
};
const race = (generatie: number, vp: number, pas: (s: Staat) => void = () => {}) =>
  pasOveral(naarStatusfase(laatsteBeurt((x) => { x.generatie = generatie; x.pot = 80; x.families[HALDEN]!.vp = vp; pas(x); })));

test("§2 race tot 40: het spel eindigt na de generatie waarin iemand 40 VP haalt, op zijn vroegst na generatie 4", () => {
  assert.equal(race(3, 45).generatie, 4, "in generatie 3 telt de grens nog niet");
  assert.equal(race(4, 45).fase, "einde");
  assert.equal(race(4, 39).generatie, 5);
  assert.equal(race(5, 39).generatie, 6);
  assert.equal(race(5, 40).fase, "einde");
  assert.equal(race(6, 0).fase, "einde");
});

test("§2 race tot 40: spoor-VP tellen niet mee voor de grens", () => {
  assert.equal(race(4, 30, (x) => { x.families[HALDEN]!.sporen = { G: 9, T: 9, D: 10, I: 10 }; }).generatie, 5);
});

test("§2, §7 wie pas bij de missie 40 haalt, eindigt het spel ook; een gewonnen Actie geeft dan alsnog haar VP", () => {
  const na = race(4, 39, (x) => {
    bied(x, SARRA, "corporatie", 1);
    x.missie = { id: "MI-het-congres-van-europa", links: [HALDEN], barometer: 0 };
  });
  assert.equal(na.fase, "einde");
  assert.equal(na.families[SARRA]!.vp, 1);
});

test("§9 punten op tegels: 2 VP op level 3 en 3 VP op level 4 voor de koper, niets als de pot bouwt", () => {
  const koop = (tegel: string) => {
    let s = tot(naarStatusfase(laatsteBeurt((x) => {
      Object.assign(x, { generatie: 2, pot: 60, aanbod: [tegel] });
      Object.assign(x.families[ORSINI]!, { geld: 40, materialen: 9, sporen: { G: 9, T: 9, D: 9, I: 9 } });
    })), "aanschaf");
    while (s.vraag!.speler !== ORSINI) s = antwoord(s, "pas");
    return antwoord(s, tegel).families[ORSINI]!.vp;
  };
  assert.deepEqual(["IN-datacentrum-l1", "IN-wapenarsenaal-l3", "IN-commandocentrum-l4"].map(koop), [0, 2, 3]);
  let s = tot(naarStatusfase(laatsteBeurt((x) => {
    Object.assign(x, { generatie: 2, pot: 80, aanbod: ["IN-wapenarsenaal-l3"] });
    bied(x, HALDEN, "technisch-gilde", 1);
    Object.assign(x.families[ORSINI]!, { geld: 0, sporen: { G: 0, T: 9, D: 9, I: 0 } });
  })), "pot-bouwt");
  s = antwoord(s, "IN-wapenarsenaal-l3");
  assert.ok(s.tegels.some((t) => t.id === "IN-wapenarsenaal-l3"));
  assert.equal(s.families[HALDEN]!.vp, 0);
});

test("§2 gelijkspel: eerst onderdelen van het generatieschip, dan alle sporen samen, dan samen winnen", () => {
  const einde = (pas: (s: Staat) => void) => race(6, 1, (x) => {
    x.families[SARRA]!.vp = 1;
    pas(x);
  }).uitslag!;
  const [deel] = [...inhoud.generatieschip.keys()];
  const samen = einde(() => {});
  assert.deepEqual([...samen.winnaars].sort(), [HALDEN, SARRA].sort());
  const metStappen = (x: Staat) => void (x.families[SARRA]!.sporen = { G: 3, T: 0, D: 2, I: 0 });
  assert.deepEqual(einde(metStappen).winnaars, [SARRA], "de meeste stappen samen, ook zonder spoor-VP");
  const metDeel = einde((x) => {
    metStappen(x);
    x.generatieschip = [{ deel: deel!, familie: HALDEN }];
  });
  assert.deepEqual(metDeel.winnaars, [HALDEN], "een onderdeel gaat voor de sporen");
  assert.deepEqual(metDeel.stand.slice(0, 2).map((r) => [r.speler, r.delen, r.stappen]), [[HALDEN, 1, 2], [SARRA, 0, 5]]);
});

test("§13 beschermen: beschermt de winnaar van het Gilde zelf, dan gaat zijn extra geld naar de pot", () => {
  let na = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 14; // verschuldigd 16, beschikbaar 15, tekort 1
    bied(x, ORSINI, "technisch-gilde", 1);
  })), "beschermen");
  assert.equal(na.vraag!.speler, ORSINI);
  na = tot(antwoord(na, na.vraag!.opties[1]!), "aanschaf");
  assert.deepEqual([na.families[ORSINI]!.geld, na.pot], [10 - 2, 1]);
  assert.ok(na.tegels.every((t) => t.actief));
});

test("§14 tijdlijn: elke generatie de bovenste vijf van de ene stapel, met de laagste fase bovenop", () => {
  const fase = (kaart: string) => inhoud.events.get(kaart)!.deck.replace("Fase ", "");
  const begin = laatsteBeurt();
  const stapel = begin.eventdecks.Gebeurtenissen!;
  // De vijf van generatie 1 liggen al op de tijdlijn; onderop liggen de vier die overblijven.
  assert.deepEqual([0, 5, 10, 15, 20].map((i) => stapel.slice(i, i + 5).map(fase).join()), ["I,I,I,II,II", "I,II,II,II,III", "II,II,II,III,III", "II,III,III,III,III", "II,II,III,III,III"]);
  assert.deepEqual(stapel.slice(25).map(fase).sort(), ["I", "I", "I", "II"]);
  const na = tot(naarStatusfase(laatsteBeurt((x) => { x.pot = 60; })), "beurtvolgorde");
  assert.deepEqual(na.tijdlijn.map((e) => e.kaart).sort(), stapel.slice(0, 5).sort());
  assert.deepEqual(na.eventdecks.Gebeurtenissen, stapel.slice(5));
});

test("§5 beurtvolgorde: losse invloed gesloten, plus het I-spoor; bij gelijke stand kiest het hoogste spoor later", () => {
  let s = tot(naarStatusfase(laatsteBeurt((x) => {
    x.families[ORSINI]!.sporen.I = 3;
    x.families[ORSINI]!.invloed = 0;
    Object.assign(x.families[HALDEN]!, { invloed: 3 });
    x.families[HALDEN]!.sporen.I = 0;
    Object.assign(x.families[SARRA]!, { invloed: 2 });
    x.families[SARRA]!.sporen.I = 3;
  })), "vuist");
  const los = s.families[SARRA]!.invloed;
  while (s.vraag!.soort === "vuist") {
    const { speler } = s.vraag!;
    assert.notEqual(speler, ORSINI, "zonder losse invloed valt er niets te kiezen");
    const ander = speler === HALDEN ? SARRA : HALDEN;
    assert.deepEqual(motor.zicht(s, ander).vraag!.opties, []);
    assert.equal(s.families[SARRA]!.invloed, los, "pas betalen als alles open gaat");
    s = antwoord(s, { invloed: speler === HALDEN ? 3 : 2 });
  }
  // Lindqvist 0, Halden 0 + 3, Orsini 3 + 0, Sarra 3 + 2.
  assert.deepEqual([s.families[HALDEN]!.invloed, s.families[SARRA]!.invloed], [0, los - 2]);
  const kiezers: string[] = [];
  while (s.vraag?.soort === "beurtvolgorde") {
    kiezers.push(s.vraag.speler);
    s = antwoord(s, s.vraag.opties[0]!);
  }
  assert.deepEqual(kiezers, [LINDQVIST, HALDEN, ORSINI, SARRA]);
});

test("§5, §7 beurtvolgorde: met de Corporatie leg je ook geld in, 3 per invloed, gesloten", () => {
  let s = tot(naarStatusfase(laatsteBeurt((x) => {
    for (const y of Object.values(x.families)) Object.assign(y, { invloed: 0 });
    for (const y of Object.values(x.families)) y.sporen.I = 0;
    Object.assign(x.families[HALDEN]!, { geld: 30 });
    x.families[HALDEN]!.biedingen.push({ factie: "FA-corporatie", munt: 5 });
  })), "vuist");
  const { geld, invloed } = s.families[HALDEN]!;
  while (s.vraag?.soort === "vuist") {
    const keuze: Keuze = s.vraag.speler === HALDEN && "metGeld" in (s.vraag.opties[0] as object) ? { metGeld: 3 } : { invloed: 0 };
    if ("metGeld" in (s.vraag.opties[0] as object)) assert.equal(s.vraag.speler, HALDEN);
    s = antwoord(s, keuze);
  }
  assert.deepEqual([geld - s.families[HALDEN]!.geld, s.families[HALDEN]!.invloed], [9, invloed]);
  assert.deepEqual((s.stappen[0] as { wachtend: string[] }).wachtend.at(-1), HALDEN);
});

/** Statusfase met een missie waarvan Sarra het eerste linkervakje vulde. */
const metMissie = (id: string, barometer: number, pas: (s: Staat) => void = () => {}, soort = "missie-tegel") =>
  tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 100;
    x.missie = { id, links: [SARRA, ORSINI], barometer };
    pas(x);
  })), soort);

test("Bijlage B De Open Bouwplaats: de eerste bijdrager legt gratis een P-tegel neer, ook een uit de doos", () => {
  const s = metMissie("MI-de-open-bouwplaats", 13, (x) => Object.assign(x, { generatie: 3, aanbod: [] }));
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["missie-tegel", SARRA]);
  assert.deepEqual(s.vraag!.opties, ["IN-diepteboorstation-l1", "IN-onderhoudscorps-l2", "IN-rekruteringscentrum-l2", "IN-kelpkoepel-l3"]);
  const { geld, sporen } = s.families[SARRA]!;
  const na = antwoord(s, "IN-diepteboorstation-l1");
  assert.ok(na.tegels.some((t) => t.id === "IN-diepteboorstation-l1" && t.actief));
  assert.deepEqual([na.families[SARRA]!.geld, na.families[SARRA]!.sporen], [geld, sporen]);
});

test("Bijlage B De Open Bouwplaats: niets onder de drempel of zonder vrije plek op het level", () => {
  assert.notEqual(metMissie("MI-de-open-bouwplaats", 12).vraag?.soort, "missie-tegel");
  const vol = metMissie("MI-de-open-bouwplaats", 13, (x) => {
    const levelEen = [...inhoud.tegels.values()].filter((t) => t.level === 1 && t.id !== "IN-diepteboorstation-l1").map((t) => t.id);
    x.tegels = [...new Set([...x.tegels.map((t) => t.id), ...levelEen])].slice(0, 8).map((id) => ({ id, actief: true }));
    x.aanbod = [];
  });
  assert.notEqual(vol.vraag?.soort, "missie-tegel");
});

test("§9: op een level zonder vrije plek is geen tegel meer te koop", () => {
  const s = metMissie("MI-het-ganymedes-akkoord", 0, (x) => {
    const levelEen = [...inhoud.tegels.values()].filter((t) => t.level === 1 && t.id !== "IN-datacentrum-l1").map((t) => t.id);
    x.tegels = [...new Set([...x.tegels.map((t) => t.id), ...levelEen])].slice(0, 8).map((id) => ({ id, actief: true }));
    x.aanbod = ["IN-datacentrum-l1", "IN-wapendepot-l2"];
    for (const f of Object.values(x.families)) Object.assign(f, { geld: 40, materialen: 9, sporen: { G: 0, T: 9, D: 9, I: 0 } });
  }, "aanschaf");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["aanschaf", ["pas", "IN-wapendepot-l2"]]);
});

/** Een vol laag 2-deck, ook als het verval er onderweg een kaart uit haalde. */
const laagTwee = (x: Staat) => {
  x.laagdecks["2"] = [...inhoud.hemellichamen.values()].filter((h) => h.laag === 2).map((h) => h.id);
  for (let vak = 3; vak < 9; vak++) x.grid[vak]!.kaart = null;
  x.vloten = [];
};

test("Bijlage B De Nieuwe Vrijhaven: de eerste bijdrager zoekt een Safe Haven en legt haar op een leeg vakje in laag 2", () => {
  let s = metMissie("MI-de-nieuwe-vrijhaven", 13, laagTwee, "missie-haven");
  assert.deepEqual([s.vraag!.speler, [...s.vraag!.opties].sort()], [SARRA, ["S2-01", "S2-02", "S2-03", "S2-04"]]);
  const deck = s.laagdecks["2"].length;
  s = antwoord(s, "S2-03");
  assert.equal(s.laagdecks["2"].length, deck - 1);
  assert.deepEqual(s.vraag!.opties, [3, 4, 5, 6, 7, 8].map((vak) => ({ vak })));
  s = antwoord(s, { vak: 4 });
  while (s.vraag!.soort === "leg-kaart") s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(s.grid[4]!.kaart, "S2-03");
});

test("Bijlage B De Nieuwe Vrijhaven: is laag 2 vol, dan over een hemellichaam zonder vloot of familiefiche", () => {
  let s = metMissie("MI-de-nieuwe-vrijhaven", 13, (x) => {
    laagTwee(x);
    const lichamen = x.laagdecks["2"].filter((k) => inhoud.hemellichamen.get(k)!.soort === "hemellichaam").slice(0, 6);
    x.laagdecks["2"] = x.laagdecks["2"].filter((k) => !lichamen.includes(k));
    lichamen.forEach((k, i) => (x.grid[3 + i]!.kaart = k));
    for (const vak of [3, 4, 5, 6]) x.grid[vak]!.bezetter = HALDEN;
  }, "missie-haven");
  const oud = s.grid[8]!.kaart!;
  s = antwoord(s, "S2-01");
  assert.deepEqual(s.vraag!.opties, [{ vak: 7 }, { vak: 8 }]);
  s = antwoord(s, { vak: 8 });
  assert.ok(s.hemelWeg.includes(oud));
});

test("Bijlage B Bouwploeg: de tegel kost deze generatie nog geen onderhoud", () => {
  const pot = (nieuw: boolean) => tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 60;
    x.tegels.push({ id: "IN-datacentrum-l1", actief: true, ...(nieuw ? { nieuw: true as const } : {}) });
  })), "aanschaf").pot;
  assert.equal(pot(true), pot(false) + 1);
  const later = tot(naarStatusfase(laatsteBeurt((x) => {
    x.pot = 60;
    x.tegels.push({ id: "IN-datacentrum-l1", actief: true, nieuw: true });
  })), "vuist");
  assert.deepEqual(later.tegels.at(-1), { id: "IN-datacentrum-l1", actief: true });
});
