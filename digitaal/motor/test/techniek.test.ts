import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, leg, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";
import { legKaart } from "./personagehulp.ts";

const BAY = "IN-engineering-bay-l1";
const WERF = "IN-scheepswerf-l1";

/** Orsini is aan de beurt, is rijk en heeft deze tegels op het bord. */
function tafel(...tegels: string[]): Staat {
  const s = begin();
  for (const id of tegels) {
    s.aanbod = s.aanbod.filter((t) => t !== id);
    if (!s.tegels.some((t) => t.id === id)) s.tegels.push({ id, actief: true });
  }
  for (const f of Object.values(s.families)) Object.assign(f, { geld: 100, materialen: 20, P: 5 });
  return s;
}

const koop = (techniek: string, extra: Partial<Extract<Zet, { soort: "koop-techniek" }>> = {}): Zet => ({
  soort: "koop-techniek", speler: ORSINI, techniek, schip: null, subactie: false, ...extra,
});
const gebruik = (tegel: string): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel });
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
const schipVan = (s: Staat, id: string, i = 0) => van(s, id)!.schepen[i]!;

/** Laat iedereen passen tot Orsini weer aan de beurt is. */
function volgendeBeurt(s: Staat): Staat {
  do {
    s.tijdlijn = [];
    s.lijn[5] = "OK-magistraat-corwin";
    s = beantwoord(pas(s).staat);
  } while (s.beurt && s.beurt.speler !== ORSINI);
  return s;
}
/** Speelt de statusfase en stopt in de volgende biedfase. */
function statusfase(s: Staat): Staat {
  s.pot = 80;
  while (s.beurt) {
    s.tijdlijn = [];
    s = pas(s).staat;
    if (s.vraag && s.fase === "biedfase") s = beantwoord(s);
  }
  return beantwoord(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
}

test("data/: elke upgrade, elk fiche en elke enginekaart is gelezen, met een prijs", () => {
  // Zonder de Richtlaser en het Noodschild: die staan niet in data/ en zijn niet te koop.
  const alle = [...inhoud.techniek.values()].filter((t) => t.tegel);
  assert.deepEqual(["upgrade", "fiche", "engine"].map((soort) => alle.filter((t) => t.soort === soort).length), [11, 10, 10]);
  assert.ok(alle.every((t) => t.prijs + t.P > 0));
  assert.deepEqual(alle.filter((t) => t.soort === "upgrade").map((t) => [t.P, t.prijs]), alle.filter((t) => t.soort === "upgrade").map((t) => [1, [0, 7, 11, 19][t.level - 1]]), "§10: 1 P, met geld vanaf level 2");
  assert.ok(alle.every((t) => t.soort === "upgrade" || t.P === 0));
  assert.ok(alle.every((t) => t.werking));
});

test("§10 upgrade kopen: prijs, hoofdactie, één verkoop per biedfase, niet twee keer dezelfde, voorraad N − level", () => {
  let s = tafel();
  s = doe(s, koop(`${BAY}:upgrade`));
  assert.deepEqual([f(s).geld, f(s).P, s.beurt!.hoofdacties, f(s).techniek], [100, 4, 0, [`${BAY}:upgrade`]]);
  const arm = tafel();
  f(arm).P = 0;
  assert.match(reden(arm, koop(`${BAY}:upgrade`))!, /1 P/);
  s = volgendeBeurt(s);
  assert.match(reden(s, koop(`${BAY}:upgrade`))!, /al/);
  s.beurt!.speler = HALDEN;
  assert.match(reden(s, { ...koop(`${BAY}:upgrade`), speler: HALDEN } as Zet)!, /deze biedfase/);
  s.bezet = {};
  assert.equal(reden(s, { ...koop(`${BAY}:upgrade`), speler: HALDEN } as Zet), null);
  s.verkocht[`${BAY}:upgrade`] = 3; // 4 families, level 1
  assert.match(reden(s, { ...koop(`${BAY}:upgrade`), speler: HALDEN } as Zet)!, /voorraad/);
});

test("§10: elke aankoop heeft precies één eis: een fiche D gelijk aan het level, een upgrade T 1, 3, 5 of 7, een enginekaart T 1, 3, 6 of 9 of de I-eis van de tegel", () => {
  const eisen = (soort: string) => Object.fromEntries([...inhoud.techniek.values()].filter((t) => t.soort === soort && t.level > 0).map((t) => [t.level, t.eis]).sort(([a], [b]) => Number(a) - Number(b)));
  assert.deepEqual(eisen("fiche"), { 1: { D: 1 }, 2: { D: 2 }, 3: { D: 3 }, 4: { D: 4 } });
  assert.deepEqual(eisen("upgrade"), { 1: { T: 1 }, 2: { T: 3 }, 3: { T: 5 }, 4: { T: 7 } });
  const engine = (id: string) => inhoud.techniek.get(`${id}:engine`)!.eis;
  assert.deepEqual(["IN-datacentrum-l1", "IN-raffinaderij-l2", "IN-het-conglomeraat-l4", "IN-inlichtingendienst-l2", "IN-hooggerechtshof-l3"].map(engine), [{ T: 1 }, { T: 3 }, { T: 9 }, { I: 3 }, { I: 5 }]);
  const s = tafel("IN-wapendepot-l2");
  const fiche = koop("IN-wapendepot-l2:fiche");
  sporen(s, ORSINI, 9, 1);
  assert.match(reden(s, fiche)!, /D ≥ 2/);
  sporen(s, ORSINI, 0, 2);
  assert.equal(reden(s, fiche), null, "een fiche vraagt geen T");
});

test("§10: kopen kan alleen bij een werkende tegel in het spel, met T voor dat level", () => {
  const s = tafel("IN-wapendepot-l2");
  assert.match(reden(s, koop("IN-wapendepot-l2:upgrade"))!, /T ≥ 3/);
  sporen(s, ORSINI, 3, 1);
  assert.equal(reden(s, koop("IN-wapendepot-l2:upgrade")), null);
  s.tegels.find((t) => t.id === "IN-wapendepot-l2")!.actief = false;
  assert.match(reden(s, koop("IN-wapendepot-l2:upgrade"))!, /ondergelopen/);
  assert.match(reden(s, koop("IN-wapenarsenaal-l3:upgrade"))!, /niet in het spel/);
});

test("§7 Denktank: één keer per biedfase kopen wat al verkocht is", () => {
  const s = tafel();
  s.bezet = { [`${BAY}:upgrade`]: [HALDEN] };
  assert.match(reden(s, koop(`${BAY}:upgrade`))!, /deze biedfase/);
  f(s).abilities = ["FA-denktank"];
  const na = doe(s, koop(`${BAY}:upgrade`));
  assert.deepEqual(f(na).gebruikt, ["FA-denktank"]);
});

test("§10 technologiefiche: op een schip zonder fiche, niet first-come, wel begrensd door de voorraad", () => {
  let s = tafel();
  assert.equal(reden(s, koop(`${BAY}:fiche`)), null, "zonder schip gaat het naar het familiebord");
  const a = vloot(s, ORSINI, 0, "2-1", "2-1");
  const [x, y] = van(s, a)!.schepen.map((z) => z.id) as [string, string];
  s = doe(s, koop(`${BAY}:fiche`, { schip: x }));
  assert.deepEqual([f(s).geld, schipVan(s, a).fiche, s.bezet], [96, `${BAY}:fiche`, {}]);
  s = volgendeBeurt(s);
  assert.match(reden(s, koop(`${BAY}:fiche`, { schip: x }))!, /al een technologiefiche/);
  assert.equal(reden(s, koop(`${BAY}:fiche`, { schip: y })), null);
  const b = vloot(s, HALDEN, 0, "2-1", "2-1");
  for (const schip of van(s, b)!.schepen) schip.fiche = `${BAY}:fiche`;
  assert.match(reden(s, koop(`${BAY}:fiche`, { schip: y }))!, /voorraad/);
});

test("§10 technische subacties: T2 één fiche, T5 één brede, T8 twee; gebruikte tellen mee", () => {
  const s = tafel();
  const a = vloot(s, ORSINI, 0, "2-1", "2-1");
  const [x, y] = van(s, a)!.schepen.map((z) => z.id) as [string, string];
  const fiche = (schip: string) => koop(`${BAY}:fiche`, { schip, subactie: true });
  assert.match(reden(s, fiche(x))!, /subactie/);
  sporen(s, ORSINI, 2, 1);
  assert.match(reden(s, koop(`${BAY}:upgrade`, { subactie: true }))!, /subactie/);
  const een = doe(s, fiche(x));
  assert.equal(een.beurt!.hoofdacties, 1);
  sporen(een, ORSINI, 5, 1);
  assert.match(reden(een, fiche(y))!, /subactie/);
  sporen(een, ORSINI, 8, 1);
  const twee = doe(een, koop(`${BAY}:upgrade`, { subactie: true }));
  assert.match(reden(twee, fiche(y))!, /subactie/);
  assert.equal(f(statusfase(twee)).subacties, 0);
});

test("§11 snelheid: upgrades geven +1 per level, voor elke beweging", () => {
  let s = tafel();
  s.grid.fill({ kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false }, 3);
  sporen(s, ORSINI, 3, 2);
  const a = vloot(s, ORSINI, 0, "2-1");
  assert.match(reden(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(3, 1) })!, /1 stap/);
  f(s).techniek = ["IN-interjovian-motion-systems-l1:upgrade", "IN-interjovian-motion-systems-l2:upgrade"];
  s = ga(s, a, vak(3, 1));
  assert.equal(van(s, a)!.vak, vak(3, 1));
});

