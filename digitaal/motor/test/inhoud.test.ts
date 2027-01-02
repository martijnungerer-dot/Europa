import assert from "node:assert/strict";
import { test } from "node:test";
import { kentAfkoop } from "../src/afkoop.ts";
import { leesCsv } from "../src/csv.ts";
import { leesOpbrengst, leesVerval } from "../src/opbrengst.ts";
import { isWerkplaats, leesVoorwaarde } from "../src/inhoud.ts";
import { laadVanSchijf } from "../src/schijf.ts";
import { Toeval } from "../src/toeval.ts";

const inhoud = laadVanSchijf();
const tegels = [...inhoud.tegels.values()].filter((t) => !isWerkplaats(t.id));

test("csv: velden met komma's, aanhalingstekens en lege velden", () => {
  assert.deepEqual(leesCsv('id,tekst,leeg\r\nA,"een, ""twee""",\nB,"regel\nover",x\n'), [
    { id: "A", tekst: 'een, "twee"', leeg: "" },
    { id: "B", tekst: "regel\nover", leeg: "x" },
  ]);
});

test("data/: aantallen kaarten kloppen met data/README.md", () => {
  assert.equal(inhoud.ontwikkelingskaarten.size, 56);
  assert.equal(tegels.length, 28);
  assert.equal(inhoud.facties.length, 5);
  assert.equal(inhoud.families.length, 5);
  assert.equal(inhoud.missies.length, 8);
  assert.equal(inhoud.events.size, 38);
});

test("data/: een ontbrekend bestand of een onleesbare prijs geeft een duidelijke fout", async () => {
  const { laadInhoud } = await import("../src/inhoud.ts");
  assert.throws(() => laadInhoud({}), /ontwikkelingskaarten\.csv/);
});

test("data/: elke ontwikkelingskaart heeft een prijs, afkoopprijs en leesbare voorwaarde", () => {
  const chef = inhoud.ontwikkelingskaarten.get("OK-chef-werktuigbouw")!;
  assert.deepEqual([chef.prijs, chef.prijsP, chef.afkoopprijs, chef.afkoopbonus], [9, 1, 3, null]);
  assert.deepEqual(inhoud.ontwikkelingskaarten.get("OK-cryo-transport-aurora")!.afkoopbonus, [{ soort: "token", spoor: "D", aantal: 1 }, { soort: "invloedskaarten", aantal: 1 }]);
  const kaarten = [...inhoud.ontwikkelingskaarten.values()];
  const leeg = kaarten.filter((k) => k.afkoopbonus?.length === 0);
  assert.equal(leeg.length, 12);
  assert.ok(leeg.every((k) => k.afkoopprijs === 2), "zonder opbrengst kost afkopen 2");
  assert.deepEqual(kaarten.filter((k) => k.afkoopbonus === null && !kentAfkoop(k.afkooptekst)).map((k) => k.id), [], "de motor kent elke afkooptekst");
});

test("§9: een tegel geeft evenveel stappen als zijn level, en één minder als je het spoor zelf kiest", () => {
  for (const { id, level, tokens } of tegels) {
    const stappen = tokens.reduce((som, t) => som + ("aantal" in t ? t.aantal : 0), 0);
    assert.equal(stappen, tokens.some((t) => t.soort === "keuzetoken") ? level - 1 : level, id);
  }
});

test("§9: alleen het Mediastation geeft een stap Invloed; een vraagteken op een tegel is T, D of G", () => {
  const metInvloed = [...inhoud.tegels.values()].filter((t) => t.tokens.some((b) => (b.soort === "token" && b.spoor === "I") || (b.soort === "keuzetoken" && b.uit.includes("I"))));
  assert.deepEqual(metInvloed.map((t) => t.id), ["IN-mediastation-l1"]);
});

test("§9: aanschafprijzen in data/ zijn gelijk aan de tabel per level", () => {
  for (const tegel of tegels) {
    assert.deepEqual([tegel.aanschafGeld, tegel.aanschafMaterialen], [tegel.level * 2, tegel.level], tegel.id);
  }
});

