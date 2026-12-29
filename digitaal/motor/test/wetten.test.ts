import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { leesCsv } from "../src/csv.ts";
import type { Keuze, Staat, Variant, Zet } from "../src/staat.ts";
import { Tafel } from "../src/tafel.ts";
import { WETTEN, type Variantnaam } from "../src/wetkaarten.ts";
import { geldt, onderhoudDoorWetten } from "../src/wetten.ts";
import { antwoord, begin, doe, ga, HALDEN, inhoud, leg, LINDQVIST, motor, naarStatusfase, ORSINI, reden, SARRA, sporen, vak, vloot, volgendeBeurt } from "./hulp.ts";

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
  s.lijn[8] = "OK-smokkelaarsloods";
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
/** Naar de stemming over deze wetten. */
const stemming = (pas: (s: Staat) => void = () => {}, agenda = ["WK-06", "WK-01"]) => laatste((s) => {
  s.wetten.agenda = agenda;
  pas(s);
});

test("§19.2: de wetkaarten in de motor zijn letterlijk die uit de regels en uit data/", () => {
  const regels = readFileSync(new URL("../../../regels/19-permanente-wetten.md", import.meta.url), "utf8");
  const uitRegels = [...regels.matchAll(/^\| (?:Links|Midden|Rechts) \| \*\*(.+?)\*\* \| .+? \| (.+?) \| ([+−]?\d+) \|$/gm)]
    .map(([, naam, tekst, bonus]) => ({ naam, tekst, stembonus: Number(bonus!.replace("−", "-")) }));
  assert.deepEqual(WETTEN.flatMap((w) => [...w.varianten]), uitRegels);
  const uitData = leesCsv(readFileSync(new URL("../../../data/wetkaarten.csv", import.meta.url), "utf8")).map((r) => [r.id, r.naam]);
  assert.deepEqual(WETTEN.map((w) => [w.id, w.naam]), uitData);
});

test("§19.1: bij de opzet liggen vijf verschillende wetten klaar en is er nog niets aangenomen", () => {
  const { wetten } = motor.nieuwSpel({ zaad: "wet", families: ALLEN }).staat;
  assert.deepEqual([new Set(wetten.agenda).size, wetten.aangenomen], [5, []]);
});

test("§19.1: de winnaar van de Kolonistenraad legt een wet bovenaan; de rest houdt haar volgorde", () => {
  const agenda = ["WK-06", "WK-01", "WK-03"];
  const zonder = tot(naarStatusfase(stemming(undefined, agenda)), "wet-bovenaan");
  assert.notEqual(zonder.vraag?.soort, "wet-bovenaan");
  const s = tot(naarStatusfase(stemming((x) => bied(x, HALDEN, RAAD, 3), agenda)), "wet-bovenaan");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, agenda]);
  assert.deepEqual(antwoord(s, "WK-03").wetten.agenda, ["WK-03", "WK-06", "WK-01"]);
});

test("§19.1, §7 stemmen met de Corporatie: 9 geld bij je stem telt als 3 stemkracht en je bent het kwijt", () => {
  const s = tot(naarStatusfase(stemming((x) => bied(x, HALDEN, "FA-corporatie", 5))), "stem");
  const { geld: vooraf, invloed } = f(s, HALDEN);
  const na = stem(s, { [ORSINI]: [op(1)], [HALDEN]: [op(0), { invloed: 0 }, { metGeld: 3 }], [LINDQVIST]: [op(1)], [SARRA]: [op(1), "niet"] });
  assert.deepEqual([vooraf - f(na, HALDEN).geld, f(na, HALDEN).invloed], [9, invloed]);
  assert.equal(na.wetten.aangenomen[0]!.variant, 0);
});

