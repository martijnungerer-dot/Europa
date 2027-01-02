import assert from "node:assert/strict";
import { test } from "node:test";
import type { Keuze, Munt, Staat, Tegelgebruik, Zet } from "../src/staat.ts";
import { antwoord, beantwoord, doe, HALDEN, leg, LINDQVIST, motor, ORSINI, pas, reden, SARRA, vak, van, vloot } from "./hulp.ts";
import { f, koop, legKaart, tafel, valt, VIER } from "./personagehulp.ts";

// Personages die op het bord blijven liggen (§14, 27-12-2026) en wat hun kaart doet als je haar koopt (Bijlage C).

const [MEI, KAAN, NOOR, LIVIA, AMARA] = ["OK-ploegbaas-mei", "OK-sluismeester-kaan", "OK-noor-haddad", "OK-livia-castellane", "OK-amara-diallo"] as const;
const [BAY, POMP, WERF] = ["IN-engineering-bay-l1", "IN-pompstation-l1", "IN-scheepswerf-l1"] as const;
const CORPS = "IN-onderhoudscorps-l2";
const [CORPORATIE, DENKTANK, RAAD, GILDE] = ["FA-corporatie", "FA-denktank", "FA-kolonistenraad", "FA-technisch-gilde"] as const;

/** Orsini is aan de beurt en deze kaart ligt al op het bord. */
function ligt(kaart: string, plek: string, blokjes: string[] = [], vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  for (const stapel of [s.lijn, s.ontwikkelstapel]) {
    const i = stapel.indexOf(kaart);
    if (i >= 0) stapel.splice(i, 1);
  }
  while (s.lijn.length < 6) s.lijn.unshift(s.ontwikkelstapel.shift()!);
  s.opBord.push({ kaart, plek, blokjes, generatie: 1, ronde: 1 });
  for (const x of Object.values(s.families)) Object.assign(x, { P: 5, sporen: { G: 4, T: 4, D: 4, I: 0 } });
  vooraf(s);
  return s;
}
const erbij = (s: Staat, tegel: string) => {
  s.aanbod = s.aanbod.filter((t) => t !== tegel);
  s.tegels.push({ id: tegel, actief: true });
};
const blokje = (kaart: string, speler: string = ORSINI): Zet => ({ soort: "blokje", speler, kaart });
const gebruik = (tegel: string, speler: string = ORSINI): Tegelgebruik => ({ soort: "p-tegel", speler, tegel });
const upgrade = (tegel: string, speler: string = ORSINI): Tegelgebruik => ({ soort: "koop-techniek", speler, techniek: `${tegel}:upgrade`, schip: null, subactie: false });
const werf = (koopt: ("2-1" | "2-2")[], terug: string[] = []): Tegelgebruik => ({ soort: "scheepswerf", speler: ORSINI, vloot: "nieuw", vak: vak(1, 1), koop: koopt, terug });
const aanZet = (s: Staat, speler: string): Staat => ((s.beurt = { speler, hoofdacties: 1, gridacties: 1, snelheid: 0, commando: false, klaar: [], laatsteTegel: null }), s);
const bied = (s: Staat, id: string, ...biedingen: [string, Munt][]) => (f(s, id).biedingen = biedingen.map(([factie, munt]) => ({ factie, munt })));
/** Speelt door zonder dat er iets anders gebeurt, tot `klaar`. */
function tot(s: Staat, klaar: (s: Staat) => boolean): Staat {
  for (let i = 0; !klaar(s); i++) {
    assert.ok(i < 400 && s.fase !== "einde", "dit moment komt niet");
    s.tijdlijn = [];
    s.pot = 80;
    if (s.beurt && !s.vraag) legKaart(s, 6, "OK-senator-malbrec");
    s = s.vraag ? antwoord(s, s.vraag.opties[0]!) : pas(s).staat;
  }
  return s;
}
const totVraag = (s: Staat, soort: string) => tot(s, (x) => x.vraag?.soort === soort);
const naFacties = (s: Staat) => tot(s, (x) => x.vraag?.soort === "aanschaf");
const generatie = (s: Staat, nr: number) => tot(s, (x) => x.generatie === nr && x.beurt !== null);
/** De kaart valt aan het einde van ronde 5. */
const inRonde5 = (x: Staat) => {
  x.ronde = 5;
  x.stappen = x.stappen.map((y) => (y.doe === "ronde" ? { doe: "statusfase" } : y));
};
const liggend = (s: Staat) => s.opBord.map((p) => [p.kaart, p.plek]);

