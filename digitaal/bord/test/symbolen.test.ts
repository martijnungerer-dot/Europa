import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { betekenis, symboolOp, type Plek } from "../src/symbolen.ts";
import { techteken } from "../src/techtekens.ts";
import { motor } from "./hulp.ts";
import plekken from "../../../ontwerp/digitaal-bord/kaartstijl/symbolen.json" with { type: "json" };

test("elk symbool op een kaart heeft een betekenis, en elk beeld bestaat", () => {
  for (const [beeld, lijst] of Object.entries(plekken as unknown as Record<string, Plek[]>)) {
    assert.ok(existsSync(new URL(`../../../ontwerp/digitaal-bord/kaartstijl/${beeld}.jpg`, import.meta.url)), beeld);
    for (const [symbool, x, y, b, h] of lijst) {
      assert.ok(betekenis(symbool), `${symbool} op ${beeld}`);
      assert.ok(x >= 0 && y >= 0 && x + b <= 1.01 && y + h <= 1.01, `${symbool} op ${beeld}`);
    }
  }
});

test("je vindt het symbool onder je muis, en ernaast niets", () => {
  const [symbool, x, y, b, h] = (plekken as unknown as Record<string, Plek[]>)["heel/OK-premiejager-onyx"]!.find((p) => p[0] === "geld")!;
  assert.equal(symboolOp("heel/OK-premiejager-onyx", x + b / 2, y + h / 2)?.[0], symbool);
  assert.equal(symboolOp("heel/OK-premiejager-onyx", 0.5, 0.4), null);
});

test("elk technologiefiche heeft een eigen symbool met uitleg", () => {
  const fiches = [...motor.inhoud.techniek].filter(([, t]) => t.soort === "fiche");
  const tekens = fiches.map(([id, t]) => techteken(t.tekst) ?? assert.fail(`${id} heeft geen symbool`));
  assert.equal(new Set(tekens).size, fiches.length);
  for (const teken of tekens) assert.ok(betekenis(`tech:${teken}`));
});