test("§19.1 stemmen: gesloten, met inzet die je altijd kwijt bent; punten voor de winnaars", () => {
  const begin_ = naarStatusfase(stemming((x) => {
    f(x, ORSINI).sporen.I = 2;
    f(x, HALDEN).invloed = 2;
    Object.assign(f(x, LINDQVIST), { legitimiteit: 1 });
  }));
  const s = tot(begin_, "stem");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties, s.vraag!.geheim], [ORSINI, [op(0), op(1), op(2)], true]);
  assert.deepEqual(motor.zicht(s, HALDEN).vraag!.opties, []);
  const voor = ALLEN.map((id) => f(s, id).vp);
  // Links +2: Halden 2 invloed = 4. Midden +1: Orsini 2 + Lindqvist 3 = 6. Rechts +2: Sarra 1 met haar bord = 3.
  const na = stem(s, { [ORSINI]: [op(1)], [HALDEN]: [op(0), { invloed: 2 }], [LINDQVIST]: [op(1), { legitimiteit: 1 }], [SARRA]: [op(2), "familiebord"] });
  assert.deepEqual(ALLEN.map((id, i) => f(na, id).vp - voor[i]!), [2, 0, 3, 0]);
  assert.deepEqual([f(na, HALDEN).invloed, f(na, LINDQVIST).legitimiteit, f(na, LINDQVIST).vpPolitiek], [0, 0, 3]);
  assert.ok(f(na, SARRA).gebruikt.includes("familiebord"));
  assert.deepEqual(na.wetten, { agenda: ["WK-01"], aangenomen: [{ wet: "WK-06", variant: 1, vanaf: 2 }] });
});

test("§19.1: de Raadwinnaar heeft +1 stemkracht, beslist bij gelijkspel en krijgt altijd 2 VP", () => {
  const s = tot(naarStatusfase(stemming((x) => bied(x, SARRA, RAAD, 5))), "stem");
  const voor = f(s, SARRA).vp;
  // Links 2, midden 1 + 1 van Sarra = 2, rechts 2.
  const gelijk = stem(s, { [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(2)], [SARRA]: [op(1), "niet"] });
  assert.deepEqual([gelijk.vraag!.soort, gelijk.vraag!.speler, gelijk.vraag!.opties], ["stemuitslag", SARRA, [op(0), op(1), op(2)]]);
  assert.equal(f(antwoord(gelijk, op(0)), SARRA).vp, voor + 2, "ook als zij verliest");
  assert.equal(f(antwoord(gelijk, op(1)), SARRA).vp, voor + 5);
  const verdeeld = antwoord(gelijk, op(0));
  assert.deepEqual([f(verdeeld, ORSINI).vpPolitiek, f(verdeeld, HALDEN).vpPolitiek], [2, 2], "evenveel steun: niemand krijgt de extra VP");
});

test("§19.1: zonder Raadwinnaar beslist het hoogste I-spoor bij gelijkspel, dan de beurtvolgorde", () => {
  const speel = (I: number) => stem(naarStatusfase(stemming((x) => (f(x, LINDQVIST).sporen.I = I))), {
    [ORSINI]: [op(0)], [HALDEN]: [op(0)], [LINDQVIST]: [op(1)], [SARRA]: [op(1), "niet"],
  });
  assert.deepEqual([speel(1).vraag!.speler, speel(1).vraag!.opties.length], [LINDQVIST, 3]);
  const nul = speel(0);
  assert.deepEqual([nul.vraag!.speler, nul.vraag!.opties], [nul.beurtvolgorde[0], [op(0), op(2)]]);
});

test("Bijlage A Juridisch Vetorecht: na het onthullen telt één variant 3 stemkracht minder", () => {
  const s = stem(naarStatusfase(stemming((x) => f(x, HALDEN).techniek.push("IN-hooggerechtshof-l3:engine"))), {
    [ORSINI]: [op(0)], [HALDEN]: [op(1)], [LINDQVIST]: [op(0)], [SARRA]: [op(0), "niet"],
  });
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.opties.length], ["vetorecht", HALDEN, 4]);
  assert.equal(antwoord(s, op(2)).wetten.aangenomen[0]!.variant, 0);
  assert.equal(antwoord(s, op(0)).wetten.aangenomen[0]!.variant, 2);
});