// ---------------------------------------------------------------- waar en wie

test("wie bij Zoekt hoort, kiest de plek; het personage bezoekt niemand en ligt op het bord", () => {
  const gevallen: [string, Keuze[]][] = [
    [MEI, [BAY, POMP, WERF]],
    [AMARA, [BAY, POMP, WERF]],
    [LIVIA, ["FA-corporatie", "FA-denktank", "FA-kolonistenraad", "FA-prospecteerders", "FA-technisch-gilde"]],
  ];
  for (const [kaart, opties] of gevallen) {
    let s = valt(kaart);
    assert.deepEqual([s.vraag!.speler, [...s.vraag!.opties].sort()], [ORSINI, opties], kaart);
    s = antwoord(s, opties[1]!);
    assert.deepEqual([liggend(s), s.opBord[0]!.blokjes, s.lijn.length], [[[kaart, opties[1]]], [], 6]);
    assert.ok(!s.aflegstapel.includes(kaart) && VIER.every((id) => f(s, id).bezoek.length === 0));
  }
});

test("Kaan kiest alleen een level waar een tegel ligt; Noor ligt bij alle facties en niemand kiest", () => {
  assert.deepEqual(liggend(valt(KAAN)), [[KAAN, "level 1"]]);
  assert.deepEqual(valt(KAAN, (x) => erbij(x, CORPS)).vraag!.opties, ["level 1", "level 2"]);
  const s = valt(NOOR);
  assert.deepEqual([liggend(s), s.vraag], [[[NOOR, "facties"]], null]);
});

test("op een tegel ligt hooguit één personage, en alleen op een actieve tegel; is er geen plek, dan vertrekt het", () => {
  const met = (dicht: string[]) => valt(AMARA, (x) => {
    x.opBord.push({ kaart: MEI, plek: BAY, blokjes: [], generatie: 1, ronde: 1 });
    for (const t of x.tegels) if (dicht.includes(t.id)) t.actief = false;
  });
  assert.deepEqual(met([]).vraag!.opties, [POMP, WERF]);
  assert.deepEqual(liggend(met([POMP])), [[MEI, BAY], [AMARA, WERF]]);
  const s = met([POMP, WERF]);
  assert.deepEqual([liggend(s), s.aflegstapel.includes(AMARA)], [[[MEI, BAY]], true]);
});

test("Rechter Sebe verandert niet wie de plek kiest", () => {
  assert.equal(valt(LIVIA, (x) => (f(x).kaarten = ["OK-rechter-sebe"])).vraag!.speler, ORSINI);
});

// ---------------------------------------------------------------- blokjes

test("een blokje kost een hoofdactie; na het laatste gaat de kaart weg en krijgt elke familie met een blokje één beloning", () => {
  let s = ligt(NOOR, "facties", [HALDEN]);
  s = doe(s, blokje(NOOR));
  assert.deepEqual([s.beurt!.hoofdacties, s.opBord[0]!.blokjes], [0, [HALDEN, ORSINI]]);
  assert.match(reden(s, blokje(NOOR))!, /hoofdactie/);
  const voor = VIER.map((id) => f(s, id).legitimiteit);
  s = doe(aanZet(s, ORSINI), blokje(NOOR));
  assert.deepEqual([s.opBord, s.aflegstapel.at(-1)], [[], NOOR]);
  assert.deepEqual(VIER.map((id, i) => f(s, id).legitimiteit - voor[i]!), [1, 1, 0, 0]);
});

