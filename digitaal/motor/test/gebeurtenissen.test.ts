import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Staat } from "../src/staat.ts";
import { eventeffect } from "../src/gebeurtenissen.ts";
import { antwoord, begin, doe, HALDEN, inhoud, leg, LINDQVIST, motor, naarStatusfase, ORSINI, pas, reden, SARRA, volgendeBeurt } from "./hulp.ts";

const RIJ = [ORSINI, HALDEN, LINDQVIST, SARRA];

/** Laat dit event vallen aan het einde van de ronde, met een lijn die niets doet; stopt bij de eerste vraag of de volgende beurt. */
function valt(kaart: string, pasAan: (s: Staat) => void = () => {}): Staat {
  const s = begin();
  s.stappen = s.stappen.filter((x) => x.doe !== "beurt");
  s.tijdlijn = [{ kaart, plaatser: null }];
  s.lijn[5] = "OK-smokkelaarsloods";
  for (const f of Object.values(s.families)) Object.assign(f, { geld: 20, materialen: 3, invloed: 0, bonussen: [] });
  s.vloten = [];
  pasAan(s);
  return pas(s).staat;
}
const van = (s: Staat, wat: "geld" | "materialen" | "invloed" | "P") => RIJ.map((id) => s.families[id]![wat]);
const alle = (s: Staat, keuze: (s: Staat) => Keuze): Staat => {
  const { soort } = s.vraag!;
  while (s.vraag?.soort === soort) s = antwoord(s, keuze(s));
  return s;
};
const schip = (id: string, waarden = [2, 2]) => ({ id, aanval: waarden[0]!, verdediging: waarden[1]!, schade: 0, fiche: null, drone: false });
const legVloot = (s: Staat, id: string, eigenaar: string | null, vak: number, ...schepen: ReturnType<typeof schip>[]) =>
  s.vloten.push({ id, eigenaar, vak, tot: null, extra: false, schepen });

test("§14: de motor kent alle eventteksten", () => {
  const open = [...inhoud.events.values()].filter((e) => e.effecttekst && !eventeffect(e.effecttekst)).map((e) => e.naam);
  assert.deepEqual(open, []);
});

test("§14 De IJzeren Meteoriet, De Diepzeekoorts en De Aarde Eist Haar Deel: elke familie, geld naar de bank", () => {
  assert.deepEqual(van(valt("EV1-05"), "materialen"), [4, 4, 4, 4]);
  let s = valt("EV1-07", (x) => {
    x.families[HALDEN]!.P = 0;
    x.families[SARRA]!.geld = 3;
  });
  assert.deepEqual([van(s, "geld"), s.pot], [[16, 20, 16, 0], 1]);
  s = valt("EV2-07", (x) => (x.families[HALDEN]!.sporen.G = 5));
  assert.equal(s.families[HALDEN]!.geld, 15);
});

test("§14 De Lange Verduistering: 4 geld of 2 materialen; alleen wat je helemaal kunt betalen, anders zo ver mogelijk", () => {
  let s = valt("EV1-03", (x) => {
    x.families[HALDEN]!.geld = 3;
    Object.assign(x.families[LINDQVIST]!, { geld: 3, materialen: 1 });
  });
  assert.deepEqual(s.vraag!.opties, ["4 geld", "2 materialen"]);
  s = antwoord(s, "4 geld");
  // Halden kan alleen de materialen betalen en krijgt dus geen vraag.
  assert.equal(s.vraag!.speler, LINDQVIST);
  s = antwoord(s, "4 geld");
  assert.deepEqual([van(s, "geld").slice(0, 3), van(s, "materialen").slice(0, 3)], [[16, 3, 0], [3, 1, 1]]);
});

test("§14 Het Eerste Konvooi: 1 geld goedkoper, materiaal gewoon, in de Dokring en binnen de vlootlimiet", () => {
  const val = (D: number) => valt("EV1-01", (x) => {
    legVloot(x, "V90", HALDEN, 4, schip("S90"));
    x.families[ORSINI]!.sporen.D = D;
  });
  assert.equal(val(2).vraag!.opties.length, 1 + 2 * 3, "een elite vraagt D 3");
  let s = val(3);
  assert.equal(s.vraag!.opties.length, 1 + 3 * 3);
  s = antwoord(s, { schip: "2-3", vloot: "nieuw", vak: 1 });
  assert.deepEqual([s.families[ORSINI]!.geld, s.families[ORSINI]!.materialen], [17, 2]);
  assert.deepEqual(s.vloten.filter((v) => v.eigenaar === ORSINI).map((v) => [v.vak, v.schepen.length]), [[1, 1]]);
  // Halden zit aan de vlootlimiet zonder vloot in de Dokring.
  assert.equal(s.vraag!.speler, LINDQVIST);
});

