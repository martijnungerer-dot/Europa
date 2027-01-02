import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { leesCsv } from "../src/csv.ts";
import type { Keuze, Staat, Variant, Zet } from "../src/staat.ts";
import { Tafel } from "../src/tafel.ts";
import { WETTEN, type Variantnaam } from "../src/wetkaarten.ts";
import { geldt, haalWetWeg, onderhoudDoorWetten } from "../src/wetten.ts";
import { antwoord, begin, doe, ga, HALDEN, inhoud, leg, LINDQVIST, motor, naarStatusfase, ORSINI, pas, reden, SARRA, sporen, vak, vloot, volgendeBeurt } from "./hulp.ts";

const RAAD = "FA-kolonistenraad";
const ALLEN = [ORSINI, HALDEN, LINDQVIST, SARRA];
const f = (s: Staat, id: string) => s.families[id]!;
const geld = (s: Staat) => ALLEN.map((id) => f(s, id).geld);

/** Laat een variant gelden, alsof ze een generatie eerder is aangenomen. */
function wet(s: Staat, naam: Variantnaam): Staat {
  const kaart = WETTEN.find((w) => w.varianten.some((v) => v.naam === naam))!;
  const variant = kaart.varianten.findIndex((v) => v.naam === naam) as Variant;
  s.wetten.aangenomen = [{ wet: kaart.id, variant, vanaf: s.generatie }];
  return s;
}
/** Een beurt van Orsini met genoeg middelen. */
function beurt(naam?: Variantnaam): Staat {
  const s = begin();
  Object.assign(f(s, ORSINI), { geld: 30, materialen: 10, invloed: 3, P: 3 });
  return naam ? wet(s, naam) : s;
}
/** De laatste beurt van ronde 5, zonder events en met een onschuldige lijn. */
function laatste(pas: (s: Staat) => void = () => {}): Staat {
  let s = begin();
  while (s.ronde < 5 || s.beurt!.speler !== s.beurtvolgorde.at(-1)) s = volgendeBeurt(s);
  s.tijdlijn = [];
  s.lijn[2] = "OK-smokkelaarsloods";
  s.pot = 60;
  for (const x of Object.values(s.families)) Object.assign(x, { geld: 10, materialen: 2, invloed: 0, legitimiteit: 0, bezoek: [], sporen: { G: 0, T: 1, D: 1, I: 0 } });
  pas(s);
  return s;
}
const tot = (s: Staat, soort: string) => {
  while (s.vraag && s.vraag.soort !== soort) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  return s;
};
/** Het verschil dat een wet maakt in de statusfase, tot aan de eerste vraag van deze soort. */
const statusfase = (naam: Variantnaam, soort: string, pas: (s: Staat) => void = () => {}) => {
  const speel = (metWet: boolean) => tot(naarStatusfase(laatste((s) => {
    pas(s);
    if (metWet) wet(s, naam);
  })), soort);
  const [zonder, met] = [speel(false), speel(true)];
  return { zonder, met, geld: geld(met).map((n, i) => n - geld(zonder)[i]!), pot: met.pot - zonder.pot };
};
const bied = (s: Staat, speler: string, factie: string, munt: 1 | 3 | 5) => s.families[speler]!.biedingen.push({ factie, munt });

/** Laat iedereen stemmen: per familie de variant en wat er gevraagd wordt aan inzet. */
function stem(s: Staat, stemmen: Record<string, Keuze[]>): Staat {
  s = tot(s, "stem");
  const over = structuredClone(stemmen);
  while (s.vraag?.soort === "stem") s = antwoord(s, over[s.vraag.speler]!.shift()!);
  assert.ok(Object.values(over).every((x) => x.length === 0), "elke inzet is gevraagd");
  return s;
}
const op = (variant: Variant): Keuze => ({ variant });
/** De tafel stemt aan het einde van ronde 5 over deze wet; Lindqvist bracht haar op de tijdlijn. */
const stemming = (vooraf: (s: Staat) => void = () => {}, kaart = "WK-06", door: string = LINDQVIST) => tot(pas(laatste((s) => {
  s.tijdlijn = [{ kaart, plaatser: door }];
  vooraf(s);
})).staat, "stem");
/** Beantwoordt alles met de eerste optie, tot de volgende biedbeurt. */
const verder = (s: Staat) => { while (s.vraag) s = antwoord(s, s.vraag.opties[0]!); return s; };
/** Vanaf deze beurt naar de eerste stem; anders tot het einde van de ronde. */
function naarStem(s: Staat): Staat {
  const { ronde } = s;
  while (s.vraag?.soort !== "stem" && s.ronde === ronde && s.fase === "biedfase") s = s.vraag ? antwoord(s, s.vraag.opties[0]!) : pas(s).staat;
  return s;
}

test("§19.4: de wetkaarten in de motor zijn letterlijk die uit de regels en uit data/", () => {
  const lees = (pad: string) => readFileSync(new URL(`../../../${pad}`, import.meta.url), "utf8");
  const uitRegels = [...lees("regels/19-permanente-wetten.md").matchAll(/^\| (?:Links|Midden|Rechts) \| \*\*(.+?)\*\* \| .+? \| (.+?) \| ([+−]?\d+) \| (\d+) \|$/gm)]
    .map(([, naam, tekst, bonus, pot]) => ({ naam, tekst, stembonus: Number(bonus!.replace("−", "-")), pot: Number(pot) }));
  assert.deepEqual(WETTEN.flatMap((w) => [...w.varianten]), uitRegels);
  assert.deepEqual(WETTEN.map((w) => [w.id, w.naam]), leesCsv(lees("data/wetkaarten.csv")).map((r) => [r.id, r.naam]));
  assert.deepEqual(
    WETTEN.flatMap((w) => w.varianten.map((v) => [w.id, v.naam, v.stembonus, v.pot])),
    leesCsv(lees("data/wetvarianten.csv")).map((r) => [r.wet_id, r.naam, Number(r.stembonus), Number(r.naar_de_pot)]),
  );
});