test("Kaan is weg na 1 blokje voor 1 materiaal; Livia na 2, ook van dezelfde familie, voor 1 invloedskaart", () => {
  let s = ligt(KAAN, "level 1");
  const { materialen } = f(s);
  s = doe(s, blokje(KAAN));
  assert.deepEqual([s.opBord, f(s).materialen], [[], materialen + 1]);
  s = doe(ligt(LIVIA, DENKTANK, [ORSINI]), blokje(LIVIA));
  assert.deepEqual([s.opBord, f(s).invloedskaarten.length], [[], 1]);
});

test("een blokje kan alleen op een personage dat met blokjes weggaat", () => {
  const s = ligt(MEI, BAY);
  assert.match(reden(s, blokje(MEI))!, /blokje/);
  assert.match(reden(s, blokje(NOOR))!, /niet op het bord/);
  assert.deepEqual(motor.zetten(s).filter((z) => z.zet.soort === "blokje"), []);
  assert.deepEqual(motor.zetten(ligt(KAAN, "level 1")).filter((z) => z.zet.soort === "blokje").map((z) => z.reden), [null]);
});

test("rood verval blijft met zijn blokjes liggen over de generaties heen; Mei gaat aan het einde weg", () => {
  const na = (kaart: string, plek: string, blokjes: string[]) => generatie(ligt(kaart, plek, blokjes), 2);
  assert.deepEqual(na(NOOR, "facties", [HALDEN]).opBord.map((p) => p.blokjes), [[HALDEN]]);
  const s = na(MEI, BAY, []);
  assert.deepEqual([s.opBord, s.aflegstapel.includes(MEI)], [[], true]);
});

test("valt Mei in ronde 5, dan blijft zij de hele volgende generatie", () => {
  let s = antwoord(valt(MEI, inRonde5), BAY);
  s = generatie(s, 2);
  assert.deepEqual(liggend(s), [[MEI, BAY]]);
  assert.deepEqual(generatie(s, 3).opBord, []);
});

// ---------------------------------------------------------------- Kaan

test("Kaan: elke activatie en aankoop op zijn level kost 1 geld extra, aan de pot", () => {
  const verschil = (s: Staat, zet: Zet) => {
    const na = doe(s, zet);
    return [f(s).geld - f(na).geld, na.pot - s.pot];
  };
  const s = ligt(KAAN, "level 1", [], (x) => (erbij(x, CORPS), (f(x).sporen.G = 2)));
  assert.deepEqual(verschil(s, gebruik(POMP)), [1, 1]);
  assert.deepEqual(verschil(s, gebruik(CORPS)), [0, 0], "level 2 niet");
  assert.deepEqual(verschil(s, upgrade(BAY)), [1, 1], "de P van een upgrade blijft 1");
  assert.deepEqual(verschil(s, werf(["2-1", "2-1"])), [5, 1], "één aankoop op de Scheepswerf");
  f(s).geld = 4;
  assert.match(reden(s, werf(["2-1", "2-1"]))!, /5 geld/);
  f(s).geld = 0;
  assert.match(reden(s, gebruik(POMP))!, /1 geld/);
  assert.match(reden(s, upgrade(BAY))!, /1 geld/);
});

test("Kaan: schepen terughalen blijft gratis, en korting gaat ook van zijn geld af", () => {
  const s = ligt(KAAN, "level 1");
  f(s).werf = [{ id: "S-oud", aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false }];
  const na = doe(s, werf([], ["S-oud"]));
  assert.deepEqual([f(na).geld, na.pot], [f(s).geld, s.pot]);
  const chef = [...motor.inhoud.ontwikkelingskaarten.values()].find((k) => /infrastructuuractivaties 2 geld minder/.test(k.effecttekst))!;
  f(s).kaarten = [chef.id];
  const gratis = doe(s, gebruik(POMP));
  assert.deepEqual([f(gratis).geld, gratis.pot], [f(s).geld, s.pot]);
});

