import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { Motor } from "../../motor/src/motor.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import type { Staat } from "../../motor/src/staat.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { Kenmerken } from "../src/kenmerken.ts";
import { echteKloon, zetSnelleKloonAan } from "../src/kloon.ts";
import { speel } from "../src/spel.ts";
import { Denker, verberg, vuistregel, willekeurig } from "../src/speler.ts";
import { HIER, opstelling } from "../src/tafels.ts";

const motor = new Motor(laadVanSchijf());
const VIER = ["FB-01", "FB-02", "FB-03", "FB-04"];
const tafel = (zaad: string) => {
  const toeval = new Toeval(Toeval.begin(zaad));
  const slim = new Denker("vuistregel", motor, vuistregel(motor), toeval, { temperatuur: 0.1, dwaal: 0.1 });
  return Object.fromEntries(VIER.map((f, i) => [f, i < 2 ? slim : willekeurig(toeval)]));
};

test("de snelle kopie geeft precies dezelfde partij als structuredClone", () => {
  const partij = () => speel(motor, "kopie", VIER, tafel("kopie"));
  globalThis.structuredClone = echteKloon;
  const gewoon = partij();
  zetSnelleKloonAan();
  const snel = partij();
  globalThis.structuredClone = echteKloon;
  assert.deepEqual(snel.staat, gewoon.staat);
  assert.deepEqual(snel.log, gewoon.log);
});

test("alle VP in het verslag hebben een bron", () => {
  const { verslag } = speel(motor, "bronnen", VIER, tafel("bronnen"));
  for (const x of verslag.spelers) assert.equal(Object.values(x.bronnen).reduce((a, b) => a + b, 0) + x.spoorVp, x.vp);
  assert.equal(verslag.spelers.every((x) => x.perGeneratie.length >= 4 && x.perGeneratie.length <= 6 && x.facties.length === 5 * x.perGeneratie.length), !verslag.verloren);
});

test("een speler rekent niet met wat zij niet mag weten", () => {
  const kenmerken = new Kenmerken(motor.inhoud);
  kenmerken.vastleggen(kenmerken.verzamel(motor.nieuwSpel({ zaad: "namen", families: VIER }).staat));
  let gezien = 0;
  const toeval = new Toeval(7);
  speel(motor, "geheim", VIER, tafel("geheim"), {
    naZet(_, __, na: Staat) {
      if (!na.beurt || na.vraag) return;
      const wie = na.beurt.speler;
      const gok = verberg(na, wie, toeval);
      // Dezelfde kaarten, maar anders verdeeld; wat zij ziet blijft gelijk.
      const alles = (s: Staat) => [...s.invloedstapel, ...Object.values(s.families).flatMap((f) => f.invloedskaarten)].sort();
      assert.deepEqual(alles(gok), alles(na));
      assert.deepEqual(gok.families[wie], na.families[wie]);
      assert.deepEqual(motor.zicht(gok, wie).families, motor.zicht(na, wie).families);
      assert.deepEqual(kenmerken.lees(gok, wie), kenmerken.lees(na, wie));
      gezien++;
    },
  });
  assert.ok(gezien > 100);
});

test("de bewaarde gewichten passen bij de kenmerken", { skip: !existsSync(`${HIER}geleerd/gewichten.bin`) }, () => {
  const o = opstelling();
  globalThis.structuredClone = echteKloon;
  const { staat } = o.motor.nieuwSpel({ zaad: "gewichten", families: VIER });
  assert.ok(Number.isFinite(o.oordeel.waarde(staat, "FB-01", false)));
});
