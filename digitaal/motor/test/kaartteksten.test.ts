import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { NOODSCHILD } from "../src/techniek.ts";
import { antwoord, beantwoord, doe, ga, HALDEN, inhoud, leg, LINDQVIST, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";
import { f, koop, legKaart, schipVan, tafel, valt, verder, VIER } from "./personagehulp.ts";

// De kaartteksten, het tappen en het doorgeven van 27-12-2026 (§7, §14 en Bijlage C).

const schade = (s: Staat) => Object.values((s.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((a, b) => a + b, 0);
const DENKTANK = "FA-denktank";
const GILDE = "FA-technisch-gilde";
/** Iedereen past tot de eerste vraag van deze soort. */
function totVraag(s: Staat, soort: string): Staat {
  while (s.vraag?.soort !== soort) {
    if (s.fase === "einde" || s.generatie > 1) throw new Error(`${soort} wordt niet gevraagd`);
    s.tijdlijn = [];
    s.pot = 80;
    if (s.beurt) legKaart(s, 6, "OK-senator-malbrec");
    s = s.vraag ? antwoord(s, s.vraag.opties[0]!) : pas(s).staat;
  }
  return s;
}
/** Orsini valt met `eigen` een vloot van Halden met `vijand` aan op rij 2, terwijl de kaart gekocht is. */
function vecht(kaart: string, eigen: string[], vijand: string[], vooraf: (s: Staat) => void = () => {}): Staat {
  const s = koop(kaart, vooraf);
  const a = vloot(s, ORSINI, vak(1, 1), ...eigen);
  vloot(s, HALDEN, vak(2, 1), ...vijand);
  return ga(s, a, vak(2, 1));
}

test("de kleur van het verval volgt uit verval_soort: 34 rood, 22 groen", () => {
  const kleuren = [...inhoud.ontwikkelingskaarten.values()].map((k) => k.kleur);
  assert.deepEqual([kleuren.filter((k) => k === "rood").length, kleuren.filter((k) => k === "groen").length], [34, 22]);
});

test("Gouverneur kost geld én materiaal; de Ambassadeur geeft drie dingen", () => {
  const s = valt("OK-gouverneur-van-de-instroom");
  assert.deepEqual([f(s).geld, f(s).materialen, s.pot], [48, 8, 0]);
  const na = f(koop("OK-ambassadeur-van-ganymedes"));
  assert.deepEqual([na.invloed, na.sporen.I, na.invloedskaarten.length], [5, 1, 1]);
});

test("Rechter Sebe weert rood verval van een spoor achteraan, en laat groen verval van een spoor vooraan komen", () => {
  const metSebe = (x: Staat) => {
    f(x).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
  };
  assert.equal(f(valt("OK-commodore-rhea", metSebe)).bezoek.length, 0);
  assert.equal(f(valt("OK-handelsmagnaat-kesh", metSebe)).bezoek.length, 1);
});

// ---------------------------------------------------------------- doorgeven naar links

/** De plaatsen aan tafel zijn Orsini, Halden, Lindqvist, Sarra; de beurtvolgorde is anders. */
const andereVolgorde = (x: Staat) => (x.beurtvolgorde = [ORSINI, SARRA, HALDEN, LINDQVIST]);

test("Verstekelingen gaan naar links aan tafel, niet in beurtvolgorde", () => {
  let s = valt("OK-verstekelingen", (x) => ((f(x, HALDEN).P = 0), andereVolgorde(x)));
  const langs: string[] = [];
  while (s.vraag?.soort === "opvang") {
    langs.push(s.vraag.speler);
    s = antwoord(s, "doorgeven");
  }
  assert.deepEqual(langs, [HALDEN, LINDQVIST, SARRA, ORSINI]);
});

test("Handelsraad-lid gaat één keer rond naar links; de laatste familie houdt hem", () => {
  let s = valt("OK-handelsraad-lid", andereVolgorde);
  for (const id of [ORSINI, HALDEN, LINDQVIST]) {
    assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [id, ["houden", "doorgeven"]]);
    s = antwoord(s, "doorgeven");
  }
  assert.equal(s.vraag, null);
  assert.deepEqual([f(s, SARRA).geld, f(s, SARRA).bezoek.map((b) => b.kaart)], [50 - 6 + 12, ["OK-handelsraad-lid"]]);
});

test("Handelsraad-lid slaat de familie met Rechter Sebe over bij het doorgeven", () => {
  const s = valt("OK-handelsraad-lid", (x) => {
    f(x, HALDEN).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
  });
  assert.equal(antwoord(s, "doorgeven").vraag!.speler, LINDQVIST);
});

// ---------------------------------------------------------------- verval

test("Aldric: de twee kaarten blijven in dezelfde volgorde en alleen de bezochte familie ziet ze", () => {
  const s = tafel();
  for (const id of VIER.slice(1)) f(s, id).sporen.T = 3;
  s.beurt!.speler = SARRA;
  s.stappen = s.stappen.filter((x) => x.doe !== "beurt");
  legKaart(s, 6, "OK-kwantumfysicus-aldric");
  const [een, twee] = s.ontwikkelstapel;
  const uit = pas(s);
  assert.deepEqual([uit.staat.vraag, uit.staat.lijn[0], uit.staat.ontwikkelstapel[0]], [null, een, twee]);
  const namen = [een, twee].map((k) => inhoud.ontwikkelingskaarten.get(k!)!.naam);
  const gezien = uit.gebeurtenissen.filter((g) => namen.every((n) => g.tekst.includes(n)));
  assert.deepEqual(gezien.map((g) => g.alleenVoor), [ORSINI]);
  assert.equal(uit.onthuld, true);
});

test("Prototype-Navigator valt: de bovenste kaart van laag 2 of 3 komt op een leeg vakje naar keuze", () => {
  let s = valt("OK-prototype-navigator", (x) => (x.laagdecks["2"] = ["H2-01", ...x.laagdecks["2"].filter((k) => k !== "H2-01")]));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, [{ laag: 2 }, { laag: 3 }]]);
  s = antwoord(s, { laag: 2 });
  assert.equal(s.vraag!.opties.length, 6);
  s = beantwoord(antwoord(s, { vak: vak(3, 2) }));
  assert.deepEqual([s.grid[vak(3, 2)]!.kaart, s.vloten.length], ["H2-01", 0]);
});