test("§19.1: bij de opzet liggen alle elf wetten in een gesloten stapel; generatie 1 heeft geen wet", () => {
  const { staat } = motor.nieuwSpel({ zaad: "wet", families: ALLEN });
  assert.deepEqual([new Set(staat.wetten.stapel).size, staat.wetten.aangenomen], [11, []]);
  assert.ok(staat.tijdlijn.every((k) => k.kaart.startsWith("EV")));
  assert.equal(motor.zicht(staat, ORSINI).wetten.stapel, 11);
});

test("§14, §19.1: de winnaar van de Kolonistenraad trekt geheim drie wetten en legt er één tussen vier eventkaarten", () => {
  const stapel = WETTEN.map((w) => w.id);
  const klaar = (vooraf: (s: Staat) => void) => tot(naarStatusfase(laatste((s) => { s.wetten.stapel = [...stapel]; vooraf(s); })), "wet-kiezen");
  const s = klaar((x) => bied(x, HALDEN, RAAD, 3));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties, s.vraag!.geheim], [HALDEN, stapel.slice(0, 3), true]);
  assert.deepEqual(motor.zicht(s, ORSINI).vraag!.opties, []);
  const na = tot(antwoord(s, "WK-02"), "beurtvolgorde");
  assert.deepEqual(na.wetten.stapel.toSorted(), stapel.filter((id) => id !== "WK-02"));
  const wetten = na.tijdlijn.filter((k) => k.kaart.startsWith("WK"));
  assert.deepEqual([na.tijdlijn.length, wetten], [5, [{ kaart: "WK-02", plaatser: HALDEN }]]);

  const zonder = klaar(() => {});
  assert.deepEqual([zonder.generatie, zonder.vraag?.soort === "wet-kiezen", zonder.tijdlijn.length, zonder.wetten.stapel.length], [2, false, 5, 11]);
  assert.ok(zonder.tijdlijn.every((k) => k.kaart.startsWith("EV")));
});

test("§14: met een wet op de tijdlijn gaat de bovenste van de vijf kaarten weg", () => {
  const fasen = (generatie: number) => {
    let s = naarStatusfase(laatste((x) => {
      x.generatie = generatie - 1;
      x.eventdecks.Gebeurtenissen!.splice(0, (generatie - 2) * 5);
      x.wetten.stapel = ["WK-01"];
      bied(x, HALDEN, RAAD, 3);
    }));
    s = tot(s, "beurtvolgorde");
    return s.tijdlijn.map((k) => inhoud.events.get(k.kaart)?.deck.replace("Fase ", "") ?? "wet").sort();
  };
  assert.deepEqual([2, 3, 4, 5].map(fasen), [
    ["I", "I", "II", "II", "wet"], ["II", "II", "II", "III", "wet"], ["II", "II", "III", "III", "wet"], ["III", "III", "III", "III", "wet"],
  ]);
});

test("§7: de winnaar van de Kolonistenraad krijgt meteen 2 VP, ook in generatie 5; dan komt er geen wet meer", () => {
  for (const generatie of [1, 5]) {
    const na = tot(naarStatusfase(laatste((x) => { x.generatie = generatie; x.wetten.stapel = ["WK-01", "WK-02"]; bied(x, SARRA, RAAD, 5); })), generatie === 1 ? "wet-kiezen" : "niets");
    assert.deepEqual([f(na, SARRA).vpPolitiek, na.vraag?.soort], [2, generatie === 1 ? "wet-kiezen" : undefined]);
  }
});

test("§19.1, §7 stemmen met de Corporatie: 9 geld bij je stem telt als 3 stemkracht en je bent het kwijt", () => {
  const s = stemming((x) => (f(x, HALDEN).abilities = ["FA-corporatie"]));
  const { geld: vooraf, invloed } = f(s, HALDEN);
  const na = stem(s, { [ORSINI]: [op(1)], [HALDEN]: [op(0), { metGeld: 3 }], [LINDQVIST]: [op(1)], [SARRA]: [op(1)] });
  assert.deepEqual([vooraf - f(na, HALDEN).geld, f(na, HALDEN).invloed], [9, invloed]);
  // Links 2 + 3, midden 1 + 1 van Lindqvist, die de wet bracht.
  assert.equal(na.wetten.aangenomen[0]!.variant, 0);
});

test("§19.1 stemmen: gesloten, met inzet die je altijd kwijt bent; punten voor de winnaars", () => {
  const s = stemming((x) => {
    f(x, ORSINI).sporen.I = 2;
    f(x, HALDEN).invloed = 2;
    f(x, LINDQVIST).legitimiteit = 1;
  }, "WK-06", SARRA);
  assert.deepEqual([s.fase, s.vraag!.speler, s.vraag!.opties, s.vraag!.geheim], ["biedfase", ORSINI, [op(0), op(1), op(2)], true]);
  assert.deepEqual(motor.zicht(s, HALDEN).vraag!.opties, []);
  const voor = ALLEN.map((id) => f(s, id).vp);
  // Links +2: Halden 2 invloed = 4. Midden +1: Orsini 2 + Lindqvist 3 = 6. Rechts +2: Sarra 1, omdat zij de wet bracht = 3.
  const na = stem(s, { [ORSINI]: [op(1)], [HALDEN]: [op(0), { invloed: 2 }], [LINDQVIST]: [op(1), { legitimiteit: 1 }], [SARRA]: [op(2)] });
  assert.deepEqual(ALLEN.map((id, i) => f(na, id).vp - voor[i]!), [2, 0, 3, 0]);
  assert.deepEqual([f(na, HALDEN).invloed, f(na, LINDQVIST).legitimiteit, f(na, LINDQVIST).vpPolitiek], [0, 0, 3]);
  assert.deepEqual([na.wetten.stemming, na.wetten.aangenomen], [null, [{ wet: "WK-06", variant: 1, vanaf: 1 }]]);
});

