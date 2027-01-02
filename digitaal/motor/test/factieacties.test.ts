import assert from "node:assert/strict";
import { test } from "node:test";
import { BELONINGEN } from "../src/facties.ts";
import type { Staat, Zet } from "../src/staat.ts";
import { Tafel } from "../src/tafel.ts";
import { antwoord, doe, HALDEN, inhoud, motor, naarStatusfase, ORSINI, reden, sporen } from "./hulp.ts";
import { f, legKaart, tafel } from "./personagehulp.ts";

const KANTOOR = "IN-diplomatiek-kantoor-l1";
const met = (acties: string[], vooraf: (s: Staat) => void = () => {}): Staat => {
  const s = tafel();
  f(s).acties = acties;
  if (!s.tegels.some((t) => t.id === KANTOOR)) s.tegels.push({ id: KANTOOR, actief: true });
  s.aanbod = s.aanbod.filter((id) => id !== KANTOOR);
  vooraf(s);
  return s;
};
const dicht = (s: Staat) => void (s.tegels.find((t) => t.id === KANTOOR)!.actief = false);
const herstel = (bron: "reparatie" | "FA-technisch-gilde"): Zet => ({ soort: "gilde-herstel", speler: ORSINI, tegel: KANTOOR, bron });

test("§7 Reparatie: herstel gratis een tegel en gebruik hem meteen, samen één hoofdactie", () => {
  const s = met(["reparatie"], dicht);
  let na = doe(s, herstel("reparatie"));
  assert.deepEqual([na.tegels.find((t) => t.id === KANTOOR)!.actief, na.beurt!.hoofdacties, f(na).geld, f(na).acties], [true, 0, 50, []]);
  assert.equal(na.vraag!.soort, "tegelgebruik");
  na = antwoord(na, { soort: "p-tegel", speler: ORSINI, tegel: KANTOOR });
  assert.equal(f(na).invloedskaarten.length, 2);
  assert.match(reden(met(["reparatie"]), herstel("reparatie"))!, /niet ondergelopen/);
  assert.match(reden(met([], dicht), herstel("reparatie"))!, /niet gewonnen/);
});

test("§7 Noodreparatie, de basis ability van het Gilde: hetzelfde, één keer per biedfase, ook met een Geleende pas", () => {
  const s = met([], dicht);
  assert.match(reden(s, herstel("FA-technisch-gilde"))!, /ability/);
  f(s).abilities = ["FA-technisch-gilde"];
  const na = doe(s, herstel("FA-technisch-gilde"));
  assert.deepEqual(f(na).gebruikt, ["FA-technisch-gilde"]);
  const pas = met([], dicht);
  const kaart = [...inhoud.invloedskaarten.values()].find((k) => k.bord === "IE-geleende-pas")!.id;
  f(pas).invloedskaarten = [kaart];
  const geleend = doe(pas, { soort: "invloedskaart", speler: ORSINI, kaart, gebruik: "bord", keuze: "FA-technisch-gilde" }, herstel("FA-technisch-gilde"));
  assert.deepEqual([f(geleend).gebruikt, f(geleend).invloedskaarten], [[], []]);
});

test("§7 Versnelde Bouw: koop een tegel volgens de gewone regels en gebruik hem meteen; hij komt boven op je 2 tegels", () => {
  const s = met(["versnelde-bouw"], (x) => {
    x.tegels = x.tegels.filter((t) => t.id !== KANTOOR);
    x.aanbod = [KANTOOR, "IN-academie-l3"];
    Object.assign(f(x).sporen, { T: 1 });
  });
  const zet = (tegel: string): Zet => ({ soort: "versnelde-bouw", speler: ORSINI, tegel });
  assert.match(reden(s, zet("IN-academie-l3"))!, /T ≥ 6/);
  const na = doe(s, zet(KANTOOR));
  assert.deepEqual([50 - f(na).geld, 9 - f(na).materialen, f(na).extraAanschaf, f(na).sporen.G, na.vraag!.soort], [2, 1, 0, 1, "tegelgebruik"]);
  assert.deepEqual(na.tegels.find((t) => t.id === KANTOOR), { id: KANTOOR, actief: true, nieuw: true, koper: ORSINI });
  const vol = structuredClone(s);
  f(vol).extraAanschaf = -2;
  assert.equal(reden(vol, zet(KANTOOR)), null, "ook als je er al 2 kocht");
  assert.equal(motor.zetten(met([])).some((z) => z.zet.soort === "versnelde-bouw"), false);
});

test("§7 Gerichte Brownout: niemand gebruikt de tegel nog in deze biedfase, daarna weer wel", () => {
  let s = doe(met(["gerichte-brownout"]), { soort: "brownout", speler: ORSINI, tegel: KANTOOR });
  s.beurt!.speler = HALDEN;
  s.beurt!.hoofdacties = 1;
  assert.match(reden(s, { soort: "p-tegel", speler: HALDEN, tegel: KANTOOR })!, /Brownout/);
  s.pot = 90;
  s = naarStatusfase(s);
  while (s.vraag && s.generatie === 1) s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual(s.brownout, []);
});