test("§14 De Grote Zonnevlam: de volgende ronde heeft niemand een gridactie, daarna wel weer", () => {
  let s = valt("EV1-12");
  while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  for (const ronde of [2, 3]) {
    for (let i = 0; i < 4; i++) {
      assert.deepEqual([s.ronde, s.beurt!.gridacties], [ronde, ronde === 2 ? 0 : 1]);
      if (ronde === 2) assert.match(motor.zetten(s).find((z) => z.zet.soort === "scheepswerf")!.reden!, /Zonnevlam/);
      s.tijdlijn = [];
      s.lijn[5] = "OK-smokkelaarsloods";
      s = pas(s).staat;
    }
  }
});

test("§14 De Ark Arriveert: 1 P voor 5 geld; in ronde 5 pas na de reset, in de laatste generatie helemaal niet", () => {
  let s = alle(valt("EV2-03", (x) => (x.families[HALDEN]!.geld = 4)), () => "1 tijdelijke P");
  assert.deepEqual([van(s, "geld"), van(s, "P")], [[15, 4, 15, 15], [3, 2, 3, 3]]);
  s = antwoord(valt("EV2-03", (x) => (x.ronde = 5)), "1 tijdelijke P");
  assert.deepEqual([s.families[ORSINI]!.P, s.families[ORSINI]!.latereP], [2, 1]);
  assert.notEqual(valt("EV2-03", (x) => Object.assign(x, { ronde: 5, generatie: 6 })).vraag?.soort, "ark");
});

test("§14 In de Greep van Jupiter: iedere familie beweegt één vloot gratis", () => {
  let s = valt("EV2-05", (x) => legVloot(x, "V90", HALDEN, 0, schip("S90")));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, ["niet", "V90"]]);
  s = antwoord(s, "V90"); // er is maar één vakje waar ze heen kan
  assert.equal(s.vloten[0]!.vak, 1);
  assert.notEqual(s.vraag?.soort, "jupiter-vloot");
});

test("§14 De Meteorenstorm: 2 schade op elke vloot in laag 2 en 3, ook op piraten, niet in de Dokring", () => {
  let s = valt("EV2-12", (x) => {
    legVloot(x, "V90", ORSINI, 4, schip("S90"), schip("S91", [3, 4]));
    legVloot(x, "V91", HALDEN, 1, schip("S92"));
    legVloot(x, "V92", null, 5, schip("S93", [1, 2]));
  });
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties.length], ["meteoor", ORSINI, 3]);
  s = antwoord(s, { schade: { S90: 2 } });
  assert.deepEqual(s.vloten.map((v) => [v.id, v.schepen.map((x) => [x.id, x.schade])]), [["V90", [["S91", 0]]], ["V91", [["S92", 0]]]]);
});

test("§14 De Beurskrach: 5 geld per versneller, behalve voor wie links bijdroeg", () => {
  const s = valt("EV3-02", (x) => {
    for (const id of [ORSINI, HALDEN]) x.families[id]!.versnellers = 2;
    x.missie.links = [HALDEN];
  });
  assert.deepEqual(van(s, "geld"), [10, 20, 20, 20]);
});

test("§14 Iets Leeft onder het IJs: 2 tokens op het laagste spoor, bij gelijke stand kies je zelf", () => {
  let s = valt("EV3-05", (x) => {
    x.families[ORSINI]!.sporen = { G: 3, T: 1, D: 4, I: 2 };
    x.families[HALDEN]!.sporen = { G: 3, T: 1, D: 4, I: 1 };
  });
  assert.deepEqual([s.families[ORSINI]!.sporen.T, s.vraag!.speler, s.vraag!.opties], [3, HALDEN, ["T", "I"]]);
  s = antwoord(s, "I");
  assert.deepEqual(s.families[HALDEN]!.sporen, { G: 3, T: 1, D: 4, I: 3 });
});

const TEGELS = ["IN-datacentrum-l1", "IN-sensorpost-l1", "IN-wapendepot-l2", "IN-academie-l3"];
const scheur = (kaart: string, pasAan: (s: Staat) => void = () => {}) => valt(kaart, (x) => {
  x.tegels = TEGELS.map((id) => ({ id, actief: true }));
  pasAan(x);
});
const dicht = (s: Staat) => s.tegels.filter((t) => !t.actief).map((t) => t.id);