test("§19.1: wie de wet bracht, heeft +1 stemkracht maar bij gelijkspel beslist de meeste invloed", () => {
  const s = stemming((x) => (f(x, LINDQVIST).invloed = 3), "WK-06", SARRA);
  // Links 2, midden 1 + 1 van Sarra = 2, rechts 2.
  const gelijk = stem(s, { [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(2), { invloed: 0 }], [SARRA]: [op(1)] });
  assert.deepEqual([gelijk.vraag!.soort, gelijk.vraag!.speler, gelijk.vraag!.opties], ["stemuitslag", LINDQVIST, [op(0), op(1), op(2)]]);
  assert.deepEqual([0, 1].map((v) => f(antwoord(gelijk, op(v as Variant)), SARRA).vpPolitiek), [0, 3]);
  const verdeeld = antwoord(gelijk, op(0));
  assert.deepEqual([f(verdeeld, ORSINI).vpPolitiek, f(verdeeld, HALDEN).vpPolitiek], [3, 2], "evenveel steun en invloed: de beurtvolgorde beslist over de extra VP");
});

const VETO = "Juridisch Vetorecht";
test("Bijlage A Juridisch Vetorecht: na het onthullen telt één variant 3 stemkracht minder", () => {
  const s = stem(stemming((x) => f(x, HALDEN).techniek.push("IN-hooggerechtshof-l3:engine"), "WK-06", HALDEN), {
    [ORSINI]: [op(0)], [HALDEN]: [op(1)], [LINDQVIST]: [op(0)], [SARRA]: [op(0)],
  });
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties], ["kaartmoment", HALDEN, ["pas", VETO]]);
  assert.deepEqual([motor.zicht(s, HALDEN).vraag!.speler, motor.zicht(s, ORSINI).vraag!.speler, motor.zicht(s, ORSINI).vraag!.opties], [HALDEN, "", []], "de tafel ziet niet wie er iets kan");
  const veto = antwoord(s, VETO);
  assert.deepEqual([veto.vraag!.soort, veto.vraag!.opties], ["vetorecht", [op(0), op(1), op(2)]]);
  // Midden heeft 1 + 1 en rechts 2: zonder links is het gelijk, en de voorrang beslist.
  assert.equal(antwoord(veto, op(2)).vraag!.soort, "stemuitslag");
  assert.equal(antwoord(antwoord(veto, op(0)), op(2)).wetten.aangenomen[0]!.variant, 2);
});

test("Bijlage A Juridisch Vetorecht: één keer per generatie, ook bij een herstemming; niet gebruiken bewaart het", () => {
  const vraagtVeto = (gebruik: boolean) => {
    const s = stem(stemming((x) => {
      f(x, HALDEN).techniek.push("IN-hooggerechtshof-l3:engine");
      x.wetten.aangenomen = [{ wet: "WK-01", variant: 1, vanaf: 1 }];
      x.wetten.herstemmingen = [{ wet: "WK-01", door: SARRA }];
    }, "WK-06", HALDEN), { [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(0)], [SARRA]: [op(0)] });
    assert.equal(s.vraag!.soort, "kaartmoment");
    const tweede = tot(gebruik ? antwoord(antwoord(s, VETO), op(2)) : antwoord(s, "pas"), "stem");
    assert.equal(tweede.wetten.stemming!.herstemming, true);
    return stem(tweede, Object.fromEntries(ALLEN.map((id) => [id, [op(0)]]))).vraag?.opties.includes(VETO);
  };
  assert.deepEqual([vraagtVeto(true), vraagtVeto(false)], [false, true]);
});

test("§19.1: de pot krijgt eenmalig het bedrag van de variant en de wet geldt direct, ook in generatie 5", () => {
  for (const generatie of [2, 5]) {
    const s = stemming((x) => { x.generatie = generatie; f(x, ORSINI).sporen.I = 5; }, "WK-02");
    const na = stem(s, Object.fromEntries(ALLEN.map((id) => [id, [op(2)]])));
    const { pot, gebeurtenissen } = (() => {
      const { gebeurtenissen } = motor.doe(voorLaatsteStem(s, 2), { soort: "antwoord", speler: SARRA, keuze: op(2) });
      return { pot: gebeurtenissen.find((g) => g.tekst.startsWith("De pot krijgt"))!.tekst, gebeurtenissen };
    })();
    assert.equal(pot, "De pot krijgt 6 geld bij Deregulering van de bouw");
    assert.ok(gebeurtenissen.some((g) => g.tekst.startsWith("Deregulering van de bouw is aangenomen en geldt direct")));
    assert.ok(geldt(new Tafel(na, inhoud), "Deregulering van de bouw"));
  }
});
/** Iedereen heeft gestemd op deze variant, behalve de laatste. */
function voorLaatsteStem(s: Staat, variant: Variant): Staat {
  while (s.vraag!.speler !== SARRA) s = antwoord(s, op(variant));
  return s;
}

test("§19.1: ligt de wet na ronde 5 nog op de tijdlijn, dan stemt de tafel in statusfase stap 5, vóór het onderhoud", () => {
  const s = tot(naarStatusfase(laatste((x) => {
    x.tijdlijn = [{ kaart: "EV1-02", plaatser: null }, { kaart: "WK-02", plaatser: ORSINI }];
    f(x, ORSINI).sporen.I = 5;
  })), "stem");
  assert.deepEqual([s.fase, s.ronde, s.stappen.some((x) => x.doe === "onderhoud")], ["statusfase", 5, true]);
  const { gebeurtenissen } = motor.doe(voorLaatsteStem(s, 2), { soort: "antwoord", speler: SARRA, keuze: op(2) });
  const volgorde = ["De pot krijgt", "De pot betaalt"].map((tekst) => gebeurtenissen.findIndex((g) => g.tekst.startsWith(tekst)));
  assert.ok(volgorde[0]! >= 0 && volgorde[0]! < volgorde[1]!);
});

test("§14: een wet is geen eventkaart; een extra event schuift haar op en laat haar verder met rust", () => {
  const s = begin();
  s.tijdlijn = [{ kaart: "EV1-02", plaatser: null }, { kaart: "WK-06", plaatser: HALDEN }];
  f(s, ORSINI).acties = ["corporatiekaart"];
  const na = doe(s, { soort: "corporatiekaart", speler: ORSINI });
  assert.deepEqual(na.tijdlijn.map((k) => k.kaart.slice(0, 2)), ["EV", "EC", "WK"]);
});

