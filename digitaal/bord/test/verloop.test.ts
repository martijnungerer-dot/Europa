import assert from "node:assert/strict";
import { test } from "node:test";
import type { Zet } from "../../motor/src/index.ts";
import { Verloop } from "../src/verloop.ts";
import { dobbel, motor } from "./hulp.ts";

const FAMILIES = ["FB-01", "FB-02", "FB-04"];

/** Een partij waarin iedereen zijn plek heeft gekozen en de eerste familie aan de beurt is. */
function begin(afdekken = false): Verloop {
  const v = Verloop.nieuw(motor, { zaad: "bord", families: FAMILIES }, afdekken);
  while (!v.staat.beurt) {
    v.toon();
    v.kies(v.mogelijk().find((z) => !z.reden)!.zet);
    v.volgende();
  }
  v.toon();
  return v;
}
const mag = (v: Verloop, soort: Zet["soort"]) => v.mogelijk().find((z) => z.zet.soort === soort && !z.reden)!.zet;

test("buiten je beurt staat een keuze pas vast na Volgende", () => {
  const v = Verloop.nieuw(motor, { zaad: "bord", families: FAMILIES }, false);
  const vraag = v.staat.vraag;
  const [een, twee] = v.mogelijk();
  v.kies(een!.zet);
  assert.deepEqual([v.staat.vraag, v.kanTerug, v.kanVolgende], [vraag, true, true]);
  v.terug();
  assert.deepEqual([v.concept, v.kanVolgende], [null, false]);
  v.kies(een!.zet);
  v.kies(twee!.zet);
  v.volgende();
  assert.notDeepEqual(v.staat.vraag, vraag);
  assert.equal(v.kanTerug, false, "na Volgende niet meer terug");
});

test("in je beurt neem je elke actie terug, stap voor stap, tot het begin van de beurt", () => {
  const v = begin();
  const start = v.staat;
  v.kies(mag(v, "scheepswerf"));
  v.kies(mag(v, "bied"));
  assert.equal(v.kanTerug, true);
  v.terug();
  v.terug();
  assert.deepEqual([v.staat, v.kanTerug], [start, false]);
});

test("na nieuwe informatie kun je niet verder terug, maar wat je daarna doet wel", () => {
  const v = begin();
  v.kies(mag(v, "koop-af"));
  assert.deepEqual([v.kanTerug, v.nieuweInformatie], [false, true], "er kwam een kaart van de stapel");
  const vast = v.staat;
  v.kies(mag(v, "scheepswerf"));
  assert.deepEqual([v.kanTerug, v.nieuweInformatie], [true, false]);
  v.terug();
  assert.deepEqual([v.staat, v.kanTerug], [vast, false]);
});

test("een keuze die nog niet vaststaat, geeft geen nieuwe informatie", () => {
  const v = begin();
  while (v.staat.beurt) {
    if (v.concept || !v.staat.vraag) {
      const af = v.staat.vraag ? undefined : v.mogelijk().find((z) => z.zet.soort === "koop-af" && !z.reden);
      if (af) v.kies(af.zet);
      if (!v.staat.vraag || v.concept) v.volgende();
    } else v.kies(v.mogelijk().find((z) => !z.reden)!.zet);
  }
  v.nieuweInformatie = true;
  v.kies(v.mogelijk().find((z) => !z.reden)!.zet);
  assert.deepEqual([v.concept !== null, v.nieuweInformatie], [true, false]);
});

test("Volgende geeft de beurt door en sluit terugnemen af", () => {
  const v = begin();
  const speler = v.staat.beurt!.speler;
  v.kies(mag(v, "bied"));
  v.volgende();
  assert.notEqual(v.staat.beurt!.speler, speler);
  assert.equal(v.kanTerug, false);
});

test("met afdekscherm ziet niemand de stand voordat de volgende familie het scherm overneemt", () => {
  const v = begin(true);
  const speler = v.kijker;
  v.volgende();
  assert.deepEqual([v.bedekt, v.actief !== speler], [true, true]);
  assert.throws(() => v.kies(v.mogelijk()[0]!.zet), /afgedekt/);
  v.toon();
  assert.deepEqual([v.bedekt, v.kijker], [false, v.actief]);
});

test("een geheim bod is niet te zien voor een ander, en het nieuws ook niet", () => {
  const v = begin(true);
  const bieder = v.kijker;
  v.kies(mag(v, "bied"));
  assert.notEqual(v.zicht.families[bieder]!.biedingen[0]!.factie, null);
  v.volgende();
  v.toon();
  assert.equal(v.zicht.families[bieder]!.biedingen[0]!.factie, null);
  assert.ok(v.nieuws.length > 0 && v.nieuws.every((g) => !g.alleenVoor || g.alleenVoor === v.kijker));
});

test("opslaan en verder spelen geeft dezelfde stand en dezelfde stappen terug", () => {
  const v = begin();
  v.kies(mag(v, "scheepswerf"));
  const terug = Verloop.laad(motor, JSON.parse(JSON.stringify(v.opslaan())));
  assert.deepEqual([terug.staat, terug.kanTerug, terug.afdekken], [v.staat, true, false]);
});

test("een hele partij is met alleen kiezen en Volgende uit te spelen", () => {
  for (const afdekken of [true, false]) {
    const v = Verloop.nieuw(motor, { zaad: "heel", families: FAMILIES }, afdekken);
    const kies = dobbel(7);
    for (let i = 0; v.staat.fase !== "einde"; i++) {
      assert.ok(i < 5000, "de partij loopt af");
      if (v.bedekt) v.toon();
      const kan = v.mogelijk().filter((z) => !z.reden && z.zet.soort !== "beeindig-beurt");
      if (kan.length === 0 || (!v.staat.vraag && kies(3) === 0)) v.volgende();
      else {
        v.kies(kan[kies(kan.length)]!.zet);
        if (v.concept !== null) v.volgende();
      }
    }
    assert.deepEqual([v.actief, v.bedekt, v.kanVolgende], [null, false, false]);
  }
});

test("de kosten staan bij een zet, maar nieuwe informatie blijft geheim tot je het doet", () => {
  const v = begin();
  const bod = v.mogelijk().find((z) => z.zet.soort === "bied" && !z.reden && z.zet.munt === 3)!.zet;
  assert.equal(v.gevolg(bod), "−3 geld");
  const afkoop = mag(v, "koop-af") as Extract<Zet, { soort: "koop-af" }>;
  assert.match(v.gevolg(afkoop)!, new RegExp(`−${motor.inhoud.ontwikkelingskaarten.get(afkoop.kaart)!.afkoopprijs} geld`));
});

test("met een afgedekt scherm is het volledige logboek pas na afloop te downloaden", () => {
  assert.deepEqual([begin(true).allesOpen, begin(false).allesOpen], [false, true]);
});