test("voorwaarden: sporen en legitimiteit", () => {
  assert.deepEqual(leesVoorwaarde("T ≥ 1 D ≥ 2"), { T: 1, D: 2 });
  assert.deepEqual(leesVoorwaarde("Legitimiteit ≥ 2"), { legitimiteit: 2 });
  assert.deepEqual(leesVoorwaarde("—"), {});
  assert.throws(() => leesVoorwaarde("volle maan"), /volle maan/);
});

test("opbrengst: losse invloed en invloedontwikkeling zijn verschillende dingen", () => {
  assert.deepEqual(leesOpbrengst("+1 invloed én +1 invloedontwikkelingstoken"), [
    { soort: "invloed", aantal: 1 },
    { soort: "token", spoor: "I", aantal: 1 },
  ]);
  assert.deepEqual(leesOpbrengst("+1 technologieontwikkelingstoken en 1 materiaal"), [
    { soort: "token", spoor: "T", aantal: 1 },
    { soort: "materialen", aantal: 1 },
  ]);
  assert.deepEqual(leesOpbrengst("2 non-populatietokens naar keuze."), [
    { soort: "keuzetoken", uit: ["G", "T", "D", "I"], aantal: 2 },
  ]);
});

test("opbrengst: een tekst die maar half te lezen is, geldt als onleesbaar", () => {
  assert.equal(leesOpbrengst("3 non-populatietokens naar keuze (max 2 op hetzelfde spoor)."), null);
  assert.equal(leesOpbrengst("Direct +1 tijdelijke P en +1 invloed (resource). In generatiewissel stap 9, na de reset, nog eens +1 tijdelijke P."), null);
});

test("verval: geven, verliezen, aan de pot, intrekken en kiezen", () => {
  assert.deepEqual(leesVerval("Hij fluistert de machtigste iets in. Krijg 1 losse invloed."), {
    soort: "krijg", baten: [{ soort: "invloed", aantal: 1 }],
  });
  assert.deepEqual(leesVerval("Betaal 2 geld aan de pot."), { soort: "verlies", baten: [{ soort: "geld", aantal: 2 }], naarPot: true });
  assert.deepEqual(leesVerval("Verlies 2 geld aan een vormfout."), { soort: "verlies", baten: [{ soort: "geld", aantal: 2 }], naarPot: false });
  assert.deepEqual(leesVerval("Betaal 2 geld en lever 1 materiaal in."), {
    soort: "verlies", baten: [{ soort: "geld", aantal: 2 }, { soort: "materialen", aantal: 1 }], naarPot: false,
  });
  assert.deepEqual(leesVerval("Hij trekt bij je in. Je betaalt vanzelf 1 geld aan het einde van elke ronde. Wegsturen kost een hoofdactie."), { soort: "loge" });
  assert.deepEqual(leesVerval("Kies: betaal 2 geld aan de pot of verlies 1 losse invloed."), {
    soort: "keuze",
    opties: [
      { baat: { soort: "geld", aantal: 2 }, naarPot: true },
      { baat: { soort: "invloed", aantal: 1 }, naarPot: false },
    ],
  });
  assert.equal(leesVerval("Kies: betaal 3 geld soldij of verlies 1 schip naar jouw keuze."), null);
  assert.equal(leesVerval("Haal alle schade van één van je vloten. Heb je geen schade, krijg dan 2 geld."), null);
});

test("toeval: zelfde zaad geeft dezelfde volgorde, ook na opslaan halverwege", () => {
  const a = new Toeval(Toeval.begin("proef"));
  const b = new Toeval(Toeval.begin("proef"));
  a.schud([1, 2, 3, 4, 5]);
  b.schud([1, 2, 3, 4, 5]);
  const vervolg = new Toeval(b.stand);
  assert.deepEqual(a.schud([1, 2, 3, 4, 5, 6, 7, 8]), vervolg.schud([1, 2, 3, 4, 5, 6, 7, 8]));
  assert.notEqual(Toeval.begin("proef"), Toeval.begin("proef2"));
});