/** Orsini aan de beurt in generatie 3, met een geldende wet. */
function herstem(naam: Variantnaam = "Inzetregels", vooraf: (s: Staat) => void = () => {}): Staat {
  const s = begin([SARRA, ORSINI, HALDEN, LINDQVIST]);
  s.generatie = 3;
  s.tijdlijn = [];
  s.lijn[2] = "OK-smokkelaarsloods";
  for (const familie of Object.values(s.families)) Object.assign(familie, { invloed: 0, legitimiteit: 0 });
  vooraf(s);
  return wet(s, naam);
}
const opnieuw: Zet = { soort: "herstemming", speler: SARRA, wet: "WK-06" };

test("§4, §19.2 Huis Sarra: één keer per spel vanaf generatie 3 een herstemming, aan het einde van de ronde", () => {
  assert.match(reden(herstem("Inzetregels", (s) => (s.generatie = 2)), opnieuw)!, /vanaf generatie 3/);
  assert.match(reden(herstem(), { ...opnieuw, wet: "WK-01" })!, /geldt niet/);
  const begonnen = doe(herstem(), opnieuw);
  assert.deepEqual([begonnen.wetten.herstemmingen, f(begonnen, SARRA).gebruikt], [[{ wet: "WK-06", door: SARRA }], ["familiebord"]]);
  assert.ok(reden(begonnen, opnieuw));
  assert.equal(motor.zetten(begonnen).some((z) => z.zet.soort === "herstemming"), false);

  const s = naarStem(begonnen);
  assert.deepEqual([s.ronde, s.wetten.stemming], [1, { wet: "WK-06", door: SARRA, herstemming: true }]);
  // Links 2, midden 1, rechts 2: Sarra heeft de meeste invloed en beslist, maar haar stem telt niet 1 extra.
  const voor = { pot: s.pot, vp: ALLEN.map((id) => f(s, id).vp) };
  const gelijk = stem(s, { [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(0)], [SARRA]: [op(1)] });
  assert.deepEqual([gelijk.vraag!.soort, gelijk.vraag!.speler, gelijk.vraag!.opties], ["stemuitslag", SARRA, [op(0), op(2)]]);
  const na = antwoord(gelijk, op(2));
  assert.deepEqual([na.wetten.aangenomen, na.wetten.herstemmingen, na.pot], [[{ wet: "WK-06", variant: 2, vanaf: 3 }], [], voor.pot]);
  assert.deepEqual(ALLEN.map((id, i) => f(na, id).vp - voor.vp[i]!), [0, 0, 0, 0]);
});

test("§19.2: een herstemming geeft alleen 1 VP aan de grootste steun", () => {
  const s = naarStem(doe(herstem("Inzetregels", (x) => (f(x, HALDEN).sporen.I = 2)), opnieuw));
  const voor = ALLEN.map((id) => f(s, id).vp);
  const na = stem(s, { [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(0)], [SARRA]: [op(0)] });
  assert.deepEqual(ALLEN.map((id, i) => f(na, id).vp - voor[i]!), [0, 1, 0, 0]);
});

/** Een invloedskaart met dit effect in de hand van Orsini, die aan de beurt is. */
function metKaart(s: Staat, effect: string): Zet {
  const { id } = [...inhoud.invloedskaarten.values()].find((k) => k.bord === effect)!;
  s.invloedstapel.splice(s.invloedstapel.indexOf(id), 1);
  f(s, ORSINI).invloedskaarten.push(id);
  return { soort: "invloedskaart", speler: ORSINI, kaart: id, gebruik: "bord" };
}

test("§14, §19.2 invloedskaart Herstemming: 2 invloed, en over dezelfde wet hooguit één keer per generatie", () => {
  const s = beurt("Inzetregels");
  const kaart = metKaart(s, "IE-herstemming");
  assert.match(reden((() => { const x = structuredClone(s); x.wetten.aangenomen = []; return x; })(), kaart)!, /geldt nog geen wet/);
  assert.match(reden((() => { const x = structuredClone(s); f(x, ORSINI).invloed = 1; return x; })(), kaart)!, /kost 2 invloed/);
  const na = doe(s, kaart);
  assert.deepEqual([f(na, ORSINI).invloed, na.wetten.herstemmingen, na.vraag], [1, [{ wet: "WK-06", door: ORSINI }], null], "met één wet valt er niets te kiezen");
  const nogEen = metKaart(na, "IE-herstemming");
  f(na, ORSINI).invloed = 9;
  assert.match(reden(na, nogEen)!, /al een herstemming/);
  na.wetten.aangenomen.push({ wet: "WK-01", variant: 0, vanaf: 1 }, { wet: "WK-02", variant: 0, vanaf: 1 });
  assert.deepEqual(doe(na, nogEen).vraag!.opties, ["WK-01", "WK-02"]);
});

test("§14, §19.2 Nietig verklaard: de wet stopt meteen, haar herstemming vervalt en de kaart komt niet terug", () => {
  const s = beurt("Inzetregels");
  const kaart = metKaart(s, "IE-nietig-verklaard");
  s.wetten.herstemmingen = [{ wet: "WK-06", door: HALDEN }];
  Object.assign(f(s, ORSINI), { legitimiteit: 2 });
  f(s, ORSINI).sporen.I = 6;
  assert.match(reden(s, kaart)!, /Politicus/);
  f(s, ORSINI).kaarten = [[...inhoud.ontwikkelingskaarten.values()].find((k) => k.categorie === "Politici")!.id];
  const na = doe(s, kaart);
  assert.deepEqual([f(na, ORSINI).legitimiteit, na.wetten.aangenomen, na.wetten.herstemmingen, na.pot - s.pot], [0, [], [], 0]);
  assert.ok(!na.wetten.stapel.includes("WK-06"));
  f(s, ORSINI).legitimiteit = 1;
  assert.match(reden(s, kaart)!, /kost 2 legitimiteit/);
});

const koopkaart = (kaart: string): Zet => ({ soort: "koop-kaart", speler: ORSINI, kaart, betaal: "geld" });
const opPlek3 = (s: Staat, kaart: string): Staat => {
  const plek = s.lijn.indexOf(kaart);
  if (plek >= 0) s.lijn[plek] = s.lijn[2]!;
  else s.ontwikkelstapel[s.ontwikkelstapel.indexOf(kaart)] = s.lijn[2]!;
  s.lijn[2] = kaart;
  return s;
};