// ---------------------------------------------------------------- Mei

test("Mei: haar tegel sluit niet na gebruik; andere tegels wel", () => {
  const na = (plek: string, zet: (wie: string) => Zet) => reden(aanZet(beantwoord(doe(ligt(MEI, plek), zet(ORSINI))), HALDEN), zet(HALDEN));
  assert.equal(na(POMP, (wie) => gebruik(POMP, wie)), null);
  assert.match(na(BAY, (wie) => gebruik(POMP, wie))!, /al gebruikt/);
  assert.equal(na(BAY, (wie) => upgrade(BAY, wie)), null);
  assert.match(na(POMP, (wie) => upgrade(BAY, wie))!, /al verkocht/);
});

test("Mei: de voorraad en het maximum per speler blijven gelden", () => {
  const s = doe(ligt(MEI, BAY), upgrade(BAY));
  assert.match(reden(aanZet(structuredClone(s), ORSINI), upgrade(BAY))!, /al/);
  s.verkocht[`${BAY}:upgrade`] = 3;
  assert.match(reden(aanZet(s, HALDEN), upgrade(BAY, HALDEN))!, /voorraad/);
});

test("Mei bewaart de ability van de Denktank voor een andere tegel", () => {
  const s = aanZet(doe(ligt(MEI, BAY), upgrade(BAY)), HALDEN);
  f(s, HALDEN).abilities = [DENKTANK];
  assert.deepEqual(f(doe(s, upgrade(BAY, HALDEN)), HALDEN).gebruikt, []);
});

// ---------------------------------------------------------------- Amara

test("Amara: niemand kan haar tegel gebruiken: niet activeren, niets kopen en geen schepen terughalen", () => {
  assert.match(reden(ligt(AMARA, POMP), gebruik(POMP))!, /Amara/);
  assert.match(reden(ligt(AMARA, BAY), upgrade(BAY))!, /Amara/);
  const s = ligt(AMARA, WERF);
  f(s).werf = [{ id: "S-oud", aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false }];
  assert.match(reden(s, werf(["2-1"]))!, /Amara/);
  assert.match(reden(s, werf([], ["S-oud"]))!, /Amara/);
  assert.equal(reden(s, gebruik(POMP)), null);
});

test("Amara: het Pompstation beschermt haar tegel wel, maar geeft de actie niet", () => {
  const s = antwoord(doe(ligt(AMARA, CORPS, [], (x) => erbij(x, CORPS)), gebruik(POMP)), CORPS);
  assert.deepEqual([s.beschermd, s.vraag], [[CORPS], null]);
});

test("Amara: twee blokjes van twee verschillende families", () => {
  const s = ligt(AMARA, CORPS, [ORSINI], (x) => erbij(x, CORPS));
  assert.match(reden(s, blokje(AMARA))!, /andere familie/);
  assert.equal(reden(aanZet(s, HALDEN), blokje(AMARA, HALDEN)), null);
});

test("Amara: wie het laatste blokje legt, mag de tegel meteen gebruiken; de ander krijgt 1 losse invloed", () => {
  let s = ligt(AMARA, CORPS, [HALDEN], (x) => erbij(x, CORPS));
  s.bezet = { [CORPS]: [ORSINI] };
  const voor = f(s, HALDEN).invloed;
  s = doe(s, blokje(AMARA));
  assert.deepEqual([s.opBord, f(s, HALDEN).invloed, f(s).invloed], [[], voor + 1, f(tafel()).invloed]);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, ["niet", gebruik(CORPS)]]);
  assert.deepEqual([f(antwoord(s, "niet")).P, f(antwoord(s, gebruik(CORPS))).P], [5, 4], "de gewone kosten gelden");
  assert.deepEqual([antwoord(s, gebruik(CORPS)).onderhoudsverlaging, antwoord(s, gebruik(CORPS)).beurt!.hoofdacties], [4, 0]);
});

