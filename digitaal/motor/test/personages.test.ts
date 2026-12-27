import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, begin, doe, ga, HALDEN, inhoud, LINDQVIST, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";

const VIER = [ORSINI, HALDEN, LINDQVIST, SARRA];
const f = (s: Staat, id: string = ORSINI) => s.families[id]!;
const schipVan = (s: Staat, id: string, i = 0) => van(s, id)!.schepen[i]!;

function legKaart(s: Staat, plek: number, id: string): void {
  const oud = s.lijn[plek - 1]!;
  const lijn = s.lijn.indexOf(id);
  if (lijn >= 0) s.lijn[lijn] = oud;
  else s.ontwikkelstapel[s.ontwikkelstapel.indexOf(id)] = oud;
  s.lijn[plek - 1] = id;
}
function tafel(): Staat {
  const s = begin();
  s.tijdlijn = [];
  for (const x of Object.values(s.families)) Object.assign(x, { geld: 50, materialen: 9, invloed: 3 });
  return s;
}
/** Laat deze kaart aan het einde van de ronde vallen; Orsini krijgt het bezoek. Stopt bij de eerste vraag of in de volgende ronde. */
function valt(kaart: string, vooraf: (s: Staat) => void = () => {}): Staat {
  let s = tafel();
  const zoekt = inhoud.ontwikkelingskaarten.get(kaart)!.zoekt;
  const spoor = zoekt[0] as "G" | "T" | "D" | "I";
  if (/vooraan$/.test(zoekt)) f(s).sporen[spoor] = 3;
  if (/achteraan$/.test(zoekt)) for (const id of VIER.slice(1)) f(s, id).sporen[spoor] = 3;
  vooraf(s);
  while (s.beurt) {
    const laatste = s.beurt.speler === SARRA;
    if (laatste) legKaart(s, 9, kaart);
    s = pas(s).staat;
    if (laatste) return s;
  }
  return s;
}
/** Koopt deze kaart met Orsini, die aan alle voorwaarden voldoet. */
function koop(kaart: string, vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  f(s).legitimiteit = 3;
  f(s).sporen = { G: 4, T: 4, D: 4, I: 0 };
  vooraf(s);
  legKaart(s, 6, kaart);
  return doe(s, { soort: "koop-kaart", speler: ORSINI, kaart, betaal: "geld" });
}
/** Volgende beurt van Orsini, zonder dat er iets anders gebeurt. */
function verder(s: Staat): Staat {
  do {
    s.tijdlijn = [];
    legKaart(s, 9, "OK-magistraat-corwin");
    s = beantwoord(pas(s).staat);
  } while (s.beurt && s.beurt.speler !== ORSINI);
  return s;
}
const pTegel = (tegel: string): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel });
const railgun: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: "IN-engineering-bay-l1:upgrade", schip: null, subactie: false };

test("welke personages de motor nog niet uitvoert", () => {
  const s = tafel();
  const niet = [...inhoud.ontwikkelingskaarten.keys()].filter((id) => {
    const x = structuredClone(s);
    legKaart(x, 6, id);
    f(x).sporen = { G: 9, T: 9, D: 9, I: 0 };
    f(x).legitimiteit = 5;
    vloot(x, ORSINI, 0, "2-1", "2-1");
    return /De motor kan/.test(reden(x, { soort: "koop-kaart", speler: ORSINI, kaart: id, betaal: "geld" }) ?? "");
  });
  assert.deepEqual(niet.sort(), [
    "OK-consul-baret", "OK-crisismanager-dahl", "OK-de-tinkerer", "OK-de-zwarte-kaper", "OK-dubbelagent", "OK-gezant-mira", "OK-koerier-renn",
    "OK-kolonel-reyk", "OK-magistraat-corwin", "OK-marktspeculant", "OK-monopolist-vance", "OK-protocolchef", "OK-tycoon-vashti", "OK-veteraan-kade",
  ]);
});

test("verval dat de motor niet uitvoert, wordt gemeld: alleen de drie waarover Martijn nog beslist", () => {
  const open = [...inhoud.ontwikkelingskaarten.keys()].filter((id) => {
    const s = tafel();
    s.beurt!.speler = SARRA;
    s.stappen = s.stappen.filter((x) => x.doe !== "beurt");
    legKaart(s, 9, id);
    return pas(s).gebeurtenissen.some((g) => g.soort === "open-effect");
  });
  assert.deepEqual(open.sort(), ["OK-de-zwarte-kaper", "OK-kolonel-reyk", "OK-magistraat-corwin"]);
});