test("Bijlage C Magistraat Corwin: een herstemming aan het einde van de ronde en +2 stemkracht deze generatie", () => {
  const tweeWetten = beurt("Demilitarisering");
  tweeWetten.wetten.aangenomen.push({ wet: "WK-04", variant: 0, vanaf: 1 });
  let s = doe(opPlek3(tweeWetten, "OK-magistraat-corwin"), koopkaart("OK-magistraat-corwin"));
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["kies-herstemming", ["WK-06", "WK-04"]]);
  s = antwoord(s, "WK-06");
  assert.deepEqual([s.wetten.herstemmingen, s.wetten.herstemd], [[{ wet: "WK-06", door: ORSINI }], ["WK-06"]]);
  const zonder = doe(opPlek3(beurt(), "OK-magistraat-corwin"), koopkaart("OK-magistraat-corwin"));
  assert.deepEqual([zonder.vraag, f(zonder, ORSINI).kaarten], [null, ["OK-magistraat-corwin"]]);

  // Orsini heeft 1 stemkracht, tegen 2 van Halden en Sarra (die de wet bracht); met Corwin zijn het er 3.
  const uitslag = (kaarten: string[]) => {
    const x = stem(stemming((y) => {
      f(y, ORSINI).kaarten = kaarten;
      for (const id of [ORSINI, HALDEN]) f(y, id).sporen.I = 1;
    }, "WK-04", SARRA), { [ORSINI]: [op(2)], [HALDEN]: [op(1)], [LINDQVIST]: [op(2)], [SARRA]: [op(1)] });
    return x.wetten.aangenomen[0]!.variant;
  };
  assert.deepEqual([uitslag([]), uitslag(["OK-magistraat-corwin"])], [1, 2]);
});

test("Bijlage C Senator Malbrec: 8 geld, I ≥ 4 en 2 legitimiteit; de wet gaat uit het spel", () => {
  const koop = koopkaart("OK-senator-malbrec");
  const klaar = (wetnaam: Variantnaam | undefined, I: number, legitimiteit: number) => {
    const s = opPlek3(beurt(wetnaam), "OK-senator-malbrec");
    f(s, ORSINI).sporen.I = I;
    f(s, ORSINI).legitimiteit = legitimiteit;
    return s;
  };
  assert.match(reden(klaar("Demilitarisering", 3, 2), koop)!, /I ≥ 4/);
  assert.match(reden(klaar("Demilitarisering", 4, 1), koop)!, /kost 2 legitimiteit/);
  assert.match(reden(klaar(undefined, 4, 2), koop)!, /nog geen wet/);
  let s = doe(klaar("Demilitarisering", 4, 2), koop);
  if (s.vraag) s = antwoord(s, "WK-06");
  assert.deepEqual([f(s, ORSINI).geld, f(s, ORSINI).legitimiteit, s.wetten.aangenomen], [22, 0, []]);
  assert.ok(!s.wetten.stapel.includes("WK-06"));
});

test("Bijlage B Agendazetter: een herstemming aan het einde van de ronde, met 3 stemkracht extra voor wie haar begint", () => {
  const zet: Zet = { soort: "missie-rechts", speler: SARRA, versneller: 1 };
  const maak = () => herstem("Inzetregels", (x) => (x.missie.id = "MI-de-volksraadpleging"));
  const zonder = maak();
  zonder.wetten.aangenomen = [];
  assert.match(reden(zonder, zet)!, /geen geldende wet/);
  let s = doe(maak(), zet);
  // Er geldt maar één wet, dus er valt niets te kiezen.
  assert.deepEqual([s.wetten.herstemmingen, f(s, SARRA).gebruikt], [[{ wet: "WK-06", door: SARRA, extra: 3 }], []]);
  s.beurt!.hoofdacties = 1;
  assert.match(reden(s, zet)!, /geen geldende wet/, "hooguit één herstemming per wet per generatie");
  s.beurt!.hoofdacties = 0;
  s = naarStem(s);
  for (const id of ALLEN) f(s, id).sporen.I = 0;
  const { gebeurtenissen } = motor.doe(voorLaatsteStemVan(s), { soort: "antwoord", speler: s.beurtvolgorde.at(-1)!, keuze: op(1) });
  const kracht = Object.fromEntries(gebeurtenissen.filter((g) => g.soort === "stem").map((g) => [g.speler, Number(/met (\d+) stemkracht/.exec(g.tekst)![1])]));
  assert.deepEqual(kracht, { [ORSINI]: 0, [HALDEN]: 0, [LINDQVIST]: 0, [SARRA]: 3 });
});
/** Iedereen stemt op het midden, behalve wie als laatste aan de beurt is. */
function voorLaatsteStemVan(s: Staat): Staat {
  while (s.vraag!.speler !== s.beurtvolgorde.at(-1)) s = antwoord(s, op(1));
  return s;
}

test("wet 1: herverdeling van de hoogste naar de laagste G, een bijdrage uit inkomen, of dividend uit de pot", () => {
  const G = (s: Staat) => ALLEN.forEach((id, i) => (f(s, id).sporen.G = [3, 2, 2, 1][i]!));
  assert.deepEqual(statusfase("Progressieve herverdeling", "aanschaf", G).geld, [-4, 0, 0, 4]);
  assert.deepEqual(statusfase("Progressieve herverdeling", "aanschaf", (s) => { G(s); f(s, SARRA).sporen.G = 2; }).geld, [-4, 4, 0, 0], "gelijke laagste: de voorrang beslist");
  const bijdrage = statusfase("Koloniale reservebijdrage", "aanschaf", (s) => { G(s); f(s, SARRA).sporen.G = 0; });
  assert.deepEqual([bijdrage.geld, bijdrage.pot], [[-1, -1, -1, 0], 3]);
  const dividend = statusfase("Burgerdividend", "aanschaf");
  assert.deepEqual([dividend.geld, dividend.pot], [[1, 1, 1, 1], -4]);
  const over = statusfase("Burgerdividend", "aanschaf").zonder.pot;
  assert.deepEqual(statusfase("Burgerdividend", "aanschaf", (s) => (s.pot -= over - 3)).geld, [1, 1, 1, 0], "de pot betaalt in beurtvolgorde tot hij leeg is");
});