test("Osei en Kade vallen: een Richtlaser of Noodschild op een schip zonder tech, eenmalig", () => {
  const vooraf = (x: Staat) => {
    f(x).sporen.T = 3;
    f(x).sporen.D = 2;
    vloot(x, ORSINI, vak(1, 1), "2-9", "2-9");
    vloot(x, HALDEN, vak(2, 1), "3-9", "1-9");
    schipVan(x, x.vloten[0]!.id, 1).fiche = "IN-engineering-bay-l1:fiche";
  };
  // Eén schip is vrij; het familiebord kan ook.
  const opSchip = (x: Staat) => {
    assert.deepEqual(x.vraag!.opties.map((o) => (o as { schip: string | null }).schip), [schipVan(x, x.vloten[0]!.id).id, null]);
    return antwoord(x, x.vraag!.opties[0]!);
  };
  let s = opSchip(valt("OK-kapitein-generaal-osei", vooraf));
  assert.match(inhoud.techniek.get(schipVan(s, s.vloten[0]!.id).fiche!)!.tekst, /^Richtlaser/);
  const inzet = { inzet: schipVan(s, s.vloten[0]!.id).id };
  s = ga(s, s.vloten[0]!.id, vak(2, 1));
  assert.deepEqual(s.vraag!.opties, ["pas", inzet]);
  s = antwoord(s, inzet);
  assert.deepEqual([schade(s), schipVan(s, s.vloten[0]!.id).fiche], [5, null]);

  s = opSchip(valt("OK-veteraan-kade", vooraf));
  assert.match(inhoud.techniek.get(schipVan(s, s.vloten[0]!.id).fiche!)!.tekst, /^Noodschild/);
  s = antwoord(ga(s, s.vloten[0]!.id, vak(2, 1)), inzet);
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual([s.vraag!.speler, schade(s)], [ORSINI, 3]);

  s = valt("OK-veteraan-kade");
  assert.deepEqual([s.vraag, f(s).bezoek.length, f(s).fiches], [null, 1, [NOODSCHILD]], "zonder schip gaat het fiche naar het familiebord");
});

