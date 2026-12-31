import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, leg, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";

const [ACADEMIE, KELP, SLUIS, GETIJ] = ["IN-academie-l3", "IN-kelpkoepel-l3", "IN-de-grote-sluis-l4", "IN-getijdencentrale-l4"] as const;
const [BAY, POMP, CORPS] = ["IN-engineering-bay-l1", "IN-pompstation-l1", "IN-onderhoudscorps-l2"] as const;

/** Orsini is aan de beurt en rijk, met deze tegels op het bord. */
function tafel(T: number, D: number, ...tegels: string[]): Staat {
  const s = begin();
  s.aanbod = s.aanbod.filter((t) => !tegels.includes(t));
  for (const id of tegels) if (!s.tegels.some((t) => t.id === id)) s.tegels.push({ id, actief: true });
  for (const x of Object.values(s.families)) Object.assign(x, { geld: 100, materialen: 20, P: 5 });
  sporen(s, ORSINI, T, D);
  s.families[ORSINI]!.sporen.G = 2;
  return s;
}
const gebruik = (tegel: string, speler: string = ORSINI): Zet => ({ soort: "p-tegel", speler, tegel });
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
const opBord = (s: Staat, id: string) => s.tegels.find((t) => t.id === id)!;
/** Hemellichamen uit data/, zonder Safe Havens. */
const hemel = (laag: 2 | 3) => [...inhoud.hemellichamen.values()].filter((h) => h.laag === laag && h.soort === "hemellichaam").map((h) => h.id);
const haven = [...inhoud.hemellichamen.values()].find((h) => h.laag === 2 && h.soort === "safe haven")!.id;

test("Academie: 6 geld en een hoofdactie; samen 3 stappen vooruit, hooguit 1 per spoor", () => {
  let s = tafel(5, 2, ACADEMIE);
  assert.match(reden(s, gebruik(ACADEMIE))!, /T ≥ 6/);
  f(s).sporen.T = 6;
  f(s).geld = 5;
  assert.match(reden(s, gebruik(ACADEMIE))!, /6 geld/);
  f(s).geld = 20;
  s = doe(s, gebruik(ACADEMIE));
  assert.deepEqual([f(s).geld, f(s).P, s.beurt!.hoofdacties], [14, 5, 0]);
  const { G, I } = f(s).sporen;
  assert.deepEqual(s.vraag!.opties, ["G", "T", "D", "I"]);
  s = antwoord(s, "T");
  assert.deepEqual(s.vraag!.opties, ["G", "D", "I"], "hooguit 1 per spoor");
  s = antwoord(antwoord(s, "G"), "I");
  assert.deepEqual([f(s).sporen, s.vraag], [{ G: G + 1, T: 7, D: 2, I: I + 1 }, null]);
  s.beurt!.hoofdacties = 1;
  assert.match(reden(s, gebruik(ACADEMIE))!, /deze biedfase/);
});

test("Academie via het Pompstation: het geld is gratis, zonder P voor de Academie", () => {
  let s = tafel(6, 2, ACADEMIE);
  s = antwoord(doe(s, gebruik(POMP)), ACADEMIE);
  assert.doesNotMatch(s.vraag!.tekst, /1 P/);
  s = antwoord(s, "gebruiken");
  assert.deepEqual([f(s).geld, f(s).P, s.vraag!.tekst], [100, 4, "Kies een spoor voor je ontwikkelingstoken"]);
});

test("een Incentive kan om het gebruiken van de Academie vragen", () => {
  const s = tafel(6, 2, ACADEMIE);
  f(s).sporen.I = 1;
  assert.equal(reden(s, { soort: "incentive", speler: ORSINI, doel: { soort: "tegel", actie: "gebruiken", tegel: ACADEMIE }, deelnemers: [HALDEN, SARRA], ultiem: false }), null);
});

test("Kelpkoepel: 4 geld per hemellichaam in laag 2 en 3 met een vloot van een familie, hooguit 16", () => {
  const s = tafel(5, 2, KELP);
  const [a, b, c, d, e] = hemel(2);
  const [g] = hemel(3);
  leg(s, vak(2, 1), a!);
  leg(s, vak(2, 2), b!);
  leg(s, vak(2, 3), haven);
  leg(s, vak(3, 1), c!);
  leg(s, vak(4, 1), g!);
  vloot(s, HALDEN, vak(2, 1), "2-1");
  vloot(s, null, vak(2, 2), "4-3"); // een piratenschip is geen vloot van een familie
  vloot(s, HALDEN, vak(2, 3), "2-1"); // een Safe Haven telt niet
  vloot(s, ORSINI, vak(4, 1), "2-1");
  vloot(s, ORSINI, vak(1, 1), "2-1"); // de Dokring telt niet
  let na = doe(s, gebruik(KELP));
  assert.deepEqual([f(na).geld, f(na).P], [108, 4]);
  for (const [i, kaart] of [d!, e!].entries()) {
    leg(s, vak(3, 2 + i), kaart);
    vloot(s, HALDEN, vak(3, 2 + i), "2-1");
  }
  vloot(s, HALDEN, vak(3, 1), "2-1");
  na = doe(s, gebruik(KELP));
  assert.equal(f(na).geld, 116, "5 hemellichamen, maar hooguit 16 geld");
});