test("§14 De Bodem Scheurt: de 2 hoogste tegels; samen materialen inleggen redt een tegel", () => {
  let s = scheur("EV2-02");
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["redden", ORSINI]);
  s = antwoord(antwoord(s, { materialen: 1 }), { materialen: 2 });
  assert.match(s.vraag!.tekst, /Wapendepot/);
  s = alle(s, () => ({ materialen: 0 }));
  assert.deepEqual([dicht(s), van(s, "materialen")], [["IN-wapendepot-l2"], [2, 1, 3, 3]]);
});

test("§14 Het IJs Breekt: bij gelijk level kiest de eerste familie; een beschermde tegel telt niet mee", () => {
  const arm = (x: Staat) => {
    for (const f of Object.values(x.families)) f.materialen = 0;
  };
  let s = scheur("EV3-06", arm);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties], ["scheur", ORSINI, TEGELS.slice(0, 2)]);
  s = antwoord(s, "IN-datacentrum-l1");
  assert.deepEqual(dicht(s), ["IN-datacentrum-l1", "IN-wapendepot-l2", "IN-academie-l3"]);
  s = scheur("EV2-02", (x) => {
    arm(x);
    x.beschermd = ["IN-academie-l3", "IN-datacentrum-l1"];
  });
  assert.deepEqual(dicht(s), ["IN-sensorpost-l1", "IN-wapendepot-l2"]);
});

test("§13 ook een event laat het Pompstation en de Scheepswerf droog", () => {
  const s = scheur("EV2-02", (x) => {
    for (const f of Object.values(x.families)) f.materialen = 0;
    x.tegels = ["IN-pompstation-l1", "IN-scheepswerf-l1", "IN-datacentrum-l1"].map((id) => ({ id, actief: true }));
  });
  assert.deepEqual(dicht(s), ["IN-datacentrum-l1"]);
});

test("§14 De Dag van Vrijheid: P aangevuld tot de vaste voorraad, en 2 invloed", () => {
  const s = valt("EV3-10", (x) => {
    x.families[ORSINI]!.P = 0;
    x.families[HALDEN]!.P = 4;
  });
  assert.deepEqual([van(s, "P"), van(s, "invloed")], [[2, 4, 2, 2], [2, 2, 2, 2]]);
});

test("§14 kleine effecten: Hulp uit het Donker, Het Feest van het IJs, Roep om Pioniers, Iets Antwoordt, De Komeet en de herstelploegen", () => {
  assert.deepEqual(van(valt("EV1-10", (x) => (x.families[HALDEN]!.materialen = 0)), "materialen"), [3, 1, 3, 3]);
  assert.deepEqual(van(valt("EV2-08", (x) => {
    x.families[ORSINI]!.versnellers = 1;
    x.missie.links = [SARRA];
  }), "geld"), [21, 20, 20, 21]);
  const weg = begin().lijn[4]!;
  assert.ok(valt("EV1-09").aflegstapel.includes(weg));
  let s = valt("EV2-09", (x) => (x.families[HALDEN]!.sporen.D = 5));
  assert.deepEqual([s.vraag!.speler, s.vraag!.geheim], [HALDEN, true]);
  const [a, b] = s.vraag!.opties as string[];
  s = antwoord(s, b!);
  assert.deepEqual(s.laagdecks["2"].slice(0, 2), [b, a]);
  s = scheur("EV3-09", (x) => x.tegels.forEach((t) => (t.actief = false)));
  s = antwoord(s, "IN-sensorpost-l1");
  assert.deepEqual(dicht(s), ["IN-wapendepot-l2", "IN-academie-l3"]);
});

test("§14 restkaart: alle overgebleven events werken in stap 5, na elkaar en vóór het onderhoud", () => {
  let s = begin();
  while (s.ronde < 5 || s.beurt!.speler !== s.beurtvolgorde.at(-1)) {
    s = pas(s).staat;
    while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
    s.tijdlijn = [];
  }
  s.pot = 100;
  s.lijn[5] = "OK-smokkelaarsloods";
  s.tegels = TEGELS.map((id) => ({ id, actief: true }));
  s.vloten = [];
  for (const f of Object.values(s.families)) Object.assign(f, { geld: 20, materialen: 0, biedingen: [], bezoek: [] });
  s.tijdlijn = ["EV1-02", "EV2-02", "EV1-05"].map((kaart) => ({ kaart, plaatser: null }));
  s = naarStatusfase(s);
  while (s.vraag && s.vraag.soort !== "aanschaf") s = antwoord(s, s.vraag.opties[0]!);
  // De Academie en het Wapendepot liepen in stap 5 onder: geen onderhoud, daarna herstelt de pot ze voor level + 2.
  const onderhoud = 5 + Object.values(s.families).reduce((n, f) => n + f.vasteP, 0) + 1 + 1;
  assert.deepEqual([van(s, "materialen"), dicht(s)], [[1, 1, 1, 1], []]);
  assert.deepEqual([s.pot, s.potMaterialen], [100 + 3 + 4 - onderhoud - (2 + 2) - (3 + 2), 2]);
});

