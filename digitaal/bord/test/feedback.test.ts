import assert from "node:assert/strict";
import { test } from "node:test";
import { bewaarMelding, bewaarWaardering, isOpen, naamUitData, nieuweFeedback, REGELNAAM, rondeVoorbij, teWaarderen, uitvoer, wisMelding, type Melding } from "../src/feedback.ts";
import { Partij } from "../../motor/src/index.ts";
import { Verloop } from "../src/verloop.ts";
import { dobbel, motor } from "./hulp.ts";

const FAMILIES = ["FB-01", "FB-02", "FB-04"];
const { inhoud } = motor;
const melding = (id: string, tekst = ""): Melding => ({
  id, tekst, tijd: "", familie: "FB-01", hoe: "moment", onderdelen: [], vlak: null, soort: null, erg: null,
  moment: { generatie: 1, ronde: 1, fase: "biedfase", zetten: 3, scherm: "kolonie", venster: { b: 1, h: 1 }, laatste: [] },
});

test("een bewaard moment blijft open tot er iets bij is verteld", () => {
  let f = bewaarMelding(nieuweFeedback("x"), melding("a"));
  assert.ok(isOpen(f.meldingen[0]!));
  f = bewaarMelding(f, melding("a", "Dit was onduidelijk"));
  assert.deepEqual([f.meldingen.length, isOpen(f.meldingen[0]!)], [1, false]);
  assert.equal(wisMelding(f, "a").meldingen.length, 0);
});

test("een nieuw cijfer vervangt alleen dat van dezelfde familie", () => {
  const w = { tijd: "", onderdeel: { id: "RG-pot", naam: "Pot" }, opmerking: "", generatie: 1, ronde: 1 };
  let f = bewaarWaardering(nieuweFeedback("x"), { ...w, familie: "FB-01", cijfer: 2 });
  f = bewaarWaardering(f, { ...w, familie: "FB-02", cijfer: 5 });
  f = bewaarWaardering(f, { ...w, familie: "FB-01", cijfer: 4 });
  assert.deepEqual(f.waarderingen.map((x) => [x.familie, x.cijfer]), [["FB-02", 5], ["FB-01", 4]]);
});

test("elke generatie heeft vijf vragenrondes, en iedereen beoordeelt alleen wat hij zelf gebruikte", () => {
  const v = Verloop.nieuw(motor, { zaad: "feedback", families: FAMILIES }, false);
  const kies = dobbel(7);
  const rondes: string[] = [];
  let f = nieuweFeedback("feedback");
  let gevraagd = 0;
  while (v.staat.generatie === 1 && !v.staat.uitslag) {
    const voor = v.staat;
    const mag = v.mogelijk().filter((z) => !z.reden);
    v.kies(mag[kies(mag.length)]!.zet);
    if (v.staat.vraag && v.concept) v.volgende();
    if (!rondeVoorbij(voor, v.staat)) continue;
    rondes.push(`${voor.generatie}.${voor.ronde}`);
    const { zetten } = v.opslaan().partij;
    for (const familie of FAMILIES) {
      const lijst = teWaarderen(inhoud, f, zetten, familie);
      assert.ok(lijst.length <= 3);
      gevraagd += lijst.length;
      for (const { id, naam } of lijst) {
        assert.ok(REGELNAAM[id] ?? naamUitData(inhoud, id), id);
        assert.ok(naam);
      }
      assert.deepEqual(teWaarderen(inhoud, { ...f, gevraagdTot: zetten.length }, zetten, familie), []);
    }
    f = { ...f, gevraagdTot: zetten.length };
  }
  assert.deepEqual(rondes, ["1.1", "1.2", "1.3", "1.4", "1.5"]);
  assert.ok(gevraagd > 0);
});

test("een ronde terugnemen start geen vragenronde", () => {
  const k = (generatie: number, ronde: number, fase: "biedfase" | "statusfase" | "einde") => ({ generatie, ronde, fase });
  assert.equal(rondeVoorbij(k(1, 2, "biedfase"), k(1, 1, "biedfase")), false);
  assert.equal(rondeVoorbij(k(1, 5, "biedfase"), k(1, 5, "statusfase")), true);
  assert.equal(rondeVoorbij(k(1, 5, "statusfase"), k(2, 1, "biedfase")), false);
});

test("met de uitvoer is elk moment na te spelen", () => {
  const v = Verloop.nieuw(motor, { zaad: "feedback", families: FAMILIES }, false);
  for (let i = 0; i < 4; i++) {
    v.kies(v.mogelijk().find((z) => !z.reden)!.zet);
    if (v.concept) v.volgende();
  }
  const uit = JSON.parse(JSON.stringify(uitvoer(bewaarMelding(nieuweFeedback("feedback"), melding("a", "x")), v.opslaan().partij)));
  assert.deepEqual(Object.keys(uit), ["soort", "versie", "meldingen", "waarderingen", "partij"]);
  assert.equal(uit.partij.zetten.length, v.opslaan().partij.zetten.length);
  assert.deepEqual(Partij.laad(motor, { ...uit.partij, zetten: uit.partij.zetten.slice(0, 3) }).opslaan().zetten.length, 3);
});