test("§7 Technological Prowess: het effect van een kaart met een T-eis, zonder te betalen", () => {
  const met6 = (kaart: string, T: number) => met(["technological-prowess"], (x) => {
    legKaart(x, 3, kaart);
    f(x).sporen.T = T;
  });
  const metEis = [...inhoud.ontwikkelingskaarten.values()].find((k) => k.voorwaarde.T && k.opbrengst)!;
  const zet = (kaart: string): Zet => ({ soort: "prowess", speler: ORSINI, kaart });
  const na = doe(met6(metEis.id, 9), zet(metEis.id));
  assert.deepEqual([50 <= f(na).geld, f(na).kaarten, na.lijn.includes(metEis.id), f(na).acties, na.beurt!.hoofdacties], [true, [metEis.id], false, [], 0]);
  assert.match(reden(met6(metEis.id, 0), zet(metEis.id))!, /T ≥/);
  // Het telt als aankoop voor 0 geld, dus een Incentive op het kopen is vervuld.
  const beloond = met6(metEis.id, 9);
  beloond.incentives = [{ id: "I1", eigenaar: HALDEN, doel: { soort: "kaart", actie: "kopen", kaart: metEis.id }, deelnemers: [ORSINI], beloning: 3 }];
  assert.deepEqual(doe(beloond, zet(metEis.id)).incentives, []);
  assert.match(reden(met6("OK-marktspeculant", 9), zet("OK-marktspeculant"))!, /technologievoorwaarde/);
});

const INVLOEDTEGEL = [...inhoud.tegels.values()].find((t) => t.activering && t.activering.invloed >= 2)!;
const metCorporatie = (invloed: number, geld = 50) => met([], (x) => {
  if (!x.tegels.some((t) => t.id === INVLOEDTEGEL.id)) x.tegels.push({ id: INVLOEDTEGEL.id, actief: true });
  Object.assign(f(x).sporen, { G: 9, T: 9, D: 9, I: 9 });
  Object.assign(f(x), { invloed, geld, P: 5, abilities: ["FA-corporatie"] });
});
const tegelzet: Zet = { soort: "p-tegel", speler: ORSINI, tegel: INVLOEDTEGEL.id };

test("§7 Corporatie: 3 geld telt als 1 invloed; wat je tekortkomt gaat vanzelf met geld, niet bij ruilen", () => {
  const { invloed, geld } = INVLOEDTEGEL.activering!;
  const s = metCorporatie(invloed - 1);
  const zonder = structuredClone(s);
  f(zonder).abilities = [];
  assert.match(reden(zonder, tegelzet)!, /invloed/);
  const na = antwoord(doe(s, tegelzet), { metGeld: 0 });
  assert.deepEqual([50 - f(na).geld, f(na).invloed], [3 + geld, 0]);
  f(s).geld = geld + 2;
  assert.match(reden(s, tegelzet)!, /invloed/);
  f(s).invloed = 0;
  assert.match(reden(s, { soort: "ruil", speler: ORSINI, conversies: ["invloed-voor-materiaal"] })!, /invloed/);
});

test("§7 Corporatie: ook met genoeg invloed kies je zelf hoeveel je met geld betaalt, voordat de tegel iets doet", () => {
  const { invloed, geld } = INVLOEDTEGEL.activering!;
  const s = doe(metCorporatie(invloed), tegelzet);
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["corporatie", Array.from({ length: invloed + 1 }, (_, metGeld) => ({ metGeld }))]);
  assert.equal(f(s).invloedskaarten.length, 0, "eerst betalen, dan pas kaarten zien");
  const na = antwoord(s, { metGeld: invloed });
  assert.deepEqual([50 - f(na).geld, f(na).invloed, f(na).invloedskaarten.length > 0], [3 * invloed + geld, invloed, true]);
  const krap = doe(metCorporatie(invloed, geld + 3), tegelzet);
  assert.deepEqual(krap.vraag!.opties, [{ metGeld: 0 }, { metGeld: 1 }]);
  assert.equal(doe(metCorporatie(invloed, geld + 2), tegelzet).vraag, null, "zonder geld valt er niets te kiezen");
});

test("§7 Corporatie met een Geleende pas: de kaart is alleen op als je er iets mee betaalt", () => {
  const { invloed } = INVLOEDTEGEL.activering!;
  const s = metCorporatie(invloed);
  const kaart = [...inhoud.invloedskaarten.values()].find((k) => k.bord === "IE-geleende-pas")!.id;
  Object.assign(f(s), { abilities: [], invloedskaarten: [kaart] });
  const vraag = doe(s, { soort: "invloedskaart", speler: ORSINI, kaart, gebruik: "bord", keuze: "FA-corporatie" }, tegelzet);
  assert.ok(f(antwoord(vraag, { metGeld: 0 })).invloedskaarten.includes(kaart));
  assert.ok(antwoord(vraag, { metGeld: 1 }).invloedsafleg.includes(kaart));
});

