import assert from "node:assert/strict";
import { test } from "node:test";
import { vlootsnelheid } from "../src/deepspace.ts";
import type { Staat, Zet } from "../src/staat.ts";
import { Tafel } from "../src/tafel.ts";
import { antwoord, doe, HALDEN, inhoud, motor, ORSINI, reden, sporen, van, vloot } from "./hulp.ts";
import { f, legKaart, tafel } from "./personagehulp.ts";

const FICHE: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: "IN-engineering-bay-l1:fiche", schip: null, subactie: false };
/** Orsini koopt dit personage af vanaf plek 1, waar het niet goedkoper is. */
function af(kaart: string, vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  vooraf(s);
  legKaart(s, 1, kaart);
  const na = doe(s, { soort: "koop-af", speler: ORSINI, kaart });
  assert.equal(50 - f(na).geld, inhoud.ontwikkelingskaarten.get(kaart)!.afkoopprijs);
  assert.equal(na.pot - s.pot, 2, "2 geld naar de pot");
  assert.ok(na.uitSpel.includes(kaart));
  return na;
}
const extra = (s: Staat) => ((s.beurt!.hoofdacties = 1), s);

test("§14 elke kaart is af te kopen, en de motor voert de opbrengst uit", () => {
  for (const kaart of inhoud.ontwikkelingskaarten.keys()) af(kaart, (s) => vloot(s, ORSINI, 0, "2-1"));
});

test("§14 twaalf personages geven niets bij afkopen", () => {
  const s = af("OK-marktspeculant");
  assert.deepEqual([f(s).geld, f(s).materialen, f(s).invloed, f(s).sporen, s.vraag], [48, 9, 3, f(tafel()).sporen, null]);
});

test("§14 afkopen: 4 geld korting op je volgende aankoop, ook op de Scheepswerf, maar niet op een actie", () => {
  let s = extra(af("OK-handelsmagnaat-kesh"));
  assert.equal(f(s).tegelkorting, 4);
  const upgrade = doe(s, { ...FICHE, techniek: "IN-engineering-bay-l1:upgrade" } as Zet);
  assert.equal(f(upgrade).tegelkorting, 4, "een aankoop zonder geld verbruikt de korting niet");
  const pomp = doe(s, { soort: "p-tegel", speler: ORSINI, tegel: "IN-pompstation-l1" });
  assert.equal(f(pomp).tegelkorting, 4);
  f(s).sporen.D = 3;
  const werf = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-3", "2-1"] });
  assert.deepEqual([f(s).geld - f(werf).geld, f(werf).tegelkorting], [2, 0]);
  f(s).geld = 0;
  assert.equal(reden(s, FICHE), null, "4 geld min 4");
  s = extra(doe(s, FICHE));
  assert.match(reden(s, FICHE)!, /4 geld/);
});

test("§14 afkopen: +1 snelheid voor één vloot, ook na samenvoegen en niet voor wie achterblijft, tot het einde van de generatie", () => {
  let [een, twee] = ["", ""];
  let s = af("OK-veteraan-kade", (x) => {
    een = vloot(x, ORSINI, 0, "2-1", "1-2");
    twee = vloot(x, ORSINI, 1, "2-1");
    sporen(x, ORSINI, 3, 3, 3);
  });
  const snel = (staat: Staat, id: string) => vlootsnelheid(new Tafel(staat, inhoud), van(staat, id)!);
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["snelle-vloot", [een, twee]]);
  s = antwoord(s, een);
  assert.deepEqual([snel(s, een), snel(s, twee)], [2, 1]);
  const [mee] = van(s, een)!.schepen;
  sporen(s, ORSINI, 3, 4, 3);
  const samen = doe(s, { soort: "beweeg", speler: ORSINI, vloot: twee, doel: 0, bij: een });
  assert.equal(snel(samen, twee), 2, "de nieuwe vloot houdt de bonus");
  s.vloten = s.vloten.filter((v) => v.id !== twee);
  const los = doe(s, { soort: "beweeg", speler: ORSINI, vloot: een, doel: 1, route: [{ vak: 0, mee: [mee!.id] }] });
  assert.deepEqual(los.vloten.map((v) => [v.vak, vlootsnelheid(new Tafel(los, inhoud), v)]).sort(), [[0, 1], [1, 2]].sort());
  assert.equal(af("OK-veteraan-kade").vraag, null, "zonder vloot gebeurt er niets");
});

test("§14 afkopen: een extra gridactie, een basisschip, en een reparatie met materiaal", () => {
  assert.equal(af("OK-wapensmid").beurt!.gridacties, 2);
  const schip = af("OK-commodore-rhea");
  assert.equal(schip.vraag!.soort, "schip");
  assert.equal(antwoord(schip, schip.vraag!.opties[0]!).vloten.length, 1);
  const familie = af("OK-pioniersfamilie", (s) => {
    van(s, vloot(s, ORSINI, 0, "2-3"))!.schepen[0]!.schade = 2;
  });
  assert.deepEqual([f(familie).materialen, familie.vloten[0]!.schepen[0]!.schade], [10, 0]);
});

test("§14 afkopen: herstel een tegel of krijg 1 materiaal, en bescherm een tegel", () => {
  const BAY = "IN-engineering-bay-l1";
  const s = af("OK-hoofd-onderhoud", (x) => (x.tegels.find((t) => t.id === BAY)!.actief = false));
  assert.deepEqual(s.vraag!.opties, ["1 materiaal", BAY]);
  assert.equal(f(antwoord(s, "1 materiaal")).materialen, 10);
  assert.equal(antwoord(s, BAY).tegels.find((t) => t.id === BAY)!.actief, true);
  const dahl = af("OK-crisismanager-dahl", (x) => x.tegels.push({ id: "IN-wapendepot-l2", actief: true }));
  assert.deepEqual(dahl.vraag!.opties, [BAY, "IN-wapendepot-l2"], "Pompstation en Scheepswerf lopen nooit onder");
  assert.deepEqual(antwoord(dahl, BAY).beschermd, [BAY]);
});

test("§14 Aldric afkopen: de bovenste kaart is gereserveerd met 2 geld korting", () => {
  const boven = "OK-investeerder-solari";
  const s = af("OK-kwantumfysicus-aldric", (x) => {
    legKaart(x, 2, boven);
    const [solari] = x.lijn.splice(1, 1, x.ontwikkelstapel.pop()!);
    // De eerste kaart van de stapel vult de lijn aan, de tweede is dan de bovenste.
    x.ontwikkelstapel.splice(1, 0, solari!);
    f(x).sporen.T = 3;
  });
  assert.deepEqual(f(s).reserveringen, [boven]);
  const na = doe(extra(s), { soort: "koop-kaart", speler: ORSINI, kaart: boven, betaal: "geld" });
  assert.equal(f(s).geld - f(na).geld, inhoud.ontwikkelingskaarten.get(boven)!.prijs - 2);
});

test("§14 Solveig afkopen: bekijk 2 kaarten van laag 2 of 3 en kies de volgorde; een ander ziet ze niet", () => {
  let s = af("OK-verkenner-solveig");
  const [een, twee, drie] = s.laagdecks["2"];
  s = antwoord(s, { laag: 2 });
  assert.deepEqual([s.vraag!.opties, s.vraag!.geheim], [[een, twee], true]);
  assert.ok(!JSON.stringify(motor.zicht(s, HALDEN).vraag).includes(een!));
  assert.deepEqual(antwoord(s, twee!).laagdecks["2"].slice(0, 3), [twee, een, drie]);
  assert.deepEqual(antwoord(s, een!).laagdecks["2"].slice(0, 3), [een, twee, drie]);
});