// ---------------------------------------------------------------- verval

test("verval met een keuze: alleen wat je kunt betalen; anders geef je het geld dat je hebt", () => {
  const s = valt("OK-gouverneur-van-de-instroom");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["2 geld", "1 materialen"]]);
  assert.equal(f(antwoord(s, "1 materialen")).materialen, 8);
  const arm = valt("OK-rechter-sebe", (x) => {
    f(x).sporen.I = 3;
    Object.assign(f(x), { geld: 1, invloed: 0 });
  });
  assert.deepEqual([f(arm).geld, arm.pot], [0, 1]);
});

test("Verstekelingen: 5, 4, 3, 2 geld langs de families vanaf de minste P; wil niemand, dan vertrekken ze", () => {
  let s = valt("OK-verstekelingen", (x) => (f(x, SARRA).P = 0));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [SARRA, ["opnemen", "doorsturen"]]);
  const na = antwoord(antwoord(s, "doorsturen"), "opnemen");
  assert.deepEqual([f(na).geld, f(na).P, f(na).bezoek.map((b) => b.kaart)], [46, 3, ["OK-verstekelingen"]]);
  for (let i = 0; i < 4; i++) s = antwoord(s, "doorsturen");
  assert.ok(s.aflegstapel.includes("OK-verstekelingen"));
});

test("Verstekelingen in ronde 5: de tijdelijke P komt na de reset", () => {
  const s = antwoord(valt("OK-verstekelingen", (x) => ((f(x).P = 0), (x.ronde = 5))), "opnemen");
  assert.equal(f(s).latereP, 1);
});

test("Handelsraad-lid: houden kost 4 geld en geeft wat erop ligt; doorsturen legt er 2 op", () => {
  const s = valt("OK-handelsraad-lid");
  assert.deepEqual(s.vraag!.opties, ["houden", HALDEN, LINDQVIST, SARRA]);
  assert.equal(f(antwoord(s, "houden")).geld, 46);
  let na = antwoord(s, LINDQVIST);
  assert.deepEqual([f(na).geld, na.vraag!.speler, na.vraag!.opties], [48, LINDQVIST, ["houden", HALDEN, SARRA]]);
  na = antwoord(na, "houden");
  assert.deepEqual([f(na, LINDQVIST).geld, f(na, LINDQVIST).bezoek.length], [50 - 4 + 2, 1]);
  const arm = valt("OK-handelsraad-lid", (x) => (f(x).geld = 1));
  assert.equal(f(arm).geld, 0);
});

test("Contractarbeiders en Hoofd Onderhoud: de volgende P-tegel kost 2 geld extra, of niet", () => {
  let s = beantwoord(valt("OK-contractarbeiders"));
  s.beurt!.speler = ORSINI;
  s = doe(s, pTegel("IN-pompstation-l1"));
  assert.equal(f(s).geld, 48);
  assert.equal(f(s).bezoek[0]!.wacht, false);
  const gratis = valt("OK-contractarbeiders");
  gratis.beurt!.speler = ORSINI;
  f(gratis).kaarten = ["OK-hoofd-onderhoud"];
  gratis.ontwikkelstapel = gratis.ontwikkelstapel.filter((k) => k !== "OK-hoofd-onderhoud");
  assert.equal(f(doe(gratis, pTegel("IN-pompstation-l1"))).geld, 50);
});

test("De Tinkerer: alleen de volgende upgrade, fiche of enginekaart kost 2 geld extra", () => {
  let s = valt("OK-de-tinkerer");
  s.beurt!.speler = ORSINI;
  s = doe(s, railgun);
  assert.equal(f(s).geld, 50 - 11);
  assert.equal(f(s).bezoek[0]!.wacht, false);
});

test("Kapitein Voss: alleen de eerstvolgende gridactie vervalt", () => {
  let s = valt("OK-kapitein-voss");
  assert.deepEqual([s.beurt!.speler, s.beurt!.gridacties], [ORSINI, 0]);
  s = verder(s);
  assert.equal(s.beurt!.gridacties, 1);
});