test("Amara: op een tegel met aankopen kies je wat je koopt; op de Scheepswerf kost dat je gridactie", () => {
  let s = ligt(AMARA, BAY, [HALDEN]);
  const v = vloot(s, ORSINI, null, "2-1");
  s = doe(s, blokje(AMARA));
  assert.ok(s.vraag!.opties.some((o) => typeof o === "object" && "techniek" in o && o.techniek === `${BAY}:fiche` && o.schip === van(s, v)!.schepen[0]!.id));
  assert.ok(!s.vraag!.opties.some((o) => typeof o === "object" && "subactie" in o && o.subactie), "geen technische subactie");
  s = antwoord(s, upgrade(BAY));
  assert.deepEqual([f(s).techniek, s.bezet], [[`${BAY}:upgrade`], { [`${BAY}:upgrade`]: [ORSINI] }]);
  s = doe(ligt(AMARA, WERF, [HALDEN]), blokje(AMARA));
  const { geld } = f(s);
  s = antwoord(s, werf(["2-1"]));
  assert.deepEqual([f(s).geld, s.beurt!.gridacties, s.vloten.at(-1)!.vak], [geld - 2, 0, vak(1, 1)]);
});

test("Amara: wie zijn gridactie al gebruikt heeft, krijgt niets op de Scheepswerf", () => {
  let s = ligt(AMARA, WERF, [HALDEN]);
  s.beurt!.gridacties = 0;
  f(s).werf = [{ id: "S-oud", aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false }];
  s = doe(s, blokje(AMARA));
  assert.deepEqual([s.opBord, s.vraag], [[], null]);
});

// ---------------------------------------------------------------- activatie

test("§9 schepen kopen is één activatie: korting gaat van het hele bedrag af, ook van Kaans geld", () => {
  const chef = [...motor.inhoud.ontwikkelingskaarten.values()].find((k) => /infrastructuuractivaties 2 geld minder/.test(k.effecttekst))!;
  const betaald = (s: Staat, koop: ("2-1" | "2-2")[]) => {
    f(s).kaarten = [chef.id];
    return f(s).geld - f(doe(s, werf(koop))).geld;
  };
  assert.deepEqual([betaald(tafel(), ["2-1"]), betaald(tafel(), ["2-1", "2-2", "2-2"])], [0, 8], "één keer korting, niet per schip");
  assert.equal(betaald(ligt(KAAN, "level 1"), ["2-1", "2-2", "2-2"]), 9);
});

test("§9 schepen kopen gebruikt een kaart op je volgende activatie op; terughalen niet", () => {
  const kaart = (tekst: RegExp) => [...motor.inhoud.ontwikkelingskaarten.values()].find((k) => tekst.test(JSON.stringify(k)))!.id;
  for (const [tekst, prijs] of [[/volgende infrastructuuractivatie kost 4 geld extra/, 10], [/volgende infrastructuuractivatie kost 2 geld minder/, 4]] as const) {
    const s = tafel();
    f(s).bezoek = [{ kaart: kaart(tekst), wacht: true } as never];
    f(s).werf = [{ id: "S-oud", aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false }];
    const terug = doe(s, werf([], ["S-oud"]));
    assert.deepEqual([f(terug).geld, f(terug).bezoek[0]!.wacht], [f(s).geld, true]);
    const na = doe(s, werf(["2-1", "2-2"]));
    assert.deepEqual([f(s).geld - f(na).geld, f(na).bezoek[0]!.wacht], [prijs, false]);
  }
});

test("Amara: is de tegel ondergelopen of kun je niets betalen, dan komt er geen vraag", () => {
  const s = ligt(AMARA, CORPS, [HALDEN], (x) => erbij(x, CORPS));
  s.tegels.at(-1)!.actief = false;
  assert.equal(doe(s, blokje(AMARA)).vraag, null);
});