test("RCS Stuwers: een extra beweging zonder gridactie; het fiche gaat terug naar de voorraad", () => {
  let s = tafel();
  const a = vloot(s, ORSINI, 0, "2-1");
  schipVan(s, a).fiche = `${BAY}:fiche`;
  s.beurt!.gridacties = 0;
  s = doe(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: 1, fiches: [schipVan(s, a).id] });
  assert.deepEqual([van(s, a)!.vak, schipVan(s, a).fiche, s.beurt!.gridacties], [1, null, 0]);
});

test("Phase Navigator: over een verbinding die er niet is, zoveel als het level zegt", () => {
  const s = tafel();
  sporen(s, ORSINI, 3, 2);
  // H2-kaart zonder verbinding naar het zuiden: gebruik er een en controleer dat de gewone weg dicht is.
  const dicht = [...inhoud.hemellichamen.values()].find((h) => h.laag === 2 && h.soort === "hemellichaam" && !h.lanes.includes("Z"))!;
  leg(s, vak(2, 1), dicht.id);
  const a = vloot(s, ORSINI, vak(1, 1), "2-1");
  const naar = (fiches: string[]): Zet => ({ soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(2, 1), fiches });
  assert.match(reden(s, naar([]))!, /Niet bereikbaar/);
  const id = schipVan(s, a).id;
  assert.match(reden(s, naar([id]))!, /fiche/);
  schipVan(s, a).fiche = "IN-interjovian-motion-systems-l1:fiche";
  const na = doe(s, naar([id]));
  assert.deepEqual([van(na, a)!.vak, schipVan(na, a).fiche], [vak(2, 1), null]);
  assert.match(reden(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(1, 2), fiches: [id] })!, /niet nodig/);
});