test("§14 restkaart: Roep om Pioniers legt ook dan twee kaarten van de lijn af (§2)", () => {
  let s = begin();
  while (s.ronde < 5 || s.beurt!.speler !== s.beurtvolgorde.at(-1)) {
    s = pas(s).staat;
    while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
    s.tijdlijn = [];
  }
  s.lijn[5] = "OK-smokkelaarsloods";
  const plek5 = s.lijn[4];
  s.tijdlijn = ["EV1-02", "EV1-09"].map((kaart) => ({ kaart, plaatser: null }));
  s = naarStatusfase(s);
  while (s.vraag && s.vraag.soort !== "aanschaf") s = antwoord(s, s.vraag.opties[0]!);
  assert.ok(!s.lijn.includes(plek5!) && s.aflegstapel.includes(plek5!));
});

const markt = (speler: string) => ({ soort: "markt", speler }) as const;
test("§14 De Markt op het IJs en De Grote Veiling: iedere familie koopt in de volgende ronde één keer 1 materiaal voor 2 geld, zonder hoofdactie", () => {
  let s = valt("EV1-08");
  assert.equal(s.ronde, 2);
  const [pot, wie] = [s.pot, s.beurt!.speler];
  s = doe(s, markt(wie));
  assert.deepEqual([s.families[wie]!.geld, s.families[wie]!.materialen, s.pot, s.beurt!.hoofdacties, s.families[wie]!.ruilacties], [18, 4, pot + 2, 1, 0]);
  assert.match(reden(s, markt(wie))!, /één keer/);
  s = volgendeBeurt(s);
  assert.equal(reden(s, markt(s.beurt!.speler)), null);
  while (s.ronde === 2) s = volgendeBeurt(s);
  assert.match(reden(s, markt(s.beurt!.speler))!, /geen/);
});

test("§14 Schatten uit de Wilde Grens: 1 materiaal voor wie deze generatie een hemellichaam in laag 2 of 3 innam of ontdekte", () => {
  assert.deepEqual(van(valt("EV3-07", (x) => (x.families[SARRA]!.hemelvondst = true)), "materialen"), [3, 3, 3, 4]);
});

/** Een Corporatiekaart van Orsini valt; daarna is Orsini aan de beurt. */
const corporatie = (kaart: string, pasAan: (s: Staat) => void = () => {}) => valt(kaart, (s) => {
  s.tijdlijn = [{ kaart, plaatser: ORSINI }];
  pasAan(s);
});
const aanZet = (s: Staat, speler: string): Staat => {
  Object.assign(s.beurt!, { speler, hoofdacties: 1, gridacties: 1 });
  return s;
};

test("§14 De Lege Kluis: alle materialen uit de pot, de plaatser krijgt er hooguit 2 van", () => {
  let s = corporatie("EC-01", (x) => Object.assign(x, { pot: 5, potMaterialen: 6 }));
  assert.deepEqual([s.pot, s.potMaterialen, van(s, "materialen")], [8, 0, [5, 3, 3, 3]]);
  s = corporatie("EC-01", (x) => (x.potMaterialen = 1));
  assert.deepEqual([s.potMaterialen, van(s, "materialen")], [0, [4, 3, 3, 3]]);
  assert.deepEqual(van(corporatie("EC-01"), "materialen"), [3, 3, 3, 3]);
});

test("§14 Het Dividend: 4 geld uit de pot voor de plaatser, of wat er ligt", () => {
  let s = corporatie("EC-04", (x) => (x.pot = 9));
  assert.deepEqual([s.pot, van(s, "geld")], [5, [24, 20, 20, 20]]);
  s = corporatie("EC-04", (x) => (x.pot = 3));
  assert.deepEqual([s.pot, van(s, "geld")], [0, [23, 20, 20, 20]]);
});

const metTol = (geld = 20) => {
  const s = corporatie("EC-02", (x) => {
    for (const id of [ORSINI, HALDEN]) Object.assign(x.families[id]!.sporen, { T: 6, D: 4 });
    legVloot(x, "V90", ORSINI, 0, schip("S90"));
    legVloot(x, "V91", HALDEN, 1, schip("S91"));
    x.families[HALDEN]!.geld = geld;
  });
  // H2-02 heeft alle hyperlanes open.
  for (const plek of [0, 1, 3, 4, 5]) leg(s, plek, "H2-02");
  return s;
};
const reis = (s: Staat, speler: string, vloot: string, doel: number) => doe(aanZet(s, speler), { soort: "beweeg", speler, vloot, doel });