test("Smokkelaarsloods: +1 snelheid in de volgende gridactie, ook als die geen beweging is", () => {
  const s = valt("OK-smokkelaarsloods", (x) => vloot(x, ORSINI, null, "2-1"));
  s.beurt!.speler = ORSINI;
  sporen(s, ORSINI, 3, 2);
  const id = s.vloten[0]!.id;
  assert.equal(van(ga(s, id, vak(2, 1)), id)!.vak, vak(2, 1));
  let na = doe(s, railgun);
  assert.equal(f(na).bezoek[0]!.wacht, true);
  na = ga(na, id, 0);
  assert.equal(f(na).bezoek[0]!.wacht, false);
});

test("Senator Voran: 2 geld aan de pot als een vloot vanuit een lagere laag in laag 2 of 3 komt, één keer", () => {
  let s = valt("OK-senator-voran", (x) => {
    sporen(x, ORSINI, 3, 5);
    vloot(x, ORSINI, vak(1, 1), "2-1");
  });
  s = ga(s, s.vloten[0]!.id, vak(2, 1));
  assert.deepEqual([f(s).geld, s.pot, f(s).bezoek[0]!.wacht], [48, 2, false]);
});

test("Senator Malbrec: de volgende ontdekking kost 1 materiaal; zonder materiaal ontdek je niet", () => {
  const vooraf = (materialen: number) => (x: Staat) => {
    sporen(x, ORSINI, 3, 5);
    vloot(x, ORSINI, vak(1, 1), "2-1");
    f(x).materialen = materialen;
  };
  const arm = valt("OK-senator-malbrec", vooraf(0));
  assert.equal(ga(arm, arm.vloten[0]!.id, vak(2, 1)).vraag, null);
  let s = valt("OK-senator-malbrec", vooraf(2));
  s = antwoord(ga(s, s.vloten[0]!.id, vak(2, 1)), "ontdekken");
  assert.deepEqual([f(s).materialen, f(s).bezoek.find((b) => b.kaart === "OK-senator-malbrec")!.wacht], [1, false]);
});

test("Dubbelagent: het volgende factiebod ligt open, daarna weer geheim", () => {
  let s = valt("OK-dubbelagent");
  s.beurt!.speler = ORSINI;
  const bod = (open: boolean): Zet => ({ soort: "bied", speler: ORSINI, factie: "FA-denktank", munt: 3, ...(open && { open: true }) });
  assert.match(reden(s, bod(false))!, /open/);
  s = doe(s, bod(true));
  assert.equal(motor.zicht(s, HALDEN).families[ORSINI]!.biedingen[0]!.factie, "FA-denktank");
  s.beurt!.hoofdacties = 1;
  assert.equal(reden(s, bod(false)), null);
});

test("Crisismanager Dahl: in de komende statusfase mag deze familie geen tegels beschermen", () => {
  let s = valt("OK-crisismanager-dahl");
  while (s.beurt) {
    s.tijdlijn = [];
    s.pot = 0;
    legKaart(s, 9, "OK-magistraat-corwin");
    s = pas(s).staat;
  }
  const beschermers = new Set<string>();
  while (s.vraag && s.fase === "statusfase") {
    if (s.vraag.soort === "beschermen") beschermers.add(s.vraag.speler);
    s = antwoord(s, s.vraag.opties[0]!);
  }
  assert.ok(beschermers.size === 3 && !beschermers.has(ORSINI));
});

test("Hoofd Onderhoud: alle schade van één vloot weg, of 2 geld als er geen schade is", () => {
  assert.equal(f(valt("OK-hoofd-onderhoud")).geld, 52);
  const s = valt("OK-hoofd-onderhoud", (x) => {
    schipVan(x, vloot(x, ORSINI, 0, "2-3", "2-3"), 1).schade = 2;
    vloot(x, ORSINI, 1, "2-1");
  });
  assert.deepEqual([s.vloten[0]!.schepen[1]!.schade, f(s).geld], [0, 50]);
});

test("Squadron Leader Vray: 1 schade op een schip naar keuze; zou het sneuvelen, dan 2 geld", () => {
  assert.equal(f(valt("OK-squadron-leader-vray")).geld, 48);
  const s = valt("OK-squadron-leader-vray", (x) => vloot(x, ORSINI, 0, "2-1", "1-2"));
  const [zwak, sterk] = s.vloten[0]!.schepen;
  assert.equal(f(antwoord(s, zwak!.id)).geld, 48);
  const na = antwoord(s, sterk!.id);
  assert.deepEqual([f(na).geld, schipVan(na, na.vloten[0]!.id, 1).schade], [50, 1]);
});

