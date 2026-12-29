import assert from "node:assert/strict";
import { test } from "node:test";
import { leesCsv } from "../../motor/src/csv.ts";
import { Partij } from "../../motor/src/index.ts";
import { motor, willekeurig } from "../../motor/test/hulp.ts";
import { stuurNaarAirtable, type Omgeving } from "../src/airtable.ts";
import { naarCsv } from "../src/csv.ts";
import { logregels } from "../src/logregels.ts";

const DATUM = new Date("2026-12-28T20:00:00Z");

function speel(zaad: string, families = ["FB-01", "FB-02", "FB-04", "FB-05"], zetten = Infinity): Partij {
  const partij = Partij.nieuw(motor, { zaad, families });
  const kies = willekeurig(zaad);
  for (let i = 0; i < zetten && partij.staat.fase !== "einde"; i++) partij.doe(kies(partij.staat));
  return partij;
}
/** Tot de eerste beurt: iedereen koos zijn invloedskaarten en zijn plek. */
function totBeurt(zaad: string): Partij {
  let partij = speel(zaad, undefined, 0);
  for (let n = 1; !partij.staat.beurt; n++) partij = speel(zaad, undefined, n);
  return partij;
}
const boek = (partij: Partij, naam = "proef") => logregels(motor, partij.opslaan(), naam, DATUM);