test("Kelpkoepel: de vaste populatie kost deze generatie geen onderhoud, ook niet wat er later bij komt", () => {
  const s = tafel(5, 2, KELP);
  const speel = (na: Staat) => {
    f(na).vasteP = 3;
    let tekst = "";
    const lees = (uit: ReturnType<typeof pas>): Staat => {
      tekst += uit.gebeurtenissen.filter((g) => g.soort === "onderhoud").map((g) => g.tekst).join();
      return uit.staat;
    };
    while (na.beurt) {
      na.tijdlijn = [];
      na.pot = 100;
      na = lees(pas(na));
      if (na.fase === "biedfase") na = beantwoord(na);
    }
    while (na.vraag || na.fase === "statusfase") {
      const keuze = na.vraag!.opties.includes("pas") ? "pas" : na.vraag!.opties[0]!;
      na = lees(motor.doe(na, { soort: "antwoord", speler: na.vraag!.speler, keuze }));
    }
    return { na, bedrag: Number(/betaalt (\d+)/.exec(tekst)![1]) };
  };
  const zonder = speel(structuredClone(s));
  const met = speel(doe(s, gebruik(KELP)));
  assert.equal(zonder.bedrag - met.bedrag, 9, "3 + 2 + 2 + 2 vaste P");
  assert.equal(met.na.populatieGratis, false, "geldt alleen deze generatie");
});

test("De Grote Sluis: iedereen +1 snelheid, en je verplaatst een vloot los van snelheid, hyperlanes en blokkades", () => {
  let s = tafel(7, 4, SLUIS);
  const eigen = vloot(s, ORSINI, null, "2-1");
  const ander = vloot(s, ORSINI, vak(2, 2), "2-1");
  leg(s, vak(6, 1), hemel(3)[0]!);
  const halden = vloot(s, HALDEN, null, "2-1");
  const vol = structuredClone(s);
  van(vol, ander)!.schepen.push(...["X1", "X2"].map((id) => ({ ...van(vol, ander)!.schepen[0]!, id })));
  assert.equal(antwoord(doe(vol, gebruik(SLUIS)), eigen).vraag!.opties.some((o) => (o as { vak: number }).vak === vak(2, 2)), false, "samen zijn dat er 4");
  s = doe(s, gebruik(SLUIS));
  assert.deepEqual([f(s).P, s.vraag!.opties], [4, ["niet", eigen, ander]]);
  assert.deepEqual(antwoord(s, ander).vraag!.opties.some((o) => (o as { vak: number }).vak === vak(2, 2)), false, "niet naar waar ze al ligt");
  s = antwoord(s, eigen);
  assert.equal(s.vraag!.opties.some((o) => typeof o === "object" && "vak" in o && o.vak === vak(2, 2)), true, "samen is dat één vloot van 2 schepen");
  assert.equal(s.vraag!.opties.length, 18);
  s = antwoord(s, { vak: vak(6, 1) });
  assert.deepEqual([van(s, eigen)!.vak, s.beurt!.gridacties, s.vraag!.soort], [vak(6, 1), 1, "hemelbonus"]);
  s = antwoord(s, s.vraag!.opties[1]!);
  // Halden komt met snelheid 2 vanuit de basis in laag 2.
  sporen(s, HALDEN, 3, 2);
  s.beurt = { speler: HALDEN, hoofdacties: 1, gridacties: 1, snelheid: 0, commando: false, klaar: [], laatsteTegel: null };
  assert.equal(van(ga(s, halden, vak(2, 1)), halden)!.vak, vak(2, 1));
});