test("Richtlaser en Noodschild zijn nergens te koop of gratis te kiezen", () => {
  const s = koop("OK-werktuigkundige", (x) => vloot(x, ORSINI, 0, "2-1"));
  assert.ok(!JSON.stringify(s.vraag!.opties).includes("OK-"));
  const t = tafel();
  f(t).sporen.T = 9;
  const schip = schipVan(t, vloot(t, ORSINI, 0, "2-1")).id;
  for (const { id } of [...inhoud.techniek.values()].filter((x) => /^(Richtlaser|Noodschild)/.test(x.tekst))) {
    assert.match(reden(t, { soort: "koop-techniek", speler: ORSINI, techniek: id, schip, subactie: false })!, /niet in het spel/);
  }
});

test("Kolonel Reyk valt: 4 geld soldij of een schip naar keuze", () => {
  assert.equal(f(valt("OK-kolonel-reyk")).geld, 46, "zonder schip betaal je");
  const s = valt("OK-kolonel-reyk", (x) => vloot(x, ORSINI, 0, "2-1", "1-2"));
  const [een, twee] = s.vloten[0]!.schepen.map((x) => x.id);
  assert.deepEqual(s.vraag!.opties, ["4 geld", een, twee]);
  assert.equal(f(antwoord(s, "4 geld")).geld, 46);
  const na = antwoord(s, een!);
  assert.deepEqual([f(na).geld, na.vloten[0]!.schepen.map((x) => x.id)], [50, [twee]]);
  const werf = valt("OK-kolonel-reyk", (x) => {
    vloot(x, ORSINI, 0, "2-1");
    f(x).geld = 2;
  });
  assert.deepEqual([werf.vloten.length, f(werf).geld], [0, 2], "met 2 geld blijft alleen het schip over");
  assert.equal(f(valt("OK-kolonel-reyk", (x) => (f(x).geld = 2))).geld, 0, "kan geen van beide, dan geef je het geld dat je hebt");
});

test("Kolonel Reyk: het laatste schip weg is de vloot weg", () => {
  const s = valt("OK-kolonel-reyk", (x) => (vloot(x, ORSINI, 0, "2-1"), (f(x).geld = 0)));
  assert.equal(s.vloten.length, 0);
});

// ---------------------------------------------------------------- De Zwarte Kaper valt

/** De Kaper valt terwijl Halden vooraan staat op het I-spoor. */
const kaper = (vooraf: (s: Staat) => void = () => {}) =>
  valt("OK-de-zwarte-kaper", (x) => {
    f(x, HALDEN).sporen.I = 4;
    x.laagdecks["2"] = ["H2-01", ...x.laagdecks["2"].filter((k) => k !== "H2-01")];
    vooraf(x);
  });
const piraten = (s: Staat) => s.vloten.filter((v) => v.eigenaar === null);

test("De Zwarte Kaper valt: wie vooraan staat op I legt de laag-2-kaart met een piratenschip 4-3", () => {
  let s = kaper((x) => vloot(x, SARRA, vak(2, 2), "2-1"));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties.length], [HALDEN, 5], "niet op het vakje met een vloot");
  s = beantwoord(antwoord(s, { vak: vak(2, 1) }));
  assert.equal(s.grid[vak(2, 1)]!.kaart, "H2-01");
  assert.deepEqual(piraten(s).map((v) => [v.vak, v.schepen[0]!.aanval, v.schepen[0]!.verdediging, v.tot]), [[vak(2, 1), 4, 3, null]]);
  assert.deepEqual([VIER.flatMap((id) => f(s, id).bezoek), s.aflegstapel.includes("OK-de-zwarte-kaper")], [[], true]);
});

