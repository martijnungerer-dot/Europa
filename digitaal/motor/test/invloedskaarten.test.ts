import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, HALDEN, inhoud, motor, naarStatusfase, ORSINI, reden, SARRA } from "./hulp.ts";
import { f, tafel } from "./personagehulp.ts";

/** Geeft deze familie deze invloedskaarten uit de stapel. */
export function hand(s: Staat, speler: string, ...kaarten: string[]): void {
  for (const kaart of kaarten) {
    s.invloedstapel.splice(s.invloedstapel.indexOf(kaart), 1);
    f(s, speler).invloedskaarten.push(kaart);
  }
}
type Gebruik = Extract<Zet, { soort: "invloedskaart" }>["gebruik"];
const speelzet = (kaart: string, gebruik: Gebruik, speler: string = ORSINI): Zet => ({ soort: "invloedskaart", speler, kaart, gebruik });

test("data: 24 invloedskaarten, elk 2 keer, met effecten die bestaan", () => {
  assert.equal(inhoud.invloedskaarten.size, 24);
  assert.equal(inhoud.invloedseffecten.size, 33);
  assert.deepEqual(inhoud.invloedskaarten.get("IK-01")!.middel, { soort: "invloed", aantal: 1 });
  for (const { aantal, bord, grid } of inhoud.invloedskaarten.values()) {
    assert.equal(aantal, 2);
    assert.deepEqual([inhoud.invloedseffecten.get(bord)!.plek, inhoud.invloedseffecten.get(grid)!.plek], ["bord", "grid"]);
  }
});

test("§14 opzet: iedereen kiest geheim 2 van 4 kaarten, de rest gaat terug in de stapel; Sarra krijgt er 1 extra", () => {
  let { staat: s } = motor.nieuwSpel({ zaad: "start", families: [ORSINI, HALDEN, SARRA] });
  assert.equal(s.vraag!.soort, "startkaarten");
  assert.equal(s.vraag!.geheim, true);
  const gekozen = s.vraag!.opties[0] as { kaarten: string[] };
  const wie = s.vraag!.speler;
  assert.equal(gekozen.kaarten.length, 2);
  assert.deepEqual(motor.zicht(s, s.beurtvolgorde.find((x) => x !== wie)!).vraag!.opties, []);
  while (s.vraag?.soort === "startkaarten") s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([ORSINI, HALDEN, SARRA].map((x) => f(s, x).invloedskaarten.length), [2, 2, 3]);
  for (const k of gekozen.kaarten) assert.ok(f(s, wie).invloedskaarten.includes(k));
  assert.equal(s.invloedstapel.length, 48 - 7);
});

test("van een ander zie je alleen hoeveel invloedskaarten hij heeft", () => {
  const s = begin();
  hand(s, ORSINI, "IK-01", "IK-02");
  assert.deepEqual(motor.zicht(s, HALDEN).families[ORSINI]!.invloedskaarten, [null, null]);
  assert.deepEqual(motor.zicht(s, ORSINI).families[ORSINI]!.invloedskaarten, ["IK-01", "IK-02"]);
  assert.equal(motor.zicht(s, ORSINI).invloedstapel, 46);
});

test("een lege stapel wordt de geschudde aflegstapel", () => {
  const s = tafel();
  s.invloedsafleg = s.invloedstapel.splice(1);
  s.tegels.push({ id: "IN-diplomatiek-kantoor-l1", actief: true });
  const na = doe(s, { soort: "p-tegel", speler: ORSINI, tegel: "IN-diplomatiek-kantoor-l1" });
  assert.deepEqual([f(na).invloedskaarten.length, na.invloedstapel.length, na.invloedsafleg.length], [2, 46, 0]);
});

test("statusfase stap 9: trek 2 en leg geheim af tot je er 5 hebt", () => {
  let s = begin();
  hand(s, HALDEN, "IK-01", "IK-02", "IK-03", "IK-04", "IK-05");
  s = naarStatusfase(s);
  s = beantwoord(s, (x) => x.vraag!.opties[0]!) && s;
  while (s.vraag && s.vraag.soort !== "handlimiet") s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.vraag!.speler, s.vraag!.geheim, f(s, HALDEN).invloedskaarten.length], [HALDEN, true, 7]);
  s = antwoord(s, "IK-03");
  assert.equal(s.vraag!.soort, "handlimiet");
  s = antwoord(s, "IK-01");
  assert.notEqual(s.vraag?.soort, "handlimiet");
  assert.equal(f(s, HALDEN).invloedskaarten.length, 5);
  assert.deepEqual(s.invloedsafleg, ["IK-03", "IK-01"]);
  assert.equal(f(s).invloedskaarten.length, 2);
});

test("middelen neem je in je eigen beurt, zonder actie; de kaart gaat open op de aflegstapel", () => {
  const s = tafel();
  hand(s, ORSINI, "IK-01", "IK-02", "IK-03");
  hand(s, HALDEN, "IK-05");
  const oud = f(s);
  const na = doe(s, speelzet("IK-01", "middel"), speelzet("IK-02", "middel"), speelzet("IK-03", "middel"));
  assert.deepEqual([f(na).invloed, f(na).materialen, f(na).geld], [oud.invloed + 1, oud.materialen + 2, oud.geld + 3]);
  assert.deepEqual(na.invloedsafleg, ["IK-01", "IK-02", "IK-03"]);
  assert.deepEqual([f(na).invloedskaarten, na.beurt!.hoofdacties], [[], 1]);
  assert.match(reden(s, speelzet("IK-05", "middel", HALDEN))!, /niet aan de beurt/);
  assert.match(reden(s, speelzet("IK-05", "middel"))!, /niet in je hand/);
});
