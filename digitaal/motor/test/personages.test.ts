import assert from "node:assert/strict";
import { test } from "node:test";
import type { Staat, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, doe, ga, HALDEN, inhoud, leg, LINDQVIST, motor, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";
import { f, koop, legKaart, schipVan, tafel, valt, verder, VIER } from "./personagehulp.ts";

const pTegel = (tegel: string): Zet => ({ soort: "p-tegel", speler: ORSINI, tegel });
const railgun: Zet = { soort: "koop-techniek", speler: ORSINI, techniek: "IN-engineering-bay-l1:upgrade", schip: null, subactie: false };

test("de motor voert elk koopeffect uit", () => {
  const s = tafel();
  const niet = [...inhoud.ontwikkelingskaarten.keys()].filter((id) => {
    const x = structuredClone(s);
    legKaart(x, 3, id);
    f(x).sporen = { G: 9, T: 9, D: 9, I: 0 };
    f(x).legitimiteit = 5;
    vloot(x, ORSINI, 0, "2-1", "2-1");
    return /De motor kan/.test(reden(x, { soort: "koop-kaart", speler: ORSINI, kaart: id, betaal: "geld" }) ?? "");
  });
  assert.deepEqual(niet, []);
});

test("de motor voert elk verval uit", () => {
  const open = [...inhoud.ontwikkelingskaarten.keys()].filter((id) => {
    const s = tafel();
    s.beurt!.speler = SARRA;
    s.stappen = s.stappen.filter((x) => x.doe !== "beurt");
    legKaart(s, 6, id);
    return pas(s).gebeurtenissen.some((g) => g.soort === "open-effect");
  });
  assert.deepEqual(open, []);
});

// ---------------------------------------------------------------- verval

test("verval met een keuze: alleen wat je kunt betalen; anders geef je het geld dat je hebt", () => {
  const s = valt("OK-monopolist-vance");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["3 geld", "1 losse invloed"]]);
  assert.equal(f(antwoord(s, "1 losse invloed")).invloed, 2);
  const arm = valt("OK-rechter-sebe", (x) => {
    f(x).sporen.I = 3;
    Object.assign(f(x), { geld: 1, invloed: 0 });
  });
  assert.deepEqual([f(arm).geld, arm.pot], [0, 1]);
});

test("Verstekelingen: 5, 4, 3, 2 geld langs de families vanaf de minste P; wil niemand, dan vertrekken ze", () => {
  let s = valt("OK-verstekelingen", (x) => (f(x, SARRA).P = 0));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [SARRA, ["opnemen", "doorgeven"]]);
  const na = antwoord(antwoord(s, "doorgeven"), "opnemen");
  assert.deepEqual([f(na).geld, f(na).P, f(na).bezoek.map((b) => b.kaart)], [46, 3, ["OK-verstekelingen"]]);
  for (let i = 0; i < 4; i++) s = antwoord(s, "doorgeven");
  assert.ok(s.aflegstapel.includes("OK-verstekelingen"));
});

test("Verstekelingen in ronde 5: de tijdelijke P komt na de reset", () => {
  const s = antwoord(valt("OK-verstekelingen", (x) => ((f(x).P = 0), (x.ronde = 5))), "opnemen");
  assert.equal(f(s).latereP, 1);
});

test("Handelsraad-lid: houden kost 6 geld en geeft wat erop ligt; doorgeven legt er 4 op", () => {
  const s = valt("OK-handelsraad-lid");
  assert.deepEqual(s.vraag!.opties, ["houden", "doorgeven"]);
  assert.equal(f(antwoord(s, "houden")).geld, 44);
  let na = antwoord(s, "doorgeven");
  assert.deepEqual([f(na).geld, na.vraag!.speler], [46, HALDEN]);
  na = antwoord(na, "houden");
  assert.deepEqual([f(na, HALDEN).geld, f(na, HALDEN).bezoek.length], [50 - 6 + 4, 1]);
  const arm = valt("OK-handelsraad-lid", (x) => (f(x).geld = 1));
  assert.equal(f(arm).geld, 0);
});