test("De Zwarte Kaper bij een volle laag 2: geen kaart, alleen een piratenschip waar geen vloot staat", () => {
  let s = kaper((x) => {
    const kaarten = x.laagdecks["2"].filter((k) => inhoud.hemellichamen.get(k)!.soort === "hemellichaam").slice(0, 6);
    kaarten.forEach((k, i) => leg(x, 3 + i, k));
    vloot(x, SARRA, vak(2, 2), "2-1");
  });
  const stapel = s.laagdecks["2"].length;
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties.length], [HALDEN, 5]);
  s = antwoord(s, { vak: vak(3, 3) });
  assert.deepEqual([piraten(s)[0]!.vak, s.laagdecks["2"].length], [vak(3, 3), stapel]);
});

test("De Zwarte Kaper trekt een non-kaart: die doet haar werk en het piratenschip komt er toch", () => {
  const blanco = "N2-02";
  let s = kaper((x) => (x.laagdecks["2"] = [blanco, ...x.laagdecks["2"].filter((k) => k !== blanco)]));
  s = antwoord(s, { vak: vak(2, 3) });
  assert.deepEqual([s.hemelWeg.at(-1), s.grid[vak(2, 3)]!.kaart, piraten(s)[0]!.vak], [blanco, null, vak(2, 3)]);
});

test("wie het piratenschip verslaat, krijgt het hemellichaam eronder pas in stap 4 (§11, Bijlage C)", () => {
  const strijd = () => {
    let s = tafel();
    sporen(s, ORSINI, 3, 2);
    leg(s, vak(2, 1), "H2-01");
    van(s, vloot(s, null, vak(2, 1), "1-1"))!.tot = 1;
    const a = vloot(s, ORSINI, vak(1, 1), "2-9");
    s = ga(s, a, vak(2, 1));
    while (s.vraag?.soort === "schade") s = antwoord(s, s.vraag.opties[0]!);
    return beantwoord(s);
  };
  const { vp } = inhoud.hemellichamen.get("H2-01")!;
  let s = strijd();
  assert.deepEqual([f(s).vp, s.grid[vak(2, 1)]!.bezetter], [0, null]);
  s = totVraag(s, "aanschaf");
  assert.deepEqual([f(s).vp, s.grid[vak(2, 1)]!.bezetter], [vp, ORSINI]);
  // Wie voor stap 4 wordt verjaagd, krijgt niets.
  s = strijd();
  s.vloten = [];
  vloot(s, HALDEN, vak(2, 1), "2-1");
  s = totVraag(s, "aanschaf");
  assert.deepEqual([f(s).vp, f(s, HALDEN).vp], [0, vp]);
});

test("§11 Safe Haven met een piratenschip: het wacht daar en doet niets", () => {
  let s = tafel();
  sporen(s, ORSINI, 3, 2);
  leg(s, vak(2, 1), "S2-02");
  const piraat = vloot(s, null, vak(2, 1), "4-3");
  const a = vloot(s, ORSINI, vak(1, 1), "2-1");
  const over = reden(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(3, 1) });
  van(s, piraat)!.vak = vak(6, 3);
  assert.equal(over, reden(s, { soort: "beweeg", speler: ORSINI, vloot: a, doel: vak(3, 1) }), "het piratenschip blokkeert niet");
  van(s, piraat)!.vak = vak(2, 1);
  s = ga(s, a, vak(2, 1));
  assert.deepEqual([s.gevecht, van(s, piraat)!.vak, van(s, a)!.vak, s.beurt!.hoofdacties], [null, vak(2, 1), vak(2, 1), 2]);
});

// ---------------------------------------------------------------- kopen en tappen