test("Kwantumfysicus Aldric en Prototype-Navigator: alleen de bezochte familie ziet de kaarten", () => {
  const s = valt("OK-kwantumfysicus-aldric");
  const [een, twee] = s.ontwikkelstapel;
  assert.equal(s.vraag!.geheim, true);
  assert.deepEqual(motor.zicht(s, HALDEN).vraag!.opties, []);
  const na = antwoord(s, `${twee} + ${een}`);
  // Na het verval komt de bovenste kaart op plek 1.
  assert.equal(na.lijn[0], twee);
  assert.equal(na.ontwikkelstapel[0], een);
  const nav = valt("OK-prototype-navigator");
  const uit = motor.doe(nav, { soort: "antwoord", speler: ORSINI, keuze: { laag: 3 } });
  const bovenste = inhoud.hemellichamen.get(nav.laagdecks["3"][0]!)!.naam;
  assert.ok(uit.gebeurtenissen.some((g) => g.alleenVoor === ORSINI && g.tekst.includes(bovenste)));
  assert.ok(!uit.gebeurtenissen.some((g) => !g.alleenVoor && g.tekst.includes(bovenste)));
  assert.deepEqual(uit.staat.laagdecks, nav.laagdecks);
});

test("Verkenner Solveig valt: de bovenste laag-3-kaart komt op een leeg vakje naar keuze, zonder schip", () => {
  const s = valt("OK-verkenner-solveig", (x) => (x.laagdecks["3"] = ["H3-01", ...x.laagdecks["3"].filter((k) => k !== "H3-01")]));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties.length], [ORSINI, 9]);
  const na = beantwoord(antwoord(s, { vak: vak(5, 2) }));
  assert.deepEqual([na.grid[vak(5, 2)]!.kaart, na.vloten.length, na.lijn.length], ["H3-01", 0, 9]);
});

