import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij, type Staat } from "../../motor/src/index.ts";
import { plekken, voorbijeEvents, zettekst } from "../src/teksten.ts";
import { dobbel, motor } from "./hulp.ts";

const { inhoud } = motor;
/** Een ID uit data/ of uit de motor, dat een speler nooit mag zien. */
const ID = /\b(OK|WK|IN|FA|FB|EV\d|MI|H[D23]|S[23]|KO)-|\b[SVI]\d+\b|undefined|null|\[object|\b(technological-prowess|deep-space-integratie|versnelde-bouw|gerichte-brownout|direct-en-indirect|verkenningsmissie-\d)\b/i;

/** Alle tegels gebouwd en families die alles kunnen gebruiken. */
function rijk(s: Staat): void {
  s.tegels = [...inhoud.tegels.keys()].map((id) => ({ id, actief: true }));
  s.aanbod = [];
  for (const f of Object.values(s.families)) {
    Object.assign(f, { geld: 400, materialen: 60, P: 5 });
    Object.assign(f.sporen, { T: 9, D: 7, I: 8 });
  }
}

test("elke zet en elke keuze heeft een eigen, leesbare tekst en een plek op het bord", () => {
  const soorten = new Set<string>();
  const fouten = new Set<string>();
  const vragen = new Set<string>();
  for (let zaad = 1; zaad <= 18; zaad++) {
    const partij = Partij.nieuw(motor, { zaad: `tekst-${zaad}`, families: ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"].slice(0, 3 + (zaad % 3)) });
    if (zaad > 12) rijk(partij.staat);
    const kies = dobbel(zaad);
    for (let i = 0; partij.staat.fase !== "einde" && i < 3000; i++) {
      const { staat } = partij;
      if (staat.vraag) vragen.add(staat.vraag.soort);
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
  for (const soort of ["vuist", "pot-bouwt", "spoor-terug", "sluisvloot", "sluisdoel", "andere-tegels", "tegelgebruik", "wet-bovenaan", "stem", "vetorecht", "stemuitslag", "werk-plaatsen", "werk-door-wet"]) assert.ok(vragen.has(soort), `${soort} komt voor`);
  for (const soort of ["laad-fiche", "plaats-werk"]) assert.ok(soorten.has(soort), `${soort} komt voor`);
  assert.ok(soorten.has("afluisteren"), "Signaalonderschepping komt voor");
  assert.ok(soorten.size > 18, [...soorten].join());
});

test("de tijdlijn houdt de events van deze generatie die al geweest zijn", () => {
  const partij = Partij.nieuw(motor, { zaad: "tijdlijn", families: ["FB-01", "FB-02", "FB-03"] });
  const kies = dobbel(5);
  const geweest = () => voorbijeEvents(inhoud, partij.logboek);
  let [generatie, vorige, gezien] = [partij.staat.generatie, partij.staat.tijdlijn.map((t) => t.kaart), [] as string[]];
  assert.deepEqual(geweest(), []);
  while (partij.staat.generatie < 3 && partij.staat.fase !== "einde") {
    const kan = motor.zetten(partij.staat).filter((z) => !z.reden);
    partij.doe(kan[kies(kan.length)]!.zet);
    const { staat } = partij;
    if (staat.generatie !== generatie) {
      assert.ok(gezien.length >= 4, "er zijn events geweest");
      [generatie, gezien] = [staat.generatie, []];
    } else gezien.push(...vorige.filter((k) => !staat.tijdlijn.some((t) => t.kaart === k)));
    vorige = staat.tijdlijn.map((t) => t.kaart);
    assert.deepEqual(geweest(), gezien);
  }
});