const HOF = "IN-hooggerechtshof-l3";
const verplaats = (tegel: string, naar: number): Zet => ({ soort: "herstructurering", speler: ORSINI, tegel, naar });
const metHof = (vooraf: (s: Staat) => void = () => {}) => met(["herstructurering"], (x) => {
  x.aanbod = x.aanbod.filter((id) => id !== HOF);
  x.tegels.push({ id: HOF, actief: true });
  sporen(x, ORSINI, 9, 9, 9);
  vooraf(x);
});

test("§7 Herstructurering: een tegel gaat 1 level omhoog of omlaag, als daar plek is; niet de Scheepswerf", () => {
  const s = metHof();
  assert.match(reden(s, verplaats(HOF, 1))!, /1 level/);
  assert.match(reden(s, verplaats("IN-scheepswerf-l1", 2))!, /Scheepswerf/);
  assert.match(reden(s, verplaats(KANTOOR, 0))!, /level/);
  const na = doe(s, verplaats(HOF, 2));
  assert.deepEqual([new Tafel(na, inhoud).tegel(HOF).level, f(na).acties, na.beurt!.hoofdacties], [2, [], 0]);
  assert.match(reden(met([]), verplaats(KANTOOR, 2))!, /niet gewonnen/);
  const vol = metHof((x) => {
    const twee = [...inhoud.tegels.values()].filter((t) => t.level === 2).map((t) => t.id).slice(0, 5);
    x.tegels.push(...twee.map((id) => ({ id, actief: true })));
  });
  assert.match(reden(vol, verplaats(HOF, 2))!, /geen plek/);
});

test("§7 Herstructurering: kopen op de tegel en activeren met geld schuift 2 geld per level mee, en de pot betaalt het nieuwe level", () => {
  const koop: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: `${HOF}:engine`, schip: null, subactie: false };
  const kost = (s: Staat, zet: Zet) => {
    s.beurt!.hoofdacties = 1;
    return f(s).geld - f(doe(s, zet)).geld;
  };
  const s = metHof((x) => (Object.assign(f(x), { geld: 60 }), (f(x).sporen.G = 0)));
  assert.equal(kost(structuredClone(s), koop), 20, "de enginekaart vraagt alleen I 5");
  const laag = doe(s, verplaats(HOF, 2));
  assert.equal(kost(structuredClone(laag), koop), 18);
  assert.equal(new Tafel(s, inhoud).actieveLevels() - new Tafel(laag, inhoud).actieveLevels(), 1);
  assert.equal(kost(doe(s, verplaats(HOF, 4)), koop), 22);
  // De voorwaarde van de tegel zelf blijft gelijk.
  sporen(laag, ORSINI, 9, 9, 4);
  laag.beurt!.hoofdacties = 1;
  assert.match(reden(laag, koop)!, /I ≥ 5/);
  const ACADEMIE = "IN-academie-l3";
  const a = metHof((x) => {
    x.aanbod = x.aanbod.filter((id) => id !== ACADEMIE);
    x.tegels.push({ id: ACADEMIE, actief: true });
  });
  assert.equal(kost(doe(a, verplaats(ACADEMIE, 2)), { soort: "p-tegel", speler: ORSINI, tegel: ACADEMIE }), 4);
  // Een tegel die alleen P kost, blijft gelijk.
  assert.equal(kost(doe(a, verplaats("IN-pompstation-l1", 2)), { soort: "p-tegel", speler: ORSINI, tegel: "IN-pompstation-l1" }), 0);
});

test("§7 Herstructurering: de tegel houdt zijn nieuwe level in de volgende generatie", () => {
  let s = metHof();
  s.pot = 90;
  s = naarStatusfase(doe(s, verplaats(HOF, 2)));
  while (s.vraag && s.generatie === 1) s = antwoord(s, s.vraag.opties[0]!);
  assert.equal(s.generatie, 2);
  assert.equal(new Tafel(s, inhoud).tegel(HOF).level, 2);
});

test("§7 de winnaar van het Technisch Gilde kiest 3 van de vier acties, de 2e plaats 1", () => {
  const { [0]: eerste, [1]: tweede } = BELONINGEN["FA-technisch-gilde"]!;
  assert.deepEqual([eerste.keuze!.aantal, Object.keys(eerste.keuze!.uit)], [3, ["reparatie", "versnelde-bouw", "gerichte-brownout", "herstructurering"]]);
  assert.deepEqual([tweede.keuze!.aantal, Object.keys(tweede.keuze!.uit).length], [1, 4]);
});
