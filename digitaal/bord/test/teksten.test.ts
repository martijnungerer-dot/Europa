import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij, type Staat, type Zet } from "../../motor/src/index.ts";
import { actienaam, keuzetekst, plekken, potverwachting, techniekdelen, versnellerkopers, voorbijeEvents, zettekst } from "../src/teksten.ts";
import { dobbel, motor } from "./hulp.ts";

const { inhoud } = motor;
/** Een ID uit data/ of uit de motor, dat een speler nooit mag zien. */
const ID = /\b(OK|WK|IN|FA|FB|EV\d|MI|H[D23]|S[23]|KO)-|\b[SVI]\d+\b|undefined|null|\[object|\b(technological-prowess|deep-space-integratie|versnelde-bouw|gerichte-brownout|direct-en-indirect|verkenningsmissie-\d)\b/i;

const ACTIES = ["reparatie", "versnelde-bouw", "gerichte-brownout", "technological-prowess"];

/** Bijna alle tegels gebouwd en families die alles kunnen gebruiken, ook Asiel onder het ijs (IK-06). */
function rijk(s: Staat): void {
  // Drie tegels zijn nog te koop en een deel is ondergelopen, zodat herstellen en bouwen ook kan.
  const alle = [...inhoud.tegels.keys()];
  s.aanbod = alle.slice(0, 3);
  // Wet 11 links geldt al: de vraag om een verdedigingswerk voor 1 P komt anders zelden voor.
  s.wetten.stapel = s.wetten.stapel.filter((id) => id !== "WK-11");
  s.wetten.aangenomen = [{ wet: "WK-11", variant: 0, vanaf: 1 }];
  s.tegels = alle.slice(3).map((id, i) => ({ id, actief: i % 4 !== 1 || id === "IN-de-grote-sluis-l4" }));
  const [a, b, c] = s.beurtvolgorde as [string, string, string];
  s.werkplaatsen = [{ soort: "koeriersdienst", eigenaar: a }, { soort: "vashti-fabriek", eigenaar: b }, { soort: "tinkerwerkplaats", eigenaar: c, tegel: "IN-extractieplatform-l1" }];
  for (const f of Object.values(s.families)) {
    Object.assign(f, { geld: 400, materialen: 60, P: 5, speculatie: 3, invloedskaarten: ["IK-06"], acties: [...ACTIES], abilities: inhoud.facties.map((x) => x.id) });
    Object.assign(f.sporen, { T: 9, D: 7, I: 8 });
  }
}

/** De Tinkerer ligt vooraan op de lijn en iedereen kan hem kopen; in een rijke partij ligt zijn werkplaats er al. */
function metTinkerer(s: Staat): void {
  const kaart = "OK-de-tinkerer";
  const weg = s.lijn[0]!;
  s.ontwikkelstapel = s.ontwikkelstapel.map((k) => (k === kaart ? weg : k));
  s.lijn = [kaart, ...s.lijn.slice(1).map((k) => (k === kaart ? weg : k))];
  for (const f of Object.values(s.families)) f.sporen.T = 3;
}

test("elke zet en elke keuze heeft een eigen, leesbare tekst en een plek op het bord", () => {
  const soorten = new Set<string>();
  const fouten = new Set<string>();
  const vragen = new Set<string>();
  for (let zaad = 1; zaad <= 24; zaad++) {
    const partij = Partij.nieuw(motor, { zaad: `tekst-${zaad}`, families: ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"].slice(0, 3 + (zaad % 3)) });
    if (zaad > 12) rijk(partij.staat);
    if (zaad === 1) metTinkerer(partij.staat);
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
      // Zeldzame zetten eerst, anders hangt het van het toeval af of hun vraag voorkomt.
      const zeldzaam = kan.find(({ zet }) => (zet.soort === "invloedskaart" && zet.kaart === "IK-23" && zet.gebruik === "bord") || (zet.soort === "koop-kaart" && ["OK-de-tinkerer", "OK-consul-baret", "OK-magistraat-corwin", "OK-ploegbaas-mei"].includes(zet.kaart)) || (zet.soort === "missie-rechts" && motor.inhoud.missies.find((m) => m.id === staat.missie.id)!.versnellers[zet.versneller]!.naam === "Talentscout"));
      partij.doe((zeldzaam ?? kan[kies(kan.length)]!).zet);
    }
  }
  assert.deepEqual([...fouten].slice(0, 25), []);
  for (const soort of ["vuist", "pot-bouwt", "snelle-vloot", "tegel-beschermen", "kijk-laag", "laagvolgorde", "herstel-of-materialen", "sluisvloot", "sluisdoel", "andere-tegels", "tegelgebruik", "wet-kiezen", "stem", "vetorecht", "stemuitslag", "werk-plaatsen", "werk-door-wet", "startkaarten", "kaartmoment", "bezoek", "bouwvergunning", "luchtsluis", "inzien", "bordkorting", "gelijke-stand", "talentscout", "basis-ability", "tinkerplek", "kies-herstemming", "wetsstapel"]) assert.ok(vragen.has(soort), `${soort} komt voor`);
  for (const soort of ["laad-fiche", "plaats-werk", "invloedskaart", "schipdeel", "leegpompen"]) assert.ok(soorten.has(soort), `${soort} komt voor`);
  assert.ok(soorten.has("afluisteren"), "Signaalonderschepping komt voor");
  for (const soort of ["koeriersdienst", "speculeer", "gilde-herstel", "versnelde-bouw", "brownout", "prowess"]) assert.ok(soorten.has(soort), soort);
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

test("een invloedskaart die je klaarlegt, neem je met dezelfde zet terug; de knop zegt welke van de twee het is", () => {
  const partij = Partij.nieuw(motor, { zaad: "klaar", families: ["FB-01", "FB-02", "FB-03"] });
  while (partij.staat.vraag) partij.doe({ soort: "antwoord", speler: partij.staat.vraag.speler, keuze: partij.staat.vraag.opties[0]! });
  const { speler } = partij.staat.beurt!;
  partij.staat.families[speler]!.invloedskaarten = ["IK-07"];
  const zet = { soort: "invloedskaart", speler, kaart: "IK-07", gebruik: "bord" } as const;
  assert.equal(zettekst(inhoud, partij.staat, zet), "Leg Vriendenprijs (de kaart met Tweede oogst) klaar voor je volgende actie");
  partij.doe(zet);
  assert.equal(zettekst(inhoud, partij.staat, zet), "Neem Vriendenprijs (de kaart met Tweede oogst) terug in je hand");
  assert.equal(zettekst(inhoud, partij.staat, { ...zet, gebruik: "middel" }), "Lever de kaart Vriendenprijs / Tweede oogst in voor 1 materiaal");
  // Bij de handlimiet kies je een hele kaart.
  assert.equal(keuzetekst(inhoud, partij.staat, "IK-07"), "Vriendenprijs / Tweede oogst");
});

test("de werkplaatsen, de factieacties en de markt hebben een eigen tekst en een plek op het bord", () => {
  const { staat } = Partij.nieuw(motor, { zaad: "nieuw", families: ["FB-01", "FB-02", "FB-03"] });
  const speler = "FB-01";
  const tegel = "IN-scheepswerf-l1";
  const werf: Extract<Zet, { soort: "scheepswerf" }> = { soort: "scheepswerf", speler, vloot: "nieuw", vak: 0, koop: ["2-1"] };
  const verwacht: [Zet, string, string[]][] = [
    [{ soort: "koeriersdienst", speler }, "Koeriersdienst: trek 1 invloedskaart", ["WP-koeriersdienst"]],
    [{ soort: "speculeer", speler, aantal: 1 }, "Marktspeculant: verkoop 1 materiaal aan de pot voor 3 geld", ["pot"]],
    [{ soort: "speculeer", speler, aantal: 2 }, "Marktspeculant: verkoop 2 materialen aan de pot voor 6 geld", ["pot"]],
    [{ soort: "markt", speler }, "Koop 1 materiaal van de pot voor 2 geld, omdat het marktdag is", ["pot"]],
    [{ soort: "gilde-herstel", speler, tegel, bron: "reparatie" }, "Reparatie: herstel Scheepswerf L1 en gebruik hem meteen", [tegel]],
    [{ soort: "gilde-herstel", speler, tegel, bron: "FA-technisch-gilde" }, "Noodreparatie: herstel Scheepswerf L1 en gebruik hem meteen", [tegel]],
    [{ soort: "versnelde-bouw", speler, tegel }, "Versnelde Bouw: koop Scheepswerf L1 en gebruik hem meteen", [tegel]],
    [{ soort: "brownout", speler, tegel }, "Gerichte Brownout: niemand gebruikt Scheepswerf L1 in deze biedfase", [tegel]],
    [{ soort: "prowess", speler, kaart: "OK-de-tinkerer" }, "Technological Prowess: koop De Tinkerer voor 0 geld", ["OK-de-tinkerer"]],
    [{ ...werf, werkplaats: "vashti-fabriek" }, "Vashti Fabriek: 1× 2-1 nieuw, naar nieuwe vloot bij Bergingsveld Adrastea", ["WP-vashti-fabriek"]],
    [{ ...werf, werkplaats: "tinkerwerkplaats" }, "Scheepswerf, in de Tinkerwerkplaats: 1× 2-1 nieuw, naar nieuwe vloot bij Bergingsveld Adrastea", [tegel, "WP-tinkerwerkplaats"]],
    [{ soort: "p-tegel", speler, tegel, werkplaats: "tinkerwerkplaats" }, "Gebruik Scheepswerf L1 in de Tinkerwerkplaats", [tegel, "WP-tinkerwerkplaats"]],
  ];
  staat.vloten = [{ id: "V1", eigenaar: speler, vak: 4, tot: null, extra: false, schepen: [{ id: "S1", aanval: 2, verdediging: 1, schade: 0, fiche: null, drone: false }] }];
  staat.grid[4]!.kaart = "HD-05";
  staat.grid[9]!.kaart = "H2-01";
  verwacht.push(
    [{ soort: "activeer", speler, vak: 9 }, "Kies nog een bonus op Ruwe Kern Ananke", ["vak:9"]],
    [{ soort: "handel", speler, vak: 4, met: "FB-02", geef: { geld: 2, materialen: 1 }, krijg: { materialen: 3 } }, "Stel Huis Halden op Ankerplaats Sinope een ruil voor: 2 geld en 1 materiaal voor 3 materialen", ["vak:4"]],
    [{ soort: "handel", speler, vak: 4, met: "FB-02", geef: { schip: "S1" }, krijg: { schip: "S1" } }, "Stel Huis Halden op Ankerplaats Sinope een ruil voor: schip 1 (2-1) van vloot 1 voor schip 1 (2-1) van vloot 1", ["vak:4"]],
    [{ soort: "herstructurering", speler, tegel: "IN-academie-l3", naar: 2 }, "Herstructurering: verplaats Academie L3 naar level 2", ["IN-academie-l3"]],
    [{ soort: "antwoord", speler, keuze: { metGeld: 2 } }, "6 geld als 2 invloed", ["beurt"]],
    [{ soort: "antwoord", speler, keuze: { metGeld: 0 } }, "Niets met geld", ["beurt"]],
    [{ soort: "handel", speler, vak: 4, met: "FB-02", geef: { invloedskaart: "IK-07" }, krijg: {} }, "Stel Huis Halden op Ankerplaats Sinope een ruil voor: Vriendenprijs / Tweede oogst voor een invloedskaart die de ander kiest", ["vak:4"]],
  );
  for (const [zet, tekst, plek] of verwacht) assert.deepEqual([zettekst(inhoud, staat, zet), plekken(inhoud, zet)], [tekst, plek]);
  assert.equal(keuzetekst(inhoud, staat, "akkoord"), "Akkoord");
  assert.equal(keuzetekst(inhoud, staat, "familiebord"), "Ja, gebruik je familiebord");
  assert.deepEqual(["reparatie", "corporatiekaart", "verkenningsmissie-2"].map(actienaam), ["Reparatie", "een Corporatiekaart plaatsen", "Verkenningsmissie (2)"]);
});

test("een beloning heet naar de factie waarvan je haar kiest", () => {
  const { staat } = Partij.nieuw(motor, { zaad: "beloning", families: ["FB-01", "FB-02", "FB-03"] });
  const tekst = (factie: string, keuze: string) => keuzetekst(inhoud, { ...staat, vraag: { soort: "coalitie", speler: "FB-01", tekst: "", opties: [keuze], factie } }, keuze);
  assert.deepEqual(["FA-corporatie", "FA-denktank", "FA-prospecteerders", "FA-technisch-gilde"].map((id) => tekst(id, "direct")), [
    "4 geld en 2 invloed", "1 technologie- en 1 invloedontwikkeling", "2 geld en 2 materialen", "1 technologie- en 1 invloedontwikkeling en 1 invloedskaart",
  ]);
  assert.equal(tekst("FA-prospecteerders", "actie"), "Verkenningsmissie (2)");
});

test("de wet op de tijdlijn en haar stemming zijn leesbaar", () => {
  const { staat } = Partij.nieuw(motor, { zaad: "wet", families: ["FB-01", "FB-02", "FB-03"] });
  const stand = { ...staat, wetten: { ...staat.wetten, stemming: { wet: "WK-02", door: "FB-01", herstemming: false } } };
  assert.match(keuzetekst(inhoud, stand, { variant: 2 }), /^Deregulering van de bouw: /);
  assert.equal(zettekst(inhoud, staat, { soort: "herstemming", speler: "FB-05", wet: "WK-02" }), "Laat de tafel opnieuw stemmen over Handvest voor infrastructuur, met je familiebord");
  assert.deepEqual(voorbijeEvents(inhoud, [{ soort: "wet", tekst: "De tafel stemt over Handvest voor infrastructuur" }, { soort: "wet", tekst: "De tafel stemt opnieuw over Het kennisstatuut" }]), ["WK-02"]);
});

test("op de missiekaart liggen de fiches van wie een versneller kocht", () => {
  const partij = Partij.nieuw(motor, { zaad: "versnellers", families: ["FB-01", "FB-02", "FB-03"] });
  const kies = dobbel(11);
  const gekocht: string[][] = [[], []];
  let missie = partij.staat.missie.id;
  for (let i = 0; i < 600 && partij.staat.fase !== "einde"; i++) {
    const kan = motor.zetten(partij.staat).filter((z) => !z.reden);
    const rechts = kan.find((z) => z.zet.soort === "missie-rechts");
    const { zet } = rechts ?? kan[kies(kan.length)]!;
    partij.doe(zet);
    if (partij.staat.missie.id !== missie) [missie, gekocht[0], gekocht[1]] = [partij.staat.missie.id, [], []];
    else if (zet.soort === "missie-rechts") gekocht[zet.versneller]!.push(zet.speler);
    assert.deepEqual(versnellerkopers(partij.logboek, inhoud.missies.find((m) => m.id === missie)!.versnellers), gekocht);
  }
  assert.ok(partij.logboek.some((g) => / geld voor /.test(g.tekst)), "er is een versneller gekocht");
});

test("§13 de pot toont het tekort dat eraan komt, en dat is het tekort waarmee de motor rekent", () => {
  let vergeleken = 0;
  for (let zaad = 1; zaad <= 4; zaad++) {
    const partij = Partij.nieuw(motor, { zaad: `tekort-${zaad}`, families: ["FB-01", "FB-02", "FB-03", "FB-04"] });
    const kies = dobbel(zaad);
    while (partij.staat.fase !== "einde") {
      const { staat } = partij;
      const kan = motor.zetten(staat).filter((z) => !z.reden);
      const begin = partij.logboek.length;
      partij.doe(kan[kies(kan.length)]!.zet);
      // Alleen als er tussen deze stand en het onderhoud niets anders aan de pot verandert.
      const nieuw = partij.logboek.slice(begin);
      const nood = nieuw.findIndex((g) => g.soort === "noodprotocol");
      if (nood < 0 || staat.tijdlijn.length > 0 || nieuw.slice(0, nood).some((g) => /pot|onderhoud/i.test(g.tekst))) continue;
      assert.equal(-potverwachting(inhoud, staat).over, Number(/(\d+) geld tekort/.exec(nieuw[nood]!.tekst)![1]));
      vergeleken++;
    }
  }
  assert.ok(vergeleken > 0, "minstens één tekort vergeleken");
});

test("een upgrade, fiche of enginekaart toont zijn eigen naam, niet die van de tegel", () => {
  assert.deepEqual(techniekdelen("Railgun-sloten +1 aanval voor elk van je vloten"), ["Railgun-sloten", "+1 aanval voor elk van je vloten"]);
  for (const { id, tekst, soort } of inhoud.techniek.values()) {
    const [naam, effect] = techniekdelen(tekst);
    if (id !== "verdedigingswerk") assert.ok(effect !== "" && naam.length < 30, `${soort}: ${tekst}`);
  }
});