test("Whisperdrive: één blokkade passeren", () => {
  const s = tafel();
  sporen(s, ORSINI, 3, 2);
  f(s).techniek = ["IN-interjovian-motion-systems-l1:upgrade"];
  s.grid.fill({ kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false }, 0);
  const a = vloot(s, ORSINI, vak(1, 1), "2-1");
  vloot(s, HALDEN, vak(2, 1), "2-1");
  vloot(s, HALDEN, vak(2, 2), "2-1");
  const naar = (fiches: string[]): Zet => ({ soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(3, 1), fiches });
  assert.match(reden(s, naar([]))!, /Niet bereikbaar/);
  schipVan(s, a).fiche = "IN-wapendepot-l2:fiche";
  assert.equal(van(doe(s, naar([schipVan(s, a).id])), a)!.vak, vak(3, 1));
});

test("Dronehangar: een 1-1 in deze vloot, die in stap 9 verdwijnt", () => {
  let s = tafel();
  const a = vloot(s, ORSINI, 0, "2-1", "2-1");
  schipVan(s, a).fiche = "IN-constructiewerf-l1:fiche";
  const zet: Zet = { soort: "dronehangar", speler: ORSINI, schip: schipVan(s, a).id };
  s = doe(s, zet);
  assert.deepEqual(van(s, a)!.schepen.map((x) => `${x.aanval}-${x.verdediging}`), ["2-1", "2-1", "1-1"]);
  assert.match(reden(s, zet)!, /fiche/);
  schipVan(s, a).fiche = "IN-constructiewerf-l1:fiche";
  assert.match(reden(s, zet)!, /3 schepen/);
  assert.equal(van(statusfase(s), a)!.schepen.length, 2);
});