test("Contractarbeiders en Hoofd Onderhoud: de volgende P-tegel kost 4 geld extra, met korting 2", () => {
  let s = beantwoord(valt("OK-contractarbeiders"));
  s.beurt!.speler = ORSINI;
  s = doe(s, pTegel("IN-pompstation-l1"));
  assert.equal(f(s).geld, 46);
  assert.equal(f(s).bezoek[0]!.wacht, false);
  const minder = valt("OK-contractarbeiders");
  minder.beurt!.speler = ORSINI;
  f(minder).kaarten = ["OK-hoofd-onderhoud"];
  minder.ontwikkelstapel = minder.ontwikkelstapel.filter((k) => k !== "OK-hoofd-onderhoud");
  assert.equal(f(doe(minder, pTegel("IN-pompstation-l1"))).geld, 48);
});

test("De Tinkerer: alleen de volgende upgrade, fiche of enginekaart kost 2 geld extra", () => {
  let s = valt("OK-de-tinkerer");
  s.beurt!.speler = ORSINI;
  s = doe(s, railgun);
  assert.equal(f(s).geld, 50 - 2);
  assert.equal(f(s).bezoek[0]!.wacht, false);
});

test("Kapitein Voss: alleen de eerstvolgende gridactie vervalt", () => {
  let s = valt("OK-kapitein-voss");
  assert.deepEqual([s.beurt!.speler, s.beurt!.gridacties], [ORSINI, 0]);
  s = verder(s);
  assert.equal(s.beurt!.gridacties, 1);
});

test("Smokkelaarsloods: +1 snelheid in de volgende gridactie, ook als die geen beweging is", () => {
  const s = valt("OK-smokkelaarsloods", (x) => vloot(x, ORSINI, 0, "2-1"));
  s.beurt!.speler = ORSINI;
  sporen(s, ORSINI, 3, 2);
  const id = s.vloten[0]!.id;
  assert.equal(van(ga(s, id, vak(2, 1)), id)!.vak, vak(2, 1));
  let na = doe(s, railgun);
  assert.equal(f(na).bezoek[0]!.wacht, true);
  na = ga(na, id, 1);
  assert.equal(f(na).bezoek[0]!.wacht, false);
});

test("Senator Voran: 4 geld aan de pot als een vloot vanuit een lagere laag in laag 2 of 3 komt, één keer", () => {
  let s = valt("OK-senator-voran", (x) => {
    sporen(x, ORSINI, 3, 5);
    vloot(x, ORSINI, vak(1, 1), "2-1");
  });
  s = ga(s, s.vloten[0]!.id, vak(2, 1));
  assert.deepEqual([f(s).geld, s.pot, f(s).bezoek[0]!.wacht], [46, 4, false]);
});

test("Senator Malbrec: de volgende ontdekking kost 2 materialen; heb je die niet, dan ontdek je niet", () => {
  const vooraf = (materialen: number) => (x: Staat) => {
    sporen(x, ORSINI, 3, 5);
    vloot(x, ORSINI, vak(1, 1), "2-1");
    f(x).materialen = materialen;
  };
  const arm = valt("OK-senator-malbrec", vooraf(1));
  assert.match(reden(arm, { soort: "beweeg", speler: ORSINI, vloot: arm.vloten[0]!.id, doel: vak(2, 1) })!, /leeg vakje/);
  let s = valt("OK-senator-malbrec", vooraf(2));
  s = beantwoord(ga(s, s.vloten[0]!.id, vak(2, 1)));
  assert.deepEqual([f(s).materialen, f(s).bezoek.find((b) => b.kaart === "OK-senator-malbrec")!.wacht], [0, false]);
});