const gebruik = (tegel: string): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel });
/** Orsini gebruikt het Onderhoudscorps (level 2) voor P; geeft wat het hem en de pot aan geld doet. */
function activeer(naam: Variantnaam, tegel = "IN-onderhoudscorps-l2", pas: (s: Staat) => void = () => {}) {
  const s = beurt(naam);
  sporen(s, ORSINI, 9, 4);
  f(s, ORSINI).sporen.G = 2;
  s.tegels.push({ id: tegel, actief: true });
  pas(s);
  const na = doe(s, gebruik(tegel));
  return [f(na, ORSINI).geld - f(s, ORSINI).geld, na.pot - s.pot, f(na, HALDEN).geld - f(s, HALDEN).geld];
}

test("wet 2: activeren kost 1 geld aan de pot, vanaf level 2 of vanaf level 3; wie niets heeft, betaalt niets", () => {
  assert.deepEqual(activeer("Publieke exploitatie"), [-1, 1, 0]);
  assert.deepEqual(activeer("Publieke exploitatie", undefined, (s) => (f(s, ORSINI).geld = 0)), [0, 0, 0]);
  assert.deepEqual(activeer("Gebruikersbijdrage"), [0, 0, 0]);
  const academie = activeer("Gebruikersbijdrage", "IN-academie-l3");
  assert.deepEqual(academie, [-7, 1, 0]);
});

test("wet 2 rechts en wet 9 rechts: zelf bouwen 2 goedkoper en onderhoud 4 hoger; Kolonisten duurder en onderhoud 1 lager", () => {
  const { met, zonder, pot } = statusfase("Deregulering van de bouw", "aanschaf", (s) => (s.aanbod = ["IN-datacentrum-l1"]));
  assert.equal(pot, -4);
  const koop = (s: Staat) => { const { speler } = s.vraag!; return f(s, speler).geld - f(antwoord(s, "IN-datacentrum-l1"), speler).geld; };
  assert.deepEqual([koop(zonder), koop(met)], [2, 0]);
  assert.equal(statusfase("Immigratiestop", "aanschaf").pot, 1);
});

test("wet 3 en 11: een claim in de Dokring telt meteen, een inname in laag 2 in de statusfase", () => {
  const dokring = (naam: Variantnaam) => {
    const na = (s: Staat) => {
      leg(s, 0, "HD-01"); // 3 materialen
      return ga(s, vloot(s, ORSINI, null, "2-1"), 0);
    };
    const [zonder, met] = [na(beurt()), na(beurt(naam))];
    return [f(met, ORSINI).geld - f(zonder, ORSINI).geld, met.pot - zonder.pot];
  };
  const inname = (naam: Variantnaam) => {
    const { geld: g, pot } = statusfase(naam, "aanschaf", (s) => {
      leg(s, vak(2, 1), "H2-01");
      vloot(s, ORSINI, vak(2, 1), "2-1");
      f(s, ORSINI).claims = 1; // eerder deze generatie in de Dokring
    });
    return [g[0], pot];
  };
  const effect = (naam: Variantnaam) => [dokring(naam), inname(naam)];
  assert.deepEqual(effect("Gemeenschappelijk erfgoed"), [[0, 0], [-1, 1]]);
  assert.deepEqual(effect("Exploratievergunningen"), [[0, 0], [-1, 1]], "alleen de tweede claim");
  assert.deepEqual(effect("Eerste claimdoctrine"), [[0, 0], [1, -1]]);
  assert.deepEqual(effect("Gereguleerde automatisering"), [[1, 1], [0, 0]]);
  assert.deepEqual(effect("Volledige robotisering"), [[3, 0], [3, 0]]);
});

test("wet 4: de eis 1 lager maar 1 geld duurder, korting als je boven de eis staat, ook bij de D van een fiche, of betalen aan de hoogste T", () => {
  const fiche = [...inhoud.techniek.values()].find((t) => t.tegel === "IN-engineering-bay-l1" && t.soort === "fiche")!;
  const zet: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: fiche.id, schip: null, subactie: false };
  const kost = (naam: Variantnaam, T: number, haldenT = 1) => {
    const s = beurt(naam);
    Object.assign(f(s, ORSINI).sporen, { T, D: T });
    f(s, HALDEN).sporen.T = haldenT;
    const na = doe(s, zet);
    return [f(s, ORSINI).geld - f(na, ORSINI).geld - fiche.prijs, f(na, HALDEN).geld - f(s, HALDEN).geld];
  };
  assert.deepEqual(kost("Open protocollen", 0), [1, 0]);
  const zonder = beurt();
  f(zonder, ORSINI).sporen.D = 0;
  assert.match(reden(zonder, zet)!, /D ≥ 1/);
  assert.deepEqual([kost("Publieke certificering", 1), kost("Publieke certificering", 2)], [[0, 0], [-1, 0]]);
  assert.deepEqual(kost("Patentrechten", 1, 3), [1, 1]);
  assert.deepEqual(kost("Patentrechten", 3, 1), [0, 0], "de hoogste T betaalt niets");
  assert.deepEqual(kost("Patentrechten", 3, 3), [0, 0], "bij een gelijke stand betaalt niemand");
});

test("wet 5: 2 geld zonder Publieke Werken, of één keer per generatie tijdelijke P kopen", () => {
  const dienst = statusfase("Universele burgerdienst", "aanschaf", (s) => (f(s, HALDEN).publiekeWerken = true));
  assert.deepEqual([dienst.geld, dienst.pot], [[-2, 0, -2, -2], 6]);
  assert.equal(f(doe(beurt(), { soort: "publieke-werken", speler: ORSINI }), ORSINI).publiekeWerken, true);
  const zet: Zet = { soort: "arbeid", speler: ORSINI };
  assert.ok(reden(beurt(), zet));
  for (const [naam, hoofdacties, prijs] of [["Vrijwillige arbeidsreserve", 0, 0], ["Vrije arbeidsmarkt", 1, 4]] as const) {
    const s = beurt(naam);
    const na = doe(s, zet);
    assert.deepEqual([f(na, ORSINI).P, f(na, ORSINI).invloed, f(na, ORSINI).geld, na.beurt!.hoofdacties], [4, 2, 30 - prijs, hoofdacties]);
    na.beurt!.hoofdacties = 1;
    assert.match(reden(na, zet)!, /één keer/);
  }
});