// ---------------------------------------------------------------- Noor

test("Noor: wie meer 1e plaatsen heeft, kiest er één; bij de andere krijgt zij de 2e beloning en wint niemand", () => {
  const start = (plek: boolean) => {
    const s = plek ? ligt(NOOR, "facties") : tafel();
    bied(s, ORSINI, [CORPORATIE, 5], [GILDE, 5]);
    bied(s, HALDEN, [GILDE, 3], [RAAD, 3]);
    bied(s, SARRA, [GILDE, 1]);
    return s;
  };
  let s = totVraag(start(true), "een-winst");
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [ORSINI, [CORPORATIE, GILDE]]);
  const geld = f(s).geld;
  const voor = s;
  s = antwoord(s, CORPORATIE);
  assert.deepEqual([s.rangorde[CORPORATIE], s.rangorde[GILDE], s.rangorde[RAAD]], [[ORSINI, null, null], [null, HALDEN, SARRA], [HALDEN, null, null]]);
  assert.deepEqual(s.gildevolgorde, [HALDEN, ORSINI, SARRA], "ook in het Noodprotocol zakt Orsini naar de 2e plaats");
  assert.equal(f(s).geld, geld + 4, "de hele 1e beloning van de Corporatie");
  // In het Gilde kiest de 1e drie acties en de 2e één; Orsini en Halden kiezen er nu allebei één.
  const keuzes: [string, number][] = [];
  assert.ok(!(s.vraag!.opties[0] as string).includes(" + "), "één actie, zoals op de 2e plaats");
  for (let x: Staat = s; x.vraag?.soort === "factiekeuze"; x = antwoord(x, x.vraag.opties[0]!)) keuzes.push([x.vraag.speler, x.vraag.opties.length]);
  assert.deepEqual(keuzes, [[ORSINI, 4], [HALDEN, 4], [SARRA, 2]]);
  assert.deepEqual(antwoord(voor, GILDE).rangorde[CORPORATIE], [null, null, null]);
  assert.ok(!naFacties(start(false)).rangorde[GILDE]!.includes(null), "zonder Noor verandert er niets");
});

test("Noor valt in ronde 5: zij telt pas in de volgende generatie", () => {
  let s = valt(NOOR, (x) => {
    inRonde5(x);
    bied(x, ORSINI, [CORPORATIE, 5], [GILDE, 5]);
  });
  s = naFacties(s);
  assert.deepEqual([s.rangorde[CORPORATIE]![0], s.rangorde[GILDE]![0]], [ORSINI, ORSINI]);
  s = generatie(s, 2);
  bied(s, ORSINI, [CORPORATIE, 5], [GILDE, 5]);
  assert.equal(totVraag(s, "een-winst").vraag!.speler, ORSINI);
});

test("Noor kijkt naar de rangorde na Gezant Mira", () => {
  const s = ligt(NOOR, "facties");
  f(s).kaarten = ["OK-gezant-mira"];
  s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => k !== "OK-gezant-mira");
  bied(s, ORSINI, [CORPORATIE, 5], [GILDE, 3]);
  bied(s, HALDEN, [GILDE, 5]);
  const na = antwoord(totVraag(s, "kaartmoment"), "Gezant Mira");
  assert.deepEqual([na.vraag!.soort, na.vraag!.opties], ["een-winst", [CORPORATIE, GILDE]]);
});

// ---------------------------------------------------------------- Livia

