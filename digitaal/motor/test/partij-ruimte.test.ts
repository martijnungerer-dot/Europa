import assert from "node:assert/strict";
import { test } from "node:test";
import { ALLE, bewaakt, speelUit } from "./bewaking.ts";

test("60 willekeurige partijen met veel vloten: het hele grid komt aan bod en blijft kloppen", () => {
  const gezien = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const { logboek } = speelUit(`ruimte-${i}`, ALLE.slice(0, 3 + (i % 3)), bewaakt, (s) => {
      for (const f of Object.values(s.families)) {
        Object.assign(f, { geld: 200, materialen: 60 });
        Object.assign(f.sporen, { T: 6, D: 7, I: 8 });
      }
      s.pot = 300;
    });
    for (const g of logboek) gezien.add(g.soort);
  }
  for (const soort of ["ontdekking", "gevecht", "gesneuveld", "terugtocht", "claim", "inname", "bezetting", "safe-haven", "piraat"]) {
    assert.ok(gezien.has(soort), `${soort} komt voor`);
  }
});