test("De Zwarte Kaper en Kolonel Reyk: één keer +2 aanval in één gevechtsronde", () => {
  for (const kaart of ["OK-de-zwarte-kaper", "OK-kolonel-reyk"]) {
    let s = vecht(kaart, ["2-9"], ["1-9", "1-9"]);
    assert.deepEqual(s.vraag!.opties, ["pas", { inzet: kaart }]);
    s = antwoord(s, { inzet: kaart });
    assert.deepEqual([schade(s), f(s).getapt], [4, [kaart]]);
    s = verder(beantwoord(s));
    assert.deepEqual(f(s).getapt, [kaart], "eenmalig: de kaart draait niet terug");
  }
});

test("Veteraan Kade: het schip gaat weg nadat de aanval vaststaat en vóór het verdelen van de schade", () => {
  let s = vecht("OK-veteraan-kade", ["3-9", "2-9"], ["4-9", "1-9"], (x) => (f(x).sporen.I = 3));
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["evacuatie", ORSINI]);
  const [een, twee] = s.vloten[0]!.schepen.map((x) => x.id);
  assert.deepEqual(s.vraag!.opties, ["niet", ...[een, twee].flatMap((schip) => [0, 1, 2].map((vak) => ({ schip, vloot: "nieuw", vak })))]);
  s.vloten[0]!.schepen[0]!.schade = 2;
  s = antwoord(s, { schip: een!, vloot: "nieuw", vak: 1 });
  assert.deepEqual([s.vraag!.speler, schade(s)], [HALDEN, 5], "de aanval van het schip telt nog mee");
  const basis = s.vloten.find((v) => v.eigenaar === ORSINI && v.vak === 1)!;
  assert.deepEqual(basis.schepen.map((x) => [x.id, x.schade]), [[een, 2]]);
  s = antwoord(s, s.vraag!.opties[0]!);
  // Er is nog één schip over: dat krijgt alle schade. Er is niets gesneuveld, dus Orsini trekt terug.
  assert.deepEqual([van(s, s.vloten[0]!.id)!.schepen.map((x) => [x.id, x.schade]), f(s).getapt], [[[twee, 5]], ["OK-veteraan-kade"]]);
});

test("Veteraan Kade: het laatste schip van de vloot weg is het einde van het gevecht", () => {
  let s = vecht("OK-veteraan-kade", ["2-1"], ["4-9"]);
  const schip = s.vloten[0]!.schepen[0]!.id;
  s = antwoord(s, { schip, vloot: "nieuw", vak: 2 });
  s = beantwoord(s);
  assert.equal(s.gevecht, null);
  const eigen = s.vloten.filter((v) => v.eigenaar === ORSINI);
  assert.deepEqual(eigen.map((v) => [v.vak, v.schepen.map((x) => x.id)]), [[2, [schip]]]);
  assert.equal(s.vloten.find((v) => v.eigenaar === HALDEN)!.schepen[0]!.schade, 2);
});

test("Veteraan Kade: met plaats in een vloot in de Dokring kan het schip daarbij; een nieuwe vloot mag boven de limiet", () => {
  let s = vecht("OK-veteraan-kade", ["2-9", "2-9"], ["1-9"]);
  s = antwoord(s, s.vraag!.opties[1]!);
  assert.deepEqual(s.vloten.filter((v) => v.eigenaar === ORSINI).map((v) => v.extra), [false, true]);
  s = vecht("OK-veteraan-kade", ["2-9", "2-9"], ["1-9"], (x) => vloot(x, ORSINI, 0, "2-1"));
  const thuis = s.vloten.find((v) => v.vak === 0)!.id;
  assert.equal((s.vraag!.opties[1] as { vloot: string }).vloot, thuis);
  s = antwoord(s, s.vraag!.opties[1]!);
  assert.equal(van(s, thuis)!.schepen.length, 2);
});

