import assert from "node:assert/strict";
import { test } from "node:test";
import type { Handelswaar, Keuze, Staat, Zet } from "../src/staat.ts";
import { antwoord, begin, doe, HALDEN, inhoud, motor, ORSINI, reden, SARRA } from "./hulp.ts";

const schip = (id: string, meer = {}) => ({ id, aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false, ...meer });
/** Orsini en Halden liggen allebei op deze Safe Haven; Sarra ligt ergens anders. */
function haven(kaart: string, vak = inhoud.hemellichamen.get(kaart)!.laag === 1 ? 0 : inhoud.hemellichamen.get(kaart)!.laag === 2 ? 4 : 10): { s: Staat; bied: (geef: Handelswaar, krijg: Handelswaar) => Zet } {
  const s = begin();
  Object.assign(s.grid[vak]!, { kaart, gedraaid: false });
  const vloot = (id: string, eigenaar: string, waar: number) => ({ id, eigenaar, vak: waar, aankomst: 1, tot: null, extra: false, schepen: [schip(`${id}-1`)] });
  s.vloten = [vloot("VA", ORSINI, vak), vloot("VB", HALDEN, vak), vloot("VC", SARRA, 2)];
  for (const f of Object.values(s.families)) Object.assign(f, { geld: 10, materialen: 5, invloed: 4 });
  s.pot = 0;
  return { s, bied: (geef, krijg) => ({ soort: "handel", speler: ORSINI, vak, met: HALDEN, geef, krijg }) };
}
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
const ja = (s: Staat, keuze: Keuze = "akkoord") => antwoord(s, keuze);

test("Ankerplaats Sinope: geld en materialen, de ander moet instemmen en allebei betalen 1 geld aan de pot (§11)", () => {
  const { s, bied } = haven("HD-05");
  const wacht = doe(s, bied({ geld: 2, materialen: 1 }, { materialen: 3 }));
  assert.deepEqual([wacht.vraag!.speler, wacht.vraag!.opties], [HALDEN, ["akkoord", "niet"]]);
  assert.match(wacht.vraag!.tekst, /Huis Orsini geeft 2 geld en 1 materiaal voor 3 materialen/);
  const na = ja(wacht);
  assert.deepEqual([f(na).geld, f(na).materialen, f(na, HALDEN).geld, f(na, HALDEN).materialen, na.pot], [7, 7, 11, 3, 2]);
  assert.deepEqual([na.beurt!.hoofdacties, na.beurt!.gridacties], [1, 1]);
  assert.match(reden(na, bied({ geld: 1 }, { materialen: 1 }))!, /één ruil per beurt/);
});

test("wie weigert, houdt alles; een ander voorstel mag nog, hetzelfde niet", () => {
  const { s, bied } = haven("HD-05");
  const na = antwoord(doe(s, bied({ geld: 1 }, { materialen: 1 })), "niet");
  assert.deepEqual([f(na).geld, f(na, HALDEN).materialen, na.pot], [10, 5, 0]);
  assert.match(reden(na, bied({ geld: 1 }, { materialen: 1 }))!, /al geweigerd/);
  assert.equal(reden(na, bied({ geld: 2 }, { materialen: 1 })), null);
});

test("de grenzen: 3 eenheden per kant, alleen wat de kaart noemt, en allebei een vloot op dezelfde Safe Haven", () => {
  const { s, bied } = haven("HD-05");
  assert.match(reden(s, bied({ geld: 2, materialen: 2 }, { geld: 1 }))!, /hooguit 3/);
  assert.match(reden(s, bied({ geld: 1 }, {}))!, /allebei iets/);
  assert.match(reden(s, bied({ invloed: 1 }, { geld: 1 }))!, /mag hier niet/);
  assert.match(reden(s, bied({ geld: -1 }, { geld: 1 }))!, /geldige ruil/);
  assert.match(reden(s, { ...bied({ geld: 1 }, { materialen: 1 }), met: SARRA } as Zet)!, /vloot/);
  f(s, HALDEN).geld = 0;
  assert.match(reden(s, bied({ geld: 1 }, { materialen: 1 }))!, /Huis Halden/);
  f(s, HALDEN).geld = 1;
  assert.equal(reden(s, bied({ geld: 1 }, { materialen: 1 })), null);
  f(s).geld = 1;
  assert.match(reden(s, bied({ geld: 1 }, { materialen: 1 }))!, /geld/);
  assert.equal(motor.zetten(s).filter((z) => z.zet.soort === "handel").length > 0, true);
});

test("Markt van Eukelade: ook losse invloed, voor 2 geld per kant", () => {
  const { s, bied } = haven("S2-02");
  const na = ja(doe(s, bied({ invloed: 2 }, { geld: 3 })));
  assert.deepEqual([f(na).geld, f(na).invloed, f(na, HALDEN).geld, f(na, HALDEN).invloed, na.pot], [11, 2, 5, 6, 4]);
});