test("§19.1: een wet geldt pas vanaf de volgende generatie; in generatie 5 gaat het alleen om de VP", () => {
  const alle = { [ORSINI]: [op(1)], [HALDEN]: [op(1)], [LINDQVIST]: [op(1)], [SARRA]: [op(1), "familiebord"] } satisfies Record<string, Keuze[]>;
  const hoog = (x: Staat) => (f(x, ORSINI).sporen.I = 5);
  let s = stem(naarStatusfase(stemming(hoog)), alle);
  while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([s.generatie, s.wetten.aangenomen[0]!.vanaf], [2, 2]);
  const nu = new Tafel(s, inhoud);
  assert.equal(geldt(nu, "Inzetregels"), true);
  nu.staat.generatie = 1;
  assert.equal(geldt(nu, "Inzetregels"), false);
  const vijf = stem(naarStatusfase(stemming((x) => {
    hoog(x);
    x.generatie = 5;
  })), alle);
  assert.deepEqual([vijf.wetten.aangenomen, f(vijf, ORSINI).vpPolitiek], [[], 3]);
});

test("Bijlage B Agendazetter: 1 I-token en 1 extra stemkracht bij de stemming van deze generatie", () => {
  const s = beurt();
  s.missie.id = "MI-de-volksraadpleging";
  const na = doe(s, { soort: "missie-rechts", speler: ORSINI, versneller: 1 });
  assert.deepEqual([f(na, ORSINI).sporen.I, f(na, ORSINI).stembonus], [f(s, ORSINI).sporen.I + 1, 1]);
});

test("wet 1: herverdeling van de hoogste naar de laagste G, een bijdrage uit inkomen, of dividend uit de pot", () => {
  const G = (s: Staat) => ALLEN.forEach((id, i) => (f(s, id).sporen.G = [3, 2, 2, 1][i]!));
  assert.deepEqual(statusfase("Progressieve herverdeling", "aanschaf", G).geld, [-2, 0, 0, 2]);
  assert.deepEqual(statusfase("Progressieve herverdeling", "aanschaf", (s) => { G(s); f(s, SARRA).sporen.G = 2; }).geld, [0, 0, 0, 0], "geen enkele laagste");
  const bijdrage = statusfase("Koloniale reservebijdrage", "aanschaf", (s) => { G(s); f(s, SARRA).sporen.G = 0; });
  assert.deepEqual([bijdrage.geld, bijdrage.pot], [[-1, -1, -1, 0], 3]);
  const dividend = statusfase("Burgerdividend", "aanschaf");
  assert.deepEqual([dividend.geld, dividend.pot], [[1, 1, 1, 1], -4]);
  const over = statusfase("Burgerdividend", "aanschaf").zonder.pot;
  assert.deepEqual(statusfase("Burgerdividend", "aanschaf", (s) => (s.pot -= over - 3)).geld, [0, 0, 0, 0], "niet genoeg voor iedereen");
});