test("Magistraat Corwin valt: bekijk de bovenste wetkaart en laat hem liggen of leg hem onderop; alleen die familie ziet welke", () => {
  const s = valt("OK-magistraat-corwin", (x) => (x.wetten.stapel = ["WK-01", "WK-02", "WK-03"]));
  const stapel = s.wetten.stapel;
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["wetsstapel", ["laten liggen", "onderop"]]);
  assert.deepEqual(antwoord(s, "laten liggen").wetten.stapel, stapel);
  assert.deepEqual(antwoord(s, "onderop").wetten.stapel, [...stapel.slice(1), stapel[0]]);
  assert.equal(valt("OK-magistraat-corwin", (x) => (x.wetten.stapel = [])).vraag, null);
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
    legKaart(s, 6, "OK-magistraat-corwin");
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

test("Squadron Leader Vray: 2 schade op een schip naar keuze, dat kan sneuvelen; zonder schip gebeurt er niets", () => {
  assert.equal(f(valt("OK-squadron-leader-vray")).geld, 50);
  const s = valt("OK-squadron-leader-vray", (x) => (leg(x, vak(2, 1), "H2-02"), vloot(x, ORSINI, vak(2, 1), "2-2", "1-3")));
  const [zwak, sterk] = s.vloten[0]!.schepen;
  assert.deepEqual(antwoord(s, zwak!.id).vloten[0]!.schepen.map((x) => x.id), [sterk!.id]);
  const na = antwoord(s, sterk!.id);
  assert.deepEqual([f(na).geld, schipVan(na, na.vloten[0]!.id, 1).schade], [50, 2]);
});

test("Verkenner Solveig valt: de bovenste laag-3-kaart komt op een leeg vakje naar keuze, zonder schip", () => {
  const s = valt("OK-verkenner-solveig", (x) => (x.laagdecks["3"] = ["H3-01", ...x.laagdecks["3"].filter((k) => k !== "H3-01")]));
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties.length], [ORSINI, 9]);
  const na = beantwoord(antwoord(s, { vak: vak(5, 2) }));
  assert.deepEqual([na.grid[vak(5, 2)]!.kaart, na.vloten.length, na.lijn.length], ["H3-01", 0, 6]);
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
  const naarSchip = (x: Staat) => antwoord(x, x.vraag!.opties.find((o) => (o as { schip: string | null }).schip !== null)!);
  let s = koop("OK-werktuigkundige");
  assert.ok(s.vraag!.opties.every((o) => (o as { schip: string | null }).schip === null), "zonder schip gaat het fiche naar het familiebord");
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(f(s).fiches.length, 1);
  s = naarSchip(naarSchip(koop("OK-wapensmid", legeVloot)));
  assert.ok(s.vloten[0]!.schepen.every((x) => x.fiche && inhoud.techniek.get(x.fiche)!.level === 1));
  s = koop("OK-wapeningenieur-baas", legeVloot);
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(inhoud.techniek.get(schipVan(s, s.vloten[0]!.id).fiche!)!.level, 2);
  const bay = "IN-engineering-bay-l1:upgrade";
  s = koop("OK-chef-werktuigbouw", (x) => ((x.bezet = { [bay]: [HALDEN] }), (x.verkocht[bay] = 3)));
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
  f(s).sporen = { G: 0, T: 2, D: 1, I: 0 };
  s.tegels.push({ id: "IN-wapendepot-l2", actief: true });
  const schip = schipVan(s, vloot(s, ORSINI, 0, "2-1")).id;
  assert.equal(reden(s, { soort: "koop-techniek", speler: ORSINI, techniek: "IN-wapendepot-l2:fiche", schip, subactie: false }), null);
  assert.match(reden(s, { soort: "koop-techniek", speler: ORSINI, techniek: "IN-wapendepot-l2:upgrade", schip: null, subactie: false })!, /T ≥ 3/);
  legKaart(s, 3, "OK-investeerder-solari");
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

test("Verkenner Solveig: zonder leeg vakje over een hemellichaam zonder vloot, anders niet te koop (§11)", () => {
  const vol = (vrij: boolean) => (x: Staat) => {
    leg(x, vak(4, 1), "H3-01");
    x.laagdecks["3"] = ["H3-02", ...x.laagdecks["3"].filter((k) => k !== "H3-02")];
    for (let plek = vak(4, 1); plek <= vak(6, 3); plek++) if (!vrij || plek > vak(4, 1)) vloot(x, HALDEN, plek, "2-1");
  };
  // Er is maar één plek, dus de motor vraagt niet waar de kaart komt.
  const na = beantwoord(antwoord(koop("OK-verkenner-solveig", vol(true)), "H3-02"));
  assert.deepEqual([na.grid[vak(4, 1)]!.kaart, na.hemelWeg.includes("H3-01")], ["H3-02", true]);
  assert.equal(na.vloten.at(-1)!.vak, vak(4, 1));
  assert.throws(() => koop("OK-verkenner-solveig", vol(false)), /geen vakje/);
});

test("Voss vliegt vanuit de Dokring: alleen vakjes met een vrije route; is die er niet, dan blijft het schip in de Dokring (§11)", () => {
  const muur = (...kolommen: number[]) => (x: Staat) => {
    x.grid.fill({ kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false }, 3);
    for (const kolom of kolommen) vloot(x, HALDEN, vak(2, kolom), "1-1");
  };
  const opties = (s: Staat) => s.vraag!.opties.map((o) => (o as { vak: number }).vak).sort((a, b) => a - b);
  // Kolom 3 is open: daarlangs is rij 3 te bereiken.
  assert.ok(opties(koop("OK-kapitein-voss", muur(1, 2))).includes(vak(2, 3)));
  let s = koop("OK-kapitein-voss", (x) => {
    muur(1, 2, 3)(x);
    x.laagdecks["2"] = ["H2-02", ...x.laagdecks["2"].filter((k) => k !== "H2-02")];
  });
  assert.deepEqual(opties(s), [vak(3, 1), vak(3, 2), vak(3, 3)], "zonder route mag elk vakje zonder vloot");
  s = antwoord(s, { vak: vak(3, 1) });
  if (s.vraag!.soort === "leg-kaart") s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual(opties(s), [0, 1, 2]);
  s = antwoord(s, { vak: 1 });
  assert.deepEqual([s.grid[vak(3, 1)]!.kaart, s.vloten.find((v) => v.eigenaar === ORSINI)!.vak], ["H2-02", 1]);
});

test("Voss: je legt de kaart in een stand waarbij de route open is (§11)", () => {
  // H2-08 heeft N, Z, ZW, W en NW. Alleen vakje (3, 1) is vrij, en dat is alleen via (2, 2) te bereiken: daarvoor moet ZO open zijn.
  const s = koop("OK-kapitein-voss", (x) => {
    x.grid.fill({ kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false }, 3);
    for (const plek of [vak(2, 1), vak(2, 3), vak(3, 2), vak(3, 3)]) vloot(x, HALDEN, plek, "1-1");
    leg(x, vak(2, 2), "H2-02");
    vloot(x, ORSINI, vak(2, 2), "2-1");
    x.laagdecks["2"] = ["H2-08", ...x.laagdecks["2"].filter((k) => k !== "H2-08")];
  });
  const na = beantwoord(s);
  assert.deepEqual([na.grid[vak(3, 1)]!.gedraaid, na.vloten.at(-1)!.vak], [true, vak(3, 1)]);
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

test("Commodore Rhea: een 4-3 in de Dokring", () => {
  let s = koop("OK-commodore-rhea");
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual(s.vloten[0]!.schepen.map((x) => [x.aanval, x.verdediging]), [[4, 3]]);
});

/** Orsini kocht de Smokkelaarsloods, heeft snelheid 2 en ligt achter een rij van Halden op rij 2; `dieper` legt er ook een op rij 3. */
function blokkade(...eigen: string[]): { s: Staat; id: string } {
  const s = koop("OK-smokkelaarsloods");
  f(s).techniek = ["IN-interjovian-motion-systems-l1:upgrade"];
  s.grid.fill({ kaart: null, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false }, 3);
  const id = vloot(s, ORSINI, vak(1, 1), ...(eigen.length > 0 ? eigen : ["2-1"]));
  for (const kolom of [1, 2, 3]) vloot(s, HALDEN, vak(2, kolom), "1-1");
  return { s, id };
}
const naar = (id: string, doel: number, fiches?: string[]) => ({ soort: "beweeg" as const, speler: ORSINI, vloot: id, doel, ...(fiches && { fiches }) });

test("Smokkelaarsloods: één keer per ronde passeert één vloot één blokkade; daarna is de kaart omgedraaid", () => {
  const { s, id } = blokkade();
  const tweede = vloot(s, ORSINI, vak(1, 2), "2-1");
  let na = beantwoord(doe(s, naar(id, vak(3, 1))));
  assert.deepEqual([van(na, id)!.vak, f(na).getapt], [vak(3, 1), ["OK-smokkelaarsloods"]]);
  na.beurt!.gridacties = 1;
  assert.match(reden(na, naar(tweede, vak(3, 2)))!, /Niet bereikbaar/);
  na = verder(na);
  assert.equal(reden(na, naar(tweede, vak(3, 2))), null, "de volgende ronde weer");
});

test("Smokkelaarsloods: twee blokkades op één route gaat niet, en een gewone beweging of aanval kost de kaart niet", () => {
  const { s, id } = blokkade();
  sporen(s, ORSINI, 6, 4);
  s.beurt!.snelheid = 1;
  for (const kolom of [1, 2, 3]) vloot(s, HALDEN, vak(3, kolom), "1-1");
  assert.match(reden(s, naar(id, vak(4, 1)))!, /Niet bereikbaar/);
  assert.deepEqual(f(doe(s, naar(id, vak(1, 3)))).getapt, []);
  assert.deepEqual(f(doe(s, naar(id, vak(2, 1)))).getapt, []);
  // Met een Whisperdrive erbij kunnen beide blokkades wel, en die gaat voor bij één blokkade.
  const { id: schip } = schipVan(s, id);
  schipVan(s, id).fiche = "IN-wapendepot-l2:fiche";
  assert.deepEqual(f(doe(s, naar(id, vak(4, 1), [schip]))).getapt, ["OK-smokkelaarsloods"]);
  assert.deepEqual(f(doe(s, naar(id, vak(3, 1), [schip]))).getapt, []);
});

test("Smokkelaarsloods: een ander fiche dat je niet nodig hebt, mag niet mee", () => {
  const { s, id } = blokkade();
  const navigator = [...inhoud.techniek.values()].find((t) => t.werking && "actie" in t.werking && t.werking.actie === "navigator")!.id;
  schipVan(s, id).fiche = navigator;
  assert.match(reden(s, naar(id, vak(3, 1), [schipVan(s, id).id]))!, /niet nodig/);
});

test("Smokkelaarsloods: ook bij doorreizen na een gewonnen gevecht", () => {
  const { s, id } = blokkade("9-9");
  s.beurt!.snelheid = 1;
  for (const kolom of [1, 2]) vloot(s, HALDEN, vak(3, kolom), "1-1");
  let na = doe(s, naar(id, vak(2, 1)));
  while (na.vraag && na.vraag.soort !== "doorbraak") na = antwoord(na, na.vraag.opties[0]!);
  assert.ok(na.vraag!.opties.some((o) => typeof o === "object" && "vak" in o && o.vak === vak(2, 3)));
  assert.deepEqual(f(na).getapt, []);
  na = antwoord(na, { vak: vak(3, 3) });
  assert.deepEqual(f(na).getapt, ["OK-smokkelaarsloods"]);
});

test("Smokkelaarsloods: ook bij de extra beweging van Strategisch Commando", () => {
  const { s, id } = blokkade("9-9");
  sporen(s, ORSINI, 6, 4);
  f(s).techniek.push("IN-commandocentrum-l4:engine");
  for (const kolom of [1, 2, 3]) vloot(s, HALDEN, vak(3, kolom), "1-1");
  let na = doe(s, naar(id, vak(2, 1)));
  while (na.vraag && na.vraag.soort !== "commando") na = antwoord(na, na.vraag.soort === "doorbraak" ? "blijven" : na.vraag.opties[0]!);
  na = antwoord(na, { vak: vak(4, 1) });
  assert.deepEqual([van(na, id)!.vak, f(na).getapt], [vak(4, 1), ["OK-smokkelaarsloods"]]);
});

test("Osei en Vray in een gevecht", () => {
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
  assert.equal(som(vecht("OK-squadron-leader-vray", true)), 5);
});

test("Admiraal Thessaly: +2 aanval voor één vloot met 3 schepen in één gevechtsronde, 1× per ronde", () => {
  const begin = (schepen: string[]) => {
    const s = koop("OK-admiraal-thessaly");
    const a = vloot(s, ORSINI, vak(1, 1), ...schepen);
    vloot(s, HALDEN, vak(2, 1), "1-1", "1-9", "1-9");
    return ga(s, a, vak(2, 1));
  };
  const kaart = { inzet: "OK-admiraal-thessaly" };
  const som = (x: Staat) => Object.values((x.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((p, q) => p + q, 0);
  let s = begin(["2-9", "2-9", "2-9"]);
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["kaartmoment", ["pas", kaart]]);
  assert.equal(som(antwoord(s, "pas")), 6);
  s = antwoord(s, kaart);
  assert.deepEqual([som(s), f(s).getapt], [8, ["OK-admiraal-thessaly"]]);
  const vechtDoor = (x: Staat) => antwoord(x, x.vraag!.opties.includes("doorvechten") ? "doorvechten" : x.vraag!.opties[0]!);
  while (s.gevecht?.ronde === 1 || s.vraag!.soort !== "schade") s = vechtDoor(s);
  assert.equal(som(s), 6, "in de tweede gevechtsronde telt ze niet meer");
  s = beantwoord(s);
  assert.deepEqual(f(verder(s)).getapt, [], "de volgende ronde weer");
  assert.notEqual(begin(["2-9", "2-9"]).vraag!.soort, "kaartmoment", "met 2 schepen kan het niet");
});

test("Onyx reserveert, Dietz geeft hooguit 2 op hetzelfde spoor, Handelsraad-lid geeft een tweede ruilactie", () => {
  let s = koop("OK-premiejager-onyx");
  assert.deepEqual([s.vraag!.soort, s.vraag!.opties], ["reserveer", s.lijn]);
  s = koop("OK-laboratoriumhoofd-dietz");
  s = antwoord(antwoord(s, "G"), "G");
  assert.deepEqual(s.vraag!.opties, ["T", "D", "I"]);
  s = koop("OK-handelsraad-lid");
  // Het bord van Huis Orsini geeft zelf ook een extra ruil; die is hier al op.
  Object.assign(f(s), { ruilacties: 1, gebruikt: ["familiebord"] });
  s.beurt!.hoofdacties = 1;
  const ruil: Zet = { soort: "ruil", speler: ORSINI, conversies: ["materiaal-kopen"] };
  assert.equal(reden(s, ruil), null);
  f(s).ruilacties = 2;
  assert.match(reden(s, ruil)!, /2 keer/);
});

test("Rechter Sebe: rood verval slaat je over; Ceremoniemeester: +3 invloed bij een gelijke stand", () => {
  const metSebe = (x: Staat) => {
    f(x).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
    f(x, HALDEN).sporen.G = 2;
  };
  const s = valt("OK-handelsraad-lid", metSebe);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, ["houden", "doorgeven"]]);
  let na = koop("OK-ceremoniemeester");
  f(na).biedingen = [{ factie: "FA-denktank", munt: 5 }];
  f(na, HALDEN).biedingen = [{ factie: "FA-denktank", munt: 5 }];
  f(na, HALDEN).invloed = 5;
  while (na.beurt) {
    na.tijdlijn = [];
    legKaart(na, 6, "OK-magistraat-corwin");
    na = pas(na).staat;
  }
  assert.equal(na.rangorde["FA-denktank"]![0], ORSINI);
});

test("kopen op een tegel telt ook als activatie: Chef-Werktuigbouw één keer en Hoofd Onderhoud de hele generatie 2 geld minder", () => {
  let s = valt("OK-chef-werktuigbouw", (x) => (f(x).sporen.T = 1));
  s.beurt!.speler = ORSINI;
  const geld = f(s).geld;
  s = doe(s, { ...railgun, techniek: "IN-engineering-bay-l1:fiche" } as Zet);
  assert.deepEqual([geld - f(s).geld, f(s).bezoek[0]!.wacht], [2, false]);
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
  s = doe(s, { soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: 0, koop: ["2-1"] });
  assert.equal(f(s).bezoek[0]!.wacht, false);
});

test("randen van het verval: een zwervende kaart ligt bij niemand, en wie te weinig heeft kan niet opnemen of betalen", () => {
  let s = valt("OK-handelsraad-lid");
  for (let i = 0; i < 2; i++) s = antwoord(s, "doorgeven");
  assert.deepEqual(VIER.map((id) => f(s, id).bezoek.length), [0, 0, 0, 0]);
  s = antwoord(s, "houden");
  assert.equal(f(s, LINDQVIST).geld, 50 - 6 + 8);
  s = valt("OK-verstekelingen", (x) => {
    f(x, SARRA).P = 0;
    f(x, SARRA).geld = 4;
  });
  assert.equal(s.vraag!.speler, ORSINI, "Sarra kan geen 5 geld betalen");
  s = valt("OK-contractarbeiders", (x) => (f(x).geld = 1));
  s.beurt!.speler = ORSINI;
  assert.match(reden(s, pTegel("IN-pompstation-l1"))!, /4 geld/);
});

test("Aldric met nog één kaart op de stapel: de aflegstapel gaat er geschud onder", () => {
  const s = valt("OK-kwantumfysicus-aldric", (x) => (x.aflegstapel = x.ontwikkelstapel.splice(1)));
  assert.deepEqual([s.vraag, s.aflegstapel.length], [null, 0]);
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
  s.incentives = [{ id: "I1", eigenaar: HALDEN, doel: { soort: "factie", factie: "FA-denktank" }, deelnemers: [ORSINI], beloning: 2 }];
  s = doe(s, { soort: "bied", speler: ORSINI, factie: "FA-denktank", munt: 3, open: true });
  assert.equal(s.incentives.length, 1);
  // Met RCS Stuwers beweeg je ook in een gridactie.
  s = valt("OK-smokkelaarsloods", (x) => (schipVan(x, vloot(x, ORSINI, 0, "2-1")).fiche = "IN-engineering-bay-l1:fiche"));
  s.beurt!.speler = ORSINI;
  s = doe(s, { soort: "beweeg", speler: ORSINI, vloot: s.vloten[0]!.id, doel: 1, fiches: [schipVan(s, s.vloten[0]!.id).id] });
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

test("Rechter Sebe houdt alleen rood verval weg: groen verval komt gewoon", () => {
  const s = valt("OK-astrofysica-chen", (x) => {
    f(x).kaarten = ["OK-rechter-sebe"];
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => k !== "OK-rechter-sebe");
  });
  assert.equal(f(s).bezoek[0]!.kaart, "OK-astrofysica-chen");
});

test("Vray geldt alleen als verdediger", () => {
  const som = (x: Staat) => Object.values((x.vraag!.opties[0] as { schade: Record<string, number> }).schade).reduce((p, q) => p + q, 0);
  let s = koop("OK-squadron-leader-vray");
  const a = vloot(s, ORSINI, vak(1, 1), "2-9", "2-9");
  vloot(s, HALDEN, vak(2, 1), "3-9", "1-9");
  s = ga(s, a, vak(2, 1));
  s = antwoord(s, s.vraag!.opties[0]!);
  assert.equal(som(s), 4);
});