test("§14 Tol op de Hyperlanes: 2 geld aan de bank per laaggrens, omhoog en omlaag; de plaatser betaalt niets", () => {
  let s = metTol();
  const { pot } = s;
  s = reis(s, HALDEN, "V91", 4);
  assert.deepEqual([s.families[HALDEN]!.geld, s.pot], [18, pot]);
  s = metTol();
  s.vloten.find((v) => v.id === "V91")!.vak = 4;
  assert.equal(reis(s, HALDEN, "V91", 1).families[HALDEN]!.geld, 18);
  assert.equal(reis(metTol(), ORSINI, "V90", 3).families[ORSINI]!.geld, 20);
});

test("§14 Tol op de Hyperlanes: binnen een laag gratis, en wie te weinig heeft betaalt wat er is", () => {
  const s = metTol();
  s.vloten.find((v) => v.id === "V91")!.vak = 4;
  assert.equal(reis(s, HALDEN, "V91", 5).families[HALDEN]!.geld, 20);
  assert.equal(reis(metTol(1), HALDEN, "V91", 4).families[HALDEN]!.geld, 0);
});

const KANTOOR = "IN-diplomatiek-kantoor-l1";
const WERF = "IN-scheepswerf-l1";

test("§14 Exclusieve Rechten: de plaatser kiest 2 verschillende tegels en alleen hij gebruikt ze nog", () => {
  let s = corporatie("EC-03", (x) => x.tegels.push({ id: KANTOOR, actief: true }));
  assert.equal(s.vraag!.speler, ORSINI);
  s = antwoord(s, KANTOOR);
  assert.ok(!s.vraag!.opties.includes(KANTOOR));
  s = antwoord(s, WERF);
  assert.equal(s.vraag, null);
  assert.match(reden(aanZet(s, HALDEN), { soort: "p-tegel", speler: HALDEN, tegel: KANTOOR })!, /Exclusieve Rechten/);
  assert.doesNotMatch(reden(aanZet(s, ORSINI), { soort: "p-tegel", speler: ORSINI, tegel: KANTOOR }) ?? "", /Exclusieve Rechten/);
});

test("§14 Tol op de Hyperlanes en Exclusieve Rechten gelden één generatie", () => {
  let s = metTol();
  s.exclusief = { speler: ORSINI, tegels: [KANTOOR] };
  s.pot = 90;
  s = naarStatusfase(s);
  while (s.vraag && s.generatie === 1) s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.generatie, s.tol, s.exclusief], [2, null, null]);
});

/** Van een kaart die in ronde 5 valt tot de eerste beurt van de volgende generatie. */
const naarVolgende = (s: Staat): Staat => {
  s.pot = 90;
  while (s.generatie === 1 || s.fase !== "biedfase" || s.vraag) s = s.vraag ? antwoord(s, s.vraag.opties[0]!) : volgendeBeurt(s);
  return s;
};
const inRonde5 = (x: Staat) => void (x.ronde = 5);

test("§2, §14 na ronde 5: Tol, Exclusieve Rechten en De Markt gelden de volgende generatie", () => {
  let s = corporatie("EC-02", inRonde5);
  assert.deepEqual([s.tol, s.straks.tol], [null, { vrij: ORSINI }]);
  s = naarVolgende(s);
  assert.deepEqual([s.generatie, s.ronde, s.tol, s.straks.tol], [2, 1, { vrij: ORSINI }, null]);

  s = corporatie("EC-03", (x) => {
    inRonde5(x);
    x.tegels.push({ id: KANTOOR, actief: true });
  });
  s = antwoord(antwoord(s, KANTOOR), WERF);
  assert.equal(s.exclusief, null);
  assert.deepEqual(naarVolgende(s).exclusief, { speler: ORSINI, tegels: [KANTOOR, WERF] });

  s = naarVolgende(valt("EV1-08", inRonde5));
  assert.equal(reden(s, markt(s.beurt!.speler)), null);
});

test("§2, §14 na ronde 5 in de laatste generatie doet Exclusieve Rechten niets", () => {
  const s = corporatie("EC-03", (x) => Object.assign(x, { ronde: 5, generatie: 6 }));
  assert.ok(!/alleen jij/.test(s.vraag?.tekst ?? ""));
});