const gebruik = (tegel: string): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel });
/** Orsini gebruikt het Onderhoudscorps (level 2) voor P; geeft wat het hem en de pot aan geld doet. */
function activeer(naam: Variantnaam, tegel = "IN-onderhoudscorps-l2", pas: (s: Staat) => void = () => {}) {
  const s = beurt(naam);
  sporen(s, ORSINI, 9, 4);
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

test("wet 2 rechts en wet 9 rechts: zelf bouwen 1 goedkoper en onderhoud 2 hoger; Kolonisten duurder en onderhoud 1 lager", () => {
  const { met, zonder, pot } = statusfase("Deregulering van de bouw", "aanschaf", (s) => (s.aanbod = ["IN-datacentrum-l1"]));
  assert.equal(pot, -2);
  const koop = (s: Staat) => { const { speler } = s.vraag!; return f(s, speler).geld - f(antwoord(s, "IN-datacentrum-l1"), speler).geld; };
  assert.deepEqual([koop(zonder), koop(met)], [2, 1]);
  assert.equal(statusfase("Immigratiestop", "aanschaf").pot, 1);
});

test("wet 3 en 11: claims in de Dokring en innames in laag 2 leveren op of kosten", () => {
  const pas = (s: Staat) => {
    leg(s, vak(2, 1), "H2-01");
    vloot(s, ORSINI, 0, "2-1");
    vloot(s, ORSINI, vak(2, 1), "2-1");
    vloot(s, HALDEN, 1, "2-1");
    sporen(s, ORSINI, 3, 4, 6);
    s.grid.slice(0, 3).forEach((v, i) => (v.kaart = ["HD-01", "HD-02", "HD-03"][i]!));
  };
  const effect = (naam: Variantnaam) => {
    const { geld: g, pot } = statusfase(naam, "aanschaf", pas);
    return [g[0], g[1], pot];
  };
  assert.deepEqual(effect("Gemeenschappelijk erfgoed"), [-1, 0, 1]);
  assert.deepEqual(effect("Exploratievergunningen"), [-1, 0, 1], "alleen de tweede claim van Orsini");
  assert.deepEqual(effect("Eerste claimdoctrine"), [1, 0, -1]);
  assert.deepEqual(effect("Gereguleerde automatisering"), [1, 1, 2]);
  assert.deepEqual(effect("Volledige robotisering"), [2, 1, 0]);
});

test("wet 4: T telt 1 hoger maar 1 geld duurder, korting bij een hogere T, of betalen aan de hoogste T", () => {
  const fiche = [...inhoud.techniek.values()].find((t) => t.tegel === "IN-engineering-bay-l1" && t.soort === "upgrade")!;
  const zet: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: fiche.id, schip: null, subactie: false };
  const kost = (naam: Variantnaam, T: number, haldenT = 1) => {
    const s = beurt(naam);
    f(s, ORSINI).sporen.T = T;
    f(s, HALDEN).sporen.T = haldenT;
    const na = doe(s, zet);
    return [f(s, ORSINI).geld - f(na, ORSINI).geld - fiche.prijs, f(na, HALDEN).geld - f(s, HALDEN).geld];
  };
  assert.deepEqual(kost("Open protocollen", 0), [1, 0]);
  const zonder = beurt();
  f(zonder, ORSINI).sporen.T = 0;
  assert.match(reden(zonder, zet)!, /T ≥ 1/);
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
  assert.deepEqual(verschil("Vrijwillig initiatief", links), [-1, 0, 0]);
  const rechts = motor.zetten(beurt()).find((z) => z.zet.soort === "missie-rechts" && !z.reden)!.zet;
  assert.deepEqual(verschil("Vrijwillig initiatief", rechts), [2, 0, 0]);
});

test("wet 8: per factie invloed voor de winnaar, de 2e, of van de winnaar naar de 2e", () => {
  const effect = (naam: Variantnaam, tweede = true) => {
    const { met, zonder } = statusfase(naam, "aanschaf", (s) => {
      bied(s, ORSINI, "FA-corporatie", 5);
      if (tweede) bied(s, HALDEN, "FA-corporatie", 3);
    });
    return [ORSINI, HALDEN].map((id) => f(met, id).invloed - f(zonder, id).invloed);
  };
  assert.deepEqual(effect("Coalitiebestuur"), [-1, 1]);
  assert.deepEqual(effect("Coalitiebestuur", false), [0, 0]);
  assert.deepEqual(effect("Consultatierecht"), [0, 1]);
  assert.deepEqual(effect("Mandaat van de winnaar"), [1, 0]);
});

test("wet 9: Kolonisten met geld uit de pot, met een quotum voor de hele tafel, of duurder", () => {
  const kaart = [...inhoud.ontwikkelingskaarten.values()].find((k) => k.categorie === "Kolonisten" && k.opbrengst && Object.keys(k.voorwaarde).length === 0)!;
  const koop = (naam: Variantnaam, pas: (s: Staat) => void = () => {}) => {
    const s = beurt(naam);
    s.lijn[4] = kaart.id;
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
    bied(s, ORSINI, "FA-technisch-gilde", 5);
  });
  assert.equal(antwoord(bouw.zonder, "IN-datacentrum-l1").pot - bouw.zonder.pot, -4);
  assert.equal(antwoord(bouw.met, "IN-datacentrum-l1").pot - bouw.met.pot, -2);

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

test("wet 11 rechts: in elk laagdeck komt één Uitgeputte sector, die na het trekken teruggaat", () => {
  assert.ok(begin().hemelWeg.includes("U2-01"), "zonder deze wet doet de kaart niet mee");
  let s = stem(naarStatusfase(stemming((x) => (f(x, ORSINI).sporen.I = 5), ["WK-11"])), { [ORSINI]: [op(2)], [HALDEN]: [op(2)], [LINDQVIST]: [op(2)], [SARRA]: [op(2), "niet"] });
  while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  assert.ok(s.laagdecks["2"].includes("U2-01") && s.laagdecks["3"].includes("U3-01") && !s.hemelWeg.includes("U2-01"));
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