test("Vrijplaats Mneme: techs 1 tegen 1; bij de Zwarte Markt van Kalyke mag er tot 3 geld bij", () => {
  const [a, b] = [...inhoud.techniek.values()].filter((t) => t.soort === "upgrade").map((t) => t.id) as [string, string];
  const { s, bied } = haven("S2-01");
  f(s).techniek = [a];
  f(s, HALDEN).techniek = [b];
  assert.match(reden(s, bied({ techniek: a, geld: 1 }, { techniek: b }))!, /mag hier niet/);
  const na = ja(doe(s, bied({ techniek: a }, { techniek: b })));
  assert.deepEqual([f(na).techniek, f(na, HALDEN).techniek], [[b], [a]]);
  f(s).techniek = [a, b];
  assert.match(reden(s, bied({ techniek: a }, { techniek: b }))!, /heeft .* al/);
  const markt = haven("S3-01");
  f(markt.s).techniek = [a];
  f(markt.s, HALDEN).techniek = [b];
  const met = ja(doe(markt.s, markt.bied({ techniek: a, geld: 3 }, { techniek: b })));
  assert.deepEqual([f(met).techniek, f(met).geld, f(met, HALDEN).geld, met.pot], [[b], 4, 10, 6]);
  assert.match(reden(markt.s, markt.bied({ geld: 3 }, { techniek: b }))!, /1 tegen 1/);
});

test("Schuilhaven Hermippe: invloedskaarten blind 1 tegen 1; de ander kiest welke kaart", () => {
  const { s, bied } = haven("S2-03");
  f(s).invloedskaarten = ["IK-01"];
  assert.match(reden(s, bied({ invloedskaart: "IK-01" }, {}))!, /geen invloedskaart/);
  f(s, HALDEN).invloedskaarten = ["IK-02", "IK-03"];
  const wacht = doe(s, bied({ invloedskaart: "IK-01" }, {}));
  assert.deepEqual([wacht.vraag!.opties, wacht.vraag!.geheim], [["IK-02", "IK-03", "niet"], true]);
  assert.doesNotMatch(wacht.vraag!.tekst, /IK-/);
  const nee = antwoord(wacht, "niet");
  assert.doesNotMatch(JSON.stringify(motor.zicht(nee, HALDEN).beurt), /IK-01/, "de geweigerde kaart blijft geheim");
  const na = ja(wacht, "IK-03");
  assert.deepEqual([f(na).invloedskaarten, f(na, HALDEN).invloedskaarten], [["IK-03"], ["IK-02", "IK-01"]]);
});

test("Werfhaven Aitne: schepen 1 tegen 1 met hun schade, alleen zonder fiche en uit de vloten hier", () => {
  const { s, bied } = haven("S2-04");
  s.vloten[1]!.schepen = [schip("VB-1", { schade: 1, verdediging: 2 }), schip("VB-2", { fiche: "x" })];
  const na = ja(doe(s, bied({ schip: "VA-1" }, { schip: "VB-1" })));
  assert.deepEqual(na.vloten.slice(0, 2).map((v) => v.schepen.map((x) => [x.id, x.schade])), [[["VB-1", 1]], [["VA-1", 0], ["VB-2", 0]]]);
  assert.match(reden(s, bied({ schip: "VA-1" }, { schip: "VB-2" }))!, /fiche/);
  assert.match(reden(s, bied({ schip: "VA-1" }, { schip: "VC-1" }))!, /ligt hier niet/);
});

test("Observatorium Herse: gekochte ontwikkelingskaarten, niet Verkenner Solveig; een gebruikte kaart blijft gebruikt", () => {
  const { s, bied } = haven("S3-02");
  f(s).kaarten = ["OK-kolonel-reyk", "OK-verkenner-solveig"];
  f(s).getapt = ["OK-kolonel-reyk"];
  f(s, HALDEN).kaarten = ["OK-smokkelaarsloods"];
  const na = ja(doe(s, bied({ kaart: "OK-kolonel-reyk" }, { kaart: "OK-smokkelaarsloods" })));
  assert.deepEqual([f(na).kaarten, f(na).getapt, f(na, HALDEN).kaarten, f(na, HALDEN).getapt], [["OK-verkenner-solveig", "OK-smokkelaarsloods"], [], ["OK-kolonel-reyk"], ["OK-kolonel-reyk"]]);
  assert.match(reden(s, bied({ kaart: "OK-verkenner-solveig" }, { kaart: "OK-smokkelaarsloods" }))!, /schip/);
});

test("de motor kent de ruil van elke Safe Haven", () => {
  for (const kaart of [...inhoud.hemellichamen.values()].filter((h) => h.soort === "safe haven")) {
    const { s } = haven(kaart.id);
    for (const id of [ORSINI, HALDEN]) Object.assign(f(s, id), { invloedskaarten: ["IK-01"], techniek: [[...inhoud.techniek.values()].filter((t) => t.soort === "upgrade")[id === ORSINI ? 0 : 1]!.id], kaarten: [id === ORSINI ? "OK-kolonel-reyk" : "OK-smokkelaarsloods"] });
    assert.ok(motor.zetten(s).some((z) => z.zet.soort === "handel" && !z.reden), kaart.naam);
  }
});