test("Osei en Kade komen bij je liggen: één keer +1 aanval, één keer 1 schade negeren", () => {
  const vecht = (kaart: string) =>
    valt(kaart, (x) => {
      f(x).sporen.T = 3;
      f(x).sporen.D = 2;
      vloot(x, ORSINI, vak(1, 1), "2-9", "2-9");
      vloot(x, HALDEN, vak(2, 1), "3-9", "1-9");
    });
  const osei = vecht("OK-kapitein-generaal-osei");
  let s = ga(osei, osei.vloten[0]!.id, vak(2, 1));
  assert.deepEqual(s.vraag!.opties, ["klaar", { inzet: "OK-kapitein-generaal-osei" }]);
  s = antwoord(s, { inzet: "OK-kapitein-generaal-osei" });
  const som = (x: Staat) => Object.values((x.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((a, b) => a + b, 0);
  assert.equal(som(s), 5);
  assert.equal(f(s).bezoek[0]!.wacht, false);
  const kade = vecht("OK-veteraan-kade");
  s = antwoord(ga(kade, kade.vloten[0]!.id, vak(2, 1)), { inzet: "OK-veteraan-kade" });
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(som(s), 3);
});

test("een effect voor later vervalt als de kaart in stap 9 wordt opgeruimd, behalve uit ronde 5", () => {
  const laat = (ronde: number) => {
    let s = valt("OK-contractarbeiders", (x) => {
      x.ronde = ronde;
      if (ronde === 5) x.stappen = x.stappen.map((y) => (y.doe === "ronde" ? { doe: "statusfase" } : y));
    });
    while (s.generatie === 1) {
      s.pot = 80;
      s.tijdlijn = [];
      if (s.vraag) s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
      else s = pas(s).staat;
    }
    return f(s).bezoek.some((b) => b.kaart === "OK-contractarbeiders" && b.wacht);
  };
  assert.deepEqual([laat(1), laat(5)], [false, true]);
});

test("Voss over een bestaand hemellichaam: de oude kaart is meteen uit het spel, ook als je de nieuwe nog moet draaien", () => {
  let s = koop("OK-kapitein-voss", (x) => {
    x.grid[vak(2, 1)]!.kaart = x.laagdecks["2"].splice(x.laagdecks["2"].indexOf("H2-05"), 1)[0]!;
    x.laagdecks["2"] = ["H2-01", ...x.laagdecks["2"].filter((k) => k !== "H2-01")];
  });
  s = antwoord(s, { vak: vak(2, 1) });
  assert.deepEqual([s.hemelWeg.at(-1), s.vraag?.soort, s.grid[vak(2, 1)]!.kaart], ["H2-05", "leg-kaart", null]);
});

// ---------------------------------------------------------------- kopen

test("Kolonisten: tijdelijke P nu, na de reset, of een hogere vaste voorraad tot 3", () => {
  assert.equal(f(koop("OK-cryo-transport-aurora")).P, 4);
  assert.deepEqual([f(koop("OK-verstekelingen")).P, f(koop("OK-verstekelingen")).materialen], [3, 11]);
  const g = f(koop("OK-gouverneur-van-de-instroom"));
  assert.deepEqual([g.P, g.invloed, g.latereP], [3, 4, 1]);
  assert.equal(f(koop("OK-pioniersfamilie")).vasteP, 3);
  const raad = f(koop("OK-raadsdelegatie", (s) => (f(s).vasteP = 3)));
  assert.deepEqual([raad.vasteP, raad.sporen.I], [3, 1]);
});

test("gratis technologie: fiches op schepen, upgrades en enginekaarten buiten voorraad en blokkering om", () => {
  const legeVloot = (s: Staat) => vloot(s, ORSINI, 0, "2-1", "2-1");
  assert.match((() => { try { koop("OK-werktuigkundige"); return ""; } catch (x) { return (x as Error).message; } })(), /schip/);
  let s = koop("OK-wapensmid", legeVloot);
  s = antwoord(antwoord(s, s.vraag!.opties[0]!), s.vraag!.opties.at(-1)!);
  assert.ok(s.vloten[0]!.schepen.every((x) => x.fiche && inhoud.techniek.get(x.fiche)!.level === 1));
  s = koop("OK-wapeningenieur-baas", legeVloot);
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(inhoud.techniek.get(schipVan(s, s.vloten[0]!.id).fiche!)!.level, 2);
  const bay = "IN-engineering-bay-l1:upgrade";
  s = koop("OK-chef-werktuigbouw", (x) => ((x.bezet = [bay]), (x.verkocht[bay] = 3)));
  s = antwoord(s, bay);
  assert.deepEqual([f(s).techniek, s.verkocht[bay]], [[bay], 3]);
  const niveaus = (kaart: string) => koop(kaart).vraag!.opties.map((o) => inhoud.techniek.get(o as string)!).map((t) => `${t.soort}${t.level}`);
  assert.deepEqual([...new Set(niveaus("OK-systeemarchitect"))], ["upgrade2"]);
  assert.deepEqual([...new Set(niveaus("OK-handelsmagnaat-kesh"))], ["engine1"]);
});

test("Prototype-Navigator en Onderzoeksdirecteur Holm: Reach +1 en voorwaarden 1 lager, deze generatie", () => {
  let s = koop("OK-prototype-navigator");
  const id = vloot(s, ORSINI, vak(3, 1), "2-1");
  assert.equal(reden(s, { soort: "beweeg", speler: ORSINI, vloot: id, doel: vak(4, 1) }), null);
  s = koop("OK-onderzoeksdirecteur-holm");
  s.beurt!.hoofdacties = 1;
  f(s).sporen = { G: 0, T: 2, D: 0, I: 0 };
  s.tegels.push({ id: "IN-wapendepot-l2", actief: true });
  const schip = schipVan(s, vloot(s, ORSINI, 0, "2-1")).id;
  assert.equal(reden(s, { soort: "koop-techniek", speler: ORSINI, techniek: "IN-wapendepot-l2:fiche", schip, subactie: false }), null);
  assert.match(reden(s, { soort: "koop-techniek", speler: ORSINI, techniek: "IN-wapendepot-l2:upgrade", schip: null, subactie: false })!, /T ≥ 3/);
  legKaart(s, 6, "OK-investeerder-solari");
  assert.equal(reden(s, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-investeerder-solari", betaal: "geld" }), null);
});

test("Kapitein Voss en Verkenner Solveig: een hemellichaam mét schip, ook boven de vlootlimiet", () => {
  let s = koop("OK-kapitein-voss", (x) => {
    vloot(x, ORSINI, 0, "2-1");
    x.laagdecks["2"] = [...x.laagdecks["2"]].sort((a) => (inhoud.hemellichamen.get(a)!.soort === "hemellichaam" ? 1 : -1));
  });
  const kaarten = s.laagdecks["2"].length;
  assert.equal(kaarten, 19, "alleen het hemellichaam is uit het deck");
  s = beantwoord(antwoord(s, { vak: vak(2, 3) }));
  assert.equal(inhoud.hemellichamen.get(s.grid[vak(2, 3)]!.kaart!)!.soort, "hemellichaam");
  assert.deepEqual(s.vloten[1]!.schepen.map((x) => `${x.aanval}-${x.verdediging}`), ["3-4"]);
  s = koop("OK-verkenner-solveig");
  while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  const nieuw = s.vloten[0]!;
  assert.ok(nieuw.vak! >= 9);
  assert.equal(nieuw.schepen[0]!.fiche, "IN-engineering-bay-l1:fiche");
});

test("Verkenner Solveig: zijn de RCS Stuwers op, dan komt het schip zonder fiche", () => {
  let s = koop("OK-verkenner-solveig", (x) => {
    for (const id of VIER) for (let i = 0; i < 2; i++) {
      schipVan(x, vloot(x, id, 0, "2-1")).fiche = "IN-engineering-bay-l1:fiche";
    }
  });
  while (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  assert.equal(s.vloten.at(-1)!.schepen[0]!.fiche, null);
});

test("Commodore Rhea: een 4-3 in de Dokring; Smokkelaarsloods: blokkades passeren", () => {
  let s = koop("OK-commodore-rhea");
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual(s.vloten[0]!.schepen.map((x) => [x.aanval, x.verdediging]), [[4, 3]]);
  s = koop("OK-smokkelaarsloods");
  f(s).techniek = ["IN-interjovian-motion-systems-l1:upgrade"];
  const id = vloot(s, ORSINI, vak(1, 1), "2-1");
  vloot(s, HALDEN, vak(2, 1), "2-1");
  vloot(s, SARRA, vak(2, 2), "2-1");
  assert.equal(reden(s, { soort: "beweeg", speler: ORSINI, vloot: id, doel: vak(3, 1) }), null);
});

test("Bergingskapitein, Osei, Thessaly en Vray in een gevecht", () => {
  const vecht = (kaart: string, verdediger = false) => {
    const s = koop(kaart);
    const a = vloot(s, verdediger ? HALDEN : ORSINI, vak(1, 1), "2-9", "2-9", "2-9");
    vloot(s, verdediger ? ORSINI : HALDEN, vak(2, 1), "1-1", "1-9", "1-9");
    if (verdediger) {
      s.beurt!.speler = HALDEN;
      sporen(s, HALDEN, 3, 2);
    }
    return ga(s, a, vak(2, 1));
  };
  const som = (x: Staat) => Object.values((x.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((p, q) => p + q, 0);
  assert.equal(som(vecht("OK-kapitein-generaal-osei")), 7);
  assert.equal(som(vecht("OK-admiraal-thessaly")), 8);
  assert.equal(som(vecht("OK-squadron-leader-vray", true)), 5);
  let s = vecht("OK-bergingskapitein");
  const materialen = f(s).materialen;
  const dood = van(s, s.gevecht!.verdediger)!.schepen[0]!.id;
  s = antwoord(s, s.vraag!.opties.find((o) => (o as { schade: Record<string, number> }).schade[dood] === 1)!);
  while (s.vraag!.soort === "schade") s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(f(s).materialen, materialen + 1);
});

test("Onyx reserveert, Dietz geeft hooguit 2 op hetzelfde spoor, Handelsraad-lid geeft een tweede ruilactie", () => {
  let s = koop("OK-premiejager-onyx");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["reserveer", s.lijn.slice(3)]);
  s = koop("OK-laboratoriumhoofd-dietz");
  s = antwoord(antwoord(s, "G"), "G");
  assert.deepEqual(s.vraag!.opties, ["T", "D", "I"]);
  s = koop("OK-handelsraad-lid");
  f(s).ruilacties = 1;
  s.beurt!.hoofdacties = 1;
  const ruil: Zet = { soort: "ruil", speler: ORSINI, conversies: ["materiaal-kopen"] };
  assert.equal(reden(s, ruil), null);
  f(s).ruilacties = 2;
  assert.match(reden(s, ruil)!, /2 keer/);
});

test("Rechter Sebe: ratten slaan je over, ook bij doorsturen; Ceremoniemeester: +3 invloed bij een gelijke stand", () => {
  const metSebe = (x: Staat) => {
    f(x).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
    f(x, HALDEN).sporen.G = 2;
  };
  const s = valt("OK-handelsraad-lid", metSebe);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, ["houden", LINDQVIST, SARRA]]);
  let na = koop("OK-ceremoniemeester");
  f(na).biedingen = [{ factie: "FA-denktank", munt: 5 }];
  f(na, HALDEN).biedingen = [{ factie: "FA-denktank", munt: 5 }];
  f(na, HALDEN).invloed = 5;
  while (na.beurt) {
    na.tijdlijn = [];
    legKaart(na, 9, "OK-magistraat-corwin");
    na = pas(na).staat;
  }
  assert.equal(na.rangorde["FA-denktank"]![0], ORSINI);
});

test("kopen op een tegel telt ook als activatie: Chef-Werktuigbouw één keer en Hoofd Onderhoud de hele generatie 2 geld minder", () => {
  let s = valt("OK-chef-werktuigbouw", (x) => (f(x).sporen.T = 1));
  s.beurt!.speler = ORSINI;
  const geld = f(s).geld;
  s = doe(s, railgun);
  assert.deepEqual([geld - f(s).geld, f(s).bezoek[0]!.wacht], [7, false]);
  s = koop("OK-hoofd-onderhoud");
  s.beurt!.hoofdacties = 2;
  const id = vloot(s, ORSINI, 0, "2-1", "2-1");
  const voor = f(s).geld;
  for (const x of van(s, id)!.schepen.map((y) => y.id)) {
    s = doe(s, { soort: "koop-techniek", speler: ORSINI, techniek: "IN-engineering-bay-l1:fiche", schip: x, subactie: false });
  }
  assert.equal(voor - f(s).geld, 2 * (inhoud.techniek.get("IN-engineering-bay-l1:fiche")!.prijs - 2));
  assert.equal(f(s).sporen.T, 5);
});

test("Smokkelaarsloods: ook de Scheepswerf is een gridactie en verbruikt de snelheid", () => {
  let s = valt("OK-smokkelaarsloods");
  s.beurt!.speler = ORSINI;
  s = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [] });
  assert.equal(f(s).bezoek[0]!.wacht, false);
});

test("randen van het verval: een zwervende kaart ligt bij niemand, en wie te weinig heeft kan niet opnemen of betalen", () => {
  let s = valt("OK-handelsraad-lid");
  for (const naar of [HALDEN, LINDQVIST]) s = antwoord(s, naar);
  assert.deepEqual(VIER.map((id) => f(s, id).bezoek.length), [0, 0, 0, 0]);
  s = antwoord(s, "houden");
  assert.equal(f(s, LINDQVIST).geld, 50 - 4 + 4);
  s = valt("OK-verstekelingen", (x) => {
    f(x, SARRA).P = 0;
    f(x, SARRA).geld = 4;
  });
  assert.equal(s.vraag!.speler, ORSINI, "Sarra kan geen 5 geld betalen");
  s = valt("OK-contractarbeiders", (x) => (f(x).geld = 1));
  s.beurt!.speler = ORSINI;
  assert.match(reden(s, pTegel("IN-pompstation-l1"))!, /2 geld/);
});

test("Aldric met nog één kaart op de stapel: de aflegstapel gaat er geschud onder", () => {
  const s = valt("OK-kwantumfysicus-aldric", (x) => (x.aflegstapel = x.ontwikkelstapel.splice(1)));
  assert.equal(s.vraag!.soort, "voorspel");
  assert.equal(s.aflegstapel.length, 0);
});

test("elk effect telt alleen voor zijn eigen moment", () => {
  // De Tinkerer raakt geen P-tegel.
  let s = valt("OK-de-tinkerer");
  s.beurt!.speler = ORSINI;
  s = doe(s, pTegel("IN-pompstation-l1"));
  assert.deepEqual([f(s).geld, f(s).bezoek[0]!.wacht], [50, true]);
  // Voran rekent alleen als je naar een hogere laag gaat.
  s = valt("OK-senator-voran", (x) => {
    sporen(x, ORSINI, 3, 5);
    vloot(x, ORSINI, vak(2, 1), "2-1");
  });
  s = ga(s, s.vloten[0]!.id, vak(2, 2));
  assert.deepEqual([f(s).geld, f(s).bezoek[0]!.wacht], [50, true]);
  // Een open bod van 3 vervult geen Incentive die om 5 vraagt.
  s = valt("OK-dubbelagent");
  s.beurt!.speler = ORSINI;
  s.incentives = [{ id: "I1", eigenaar: HALDEN, doel: { soort: "factie", factie: "FA-denktank" }, deelnemers: [ORSINI], inzet: 1, bonus: 2 }];
  s = doe(s, { soort: "bied", speler: ORSINI, factie: "FA-denktank", munt: 3, open: true });
  assert.equal(s.incentives.length, 1);
  // Met RCS Stuwers beweeg je ook in een gridactie.
  s = valt("OK-smokkelaarsloods", (x) => (schipVan(x, vloot(x, ORSINI, null, "2-1")).fiche = "IN-engineering-bay-l1:fiche"));
  s.beurt!.speler = ORSINI;
  s = doe(s, { soort: "beweeg", speler: ORSINI, vloot: s.vloten[0]!.id, doel: 0, fiches: [schipVan(s, s.vloten[0]!.id).id] });
  assert.equal(f(s).bezoek[0]!.wacht, false);
});

test("Dahl uit ronde 5 geldt één statusfase, ook al ligt de kaart er de volgende generatie nog", () => {
  let s = valt("OK-crisismanager-dahl", (x) => {
    x.ronde = 5;
    x.stappen = x.stappen.map((y) => (y.doe === "ronde" ? { doe: "statusfase" } : y));
    x.pot = 80;
  });
  while (s.generatie === 1) s = antwoord(s, s.vraag!.opties.includes("pas") ? "pas" : s.vraag!.opties[0]!);
  assert.deepEqual(f(s).bezoek.map((b) => [b.kaart, b.wacht]), [["OK-crisismanager-dahl", false]]);
});

test("Rechter Sebe houdt alleen ratten weg: een held komt gewoon", () => {
  const s = valt("OK-astrofysica-chen", (x) => {
    f(x).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
  });
  assert.equal(f(s).bezoek[0]!.kaart, "OK-astrofysica-chen");
});

test("Kade geldt één ronde, Vray alleen als verdediger en de Bergingskapitein per schip", () => {
  const som = (x: Staat) => Object.values((x.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((p, q) => p + q, 0);
  let s = valt("OK-veteraan-kade", (x) => {
    vloot(x, ORSINI, vak(1, 1), "2-9", "2-9");
    vloot(x, HALDEN, vak(2, 1), "1-1", "3-9", "3-9");
  });
  sporen(s, ORSINI, 3, 2);
  s = antwoord(ga(s, s.vloten[0]!.id, vak(2, 1)), { inzet: "OK-veteraan-kade" });
  const schade: number[] = [];
  for (; s.gevecht && s.gevecht.ronde <= 2; s = antwoord(s, s.vraag!.opties[0]!)) {
    if (s.vraag!.soort === "schade" && s.vraag!.speler === ORSINI) schade.push(som(s));
  }
  assert.deepEqual(schade, [7 - 1, 6]);
  s = koop("OK-squadron-leader-vray");
  const a = vloot(s, ORSINI, vak(1, 1), "2-9", "2-9");
  vloot(s, HALDEN, vak(2, 1), "3-9", "1-9");
  s = ga(s, a, vak(2, 1));
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(som(s), 4);
  s = koop("OK-bergingskapitein");
  const b = vloot(s, ORSINI, vak(1, 1), "3-9", "3-9");
  vloot(s, HALDEN, vak(2, 1), "1-1", "1-1");
  const materialen = f(s).materialen;
  s = ga(s, b, vak(2, 1));
  while (s.vraag?.soort === "schade") s = antwoord(s, s.vraag.opties[0]!);
  assert.equal(f(s).materialen, materialen + 2);
});
