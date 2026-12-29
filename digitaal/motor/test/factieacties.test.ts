import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, doe, HALDEN, inhoud, motor, naarStatusfase, ORSINI, reden } from "./hulp.ts";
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

test("§7 Versnelde Bouw: koop een tegel volgens de gewone regels en gebruik hem meteen; hij telt mee voor je 2 tegels", () => {
  const s = met(["versnelde-bouw"], (x) => {
    x.tegels = x.tegels.filter((t) => t.id !== KANTOOR);
    x.aanbod = [KANTOOR, "IN-academie-l3"];
    Object.assign(f(x).sporen, { T: 1 });
  });
  const zet = (tegel: string): Zet => ({ soort: "versnelde-bouw", speler: ORSINI, tegel });
  assert.match(reden(s, zet("IN-academie-l3"))!, /T ≥ 6/);
  const na = doe(s, zet(KANTOOR));
  assert.deepEqual([50 - f(na).geld, 9 - f(na).materialen, f(na).extraAanschaf, f(na).sporen.I, na.vraag!.soort], [2, 1, -1, 1, "tegelgebruik"]);
  assert.deepEqual(na.tegels.find((t) => t.id === KANTOOR), { id: KANTOOR, actief: true, koper: ORSINI });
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
    legKaart(x, 6, kaart);
    f(x).sporen.T = T;
  });
  const metEis = [...inhoud.ontwikkelingskaarten.values()].find((k) => k.voorwaarde.T && k.opbrengst)!;
  const zet = (kaart: string): Zet => ({ soort: "prowess", speler: ORSINI, kaart });
  const na = doe(met6(metEis.id, 9), zet(metEis.id));
  assert.deepEqual([50 <= f(na).geld, f(na).kaarten, na.lijn.includes(metEis.id), f(na).acties, na.beurt!.hoofdacties], [true, [metEis.id], false, [], 0]);
  assert.match(reden(met6(metEis.id, 0), zet(metEis.id))!, /T ≥/);
  assert.match(reden(met6("OK-marktspeculant", 9), zet("OK-marktspeculant"))!, /technologievoorwaarde/);
});

test("§7 Corporatie: 3 geld telt als 1 invloed bij het betalen van invloed, niet bij ruilen", () => {
  const TEGEL = [...inhoud.tegels.values()].find((t) => t.activering && t.activering.invloed > 0)!;
  const zet: Zet = { soort: "p-tegel", speler: ORSINI, tegel: TEGEL.id };
  const s = met([], (x) => {
    if (!x.tegels.some((t) => t.id === TEGEL.id)) x.tegels.push({ id: TEGEL.id, actief: true });
    Object.assign(f(x).sporen, { G: 9, T: 9, D: 9, I: 9 });
    f(x).invloed = TEGEL.activering!.invloed - 1;
    f(x).P = 5;
  });
  assert.match(reden(s, zet)!, /invloed/);
  f(s).abilities = ["FA-corporatie"];
  const na = doe(s, zet);
  assert.deepEqual([50 - f(na).geld, f(na).invloed], [3 + TEGEL.activering!.geld, 0]);
  f(s).geld = TEGEL.activering!.geld + 2;
  assert.match(reden(s, zet)!, /invloed/);
  f(s).invloed = 0;
  assert.match(reden(s, { soort: "ruil", speler: ORSINI, conversies: ["invloed-voor-materiaal"] })!, /invloed/);
});