test("wet 6: aanvallers zwakker, betalen voor een gevecht, of alle vloten sterker en duurder", () => {
  const vecht = (naam?: Variantnaam) => {
    const s = beurt(naam);
    sporen(s, ORSINI, 3, 2);
    leg(s, vak(2, 1), "H2-01");
    const id = vloot(s, ORSINI, 0, "2-5");
    vloot(s, HALDEN, vak(2, 1), "2-6");
    const na = ga(s, id, vak(2, 1));
    const schade = (wie: string) => na.vloten.find((v) => v.eigenaar === wie)!.schepen[0]!.schade;
    return [schade(HALDEN), schade(ORSINI), f(na, ORSINI).geld - f(s, ORSINI).geld, na.pot - s.pot];
  };
  assert.deepEqual(vecht(), [2, 2, 0, 0]);
  assert.deepEqual(vecht("Demilitarisering"), [1, 2, 0, 0]);
  assert.deepEqual(vecht("Inzetregels"), [2, 2, -2, 2]);
  assert.deepEqual(vecht("Gemilitariseerde grens"), [3, 3, 0, 0]);
  const s = wet(begin(), "Gemilitariseerde grens");
  vloot(s, ORSINI, null, "2-1");
  vloot(s, HALDEN, 0, "2-1");
  vloot(s, null, vak(2, 1), "4-3");
  assert.equal(onderhoudDoorWetten(new Tafel(s, inhoud)), 2, "een piratenschip kost geen onderhoud");
});

test("wet 7: niet meedoen kost 2, links bijdragen geeft 1, of rechts geeft 2 en links kost 1 extra", () => {
  const plicht = statusfase("Collectieve plicht", "incentive-weg", (s) => {
    s.missie.links = [ORSINI];
    f(s, HALDEN).versnellers = 1;
  });
  assert.deepEqual([plicht.geld, plicht.pot], [[0, 0, -2, -2], 4]);
  const verschil = (naam: Variantnaam, zet: Zet) => {
    const [zonder, met] = [doe(beurt(), zet), doe(beurt(naam), zet)];
    return [f(met, ORSINI).geld - f(zonder, ORSINI).geld, met.pot - zonder.pot, met.missie.barometer - zonder.missie.barometer];
  };
  const links: Zet = { soort: "missie-links", speler: ORSINI };
  assert.deepEqual(verschil("Gedeelde verantwoordelijkheid", links), [1, 0, 0]);
  assert.deepEqual(verschil("Vrijwillig initiatief", links), [-1, 0, 1], "ook het extra geld telt voor de barometer");
  const rechts = motor.zetten(beurt()).find((z) => z.zet.soort === "missie-rechts" && !z.reden)!.zet;
  assert.deepEqual(verschil("Vrijwillig initiatief", rechts), [2, 0, 0]);
});

/** Tot de keuze van Coalitiebestuur bij deze factie: Orsini wint en Halden wordt tweede. */
const coalitie = (factie: string, tweede = true) => tot(naarStatusfase(laatste((s) => {
  wet(s, "Coalitiebestuur");
  bied(s, ORSINI, factie, 5);
  if (tweede) bied(s, HALDEN, factie, 3);
})), "coalitie");

test("§19.4 wet 8 links: de winnaar geeft een beloning weg, de 2e plaats krijgt die naast zijn eigen keuze", () => {
  const s = coalitie("FA-corporatie");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["direct", "indirect", "actie"]]);
  const na = antwoord(antwoord(s, "direct"), "ability");
  assert.deepEqual([f(na, ORSINI).acties, f(na, ORSINI).abilities, f(na, ORSINI).sporen.G], [["corporatiekaart"], ["FA-corporatie"], 1]);
  assert.deepEqual([f(na, ORSINI).invloed, f(na, HALDEN).invloed, f(na, HALDEN).abilities], [0, 2, ["FA-corporatie"]]);
  const dubbel = antwoord(antwoord(s, "actie"), "actie");
  assert.deepEqual([f(dubbel, ORSINI).acties, f(dubbel, HALDEN).acties], [[], ["corporatiekaart", "corporatiekaart"]]);
});

test("§19.4 wet 8 links: bij het Gilde en de Denktank is elke Actie één beloning; zonder 2e plaats en bij de Kolonistenraad verandert er niets", () => {
  const gilde = antwoord(coalitie("FA-technisch-gilde"), "reparatie");
  assert.deepEqual([gilde.vraag!.speler, gilde.vraag!.opties.length], [ORSINI, 3], "twee uit de andere drie");
  assert.ok(gilde.vraag!.opties.every((o) => !String(o).includes("reparatie")));
  const denktank = antwoord(coalitie("FA-denktank"), "technological-prowess");
  assert.deepEqual([denktank.vraag!.speler, f(denktank, ORSINI).acties], [HALDEN, []]);
  assert.deepEqual(f(antwoord(denktank, "ability"), HALDEN).acties, ["technological-prowess"]);
  assert.notEqual(coalitie("FA-corporatie", false).vraag?.soort, "coalitie");
  assert.notEqual(coalitie(RAAD).vraag?.soort, "coalitie");
});

test("wet 8 midden en rechts: per factie 1 invloed voor de 2e of voor de winnaar", () => {
  const effect = (naam: Variantnaam) => {
    const { met, zonder } = statusfase(naam, "aanschaf", (s) => {
      bied(s, ORSINI, "FA-corporatie", 5);
      bied(s, HALDEN, "FA-corporatie", 3);
    });
    return [ORSINI, HALDEN].map((id) => f(met, id).invloed - f(zonder, id).invloed);
  };
  assert.deepEqual(effect("Consultatierecht"), [0, 1]);
  assert.deepEqual(effect("Mandaat van de winnaar"), [1, 0]);
});