test("Bergingskapitein: 1 materiaal per gesneuveld schip na een gevecht, hooguit één keer per ronde", () => {
  let s = vecht("OK-bergingskapitein", ["4-9", "4-9"], ["1-1", "1-1"], (x) => sporen(x, ORSINI, 4, 7, 6));
  while (s.vraag?.soort === "schade") s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties], ["berging", ORSINI, ["niet", "2 materialen"]]);
  const voor = f(s).materialen;
  const bewaard = antwoord(s, "niet");
  assert.deepEqual([f(bewaard).materialen, f(bewaard).getapt], [voor, []]);
  s = beantwoord(antwoord(s, "2 materialen"));
  assert.equal(f(s).materialen, voor + 2);
  // In dezelfde ronde niet nog eens, ook niet na een gevecht van anderen.
  const tweede = (x: Staat) => {
    x.beurt!.speler = SARRA;
    x.beurt!.gridacties = 1;
    sporen(x, SARRA, 3, 2);
    const a = vloot(x, SARRA, vak(1, 3), "4-9");
    vloot(x, LINDQVIST, vak(2, 3), "1-1");
    x = ga(x, a, vak(2, 3));
    while (x.vraag?.soort === "schade") x = antwoord(x, x.vraag.opties[0]!);
    return x.vraag?.soort;
  };
  assert.notEqual(tweede(structuredClone(s)), "berging");
  s = verder(s);
  assert.deepEqual(f(s).getapt, [], "aan het einde van de ronde draait de kaart terug");
  assert.equal(tweede(s), "berging");
});

test("Bergingskapitein: een schip dat buiten een gevecht verdwijnt, telt niet", () => {
  const s = valt("OK-kolonel-reyk", (x) => {
    vloot(x, ORSINI, 0, "2-1", "2-1");
    f(x).kaarten = ["OK-bergingskapitein"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-bergingskapitein");
  });
  assert.equal(f(antwoord(s, s.vraag!.opties[1]!)).materialen, 9);
});

const twee = (...biedingen: [string, 1 | 3 | 5][]): Zet => ({
  soort: "bied-dubbel", speler: ORSINI, biedingen: biedingen.map(([factie, munt]) => ({ factie, munt })),
});

test("Protocolchef: één keer twee munten op twee facties in één hoofdactie, en je betaalt beide", () => {
  assert.match(reden(tafel(), twee([DENKTANK, 3], [GILDE, 5]))!, /Protocolchef/);
  let s = koop("OK-protocolchef");
  assert.match(reden(s, twee([DENKTANK, 3], [GILDE, 5]))!, /hoofdactie/);
  s.beurt!.hoofdacties = 2;
  assert.match(reden(s, twee([DENKTANK, 3], [DENKTANK, 5]))!, /verschillende/);
  assert.match(reden(s, twee([DENKTANK, 3]))!, /twee munten/);
  assert.match(reden(s, twee([DENKTANK, 3], ["FA-niets", 5]))!, /factie/);
  const geld = f(s).geld;
  f(s).geld = 7;
  assert.match(reden(s, twee([DENKTANK, 3], [GILDE, 5]))!, /8 geld/);
  f(s).geld = geld;
  const uit = motor.doe(s, twee([DENKTANK, 3], [GILDE, 5]));
  s = uit.staat;
  assert.deepEqual([f(s).geld, s.beurt!.hoofdacties, f(s).getapt], [geld - 8, 1, ["OK-protocolchef"]]);
  assert.deepEqual(f(s).biedingen, [{ factie: DENKTANK, munt: 3 }, { factie: GILDE, munt: 5 }]);
  assert.ok(!uit.gebeurtenissen.some((g) => !g.alleenVoor && /Denktank|Gilde/.test(g.tekst)), "de facties blijven geheim");
  assert.match(reden(s, twee([DENKTANK, 3], [GILDE, 5]))!, /Protocolchef/);
});

test("Protocolchef: de motor biedt alle tweetallen aan; moet je open bieden, dan liggen beide munten open", () => {
  const s = koop("OK-protocolchef");
  s.beurt!.hoofdacties = 1;
  const dubbel = () => motor.zetten(s).filter((z) => z.zet.soort === "bied-dubbel");
  assert.deepEqual([dubbel().length, dubbel().every((z) => z.reden === null)], [90, true]);
  f(s).bezoek = [{ kaart: "OK-dubbelagent", generatie: 1, ronde: 1, loge: false, wacht: true }];
  assert.match(reden(s, twee([DENKTANK, 3], [GILDE, 5]))!, /open/);
  const na = doe(s, dubbel().find((z) => z.reden === null)!.zet);
  assert.ok(f(na).biedingen.length === 2 && f(na).biedingen.every((b) => b.open));
  assert.equal(f(na).bezoek[0]!.wacht, false);
});

test("Dubbelagent: na de onthulling verplaats je één eigen munt, ook naar een factie waar je nog niet stond", () => {
  let s = koop("OK-dubbelagent");
  f(s).biedingen = [{ factie: DENKTANK, munt: 5 }];
  f(s, HALDEN).biedingen = [{ factie: DENKTANK, munt: 3 }];
  s = totVraag(s, "kaartmoment");
  assert.deepEqual([s.vraag!.speler, s.biedingenOpen, s.vraag!.opties], [ORSINI, true, ["pas", "Dubbelagent"]]);
  assert.equal(antwoord(s, "pas").rangorde[DENKTANK]![0], ORSINI);
  s = antwoord(s, "Dubbelagent");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties.length], ["munt-verplaatsen", 4]);
  s = antwoord(s, { munt: 5, van: DENKTANK, naar: GILDE });
  assert.deepEqual([s.rangorde[DENKTANK]![0], s.rangorde[GILDE]![0]], [HALDEN, ORSINI]);
});

