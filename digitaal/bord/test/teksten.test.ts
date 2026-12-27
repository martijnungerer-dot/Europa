import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij } from "../../motor/src/index.ts";
import { plekken, zettekst } from "../src/teksten.ts";
import { dobbel, motor } from "./hulp.ts";

const { inhoud } = motor;
/** Een ID uit data/ of uit de motor, dat een speler nooit mag zien. */
const ID = /\b(OK|IN|FA|FB|EV\d|MI|H[D23]|S[23]|KO)-|\b[SVI]\d+\b|undefined|null|\[object|\b(technological-prowess|deep-space-integratie|versnelde-bouw|gerichte-brownout|direct-en-indirect|verkenningsmissie-\d)\b/i;

test("elke zet en elke keuze heeft een eigen, leesbare tekst en een plek op het bord", () => {
  const soorten = new Set<string>();
  const fouten = new Set<string>();
  for (let zaad = 1; zaad <= 12; zaad++) {
    const partij = Partij.nieuw(motor, { zaad: `tekst-${zaad}`, families: ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"].slice(0, 3 + (zaad % 3)) });
    const kies = dobbel(zaad);
    for (let i = 0; partij.staat.fase !== "einde" && i < 3000; i++) {
      const { staat } = partij;
      const zetten = motor.zetten(staat);
      const gezien = new Set<string>();
      for (const { zet } of zetten) {
        const tekst = zettekst(inhoud, staat, zet);
        const waar = `${staat.vraag?.soort ?? zet.soort}: ${tekst}`;
        if (ID.test(tekst) || tekst[0] !== tekst[0]!.toUpperCase()) fouten.add(`onleesbaar bij ${waar}`);
        if (gezien.has(tekst)) fouten.add(`dubbel bij ${waar}`);
        if (plekken(inhoud, zet).length === 0) fouten.add(`geen plek voor ${zet.soort}`);
        gezien.add(tekst);
        soorten.add(zet.soort);
      }
      const kan = zetten.filter((z) => !z.reden);
      partij.doe(kan[kies(kan.length)]!.zet);
    }
  }
  assert.deepEqual([...fouten].slice(0, 25), []);
  assert.ok(soorten.size > 18, [...soorten].join());
});