/** Orsini valt met `aanval` Halden aan op rij 2; geeft de staat bij de eerste vraag. */
function gevecht(aanval: string[], verdediging: string[], vooraf: (s: Staat, a: string, v: string) => void = () => {}) {
  const s = tafel();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 1), "H2-01");
  s.grid[vak(2, 1)]!.gedraaid = false;
  const a = vloot(s, ORSINI, vak(1, 1), ...aanval);
  const v = vloot(s, HALDEN, vak(2, 1), ...verdediging);
  vooraf(s, a, v);
  s.grid[vak(2, 1)] = { kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false };
  return { s: ga(s, a, vak(2, 1)), a, v };
}
const schade = (s: Staat) => Object.values((s.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((x, y) => x + y, 0);

test("Railgun-sloten en Gevechtscoördinatie AI: +1 aanval per vloot, AI alleen bij 3 schepen", () => {
  const met = (aantal: number) => (s: Staat) => {
    f(s).techniek = [`${BAY}:upgrade`, "IN-sensorpost-l1:upgrade", "IN-commandocentrum-l4:upgrade"].slice(0, aantal);
  };
  const doel = ["1-9", "1-9"];
  assert.equal(schade(gevecht(["2-1", "2-1", "2-1"], doel).s), 6);
  assert.equal(schade(gevecht(["2-1", "2-1", "2-1"], doel, met(1)).s), 7);
  assert.equal(schade(gevecht(["2-1", "2-1", "2-1"], doel, met(3)).s), 9);
  assert.equal(schade(gevecht(["2-1", "2-1"], doel, met(3)).s), 5);
});

test("Verstevigde Romp en Reactive Armor: schade negeren, Reactive Armor alleen in de eerste ronde", () => {
  const { s } = gevecht(["3-9", "2-1"], ["1-1", "1-9", "1-9"], (x) => {
    f(x, HALDEN).techniek = ["IN-wapendepot-l2:upgrade", "IN-wapenarsenaal-l3:upgrade", "IN-schildfaciliteit-l2:upgrade"];
  });
  assert.equal(schade(s), 2);
  const [dood] = s.vloten.find((v) => v.eigenaar === HALDEN)!.schepen;
  let na = antwoord(s, { schade: s.vraag!.opties.map((o) => (o as { schade: Record<string, number> }).schade).find((o) => o[dood!.id] === 1)! });
  while (na.vraag && (na.vraag.speler !== HALDEN || na.vraag.soort !== "schade")) na = antwoord(na, na.vraag.opties.includes("doorvechten") ? "doorvechten" : na.vraag.opties[0]!);
  assert.equal(na.gevecht!.ronde, 2);
  // Ronde 2: hooguit 5 aanval min 2 voor de rompen; de 2-1 kan al gesneuveld zijn.
  const aanval = na.vloten.find((v) => v.eigenaar === ORSINI)!.schepen.reduce((som, x) => som + x.aanval, 0);
  assert.equal(schade(na), aanval - 2);
});

test("Verstevigde Romp: er komt altijd minstens 1 schade door, ook met beide upgrades", () => {
  const rompen = ["IN-wapendepot-l2:upgrade", "IN-wapenarsenaal-l3:upgrade"];
  const verdeel = (aanval: string) => gevecht([aanval], ["1-9", "2-8"], (x) => (f(x, HALDEN).techniek = rompen)).s;
  assert.deepEqual([schade(verdeel("1-9")), schade(verdeel("2-9")), schade(verdeel("4-9"))], [1, 1, 2]);
});

test("Verstevigde Romp eerst, daarna de rest: Reactive Armor houdt de laatste schade in ronde 1 tegen", () => {
  const { s, a, v } = gevecht(["2-9"], ["1-9"], (x) => (f(x, HALDEN).techniek = ["IN-wapendepot-l2:upgrade", "IN-schildfaciliteit-l2:upgrade"]));
  assert.deepEqual([schipVan(s, v).schade, schipVan(s, a).schade], [0, 1]);
});

test("Torpedobay: +2 aanval in één ronde, naar keuze, en daarna is het fiche op", () => {
  const { s, a } = gevecht(["2-1"], ["1-9", "1-9"], (x, id) => (schipVan(x, id).fiche = "IN-wapenarsenaal-l3:fiche"));
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["kaartmoment", ORSINI]);
  const inzet = { inzet: schipVan(s, a).id };
  assert.deepEqual(s.vraag!.opties, ["pas", inzet]);
  assert.equal(schade(antwoord(s, "pas")), 2);
  const na = antwoord(s, inzet);
  assert.equal(schade(na), 4);
  assert.equal(schipVan(na, a).fiche, null);
});

test("Schildgenerator: dit schip krijgt geen schade en doet geen schade; de rest gaat naar de andere schepen", () => {
  const { s, v } = gevecht(["2-1", "2-1"], ["3-3", "1-9"], (x, _, id) => (schipVan(x, id).fiche = "IN-schildfaciliteit-l2:fiche"));
  assert.equal(s.vraag!.speler, HALDEN);
  const [schild, ander] = van(s, v)!.schepen;
  const na = antwoord(s, { inzet: schild!.id });
  // De ene mogelijke verdeling is al uitgevoerd; nu kiest de aanvaller waar 1 schade landt.
  assert.deepEqual([van(na, v)!.schepen[0]!.schade, van(na, v)!.schepen.find((x) => x.id === ander!.id)!.schade], [0, 4]);
});

test("Decoy Suite: +2 verdediging als dit schip als enige verdedigt", () => {
  const vooraf = (x: Staat, _: string, id: string) => (schipVan(x, id).fiche = "IN-sensorpost-l1:fiche");
  const { s, v } = gevecht(["2-1"], ["1-1"], vooraf);
  const na = beantwoord(antwoord(s, { inzet: schipVan(s, v).id }));
  assert.equal(van(na, v)?.schepen.length, 1, "2 schade op verdediging 1 + 2 is niet dodelijk");
  assert.ok(schipVan(na, v).schade < 1, "na het gevecht blijft hooguit schade over die het schip zelf kan dragen");
  assert.equal(gevecht(["2-1"], ["1-9", "1-9"], vooraf).s.vraag!.soort, "schade");
});

test("EMP Burst: het fiche van één vijandelijk schip werkt dit gevecht niet", () => {
  const { s, a, v } = gevecht(["2-9"], ["1-9"], (x, a, v) => {
    schipVan(x, a).fiche = "IN-commandocentrum-l4:fiche";
    schipVan(x, v).fiche = "IN-wapenarsenaal-l3:fiche";
  });
  const na = antwoord(s, { inzet: schipVan(s, a).id, doel: schipVan(s, v).id });
  assert.ok(na.vraag?.soort !== "kaartmoment", "de Torpedobay van Halden mag niet meer");
  assert.equal(schipVan(na, v).fiche, "IN-wapenarsenaal-l3:fiche");
});

test("Strategisch Commando: na een gewonnen aanval één extra beweging per beurt", () => {
  const { s, a } = gevecht(["9-9"], ["1-1"], (x) => {
    f(x).techniek = ["IN-commandocentrum-l4:engine"];
    leg(x, vak(2, 2), "H2-02");
  });
  assert.equal(s.vraag!.soort, "commando");
  const na = antwoord(s, { vak: vak(1, 2) });
  assert.equal(van(na, a)!.vak, vak(1, 2));
  assert.equal(na.beurt!.commando, true);
});

test("claims: Mijnbouwlaser, Industriële Extractie, Raffinage, Monopolie-positie en Fabricator Unit", () => {
  const winst = (plek: number, kaart: string, techniek: string[], bezetter: string | null = null) => {
    const loop = (tech: string[]) => {
      const s = tafel();
      sporen(s, ORSINI, 6, 4);
      leg(s, plek, kaart);
      s.grid[plek]!.bezetter = bezetter;
      vloot(s, ORSINI, plek, "2-1");
      f(s).techniek = tech;
      while (s.stappen.length > 0 && s.stappen[0]!.doe !== "beurt") s.stappen.shift();
      const uit = statusfase(s);
      return uit.families[ORSINI]!;
    };
    const [zonder, met] = [loop([]), loop(techniek)];
    return [met.geld - zonder.geld, met.materialen - zonder.materialen, met.bonussen.length - zonder.bonussen.length];
  };
  const [laser, extractie, raffinage, monopolie, fabricator] = [
    "IN-extractieplatform-l1:upgrade", "IN-extractieplatform-l1:engine", "IN-raffinaderij-l2:engine",
    "IN-het-conglomeraat-l4:engine", "IN-het-conglomeraat-l4:upgrade",
  ] as const;
  const laag2 = "H2-01";
  const laag3 = "H3-03";
  assert.deepEqual(winst(vak(2, 1), laag2, [laser, extractie, raffinage, monopolie]), [6, 1, 0]);
  assert.deepEqual(winst(vak(2, 1), laag2, [laser, extractie, raffinage, monopolie], ORSINI), [4, 0, 0], "bezet houden is geen claim");
  assert.deepEqual(winst(vak(4, 1), laag3, [raffinage, monopolie, fabricator]), [2, 0, 1]);
});

test("kortingen: Scheepswerf, afkopen, en plek 1 t/m 3 met Predictive Analysis", () => {
  const s = tafel();
  f(s).techniek = ["IN-constructiewerf-l1:engine", "IN-mediastation-l1:engine", "IN-datacentrum-l1:engine"];
  let na = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1", "2-1"] });
  assert.equal(f(na).geld, 100 - 3);
  na = doe(s, { soort: "koop-af", speler: ORSINI, kaart: s.lijn[1]! });
  assert.equal(na.pot, 2);
  const betaald = (plek: number, techniek: string[]) => {
    const x = structuredClone(s);
    legKaart(x, plek, "OK-propagandist-ilva");
    f(x).techniek = techniek;
    return f(x).geld - f(doe(x, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-propagandist-ilva", betaal: "geld" })).geld;
  };
  const analyse = ["IN-datacentrum-l1:engine"];
  assert.deepEqual([betaald(1, []), betaald(1, analyse), betaald(3, analyse), betaald(4, []), betaald(4, analyse)], [5, 4, 4, 4, 4]);
});

test("Onderhandelingsmandaat: +1 invloed bij een gelijke stand op één factie", () => {
  const s = tafel();
  f(s).techniek = ["IN-diplomatiek-kantoor-l1:engine"];
  for (const id of [ORSINI, HALDEN]) f(s, id).biedingen = [{ factie: "FA-corporatie", munt: 3 }, { factie: "FA-denktank", munt: 3 }];
  s.beurtvolgorde = [HALDEN, ORSINI, ...s.beurtvolgorde.filter((x) => x !== HALDEN && x !== ORSINI)];
  let na = s;
  while (na.beurt) {
    na.tijdlijn = [];
    na = pas(na).staat;
    while (na.vraag && na.vraag.soort !== "mandaat") na = antwoord(na, na.vraag.opties[0]!);
  }
  assert.deepEqual([na.vraag!.speler, na.vraag!.opties], [ORSINI, ["FA-corporatie", "FA-denktank"]]);
  na = antwoord(na, "FA-denktank");
  assert.deepEqual([na.rangorde["FA-corporatie"]![0], na.rangorde["FA-denktank"]![0]], [HALDEN, ORSINI]);
});

test("§9 P-tegels: 1 P en een hoofdactie, één keer per biedfase, met hun eigen voorwaarde", () => {
  let s = tafel("IN-onderhoudscorps-l2");
  assert.match(reden(s, gebruik("IN-onderhoudscorps-l2"))!, /G ≥ 2/);
  f(s).sporen.G = 2;
  s = doe(s, gebruik("IN-onderhoudscorps-l2"));
  assert.deepEqual([f(s).P, s.beurt!.hoofdacties, s.onderhoudsverlaging, s.vraag!.soort], [4, 0, 4, "kies-token"]);
  s = beantwoord(s);
  assert.equal(f(s).sporen.G, 4);
  s.beurt!.hoofdacties = 1;
  assert.match(reden(s, gebruik("IN-onderhoudscorps-l2"))!, /deze biedfase/);
  assert.match(reden(s, gebruik(BAY))!, /geen actie/);
  assert.deepEqual(statusfase(s).bezet, {});
});

test("§9 Pompstation: de gekozen tegel kan niet onderlopen en zijn actie is gratis, met zijn P-kost", () => {
  let s = tafel("IN-onderhoudscorps-l2");
  f(s).sporen.G = 2;
  s = doe(s, gebruik("IN-pompstation-l1"));
  assert.equal(s.vraag!.soort, "pompstation");
  s = antwoord(s, "IN-onderhoudscorps-l2");
  assert.deepEqual([s.beschermd, f(s).P, s.vraag!.opties], [["IN-onderhoudscorps-l2"], 4, ["niet", "gebruiken"]]);
  s = antwoord(s, "gebruiken");
  assert.deepEqual([f(s).P, s.onderhoudsverlaging, Object.keys(s.bezet)], [3, 4, ["IN-pompstation-l1", "IN-onderhoudscorps-l2"]]);
});

test("§9 Pompstation: zichzelf en de Scheepswerf kun je niet kiezen, want die lopen nooit onder; de andere tegels wel", () => {
  const s = doe(tafel("IN-onderhoudscorps-l2"), gebruik("IN-pompstation-l1"));
  assert.deepEqual([...s.vraag!.opties].sort(), [BAY, "IN-onderhoudscorps-l2"].sort());
});

const SIGNAAL = "IN-inlichtingendienst-l2:engine";
const DENKTANK = "FA-denktank";
const luister = (familie: string, factie: string, speler: string = ORSINI): Zet => ({ soort: "afluisteren", speler, familie, factie });

/** Halden heeft twee munten gesloten op de Denktank en één open op de Corporatie. */
function afluisteraar(): Staat {
  const s = tafel("IN-inlichtingendienst-l2");
  f(s).techniek = [SIGNAAL];
  f(s, HALDEN).biedingen = [{ factie: DENKTANK, munt: 3 }, { factie: DENKTANK, munt: 1 }, { factie: "FA-corporatie", munt: 5, open: true }];
  return s;
}

test("§10 Signaalonderschepping is te koop voor 16 geld", () => {
  const s = tafel("IN-inlichtingendienst-l2");
  sporen(s, ORSINI, 9, 9, 2);
  assert.match(reden(s, koop(SIGNAAL))!, /I ≥ 3/, "de voorwaarde van de tegel gaat voor");
  sporen(s, ORSINI, 1, 1, 3);
  assert.match(reden(s, luister(HALDEN, DENKTANK))!, /geen Signaalonderschepping/);
  const na = doe(s, koop(SIGNAAL));
  assert.deepEqual([f(na).geld, f(na).techniek], [84, [SIGNAAL]]);
});

test("§10 Signaalonderschepping: alleen jij ziet de gesloten munten op die factie, zonder dat het een actie kost", () => {
  const s = afluisteraar();
  const { staat: na, gebeurtenissen, onthuld } = motor.doe(s, luister(HALDEN, DENKTANK));
  assert.equal(onthuld, true, "nieuwe informatie: niet meer terug te nemen");
  assert.deepEqual(f(na).afgeluisterd, { familie: HALDEN, factie: DENKTANK, munten: [3, 1] });
  assert.deepEqual([na.beurt!.hoofdacties, na.beurt!.gridacties, f(na).geld], [1, 1, 100]);
  const inhoudelijk = gebeurtenissen.filter((g) => /3 \+ 1/.test(g.tekst));
  assert.deepEqual(inhoudelijk.map((g) => g.alleenVoor), [ORSINI]);
  assert.deepEqual(motor.zicht(na, ORSINI).families[ORSINI]!.afgeluisterd!.munten, [3, 1]);
  assert.equal(motor.zicht(na, HALDEN).families[ORSINI]!.afgeluisterd, null);
});

test("§10 Signaalonderschepping: een open bod telt niet mee en een lege factie is ook een antwoord", () => {
  assert.deepEqual(f(doe(afluisteraar(), luister(HALDEN, "FA-corporatie"))).afgeluisterd!.munten, []);
});

test("§10 Signaalonderschepping: één keer per generatie, alleen bij een tegenstander met een gesloten bod", () => {
  const s = afluisteraar();
  assert.match(reden(s, luister(ORSINI, DENKTANK))!, /tegenstander/);
  assert.match(reden(s, luister(SARRA, DENKTANK))!, /geen gesloten bod/);
  f(s, SARRA).biedingen = [{ factie: DENKTANK, munt: 3, open: true }];
  assert.match(reden(s, luister(SARRA, DENKTANK))!, /geen gesloten bod/, "alleen open geboden");
  let na = doe(s, luister(HALDEN, DENKTANK));
  assert.match(reden(na, luister(HALDEN, DENKTANK))!, /één keer per generatie/);
  na = volgendeBeurt(na);
  assert.match(reden(na, luister(HALDEN, DENKTANK))!, /één keer per generatie/, "ook in een volgende ronde");
  na = statusfase(na);
  assert.equal(f(na).afgeluisterd, null, "in de nieuwe generatie weer beschikbaar");
});

test("§13: een beschermde tegel kan niet worden aangewezen en blijft droog bij een groot tekort", () => {
  const s = tafel();
  s.beschermd = [BAY];
  let na = s;
  while (na.beurt) {
    na.tijdlijn = [];
    na.pot = 0;
    na = pas(na).staat;
    if (na.fase === "biedfase") na = beantwoord(na);
  }
  na.pot = 0;
  na = beantwoord(na, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.deepEqual(na.tegels.map((t) => [t.id, t.actief]).sort(), [[BAY, true], ["IN-pompstation-l1", true], [WERF, true]]);
  assert.deepEqual(na.beschermd, []);
});

test("§9 Diepteboorstation: trek 2, kies 1, leg hem neer en zet er een schip uit de Dokring op, boven de vlootlimiet", () => {
  let s = tafel("IN-diepteboorstation-l1");
  assert.match(reden(s, gebruik("IN-diepteboorstation-l1"))!, /Reach|schip/);
  sporen(s, ORSINI, 3, 2);
  assert.match(reden(s, gebruik("IN-diepteboorstation-l1"))!, /schip in de Dokring/);
  const a = vloot(s, ORSINI, 0, "2-1", "1-2");
  const schip = schipVan(s, a, 1).id;
  s.laagdecks["2"] = ["H2-01", "H2-02", ...s.laagdecks["2"].filter((k) => k !== "H2-01" && k !== "H2-02")];
  s = doe(s, gebruik("IN-diepteboorstation-l1"));
  assert.deepEqual(s.vraag!.opties, ["H2-01", "H2-02"]);
  s = antwoord(s, "H2-02");
  assert.equal(s.laagdecks["2"].at(-1), "H2-01");
  s = antwoord(s, { vak: vak(3, 2) });
  while (s.vraag!.soort === "leg-kaart") s = antwoord(s, "rechtop");
  s = antwoord(s, schip);
  assert.equal(s.grid[vak(3, 2)]!.kaart, "H2-02");
  const nieuw = s.vloten.find((v) => v.vak === vak(3, 2))!;
  assert.deepEqual([nieuw.schepen.map((x) => x.id), van(s, a)!.schepen.length], [[schip], 1]);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["hemelbonus", ORSINI], "het schip komt er aan");
  const na = statusfase(antwoord(s, "3 materialen"));
  assert.equal(na.vloten.filter((v) => v.eigenaar === ORSINI).length, 2, "de extra vloot mag blijven staan (§11)");
});

test("§9 Rekruteringscentrum: tot 3 kaarten weg zonder verval, dan 1 reserveren met 2 geld korting", () => {
  let s = tafel("IN-rekruteringscentrum-l2");
  sporen(s, ORSINI, 2, 1, 2);
  const lijn = [...s.lijn];
  s = doe(s, gebruik("IN-rekruteringscentrum-l2"));
  assert.deepEqual(s.vraag!.opties, ["klaar", ...lijn]);
  s = antwoord(antwoord(antwoord(s, lijn[5]!), lijn[2]!), "klaar");
  assert.ok(s.aflegstapel.includes(lijn[5]!) && s.aflegstapel.includes(lijn[2]!));
  assert.deepEqual(s.vraag!.opties, s.lijn);
  s.ontwikkelstapel.push(s.lijn[4]!);
  s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => k !== "OK-dr-yuen");
  s.lijn = s.lijn.map((k, i) => (i === 4 ? "OK-dr-yuen" : k === "OK-dr-yuen" ? s.ontwikkelstapel.pop()! : k));
  s.stappen[0] = { doe: "reserveer", speler: ORSINI };
  s.vraag!.opties = s.lijn;
  s = antwoord(s, "OK-dr-yuen");
  assert.deepEqual([f(s).reserveringen, s.lijn.length, s.lijn.includes("OK-dr-yuen")], [["OK-dr-yuen"], 6, false]);
  const koopZet: Zet = { soort: "koop-kaart", speler: ORSINI, kaart: "OK-dr-yuen", betaal: "geld" };
  s.beurt!.hoofdacties = 1;
  f(s).sporen.T = 3;
  const na = doe(s, koopZet);
  assert.deepEqual([f(na).geld, f(na).reserveringen, f(na).kaarten], [97, [], ["OK-dr-yuen"]]);
  s.beurt!.speler = SARRA;
  assert.match(reden(s, { ...koopZet, speler: SARRA } as Zet)!, /niet op de ontwikkelingslijn/);
  s.beurt!.speler = ORSINI;
  assert.deepEqual(f(statusfase(s)).reserveringen, []);
});

test("Labowrak Praxidike: een L1-technologiefiche op een schip in de Dokring, en anders gesloten op je familiebord", () => {
  const s = tafel();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 1), "H2-13");
  const a = vloot(s, ORSINI, 0, "2-1");
  const kies = (x: Staat) => antwoord(ga(x, a, vak(2, 1)), "1 L1-technologiefiche naar keuze uit de voorraad");
  let na = kies(s);
  assert.deepEqual([na.vraag!.soort, na.vraag!.speler], ["gratis-fiche", ORSINI]);
  na = antwoord(na, na.vraag!.opties[0]!);
  assert.deepEqual([schipVan(na, a).fiche, f(na).fiches.length], [null, 1], "het schip ligt niet in de Dokring");
  const thuis = vloot(s, ORSINI, 1, "1-2");
  na = kies(s);
  const opSchip = na.vraag!.opties.filter((o) => typeof o === "object" && "schip" in o && o.schip).map((o) => (o as { schip: string }).schip);
  assert.deepEqual([...new Set(opSchip)], [schipVan(s, thuis).id]);
});