test("De Grote Sluis: alleen binnen je Reach, vechten met een vijand, ontdekken en een extra hoofdactie op een Safe Haven", () => {
  const s = tafel(7, 2, SLUIS);
  const eigen = vloot(s, ORSINI, null, "2-2");
  vloot(s, HALDEN, vak(3, 1), "1-1");
  leg(s, vak(2, 3), haven);
  const vraag = antwoord(doe(s, gebruik(SLUIS)), eigen);
  assert.equal(vraag.vraag!.opties.length, 9, "laag 1 en 2");
  assert.equal(antwoord(vraag, { vak: vak(3, 1) }).gevecht?.verdediger ?? "gewonnen", "gewonnen");
  assert.match(motor.doe(vraag, { soort: "antwoord", speler: ORSINI, keuze: { vak: vak(3, 1) } }).gebeurtenissen.map((g) => g.tekst).join(), /valt Huis Halden aan/);
  vraag.laagdecks[2] = [hemel(2)[0]!];
  assert.equal(antwoord(vraag, { vak: vak(3, 2) }).vraag!.soort, "leg-kaart", "op een leeg vakje ontdek je meteen");
  assert.equal(antwoord(vraag, { vak: vak(2, 3) }).beurt!.hoofdacties, 1);
});

test("De Grote Sluis: ook hier staat er nooit een vloot op een leeg vakje", () => {
  const s = tafel(7, 2, SLUIS);
  const eigen = vloot(s, ORSINI, vak(1, 1), "2-2");
  s.laagdecks[2] = [];
  const zonderDeck = antwoord(doe(s, gebruik(SLUIS)), eigen);
  assert.deepEqual(zonderDeck.vraag!.opties, [{ vak: vak(1, 2) }, { vak: vak(1, 3) }], "in laag 2 valt niets te ontdekken");
  // Een non-kaart zonder hemellichaam ernaast: terug naar waar de vloot begon.
  s.laagdecks[2] = ["N2-02"];
  const na = antwoord(antwoord(doe(s, gebruik(SLUIS)), eigen), { vak: vak(3, 1) });
  assert.deepEqual(na.laagdecks[2], [], "de kaart is ontdekt");
  assert.deepEqual([van(na, eigen)!.vak, na.vraag], [vak(1, 1), null]);
});

test("De Grote Sluis: zonder vloot geldt alleen de snelheid, en in de volgende generatie niet meer", () => {
  let s = doe(tafel(7, 2, SLUIS), gebruik(SLUIS));
  assert.deepEqual([s.vraag, s.snelheid], [null, 1]);
  s.pot = 100;
  while (s.fase !== "voorbereiding") {
    s.tijdlijn = [];
    s = s.beurt && !s.vraag ? pas(s).staat : antwoord(s, s.vraag!.opties.includes("pas") ? "pas" : s.vraag!.opties[0]!);
  }
  assert.equal(s.snelheid, 0);
});

test("Getijdencentrale: twee andere tegels na elkaar, ook als ze al gebruikt zijn, zonder P maar met het geld", () => {
  let s = tafel(9, 3, GETIJ, CORPS, ACADEMIE, KELP);
  s.bezet = { [CORPS]: [HALDEN], [`${BAY}:upgrade`]: [HALDEN] };
  opBord(s, KELP).actief = false;
  f(s).P = 0;
  s = doe(s, gebruik(GETIJ));
  assert.deepEqual([f(s).geld, s.beurt!.hoofdacties], [92, 0]);
  assert.deepEqual([...s.vraag!.opties].sort(), [ACADEMIE, BAY, CORPS, "niet"].sort(), "niet het Pompstation, de Scheepswerf, zichzelf of een ondergelopen tegel");
  s = antwoord(antwoord(s, CORPS), gebruik(CORPS) as never);
  assert.deepEqual([f(s).P, s.onderhoudsverlaging, s.vraag!.soort], [0, 4, "kies-token"]);
  s = antwoord(antwoord(s, "G"), "G");
  assert.deepEqual([...s.vraag!.opties].sort(), [ACADEMIE, BAY, "niet"].sort(), "een andere tegel dan de eerste");
  s = antwoord(antwoord(s, ACADEMIE), gebruik(ACADEMIE) as never);
  assert.equal(f(s).geld, 86);
  s = beantwoord(s);
  assert.deepEqual([s.vraag, s.beurt!.hoofdacties], [null, 0]);
  assert.ok(s.bezet[ACADEMIE], "een tegel die nog open was, is daarna gebruikt");
});

test("Getijdencentrale: kan niet als er na de 8 geld geen andere tegel te gebruiken is", () => {
  const s = tafel(9, 3, GETIJ, ACADEMIE);
  s.tegels = s.tegels.filter((t) => t.id !== BAY);
  f(s).geld = 13;
  assert.match(reden(s, gebruik(GETIJ))!, /geen andere tegel/);
  f(s).geld = 14;
  assert.equal(reden(s, gebruik(GETIJ)), null);
});