/** Orsini kocht Mira en bood 3; de anderen boden wat hier staat. */
function mira(biedingen: Record<string, number>): Staat {
  const s = koop("OK-gezant-mira");
  for (const [id, munt] of Object.entries({ [ORSINI]: 3, ...biedingen })) f(s, id).biedingen = [{ factie: GILDE, munt: munt as 1 }];
  return s;
}

test("Gezant Mira: je 2e plaats telt als 1e, je 3e als 2e", () => {
  const bijMira = (biedingen: Record<string, number>) => totVraag(mira(biedingen), "kaartmoment");
  // Er is maar één factie waar haar marker omhoog kan, dus die hoeft Orsini niet te kiezen.
  const zet = (x: Staat) => antwoord(x, "Gezant Mira");
  let s = bijMira({ [HALDEN]: 5, [SARRA]: 1 });
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["pas", "Gezant Mira"]]);
  assert.deepEqual(antwoord(s, "pas").rangorde[GILDE], [HALDEN, ORSINI, SARRA]);
  s = zet(s);
  assert.deepEqual([s.rangorde[GILDE], s.gildevolgorde], [[ORSINI, HALDEN, SARRA], [ORSINI, HALDEN, SARRA]]);
  assert.deepEqual(zet(bijMira({ [HALDEN]: 5, [SARRA]: 5 })).rangorde[GILDE], [HALDEN, ORSINI, SARRA]);
  // Met een bod van 1 staat Orsini op 3 en is plaats 2 leeg (§7).
  assert.deepEqual(zet(bijMira({ [HALDEN]: 5, [ORSINI]: 1 })).rangorde[GILDE], [HALDEN, ORSINI, null]);
});

test("Gezant Mira helpt niet als je 1e staat, 4e staat of niet op de factie staat (§7)", () => {
  for (const s of [mira({}), mira({ [HALDEN]: 5, [SARRA]: 5, [LINDQVIST]: 5 }), koop("OK-gezant-mira")]) {
    assert.throws(() => totVraag(s, "kaartmoment"), /wordt niet gevraagd/);
  }
});

// ---------------------------------------------------------------- randgevallen

test("De Zwarte Kaper met een leeg laagdeck: alleen het piratenschip; na een non-kaart alleen op een vakje zonder hemellichaam", () => {
  const leeg = kaper((x) => (x.laagdecks["2"] = []));
  assert.deepEqual([leeg.vraag!.soort, leeg.vraag!.opties.length], ["piraat-plek", 6]);
  const s = kaper((x) => {
    leg(x, vak(2, 1), "H2-05");
    x.laagdecks["2"] = ["N2-02", ...x.laagdecks["2"].filter((k) => k !== "N2-02")];
  });
  assert.equal(s.vraag!.opties.length, 5);
});