test("het zicht en de motor zijn het eens over de nieuwe zetten", () => {
  const soorten = new Set(motor.zetten(tafel()).map((z) => z.zet.soort));
  assert.ok(soorten.has("koop-techniek") && soorten.has("p-tegel"));
});

test("Onderhandelingsmandaat: een ander ziet de gekozen factie pas na de onthulling", () => {
  const s = begin();
  s.families[ORSINI]!.mandaat = "FA-denktank";
  assert.equal(motor.zicht(s, ORSINI).families[ORSINI]!.mandaat, "FA-denktank");
  assert.equal(motor.zicht(s, HALDEN).families[ORSINI]!.mandaat, null);
  s.biedingenOpen = true;
  assert.equal(motor.zicht(s, HALDEN).families[ORSINI]!.mandaat, "FA-denktank");
});

test("schade verdelen: een drone en een gewoon schip 1-1 zijn een andere keuze", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  const a = vloot(s, ORSINI, vak(1, 1), "2-1", "1-1", "1-1");
  van(s, a)!.schepen[2]!.drone = true;
  vloot(s, HALDEN, vak(2, 1), "1-9");
  s = ga(s, a, vak(2, 1));
  assert.equal(s.vraag!.speler, ORSINI);
  assert.equal(s.vraag!.opties.length, 3);
});