test("elke zet staat in het logboek, behalve een beurt die alleen maar eindigt", () => {
  for (const zaad of ["a", "b", "c", "d", "e"]) {
    const partij = speel(zaad);
    const { zetten } = partij.opslaan();
    const { acties } = boek(partij);
    const nummers = new Set(acties.map((a) => a.Nr));
    assert.equal(nummers.size, acties.length);
    zetten.forEach((zet, i) => assert.ok(nummers.has(i + 1) || zet.soort === "beeindig-beurt", `zet ${i + 1}`));
    // Alles wat er gebeurde, komt terug, ook na de beurt.
    const gebeurd = acties.flatMap((a) => (a.Gebeurd ? a.Gebeurd.split("\n") : []));
    const vooraf = Partij.nieuw(motor, partij.opslaan().opties).logboek.length;
    assert.deepEqual(gebeurd, partij.logboek.slice(vooraf).filter((g) => g.soort !== "beurt").flatMap((g) => g.tekst.split("\n")));
    for (const a of acties) assert.doesNotMatch(a.Actie, /undefined|\[object/);
  }
});

test("de uitslag klopt met de eindstand, en een gestopte partij heeft geen winnaar", () => {
  const partij = speel("a");
  const { partij: rij, acties } = boek(partij);
  const { uitslag } = partij.staat;
  assert.equal(rij.Status, uitslag!.verloren ? "Verloren" : "Uitgespeeld");
  assert.equal(rij.Uitslag.split(", ")[0], `${motor.inhoud.families.find((f) => f.id === uitslag!.stand[0]!.speler)!.naam} ${uitslag!.stand[0]!.vp}`);
  assert.equal(rij.Acties, acties.length);
  const gestopt = boek(speel("a", undefined, 30)).partij;
  assert.deepEqual([gestopt.Status, gestopt.Winnaar], ["Gestopt", ""]);
});

test("een beurt zonder actie heet passen, en een teruggenomen actie staat er niet in", () => {
  const partij = totBeurt("a");
  const speler = partij.staat.beurt!.speler;
  const zet = motor.zetten(partij.staat).find((z) => !z.reden && z.zet.soort === "publieke-werken")!.zet;
  const vooraf = partij.opslaan().zetten.length;
  partij.doe(zet);
  partij.maakOngedaan();
  partij.doe({ soort: "beeindig-beurt", speler });
  const { acties } = boek(partij);
  assert.deepEqual(acties.slice(vooraf).map((a) => a.Soort), ["Passen"]);
});

test("een actie noemt het onderdeel uit data/ en wat het de familie kostte", () => {
  const partij = totBeurt("a");
  const familie = partij.staat.beurt!.speler;
  const factie = motor.inhoud.facties[0]!;
  const geld = partij.staat.families[familie]!.geld;
  partij.doe(motor.zetten(partij.staat).find((z) => !z.reden && z.zet.soort === "bied" && z.zet.factie === factie.id && z.zet.munt === 3)!.zet);
  const rij = boek(partij).acties.at(-1)!;
  assert.deepEqual([rij.Soort, rij.Onderdelen, rij.Geld], ["Bieden", factie.id, partij.staat.families[familie]!.geld - geld]);
  assert.match(rij.Actie, new RegExp(`^Bied 3 op ${factie.naam}`));
});

test("de CSV komt er precies zo weer uit", () => {
  const { acties } = boek(speel("b"));
  const terug = leesCsv(naarCsv(acties));
  assert.equal(terug.length, acties.length);
  terug.forEach((rij, i) => assert.deepEqual([rij.Sleutel, rij.Actie, rij.Gebeurd, rij.Geld], [acties[i]!.Sleutel, acties[i]!.Actie, acties[i]!.Gebeurd, String(acties[i]!.Geld)]));
});

/** Een namaak-Airtable die upsert zoals de echte, en af en toe weigert. */
function namaak(weiger: number[] = []) {
  const tabellen: Record<string, Map<string, unknown>> = {};
  const wachten: number[] = [];
  let verzoeken = 0;
  const omgeving: Omgeving = {
    wacht: async (ms) => void wachten.push(ms),
    fetch: async (url, opties) => {
      const status = weiger[verzoeken++] ?? 200;
      if (status !== 200) return new Response("nee", { status });
      const { records, performUpsert } = JSON.parse(String(opties!.body)) as { records: { fields: Record<string, unknown> }[]; performUpsert: { fieldsToMergeOn: [string] } };
      assert.ok(records.length <= 10);
      const tabel = (tabellen[String(url).split("/").at(-1)!] ??= new Map());
      for (const { fields } of records) tabel.set(String(fields[performUpsert.fieldsToMergeOn[0]]), fields);
      return Response.json({ records: records.map(({ fields }) => ({ id: `rec-${fields[performUpsert.fieldsToMergeOn[0]]}` })) });
    },
  };
  return { omgeving, tabellen, wachten, aantal: () => verzoeken };
}
const VERBINDING = { sleutel: "geheim", base: "appTest" };

test("versturen gaat per 10, gekoppeld aan de partij, en twee keer geeft geen dubbele rijen", async () => {
  const logboek = boek(speel("a"));
  const a = namaak();
  await stuurNaarAirtable(logboek, VERBINDING, a.omgeving);
  assert.equal(a.aantal(), 1 + Math.ceil(logboek.acties.length / 10));
  await stuurNaarAirtable(logboek, VERBINDING, a.omgeving);
  assert.deepEqual([a.tabellen.Partijen!.size, a.tabellen.Acties!.size], [1, logboek.acties.length]);
  assert.deepEqual((a.tabellen.Acties!.values().next().value as { Partij: unknown }).Partij, ["rec-proef"]);
});

test("na een 429 wacht het 30 seconden; een andere weigering is een fout", async () => {
  const logboek = boek(speel("a", undefined, 12));
  const druk = namaak([200, 429]);
  await stuurNaarAirtable(logboek, VERBINDING, druk.omgeving);
  assert.ok(druk.wachten.includes(30_000));
  assert.equal(druk.tabellen.Acties!.size, logboek.acties.length);
  await assert.rejects(stuurNaarAirtable(logboek, VERBINDING, namaak([200, 422]).omgeving), /Acties \(422\): nee/);
  await assert.rejects(stuurNaarAirtable(logboek, VERBINDING, namaak([429, 429, 429]).omgeving), /Partijen \(429\)/);
});