test("Livia doet mee met een bod van 6: haar plaats is bezet, en bij een gelijk bod gaat de familie voor", () => {
  const rij = (bieden: (s: Staat) => void, plek: string = GILDE) => {
    const s = ligt(LIVIA, plek);
    bieden(s);
    const na = naFacties(s);
    return [na.rangorde[GILDE], na.gildevolgorde];
  };
  assert.deepEqual(rij((s) => (bied(s, ORSINI, [GILDE, 5]), bied(s, HALDEN, [GILDE, 3]))), [[null, ORSINI, HALDEN], [ORSINI, HALDEN]]);
  assert.deepEqual(rij((s) => (bied(s, ORSINI, [GILDE, 5], [GILDE, 1]), bied(s, HALDEN, [GILDE, 3]))), [[ORSINI, null, HALDEN], [ORSINI, HALDEN]]);
  assert.deepEqual(rij((s) => bied(s, ORSINI, [GILDE, 1])), [[null, null, ORSINI], [ORSINI]]);
  assert.deepEqual(rij((s) => bied(s, ORSINI, [GILDE, 1]), DENKTANK), [[ORSINI, null, null], [ORSINI]]);
});

test("Livia valt in ronde 5: zij doet pas in de volgende generatie mee", () => {
  let s = valt(LIVIA, (x) => {
    inRonde5(x);
    bied(x, ORSINI, [GILDE, 1]);
  });
  s = naFacties(antwoord(s, GILDE));
  assert.equal(s.rangorde[GILDE]![0], ORSINI);
  s = generatie(s, 2);
  bied(s, ORSINI, [GILDE, 1]);
  assert.deepEqual(naFacties(s).rangorde[GILDE], [null, null, ORSINI]);
});

// ---------------------------------------------------------------- het piratenschip

test("het piratenschip van De Zwarte Kaper blijft liggen tot het verslagen is", () => {
  let s = valt("OK-de-zwarte-kaper", (x) => (x.laagdecks["2"] = ["H2-01", ...x.laagdecks["2"].filter((k) => k !== "H2-01")]));
  s = generatie(beantwoord(s), 3);
  assert.equal(s.vloten.filter((v) => v.eigenaar === null).length, 1);
});

test("komt er op een Safe Haven een ander piratenschip bij het schip van de Kaper, dan blijft er één liggen tot het verslagen is", () => {
  const s = tafel();
  const plek = vak(4, 1);
  leg(s, plek, "S3-01");
  vloot(s, null, plek, "4-3");
  assert.deepEqual(naFacties(s).vloten.map((v) => [v.eigenaar, v.vak, v.tot]), [[null, plek, null]]);
});

// ---------------------------------------------------------------- kopen

test("Mei kopen: herstel gratis een ondergelopen tegel of krijg 2 materialen", () => {
  const dicht = koop(MEI, (x) => (x.tegels[0]!.actief = false));
  assert.deepEqual(dicht.vraag!.opties, ["2 materialen", BAY]);
  const { geld, materialen } = f(dicht);
  let s = antwoord(dicht, BAY);
  assert.deepEqual([s.tegels[0]!.actief, f(s).geld, f(s).materialen], [true, geld, materialen]);
  s = antwoord(dicht, "2 materialen");
  assert.deepEqual([s.tegels[0]!.actief, f(s).materialen], [false, materialen + 2]);
  assert.equal(f(koop(MEI)).materialen, f(tafel()).materialen + 2);
});

test("Kaan en Noor kopen: direct wat er staat", () => {
  const oud = f(koop(LIVIA));
  let na = f(koop(KAAN));
  assert.deepEqual([na.sporen.T, na.materialen], [oud.sporen.T + 1, oud.materialen + 1]);
  na = f(koop(NOOR));
  assert.deepEqual([na.legitimiteit, na.invloedskaarten.length], [oud.legitimiteit + 1, 1]);
});