test("schade verdelen: een schip dat door EMP is geraakt is een andere keuze dan hetzelfde schip met een werkend fiche", () => {
  let s = begin();
  sporen(s, ORSINI, 3, 2);
  const schild = [...inhoud.techniek.values()].find((t) => /^Schildgenerator/.test(t.tekst))!.id;
  const emp = [...inhoud.techniek.values()].find((t) => /^EMP/.test(t.tekst))!.id;
  const a = vloot(s, ORSINI, vak(1, 1), "2-9");
  van(s, a)!.schepen[0]!.fiche = emp;
  const v = vloot(s, HALDEN, vak(2, 1), "1-2", "1-2");
  for (const x of van(s, v)!.schepen) x.fiche = schild;
  const [, tweede] = van(s, v)!.schepen;
  s = ga(s, a, vak(2, 1));
  s = antwoord(s, { inzet: van(s, a)!.schepen[0]!.id, doel: tweede!.id });
  s = antwoord(s, "pas");
  assert.equal(s.vraag!.soort, "schade");
  assert.equal(s.vraag!.opties.length, 3);
});

test("§10 zicht: hoeveel er nog te koop is, ook als een ander een fiche gesloten op haar familiebord heeft", () => {
  const s = tafel(BAY);
  const voor = motor.zicht(s, ORSINI).voorraad[`${BAY}:fiche`]!;
  f(s, HALDEN).fiches.push(`${BAY}:fiche`);
  s.verkocht[`${BAY}:upgrade`] = 1;
  for (const kijker of [ORSINI, HALDEN]) {
    const { voorraad } = motor.zicht(s, kijker);
    assert.deepEqual([voorraad[`${BAY}:fiche`], voorraad[`${BAY}:upgrade`]], [voor - 1, voor - 1]);
  }
});
