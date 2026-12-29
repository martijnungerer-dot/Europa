import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij } from "../src/partij.ts";
import type { Staat } from "../src/staat.ts";
import { ALLE, bewaakt, speelUit } from "./bewaking.ts";
import { inhoud, motor, willekeurig } from "./hulp.ts";

/** Alle tegels in het spel en families die alles kunnen kopen. */
function rijk(s: Staat): void {
  s.tegels = [...inhoud.tegels.keys()].map((id) => ({ id, actief: true }));
  s.aanbod = [];
  for (const f of Object.values(s.families)) {
    Object.assign(f, { geld: 400, materialen: 60, P: 5 });
    Object.assign(f.sporen, { T: 9, D: 7, I: 8 });
  }
  s.pot = 400;
}

test("40 willekeurige partijen met alle tegels: upgrades, fiches en P-tegels komen aan bod en blijven kloppen", () => {
  const gezien = new Set<string>();
  const gebruikt = new Set<string>();
  for (let i = 0; i < 40; i++) {
    for (const g of speelUit(`techniek-${i}`, ALLE.slice(0, 3 + (i % 3)), bewaakt, rijk).logboek) {
      gezien.add(g.soort);
      if (g.soort === "p-tegel") gebruikt.add(g.tekst);
    }
  }
  for (const naam of ["Academie", "Kelpkoepel", "De Grote Sluis", "Getijdencentrale"]) assert.ok([...gebruikt].some((t) => t.includes(naam)), `${naam} is gebruikt`);
  for (const soort of ["techniek", "fiche", "p-tegel", "landing", "wegleggen", "reservering", "bescherming"]) assert.ok(gezien.has(soort), `${soort} komt voor`);
});

test("elke zet die de motor aanbiedt, lukt ook met alle tegels", () => {
  const partij = Partij.nieuw(motor, { zaad: "volledig-rijk", families: ALLE });
  rijk(partij.staat);
  const kies = willekeurig("volledig-rijk");
  for (let i = 0; i < 80 && partij.staat.fase !== "einde"; i++) {
    for (const { zet, reden } of motor.zetten(partij.staat)) {
      if (reden === null) motor.doe(partij.staat, zet);
    }
    partij.doe(kies(partij.staat));
  }
});