test("§5 stap 9: gekochte personages liggen de hele statusfase en gaan daarna weg, ook omgedraaid", () => {
  let s = koop("OK-kolonel-reyk");
  f(s).getapt = ["OK-kolonel-reyk"];
  s = totVraag(s, "aanschaf");
  assert.deepEqual([f(s).kaarten, f(s).getapt], [["OK-kolonel-reyk"], ["OK-kolonel-reyk"]]);
  s = beantwoord(s, (x) => (x.vraag!.opties.includes("pas") ? "pas" : x.vraag!.opties[0]!));
  assert.equal(s.generatie, 2);
  assert.deepEqual([f(s).kaarten, f(s).getapt], [[], []]);
  assert.ok(s.aflegstapel.includes("OK-kolonel-reyk"));
});

test("Bergingskapitein: schepen van beide kanten tellen samen, en zonder gesneuveld schip wordt er niets gevraagd", () => {
  let s = vecht("OK-bergingskapitein", ["4-1", "4-9"], ["1-1", "1-1"]);
  while (s.vraag?.soort === "schade") {
    const opties = s.vraag.opties as { schade: Record<string, number> }[];
    const zwak = van(s, s.gevecht!.aanvaller)!.schepen[0]!.id;
    s = antwoord(s, opties.find((o) => o.schade[zwak] === 1) ?? opties[0]!);
  }
  assert.deepEqual(s.vraag!.opties, ["niet", "3 materialen"]);
  // Er sneuvelt niets: Orsini trekt meteen terug naar de Dokring.
  s = beantwoord(vecht("OK-bergingskapitein", ["1-9"], ["1-9"]), (x) => {
    assert.notEqual(x.vraag!.soort, "berging");
    return x.vraag!.opties[0]!;
  });
  assert.equal(s.gevecht, null);
});

test("Bergingskapitein: ook na een gevecht dat met terugtrekken eindigt", () => {
  let s = vecht("OK-bergingskapitein", ["4-1", "1-9"], ["1-9", "1-9"]);
  while (s.vraag?.soort === "schade") {
    const zwak = van(s, s.gevecht!.aanvaller)!.schepen[0]!.id;
    const opties = s.vraag.opties as { schade: Record<string, number> }[];
    s = antwoord(s, opties.find((o) => o.schade[zwak] === 1) ?? opties[0]!);
  }
  while (s.vraag?.soort === "terugtocht") s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.gevecht, s.vraag?.soort, s.vraag?.opties], [null, "berging", ["niet", "1 materialen"]]);
});

test("Veteraan Kade: een volle vloot in de Dokring heeft geen plaats, en schade boven de eigen verdediging vervalt met de Decoy Suite", () => {
  let s = vecht("OK-veteraan-kade", ["2-9", "2-9"], ["1-9"], (x) => vloot(x, ORSINI, 0, "2-1", "2-1", "2-1"));
  assert.ok(s.vraag!.opties.slice(1).every((o) => (o as { vloot: string }).vloot === "nieuw"));
  s = vecht("OK-veteraan-kade", ["2-2", "2-2"], ["1-9"]);
  const schip = s.vloten[0]!.schepen[0]!;
  schip.schade = 3;
  s = antwoord(s, { schip: schip.id, vloot: "nieuw", vak: 0 });
  assert.equal(s.vloten.flatMap((v) => v.schepen).find((x) => x.id === schip.id)!.schade, 1);
});

test("Zwarte Markt van Kalyke met een piratenschip erop: het nieuwe piratenschip komt in de plaats", () => {
  const s = tafel();
  const plek = vak(4, 1);
  leg(s, plek, "S3-01");
  van(s, vloot(s, null, plek, "4-3"))!.tot = 2;
  const na = totVraag(s, "aanschaf");
  assert.deepEqual(na.vloten.map((v) => [v.eigenaar, v.vak, v.tot]), [[null, plek, 2]]);
});
