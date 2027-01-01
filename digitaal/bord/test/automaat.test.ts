import assert from "node:assert/strict";
import { test } from "node:test";
import { Toeval } from "../../motor/src/toeval.ts";
import { Denker, vuistregel, willekeurig } from "../../simulatie/src/speler.ts";
import { Verloop } from "../src/verloop.ts";
import { motor } from "./hulp.ts";

const FAMILIES = ["FB-01", "FB-02", "FB-04", "FB-05"];

test("één familie zelf, de rest automatisch: een hele partij tot de uitslag", () => {
  const v = Verloop.nieuw(motor, { zaad: "alleen", families: FAMILIES }, true, "FB-02");
  const automaat = new Denker("vuistregel", motor, vuistregel(motor), new Toeval(7), { temperatuur: 0.02, dwaal: 0 });
  const mens = willekeurig(new Toeval(11));
  assert.equal(v.afdekken, false, "wie alleen speelt, hoeft het scherm niet door te geven");
  let stappen = 0;
  while (!v.staat.uitslag) {
    assert.ok(++stappen < 6000, "de partij komt niet tot een einde");
    assert.deepEqual([v.kijker, v.bedekt], ["FB-02", false]);
    if (v.automaat) {
      assert.equal(v.kanVolgende, false);
      assert.throws(() => v.kies(v.mogelijk()[0]!.zet), /andere familie/);
      v.speelAutomaat((s, zetten) => automaat.kies(s, zetten));
      continue;
    }
    assert.equal(v.actief, "FB-02");
    const zetten = v.mogelijk().filter((z) => z.reden === null).map((z) => z.zet);
    const zet = mens.kies(v.staat, zetten);
    if (zet.soort === "beeindig-beurt") v.volgende();
    else {
      v.kies(zet);
      if (v.concept) v.volgende();
    }
  }
  assert.equal(v.staat.uitslag.verloren || v.staat.uitslag.stand.length === 4, true);
});

test("een bewaarde partij onthoudt wie je zelf speelt", () => {
  const v = Verloop.nieuw(motor, { zaad: "alleen", families: FAMILIES }, false, "FB-04");
  assert.equal(Verloop.laad(motor, JSON.parse(JSON.stringify(v.opslaan()))).zelf, "FB-04");
  assert.equal(Verloop.laad(motor, { afdekken: false, partij: v.opslaan().partij }).zelf, null);
});