test("Livia kopen: één keer +2 op je totaalbod bij een factie waar je 1e, 2e of 3e staat", () => {
  const start = (...biedingen: Munt[]) => {
    const s = koop(LIVIA);
    VIER.forEach((id, i) => biedingen[i] && bied(s, id, [GILDE, biedingen[i]!]));
    return s;
  };
  let s = totVraag(start(3, 3, 1), "kaartmoment");
  f(s, HALDEN).invloed = 9;
  bied(s, HALDEN, [GILDE, 3], [GILDE, 1]);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties, s.biedingenOpen], [ORSINI, ["pas", "Livia Castellane"], true]);
  assert.deepEqual(antwoord(s, "pas").rangorde[GILDE], [HALDEN, ORSINI, SARRA].map((x) => (x === SARRA ? LINDQVIST : x)));
  s = antwoord(s, "Livia Castellane");
  assert.deepEqual([s.rangorde[GILDE], f(s).getapt], [[ORSINI, HALDEN, LINDQVIST], [LIVIA]]);
  s = generatie(s, 2);
  assert.equal(f(s).bodbonus, null);
  // 4e, of nergens: geen vraag.
  for (const x of [start(1, 3, 3, 3), start()]) assert.throws(() => tot(x, (y) => (assert.notEqual(y.vraag?.soort, "aanschaf"), y.vraag?.soort === "kaartmoment")));
});

test("Dubbelagent en Livia: wie eerder aan de beurt is, gaat eerst, en de ander mag daarna nog reageren", () => {
  const start = (agent: string, livia: string) => {
    const s = tafel();
    f(s, agent).kaarten = ["OK-dubbelagent"];
    f(s, livia).kaarten = [LIVIA];
    s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => k !== "OK-dubbelagent" && k !== LIVIA);
    for (const id of [ORSINI, HALDEN]) bied(s, id, [GILDE, 3]);
    return totVraag(s, "kaartmoment");
  };
  assert.deepEqual(start(ORSINI, HALDEN).vraag!.opties, ["pas", "Dubbelagent"]);
  const s = start(HALDEN, ORSINI);
  assert.deepEqual(s.vraag!.opties, ["pas", "Livia Castellane"]);
  const na = antwoord(s, "Livia Castellane");
  assert.deepEqual([na.vraag!.speler, na.vraag!.opties], [HALDEN, ["pas", "Dubbelagent"]]);
});

test("Amara kopen: één keer een tegel gebruiken die een ander deze biedfase al gebruikte", () => {
  const start = (bezet: Record<string, string[]>) => {
    const s = koop(AMARA, (x) => erbij(x, CORPS));
    s.beurt!.hoofdacties = 2;
    f(s).P = 5;
    f(s).sporen.T = 6;
    s.bezet = bezet;
    return s;
  };
  let s = start({ [CORPS]: [HALDEN], [`${BAY}:upgrade`]: [HALDEN], [POMP]: [ORSINI] });
  assert.match(reden(s, gebruik(POMP))!, /al gebruikt/, "niet wat je zelf gebruikte");
  assert.match(reden(s, { ...upgrade(BAY), subactie: true } as Tegelgebruik)!, /al verkocht/, "alleen als hoofdactie");
  assert.deepEqual(f(doe(s, upgrade(BAY))).getapt, [AMARA]);
  s = beantwoord(doe(s, gebruik(CORPS)));
  assert.deepEqual([f(s).getapt, f(s).P, s.bezet[CORPS]], [[AMARA], 4, [HALDEN, ORSINI]]);
  assert.match(reden(s, upgrade(BAY))!, /al verkocht/, "één keer");
  // De Denktank gaat voor, en een open tegel kost Amara niet.
  s = start({ [`${BAY}:upgrade`]: [HALDEN] });
  f(s).abilities = [DENKTANK];
  s = doe(s, upgrade(BAY));
  assert.deepEqual([f(s).getapt, f(s).gebruikt], [[], [DENKTANK]]);
  assert.deepEqual(f(doe(start({}), gebruik(CORPS))).getapt, []);
});

test("Amara kopen helpt niet bij de gratis actie van het Pompstation", () => {
  const s = koop(AMARA, (x) => erbij(x, CORPS));
  s.beurt!.hoofdacties = 1;
  f(s).P = 5;
  s.bezet = { [CORPS]: [HALDEN] };
  assert.equal(antwoord(doe(s, gebruik(POMP)), CORPS).vraag, null);
});