test("wet 9: Kolonisten met geld uit de pot, met een quotum voor de hele tafel, of duurder", () => {
  const kaart = [...inhoud.ontwikkelingskaarten.values()].find((k) => k.categorie === "Kolonisten" && k.opbrengst && Object.keys(k.voorwaarde).length === 0)!;
  const koop = (naam: Variantnaam, pas: (s: Staat) => void = () => {}) => {
    const s = beurt(naam);
    s.lijn[1] = kaart.id;
    s.pot = 5;
    pas(s);
    const na = doe(s, { soort: "koop-kaart", speler: ORSINI, kaart: kaart.id, betaal: "geld" });
    assert.equal(na.kolonisten, s.kolonisten + 1);
    return [30 - f(na, ORSINI).geld - kaart.prijs, na.pot - s.pot];
  };
  assert.deepEqual(koop("Open vestigingsbeleid"), [-2, -2]);
  assert.deepEqual(koop("Open vestigingsbeleid", (s) => (s.pot = 1)), [-1, -1]);
  assert.deepEqual(koop("Gereguleerde toelating"), [-2, 0]);
  assert.deepEqual(koop("Gereguleerde toelating", (s) => (s.kolonisten = 1)), [2, 0]);
  assert.deepEqual(koop("Immigratiestop"), [2, 0]);
});

test("wet 10: de pot bouwt goedkoper, een tweede tegel kost 2, of huur voor de koper", () => {
  const bouw = statusfase("Gemeenschappelijke productie", "pot-bouwt", (s) => {
    s.aanbod = ["IN-datacentrum-l1", "IN-sensorpost-l1"];
    s.pot = 100;
    s.potMaterialen = 5;
    bied(s, ORSINI, "FA-technisch-gilde", 5);
  });
  const betaalt = (s: Staat) => { const na = antwoord(s, "IN-datacentrum-l1"); return [s.pot - na.pot, s.potMaterialen - na.potMaterialen]; };
  assert.deepEqual([betaalt(bouw.zonder), betaalt(bouw.met)], [[2, 1], [0, 1]]);

  let s = statusfase("Gereguleerde aanbesteding", "aanschaf", (x) => (x.aanbod = ["IN-datacentrum-l1", "IN-sensorpost-l1"])).met;
  const { speler } = s.vraag!;
  s = antwoord(s, "IN-datacentrum-l1");
  while (s.vraag!.speler !== speler) s = antwoord(s, "pas");
  const na = antwoord(s, "IN-sensorpost-l1");
  assert.deepEqual([f(na, speler).geld - f(s, speler).geld, na.pot - s.pot], [-4, 2]);

  const concessie = (koper?: string) => activeer("Beschermde concessies", undefined, (x) => (x.tegels.at(-1)!.koper = koper!));
  assert.deepEqual([concessie(HALDEN), concessie(ORSINI), concessie()], [[-1, 0, 1], [0, 0, 0], [0, 0, 0]]);
});

test("§9: het fiche van de koper blijft na de generatie op de tegel liggen", () => {
  let s = tot(naarStatusfase(laatste((x) => (x.aanbod = ["IN-datacentrum-l1"]))), "aanschaf");
  const { speler } = s.vraag!;
  s = antwoord(s, "IN-datacentrum-l1");
  while (s.vraag) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  assert.deepEqual([s.generatie, s.tegels.at(-1)], [2, { id: "IN-datacentrum-l1", actief: true, koper: speler }]);
});

test("wet 11 rechts: in elk laagdeck komen direct twee kaarten Uitgeputte sector, die na het trekken teruggaan en met de wet verdwijnen", () => {
  const sectoren = (x: Staat) => (["2", "3"] as const).map((laag) => x.laagdecks[laag].filter((k) => k.startsWith("U")).toSorted());
  assert.deepEqual(sectoren(begin()), [[], []], "zonder deze wet doen de kaarten niet mee");
  let s = stem(stemming((x) => (f(x, ORSINI).sporen.I = 5), "WK-11"), Object.fromEntries(ALLEN.map((id) => [id, [op(2)]])));
  assert.deepEqual(sectoren(s), [["U2-01", "U2-02"], ["U3-01", "U3-02"]]);
  s = verder(s);
  const weg = new Tafel(structuredClone(s), inhoud);
  haalWetWeg(weg, ORSINI, "WK-11");
  assert.deepEqual([sectoren(weg.staat), weg.staat.hemelWeg.filter((k) => k.startsWith("U")).length], [[[], []], 4]);
  s.beurt!.speler = ORSINI;
  s.beurt!.gridacties = 1;
  sporen(s, ORSINI, 3, 2, 5);
  s.grid[vak(2, 1)]!.kaart = null;
  s.laagdecks["2"] = ["U2-01", ...s.laagdecks["2"].filter((k) => k !== "U2-01")];
  const na = ga(s, vloot(s, ORSINI, 0, "2-1"), vak(2, 1));
  assert.equal(na.grid[vak(2, 1)]!.kaart, null);
  assert.ok(na.laagdecks["2"].includes("U2-01"));
  assert.equal(na.laagdecks["2"].length, s.laagdecks["2"].length);
});

test("wet 11 links: bij een inname in laag 2 of 3 zet je voor 1 P direct een verdedigingswerk neer, zonder schip of upgrade", () => {
  const naam = "Menselijke arbeid voorop";
  const klaar = (pas: (s: Staat) => void = () => {}) => tot(naarStatusfase(laatste((s) => {
    wet(s, naam);
    leg(s, vak(2, 1), "H2-01");
    vloot(s, ORSINI, vak(2, 1), "2-1");
    f(s, ORSINI).P = 2;
    pas(s);
  })), "werk-door-wet");
  const s = klaar();
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["niet", "werk"]]);
  assert.equal(antwoord(s, "niet").grid[vak(2, 1)]!.werk, null);
  const na = antwoord(s, "werk");
  assert.deepEqual([f(na, ORSINI).P, na.grid[vak(2, 1)]!.werk!.verdediging, na.vloten[0]!.schepen.length], [1, 3, 1]);
  assert.notEqual(klaar((x) => (f(x, ORSINI).P = 0)).vraag?.soort, "werk-door-wet");
  assert.notEqual(klaar((x) => (x.wetten.aangenomen = [])).vraag?.soort, "werk-door-wet");
});