test("Getijdencentrale: een kaart op je volgende activatie telt maar één keer, ook in de vooraf berekende betaalbaarheid", () => {
  const start = (geld: number, kaart: string) => {
    const s = tafel(9, 3, GETIJ, ACADEMIE);
    // Alleen de Academie blijft over als vervolg.
    for (const t of s.tegels) t.actief = [GETIJ, ACADEMIE].includes(t.id as never);
    f(s).geld = geld;
    f(s).bezoek = [{ kaart, generatie: 1, ronde: 1, loge: false, wacht: true }];
    return s;
  };
  assert.equal(reden(start(18, "OK-contractarbeiders"), gebruik(GETIJ)), null, "12 + 6 geld");
  assert.match(reden(start(17, "OK-contractarbeiders"), gebruik(GETIJ))!, /geen andere tegel/);
  assert.match(reden(start(10, "OK-chef-werktuigbouw"), gebruik(GETIJ))!, /geen andere tegel/);
  const s = start(12, "OK-chef-werktuigbouw");
  assert.equal(reden(s, gebruik(GETIJ)), null, "6 + 6 geld");
  assert.equal(f(s).bezoek[0]!.wacht, true, "vooraf rekenen verandert niets");
  assert.ok(doe(s, gebruik(GETIJ)).vraag!.opties.includes(ACADEMIE));
});

test("§9 acties voor invloed: Diplomatiek Kantoor 2 en Inlichtingendienst 3 kaarten, ook via het Pompstation betaal je de invloed", () => {
  for (const [tegel, aantal] of [["IN-diplomatiek-kantoor-l1", 2], ["IN-inlichtingendienst-l2", 3]] as const) {
    const s = begin();
    s.tegels = [{ id: "IN-pompstation-l1", actief: true }, { id: tegel, actief: true }];
    Object.assign(s.families[ORSINI]!, { invloed: aantal - 1, invloedskaarten: [s.invloedstapel.shift()!] });
    Object.assign(s.families[ORSINI]!.sporen, { T: 9, I: 3 });
    const zet = { soort: "p-tegel", speler: ORSINI, tegel } as const;
    assert.match(reden(s, zet)!, new RegExp(`${aantal} invloed`));
    s.families[ORSINI]!.invloed = aantal;
    const na = doe(s, zet);
    assert.deepEqual([na.families[ORSINI]!.invloed, na.families[ORSINI]!.invloedskaarten.length, na.beurt!.hoofdacties], [0, 1 + aantal, 0]);
    const later = structuredClone(na);
    later.beurt!.hoofdacties = 1;
    later.families[ORSINI]!.invloed = 9;
    assert.match(reden(later, zet)!, /al gebruikt/);
    let pomp = antwoord(doe({ ...s, families: { ...s.families, [ORSINI]: { ...s.families[ORSINI]!, P: 1 } } }, gebruik(POMP)), tegel);
    if (pomp.vraag?.opties.includes("gebruiken")) pomp = antwoord(pomp, "gebruiken");
    assert.deepEqual([pomp.families[ORSINI]!.invloed, pomp.families[ORSINI]!.invloedskaarten.length], [0, 1 + aantal]);
  }
});

test("Kredietkantoor: 5 geld voor 1 stap op het geldspoor, waarvan 2 naar de pot; via het Pompstation gratis en zonder geld voor de pot", () => {
  const KREDIET = "IN-kredietkantoor-l1";
  const s = tafel(1, 1, KREDIET);
  const na = doe(s, gebruik(KREDIET));
  assert.deepEqual([f(na).geld, na.pot - s.pot, f(na).sporen.G, na.beurt!.hoofdacties], [95, 2, 3, 0]);
  const pomp = antwoord(antwoord(doe(s, gebruik(POMP)), KREDIET), "gebruiken");
  assert.deepEqual([f(pomp).geld, pomp.pot - s.pot, f(pomp).sporen.G], [100, 0, 3]);
});

test("Getijdencentrale: een upgrade kost geen P, wel het geld", () => {
  const s = tafel(9, 3, GETIJ, "IN-schildfaciliteit-l2");
  f(s).P = 0;
  let na = antwoord(doe(s, gebruik(GETIJ)), "IN-schildfaciliteit-l2");
  na = antwoord(na, na.vraag!.opties.find((o) => typeof o === "object" && "techniek" in o && o.techniek.endsWith(":upgrade"))!);
  assert.deepEqual([f(na).geld, f(na).P, f(na).techniek], [100 - 8 - 7, 0, ["IN-schildfaciliteit-l2:upgrade"]]);
});
