import assert from "node:assert/strict";
import { test } from "node:test";
import { Tafel } from "../src/tafel.ts";
import { prijsOpPositie } from "../src/biedfase.ts";
import { effectVan } from "../src/invloedskaarten.ts";
import type { Keuze, Munt, Speelkeuze, Staat, Zet } from "../src/staat.ts";
import { antwoord, begin, doe, ga, HALDEN, inhoud, leg, motor, naarStatusfase, ORSINI, pas, reden, SARRA, sporen, vak, van, vloot } from "./hulp.ts";
import { f, legKaart, tafel } from "./personagehulp.ts";

const ID = (naam: string) => `IE-${naam}`;
/** Een kaart waar dit effect op staat, met waarvoor je hem dan gebruikt. */
function kaartMet(naam: string): { kaart: string; gebruik: "bord" | "grid" } {
  const { plek } = inhoud.invloedseffecten.get(ID(naam))!;
  return { kaart: [...inhoud.invloedskaarten.values()].find((k) => k[plek] === ID(naam))!.id, gebruik: plek };
}
function geef(s: Staat, naam: string, speler: string = ORSINI): Staat {
  const { gebruik } = kaartMet(naam);
  const kaart = [...s.invloedstapel].sort().find((k) => inhoud.invloedskaarten.get(k)![gebruik] === ID(naam) && !f(s, speler).invloedskaarten.includes(k))!;
  s.invloedstapel.splice(s.invloedstapel.indexOf(kaart), 1);
  f(s, speler).invloedskaarten.push(kaart);
  return s;
}
const speel = (naam: string, keuze?: string, speler: string = ORSINI): Zet => ({ soort: "invloedskaart", speler, ...kaartMet(naam), ...(keuze && { keuze }) });
const metTegel = (s: Staat, id: string): Staat => {
  s.aanbod = s.aanbod.filter((t) => t !== id);
  if (!s.tegels.some((t) => t.id === id)) s.tegels.push({ id, actief: true });
  return s;
};
const koop = (techniek: string): Zet => ({ soort: "koop-techniek", speler: ORSINI, techniek, schip: null, subactie: false });
const UPGRADE = "IN-engineering-bay-l1:upgrade";
/** De keuzes op een kaartmoment waarmee deze familie dit effect speelt. */
const keuzes = (s: Staat, naam: string) => s.vraag!.opties.filter((o): o is Speelkeuze => typeof o === "object" && "speelt" in o && o.effect === ID(naam));
/** De laatste beurt van ronde 5, zonder events en met een verval dat niets doet. */
function eindeBiedfase(vooraf: (s: Staat) => void): Staat {
  let s = begin();
  s.ronde = 5;
  s.stappen = s.stappen.filter((x) => x.doe !== "ronde").concat({ doe: "statusfase" });
  s.tijdlijn = [];
  legKaart(s, 6, "OK-smokkelaarsloods");
  s.pot = 80;
  vooraf(s);
  s = naarStatusfase(s);
  return s;
}
/** Beantwoordt alles met passen of de eerste optie, tot de vraag van deze soort. */
function tot(s: Staat, soort: string, moment?: string): Staat {
  for (let i = 0; s.vraag && i < 300; i++) {
    const stap = s.stappen[0]!;
    if (s.vraag.soort === soort && (!moment || (stap.doe === "kaartmoment" && stap.moment === moment))) return s;
    s = antwoord(s, s.vraag.opties.includes("pas") ? "pas" : s.vraag.opties[0]!);
  }
  return s;
}
const bied = (s: Staat, speler: string, factie: string, munt: Munt) => void f(s, speler).biedingen.push({ factie: `FA-${factie}`, munt });

test("de motor kent de tekst en de voorwaarde van alle 35 effecten", () => {
  const t = new Tafel(tafel(), inhoud);
  assert.deepEqual([...inhoud.invloedseffecten.keys()].filter((id) => !effectVan(t, id)), []);
});

test("een effect van een ander moment kun je niet in je beurt spelen; de reden noemt het moment", () => {
  assert.match(reden(geef(tafel(), "koud-geschut"), speel("koud-geschut"))!, /begin van een ronde/);
});

test("klaarleggen: de kaart blijft in je hand tot de actie, terugnemen kan, en een ander ziet hem niet", () => {
  let s = geef(tafel(), "vriendenprijs");
  s = doe(s, speel("vriendenprijs"));
  assert.deepEqual([f(s).invloedskaarten.length, s.beurt!.klaar.length, s.invloedsafleg.length], [1, 1, 0]);
  assert.deepEqual([motor.zicht(s, HALDEN).beurt!.klaar, motor.zicht(s, ORSINI).beurt!.klaar.length], [[], 1]);
  assert.match(reden(s, { soort: "invloedskaart", speler: ORSINI, kaart: kaartMet("vriendenprijs").kaart, gebruik: "middel" })!, /ligt al klaar/);
  assert.equal(doe(s, speel("vriendenprijs")).beurt!.klaar.length, 0);
  const later = pas(s).staat;
  assert.deepEqual([f(later).invloedskaarten.length, later.beurt!.klaar], [1, []]);
});

test("Vriendenprijs en Doorbraak: korting op een upgrade, in de volgorde waarin je ze neerlegt", () => {
  const L2 = "IN-schildfaciliteit-l2:upgrade";
  const met = (...namen: string[]) => {
    let s = metTegel(tafel(), "IN-schildfaciliteit-l2");
    f(s).sporen.T = 6;
    for (const naam of namen) s = doe(geef(s, naam), speel(naam));
    const na = doe(s, koop(L2));
    return { betaald: f(s).geld - f(na).geld, P: f(s).P - f(na).P, over: f(na).invloedskaarten.length, afgelegd: na.invloedsafleg.length };
  };
  assert.deepEqual(met(), { betaald: 7, P: 1, over: 0, afgelegd: 0 });
  assert.deepEqual(met("vriendenprijs"), { betaald: 3, P: 1, over: 0, afgelegd: 1 });
  assert.deepEqual(met("doorbraak"), { betaald: 4, P: 1, over: 0, afgelegd: 1 });
  assert.equal(met("doorbraak", "vriendenprijs").betaald, 2);
  assert.equal(met("vriendenprijs", "doorbraak").betaald, 2);
  assert.match(reden(geef(tafel(), "doorbraak"), speel("doorbraak"))!, /T ≥ 6/);
  const dubbel = geef(doe(geef(tafel(), "vriendenprijs"), speel("vriendenprijs")), "vriendenprijs");
  assert.match(reden(dubbel, { soort: "invloedskaart", speler: ORSINI, kaart: f(dubbel).invloedskaarten[1]!, gebruik: "bord" })!, /maar één keer/);
});

test("Doorbraak werkt niet op een technologiefiche en blijft dan in je hand", () => {
  let s = geef(tafel(), "doorbraak");
  f(s).sporen.T = 6;
  s = doe(s, speel("doorbraak"), koop("IN-engineering-bay-l1:fiche"));
  assert.deepEqual([50 - f(s).geld, s.beurt!.klaar.length], [inhoud.techniek.get("IN-engineering-bay-l1:fiche")!.prijs, 1]);
});

test("Doorgestreepte rekening: afkopen kost 4 minder met een minimum van 2, dat naar de pot gaat", () => {
  const s = geef(tafel(), "doorgestreepte-rekening");
  const na = doe(s, speel("doorgestreepte-rekening"), { soort: "koop-af", speler: ORSINI, kaart: s.lijn[5]! });
  assert.deepEqual([f(s).geld - f(na).geld, na.pot - s.pot, f(na).invloedskaarten], [2, 2, []]);
});

test("Dubbele bijdrage vult twee vakjes links met één hoofdactie; Publieke garantie schuift de barometer 4 extra", () => {
  const s = geef(geef(tafel(), "dubbele-bijdrage"), "publieke-garantie");
  assert.match(reden(s, speel("dubbele-bijdrage"))!, /Magnaat/);
  f(s).sporen.G = 6;
  f(s).geld = 200;
  const t = new Tafel(s, inhoud);
  const missie = inhoud.missies.find((m) => m.id === s.missie.id)!;
  const kost = prijsOpPositie(t, 0) + prijsOpPositie(t, 1);
  const na = doe(s, speel("dubbele-bijdrage"), speel("publieke-garantie"), { soort: "missie-links", speler: ORSINI });
  assert.deepEqual([na.missie.links, 200 - f(na).geld, na.missie.barometer, na.beurt!.hoofdacties], [[ORSINI, ORSINI], kost, kost + 4, 0]);
  assert.equal(f(na).legitimiteit - f(s).legitimiteit, 2 * missie.legitimiteit);
  const vol = structuredClone(s);
  vol.missie.links = [HALDEN, SARRA];
  assert.match(reden(doe(vol, speel("dubbele-bijdrage")), { soort: "missie-links", speler: ORSINI })!, /twee lege vakjes/);
});

test("Extra zitting: 2 legitimiteit voor een hoofdactie, met een Politicus van 6 geld in huis", () => {
  const s = geef(tafel(), "extra-zitting");
  f(s).legitimiteit = 2;
  f(s).kaarten = ["OK-propagandist-ilva"];
  assert.match(reden(s, speel("extra-zitting"))!, /Politicus/);
  f(s).kaarten = ["OK-senator-voran"];
  const na = doe(s, speel("extra-zitting"));
  assert.deepEqual([f(na).legitimiteit, na.beurt!.hoofdacties], [0, 2]);
});

test("Nog een keer: dezelfde tegel meteen opnieuw, met een Ingenieur in huis; daarna niet nog eens", () => {
  let s = metTegel(geef(tafel(), "nog-een-keer"), "IN-diplomatiek-kantoor-l1");
  f(s).kaarten = ["OK-werktuigkundige"];
  f(s).invloed = 6;
  assert.match(reden(s, speel("nog-een-keer"))!, /meteen na je hoofdactie/);
  s = doe(s, { soort: "p-tegel", speler: ORSINI, tegel: "IN-diplomatiek-kantoor-l1" }, speel("nog-een-keer"));
  if (s.vraag) s = antwoord(s, s.vraag.opties[0]!);
  assert.deepEqual([f(s).invloed, f(s).invloedskaarten.length, s.beurt!.hoofdacties, s.beurt!.laatsteTegel], [2, 4, 0, null]);
});

test("Geleende pas: één keer de ability van de Denktank of de Prospecteerders", () => {
  const s = geef(tafel(), "geleende-pas");
  s.bezet[UPGRADE] = [HALDEN];
  assert.match(reden(s, koop(UPGRADE))!, /al verkocht/);
  const denktank = doe(s, speel("geleende-pas", "FA-denktank"), koop(UPGRADE));
  assert.deepEqual([f(denktank).techniek, f(denktank).invloedskaarten, f(denktank).gebruikt], [[UPGRADE], [], []]);
  const snel = doe(s, speel("geleende-pas", "FA-prospecteerders"), { soort: "snelheid", speler: ORSINI, bron: "FA-prospecteerders" });
  assert.deepEqual([snel.beurt!.snelheid, f(snel).invloedskaarten], [1, []]);
  assert.match(reden(s, speel("geleende-pas", "FA-kolonistenraad"))!, /keuze/);
});

test("Afluisteren: alle gesloten biedingen op één factie, alleen voor jou", () => {
  const s = geef(tafel(), "afluisteren");
  assert.match(reden(s, speel("afluisteren"))!, /geen gesloten bod/);
  bied(s, HALDEN, "denktank", 3);
  bied(s, SARRA, "denktank", 5);
  const na = antwoord(doe(s, speel("afluisteren")), "FA-denktank");
  assert.deepEqual(f(na).ingezien, [{ factie: "FA-denktank", biedingen: [{ familie: HALDEN, munten: [3] }, { familie: SARRA, munten: [5] }] }]);
  assert.deepEqual(motor.zicht(na, HALDEN).families[ORSINI]!.ingezien, []);
});

test("Bouwvergunning: een tegel in de biedfase, boven op je maximum en pas volgende generatie onderhoud", () => {
  const s = geef(tafel(), "bouwvergunning");
  const vraag = doe(s, speel("bouwvergunning"));
  const tegel = vraag.vraag!.opties[0] as string;
  const na = antwoord(vraag, tegel);
  assert.deepEqual(na.tegels.at(-1), { id: tegel, actief: true, nieuw: true, koper: ORSINI });
  assert.equal(f(na).extraAanschaf, 0);
  assert.equal(f(s).geld - f(na).geld, inhoud.tegels.get(tegel)!.aanschafGeld);
  f(s).extraAanschaf = -2;
  assert.equal(reden(s, speel("bouwvergunning")), null);
});

test("Noodherstel: 2 geld aan de pot en een tegel van elk level komt terug", () => {
  const s = metTegel(geef(tafel(), "noodherstel"), "IN-academie-l3");
  assert.match(reden(s, speel("noodherstel"))!, /geen ondergelopen/);
  s.tegels.find((t) => t.id === "IN-academie-l3")!.actief = false;
  const na = doe(s, speel("noodherstel"));
  assert.deepEqual([f(s).geld - f(na).geld, na.pot - s.pot, na.tegels.every((t) => t.actief)], [2, 2, true]);
});

test("Onder vier ogen: reserveren met 1 geld korting", () => {
  let s = geef(tafel(), "onder-vier-ogen");
  legKaart(s, 6, "OK-bergingskapitein");
  s = antwoord(doe(s, speel("onder-vier-ogen")), "OK-bergingskapitein");
  assert.deepEqual([f(s).reserveringen, s.lijn.length], [["OK-bergingskapitein"], 6]);
  const na = doe(s, { soort: "koop-kaart", speler: ORSINI, kaart: "OK-bergingskapitein", betaal: "geld" });
  assert.equal(f(s).geld - f(na).geld, 5);
});

test("Ongeluk in de luchtsluis: 3 geld aan de pot, het personage gaat zonder verval weg", () => {
  const s = geef(tafel(), "ongeluk-in-de-luchtsluis");
  const kaart = s.lijn[5]!;
  const na = antwoord(doe(s, speel("ongeluk-in-de-luchtsluis")), kaart);
  assert.deepEqual([f(s).geld - f(na).geld, na.pot - s.pot, na.aflegstapel, na.lijn.length], [3, 3, [kaart], 6]);
});

test("Extra vlucht: eerst de kaart, dan houd je je gewone gridactie over; niet bij een zonnevlam", () => {
  let s = geef(tafel(), "extra-vlucht");
  assert.match(reden(s, speel("extra-vlucht"))!, /geen vloot/);
  const id = vloot(s, ORSINI, 0, "2-1");
  assert.match(reden({ ...s, zonnevlam: "nu" }, speel("extra-vlucht"))!, /Zonnevlam/);
  s = ga(doe(s, speel("extra-vlucht")), id, vak(1, 2));
  assert.deepEqual([s.beurt!.gridacties, f(s).invloedskaarten], [1, []]);
  s = ga(s, id, vak(1, 3));
  assert.equal(s.beurt!.gridacties, 0);
});

test("Naverbrander: +1 snelheid voor één beweging", () => {
  const s = geef(tafel(), "naverbrander");
  sporen(s, ORSINI, 6, 6);
  leg(s, vak(2, 2), "H2-02");
  leg(s, vak(3, 2), "H2-06");
  const id = vloot(s, ORSINI, vak(1, 2), "2-1");
  assert.match(reden(s, { soort: "beweeg", speler: ORSINI, vloot: id, doel: vak(3, 2) })!, /1 stap/);
  const na = ga(doe(s, speel("naverbrander")), id, vak(3, 2));
  assert.deepEqual([van(na, id)!.vak, f(na).invloedskaarten], [vak(3, 2), []]);
});

test("Smokkelroute: door een blokkade, of over een verbinding die er niet is", () => {
  const s = geef(tafel(), "smokkelroute");
  sporen(s, ORSINI, 6, 6);
  // Ertsader Harpalyke heeft geen verbinding naar het zuiden.
  leg(s, vak(2, 2), "H2-12");
  const id = vloot(s, ORSINI, vak(1, 2), "2-1");
  assert.ok(reden(s, { soort: "beweeg", speler: ORSINI, vloot: id, doel: vak(2, 2) }));
  assert.ok(reden(doe(s, speel("smokkelroute", "blokkade")), { soort: "beweeg", speler: ORSINI, vloot: id, doel: vak(2, 2) }));
  assert.equal(van(ga(doe(s, speel("smokkelroute", "verbinding")), id, vak(2, 2)), id)!.vak, vak(2, 2));
  const dicht = geef(tafel(), "smokkelroute");
  sporen(dicht, ORSINI, 6, 6);
  dicht.snelheid = 1;
  for (const [rij, kaart] of [[2, "H2-02"], [3, "H2-06"]] as const) for (const kolom of [1, 2, 3]) if (kolom === 2) leg(dicht, vak(rij, kolom), kaart);
  for (const kolom of [1, 2, 3]) vloot(dicht, HALDEN, vak(2, kolom), "1-2");
  const zij = vloot(dicht, ORSINI, vak(1, 2), "2-1");
  assert.ok(reden(dicht, { soort: "beweeg", speler: ORSINI, vloot: zij, doel: vak(3, 2) }));
  assert.equal(van(ga(doe(dicht, speel("smokkelroute", "blokkade")), zij, vak(3, 2)), zij)!.vak, vak(3, 2));
});

test("Nieuwe Grens: 1 van 2 kaarten op een leeg vakje; twee non-kaarten is pech, zonder effect", () => {
  const s = geef(tafel(), "nieuwe-grens");
  sporen(s, ORSINI, 1, 1);
  assert.match(reden(s, speel("nieuwe-grens"))!, /Reach/);
  sporen(s, ORSINI, 3, 2);
  const deck = (...eerst: string[]) => ({ ...s, laagdecks: { ...s.laagdecks, "2": [...eerst, ...s.laagdecks["2"].filter((k) => !eerst.includes(k))] } });
  let na = doe(deck("N2-01", "H2-02"), speel("nieuwe-grens"));
  assert.deepEqual([na.vraag!.soort, na.vraag!.opties.length, na.laagdecks["2"].at(-1)], ["plaats-hemel", 6, "N2-01"]);
  na = antwoord(na, { vak: vak(3, 1) });
  assert.deepEqual([na.grid[vak(3, 1)]!.kaart, na.lijn, na.vloten], ["H2-02", s.lijn, []]);
  const pech = doe(deck("N2-01", "N2-02"), speel("nieuwe-grens"));
  assert.deepEqual([pech.vraag, pech.laagdecks["2"].slice(-2), pech.lijn], [null, ["N2-01", "N2-02"], s.lijn]);
});

test("Reserveschip: in een eigen vloot met plaats in de Dokring of een Safe Haven, of als nieuwe vloot", () => {
  const s = geef(tafel(), "reserveschip");
  leg(s, vak(2, 2), "S2-01");
  leg(s, vak(2, 1), "H2-02");
  const haven = vloot(s, ORSINI, vak(2, 2), "2-1");
  assert.deepEqual(doe(s, speel("reserveschip")).vraag!.opties, ["2-1", "1-2"].map((schip) => ({ schip, vloot: haven, vak: vak(2, 2) })));
  van(s, haven)!.vak = vak(2, 1);
  assert.match(reden(s, speel("reserveschip"))!, /geen vloot met plaats/);
  s.vloten = [];
  const na = antwoord(doe(s, speel("reserveschip")), { schip: "1-2", vloot: "nieuw", vak: vak(1, 3) });
  assert.deepEqual([na.vloten[0]!.vak, na.vloten[0]!.schepen.length], [vak(1, 3), 1]);
});

test("Tweede oogst: de VP van een hemellichaam dat je bezet houdt, met een vloot in laag 3", () => {
  const s = geef(tafel(), "tweede-oogst");
  leg(s, vak(2, 1), "H2-02");
  leg(s, vak(4, 1), "H3-01");
  s.grid[vak(2, 1)]!.bezetter = ORSINI;
  assert.match(reden(s, speel("tweede-oogst"))!, /laag 3/);
  vloot(s, ORSINI, vak(4, 1), "2-1");
  assert.equal(f(doe(s, speel("tweede-oogst"))).vp - f(s).vp, 1);
});

test("Verdedigingsplatform: een verdedigingswerk op een schip zonder tech, zonder Railgun-sloten", () => {
  const s = geef(tafel(), "verdedigingsplatform");
  leg(s, vak(2, 1), "H2-02");
  const id = vloot(s, ORSINI, vak(2, 1), "2-1");
  assert.match(reden(s, speel("verdedigingsplatform"))!, /geen schip/);
  van(s, id)!.vak = 0;
  assert.equal(van(doe(s, speel("verdedigingsplatform")), id)!.schepen[0]!.fiche, "verdedigingswerk");
});

test("Het laatste woord: wisselen met wie naast je staat", () => {
  let s = geef(eindeBiedfase(() => {}), "het-laatste-woord", HALDEN);
  s = tot(s, "kaartmoment", "beurtvolgorde");
  assert.deepEqual([s.vraag!.speler, s.vraag!.geheim], [HALDEN, true]);
  const oud = [...s.beurtvolgorde];
  const plek = oud.indexOf(HALDEN);
  const keuze = keuzes(s, "het-laatste-woord")[0]!;
  const naar = plek + (keuze.doel === "naar voren" ? -1 : 1);
  const na = antwoord(s, keuze);
  assert.deepEqual([na.beurtvolgorde[naar], na.beurtvolgorde[plek], na.beurt!.speler], [HALDEN, oud[naar], na.beurtvolgorde[0]]);
});

test("Stoelendans: het personage van plek 5 valt in plaats van dat op plek 6", () => {
  let s = geef(tafel(), "stoelendans", SARRA);
  while (s.beurt && s.beurt.speler !== SARRA) s = pas(s).staat;
  legKaart(s, 6, "OK-smokkelaarsloods");
  legKaart(s, 5, "OK-bergingskapitein");
  s = pas(s).staat;
  s = antwoord(s, keuzes(s, "stoelendans")[0]!);
  assert.ok(s.lijn.includes("OK-smokkelaarsloods") && !s.lijn.includes("OK-bergingskapitein"));
});

test("Onderonsje: je wint elke gelijke stand; hebben twee families het, dan beslist invloed tussen hen", () => {
  const start = eindeBiedfase((x) => {
    for (const id of [ORSINI, HALDEN, SARRA]) bied(x, id, "corporatie", 3);
    Object.assign(f(x, HALDEN), { invloed: 9 });
    Object.assign(f(x, SARRA), { invloed: 5 });
    geef(x, "onderonsje");
    geef(x, "onderonsje", SARRA);
  });
  let s = tot(start, "kaartmoment", "onthuld");
  assert.equal(s.vraag!.speler, ORSINI);
  s = antwoord(s, keuzes(s, "onderonsje")[0]!);
  assert.deepEqual(tot(s, "wet").rangorde["FA-corporatie"]?.[0], ORSINI);
  assert.equal(s.vraag!.speler, SARRA);
  const beide = antwoord(s, keuzes(s, "onderonsje")[0]!);
  assert.deepEqual(tot(beide, "wet").rangorde["FA-corporatie"], [SARRA, ORSINI, HALDEN]);
});

const gilde = (x: Staat) => {
  bied(x, HALDEN, "technisch-gilde", 5);
  bied(x, SARRA, "technisch-gilde", 3);
  bied(x, ORSINI, "technisch-gilde", 1);
};
test("Achterkamertje: je stijgt altijd precies 1 plaats, ook naar een lege plaats of die van Livia", () => {
  const speel = (vooraf: (x: Staat) => void) => {
    const s = tot(eindeBiedfase((x) => {
      bied(x, HALDEN, "corporatie", 5);
      bied(x, ORSINI, "corporatie", 1);
      f(x).invloed = 2;
      vooraf(x);
      geef(x, "achterkamertje");
    }), "kaartmoment", "rangorde");
    return antwoord(s, keuzes(s, "achterkamertje")[0]!).rangorde["FA-corporatie"];
  };
  // Met een bod van 1 staat Orsini 3e en is de 2e plaats leeg.
  assert.deepEqual(speel(() => {}), [HALDEN, ORSINI, null]);
  // Livia biedt 6 en staat 1e; Orsini wordt 1e, niet hoger dan nodig.
  const metLivia = speel((x) => {
    f(x, HALDEN).biedingen = [];
    f(x).biedingen = [{ factie: "FA-corporatie", munt: 3 }];
    x.opBord = [{ kaart: "OK-livia-castellane", plek: "FA-corporatie", blokjes: [], generatie: 1, ronde: 1 }];
  });
  assert.deepEqual(metLivia, [ORSINI, null, null]);
});

test("Achterkamertje met de Corporatie: je mag de 2 invloed ook met geld betalen", () => {
  const s = tot(eindeBiedfase((x) => {
    gilde(x);
    Object.assign(f(x), { invloed: 1, geld: 20, abilities: ["FA-corporatie"] });
    geef(x, "achterkamertje");
  }), "kaartmoment", "rangorde");
  const vraag = antwoord(s, keuzes(s, "achterkamertje")[0]!);
  assert.deepEqual([vraag.vraag!.soort, vraag.vraag!.opties], ["corporatie", [{ metGeld: 0 }, { metGeld: 1 }]]);
  const na = antwoord(vraag, { metGeld: 1 });
  assert.deepEqual([f(s).geld - f(na).geld, f(s).invloed - f(na).invloed], [6, 0]);
});

test("Achterkamertje: voor 2 invloed wissel je met de familie direct boven je", () => {
  const s = tot(eindeBiedfase((x) => {
    gilde(x);
    f(x).invloed = 2;
    geef(x, "achterkamertje");
  }), "kaartmoment", "rangorde");
  const na = antwoord(s, keuzes(s, "achterkamertje")[0]!);
  assert.deepEqual([na.rangorde["FA-technisch-gilde"], na.gildevolgorde, f(na).invloed < 2], [[HALDEN, ORSINI, SARRA], [HALDEN, ORSINI, SARRA], true]);
});

test("Voldongen feit: met een Diplomaat en top 3 bij 3 facties word je 1e; de anderen zakken", () => {
  const maak = (kaarten: string[]) => tot(eindeBiedfase((x) => {
    gilde(x);
    bied(x, ORSINI, "denktank", 1);
    bied(x, ORSINI, "corporatie", 1);
    f(x).kaarten = kaarten;
    x.ontwikkelstapel = x.ontwikkelstapel.filter((k) => !kaarten.includes(k));
    geef(x, "voldongen-feit");
  }), "kaartmoment", "rangorde");
  assert.equal(maak([]).vraag?.soort === "kaartmoment", false);
  const s = maak(["OK-ceremoniemeester"]);
  assert.deepEqual(keuzes(s, "voldongen-feit").map((k) => k.doel), ["FA-technisch-gilde"]);
  assert.deepEqual(antwoord(s, keuzes(s, "voldongen-feit")[0]!).rangorde["FA-technisch-gilde"], [ORSINI, HALDEN, SARRA]);
});

test("Noodpomp: een aangewezen tegel is gratis beschermd, en er komt geen andere voor in de plaats", () => {
  const maak = () => tot(eindeBiedfase((x) => {
    x.pot = 0;
    metTegel(metTegel(metTegel(x, "IN-academie-l3"), "IN-kelpkoepel-l3"), "IN-inlichtingendienst-l2");
    geef(x, "noodpomp", HALDEN);
  }), "kaartmoment", "aangewezen");
  const s = maak();
  assert.equal(s.vraag!.speler, HALDEN);
  const opties = keuzes(s, "noodpomp");
  const na = antwoord(s, opties[0]!);
  const beschermen = na.stappen.find((x) => x.doe === "beschermen") as { aangewezen: string[] };
  assert.deepEqual([beschermen.aangewezen, f(na, HALDEN).geld], [opties.slice(1).map((o) => o.doel), f(s, HALDEN).geld]);
});

test("Motie van orde: jouw variant krijgt 2 stemkracht extra", () => {
  const start = eindeBiedfase((x) => {
    x.tijdlijn = [{ kaart: "EV1-02", plaatser: null }, { kaart: "WK-06", plaatser: ORSINI }];
    geef(x, "motie-van-orde", SARRA);
  });
  let s = tot(start, "stem");
  while (s.vraag!.soort === "stem") s = antwoord(s, s.vraag!.opties.find((o) => typeof o === "object" && "variant" in o && o.variant === (s.vraag!.speler === SARRA ? 2 : 0)) ?? s.vraag!.opties[0]!);
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["kaartmoment", SARRA]);
  const uitslag = (keuze: Keuze) => {
    const { gebeurtenissen } = motor.doe(s, { soort: "antwoord", speler: SARRA, keuze });
    return gebeurtenissen.find((g) => g.tekst.startsWith("Stemkracht"))!.tekst.match(/-?\d+(?=,|$)/g)!.map(Number);
  };
  const [zonder, met] = [uitslag("pas"), uitslag(keuzes(s, "motie-van-orde")[0]!)];
  assert.deepEqual(met, [zonder[0], zonder[1], zonder[2]! + 2]);
});

test("Motie van orde en Juridisch Vetorecht: één voor één in beurtvolgorde, tot iedereen past", () => {
  const start = eindeBiedfase((x) => {
    x.tijdlijn = [{ kaart: "EV1-02", plaatser: null }, { kaart: "WK-06", plaatser: ORSINI }];
    f(x, HALDEN).techniek.push("IN-hooggerechtshof-l3:engine");
    geef(x, "motie-van-orde", SARRA);
  });
  let s = tot(start, "stem");
  while (s.vraag!.soort === "stem") s = antwoord(s, s.vraag!.opties[0]!);
  assert.deepEqual([s.vraag!.speler, s.vraag!.opties], [HALDEN, ["pas", "Juridisch Vetorecht"]]);
  s = antwoord(s, "pas");
  assert.equal(s.vraag!.speler, SARRA);
  const motie = antwoord(s, keuzes(s, "motie-van-orde")[0]!);
  assert.deepEqual([motie.vraag!.speler, motie.vraag!.opties], [HALDEN, ["pas", "Juridisch Vetorecht"]], "na de kaart mag Halden alsnog");
});

/** Orsini valt Halden aan op rij 3, midden; `gevecht` legt vloten en kaarten neer. */
function slag(aanvaller: string[], verdediger: string[], vooraf: (s: Staat) => void = () => {}): Staat {
  const s = tafel();
  for (const id of [ORSINI, HALDEN]) sporen(s, id, 6, 6);
  leg(s, vak(2, 2), "H2-02");
  leg(s, vak(3, 2), "H2-06");
  const zij = vloot(s, ORSINI, vak(2, 2), ...aanvaller);
  vloot(s, HALDEN, vak(3, 2), ...verdediger);
  vooraf(s);
  return ga(s, zij, vak(3, 2));
}

test("gevecht: om en om, de aanvaller eerst; Koud geschut geeft +2 aanval en werkt één keer per ronde", () => {
  let s = slag(["2-2"], ["1-2", "1-2"], (x) => {
    geef(geef(x, "koud-geschut"), "koud-geschut");
    geef(x, "koud-geschut", HALDEN);
  });
  assert.equal(s.vraag!.speler, ORSINI);
  s = antwoord(s, keuzes(s, "koud-geschut")[0]!);
  assert.deepEqual([s.gevecht!.extra.aanvaller, s.vraag!.speler], [2, HALDEN]);
  s = antwoord(s, "pas");
  assert.ok(!s.gevecht && s.vloten.every((v) => v.eigenaar === ORSINI), "4 schade doodt beide schepen");
});

test("Slagorde telt de twee sterkste eigen vloten mee die via een hyperlane grenzen", () => {
  const s = slag(["1-9"], ["1-9", "1-9"], (x) => {
    geef(x, "slagorde");
    leg(x, vak(3, 1), "H2-13"); // geen verbinding naar het oosten
    leg(x, vak(2, 1), "H2-09");
    leg(x, vak(2, 3), "S2-01");
    vloot(x, ORSINI, vak(3, 1), "9-9");
    vloot(x, ORSINI, vak(2, 1), "2-1");
    vloot(x, ORSINI, vak(2, 3), "2-1", "2-1");
  });
  assert.equal(antwoord(s, keuzes(s, "slagorde")[0]!).gevecht!.extra.aanvaller, 6);
});

test("Afgesneden vluchtroute: de verliezende aanvaller kan niet weg en vecht door", () => {
  const maak = () => slag(["1-9"], ["1-9"], (x) => geef(x, "afgesneden-vluchtroute", HALDEN));
  let s = maak();
  assert.equal(s.vraag!.speler, HALDEN);
  assert.ok(!antwoord(s, "pas").gevecht, "zonder kaart trekt de aanvaller terug");
  s = antwoord(s, keuzes(s, "afgesneden-vluchtroute")[0]!);
  assert.deepEqual([s.gevecht?.ronde, s.vloten.filter((v) => v.vak === vak(3, 2)).length], [2, 2]);
});

test("Afgesneden vluchtroute: krijgt niemand schade, dan gaat de aanvaller toch terug (§11, §14)", () => {
  const s = slag(["1-2"], ["1-2"], (x) => {
    for (const id of [ORSINI, HALDEN]) f(x, id).techniek = ["IN-schildfaciliteit-l2:upgrade"]; // Reactive Armor
    geef(x, "afgesneden-vluchtroute", HALDEN);
  });
  const na = antwoord(s, keuzes(s, "afgesneden-vluchtroute")[0]!);
  assert.deepEqual([na.gevecht, van(na, na.vloten.find((v) => v.eigenaar === ORSINI)!.id)!.vak], [null, vak(2, 2)]);
});

test("Noodsprong: opzij of omhoog, ook zonder hyperlane, maar niet naar een vakje met een vloot van een ander", () => {
  const s = slag(["1-9"], ["1-9"], (x) => {
    geef(x, "noodsprong");
    leg(x, vak(3, 1), "H2-13");
    leg(x, vak(3, 3), "H2-01");
    vloot(x, SARRA, vak(3, 3), "1-2");
  });
  assert.deepEqual([s.vraag!.soort, s.vraag!.geheim, keuzes(s, "noodsprong").map((k) => k.vak)], ["terugtocht", true, [vak(3, 1)]]);
  const na = antwoord(s, keuzes(s, "noodsprong")[0]!);
  assert.deepEqual([na.gevecht, na.vloten[0]!.vak, f(na).invloedskaarten], [null, vak(3, 1), []]);
});

test("Vuur tijdens de terugtocht: de vloot krijgt eerst 1 schade en kan daaraan sneuvelen", () => {
  const maak = (schip: string) => slag([schip], ["1-9"], (x) => geef(x, "vuur-tijdens-de-terugtocht", HALDEN));
  const raak = maak("1-9");
  assert.deepEqual([raak.vraag!.soort, raak.vraag!.speler], ["vuur", HALDEN]);
  const na = antwoord(raak, keuzes(raak, "vuur-tijdens-de-terugtocht")[0]!);
  assert.deepEqual([na.vloten[0]!.schepen[0]!.schade, na.vloten[0]!.vak], [2, vak(2, 2)]);
  const s = maak("1-2");
  const dood = antwoord(s, keuzes(s, "vuur-tijdens-de-terugtocht")[0]!);
  assert.deepEqual([dood.vloten.length, dood.gevecht, dood.beurt!.speler], [1, null, ORSINI]);
});

test("een kaart die klaarligt, kun je niet ook nog op een ander moment spelen; een tweede exemplaar wel", () => {
  const maak = (naam: string, klaar: string, exemplaren: number) =>
    slag(["1-9"], ["1-9"], (x) => {
      leg(x, vak(3, 1), "H2-13");
      const kaart = [...inhoud.invloedskaarten.values()].find((k) => k.grid === ID(naam) && k.bord === ID(klaar))!.id;
      f(x).invloedskaarten = Array(exemplaren).fill(kaart);
      x.beurt!.klaar.push({ kaart, gebruik: "bord", effect: ID(klaar) });
    });
  assert.notEqual(maak("noodsprong", "publieke-garantie", 1).vraag?.soort, "terugtocht");
  assert.equal(keuzes(maak("noodsprong", "publieke-garantie", 2), "noodsprong").length, 1);
});

test("Asiel onder het ijs: rood verval kopen voor 1 P; het verval gaat niet door en de voorwaarde geldt", () => {
  const valt = (vooraf: (s: Staat) => void = () => {}) => {
    let s = tafel();
    f(s).sporen.G = 3;
    geef(s, "asiel-onder-het-ijs");
    vooraf(s);
    while (s.beurt!.speler !== SARRA) s = pas(s).staat;
    const rood = [...inhoud.ontwikkelingskaarten.values()].find((k) => k.kleur === "rood" && k.zoekt === "G vooraan" && k.opbrengst && Object.keys(k.voorwaarde).length === 0)!;
    legKaart(s, 6, rood.id);
    return { s: pas(s).staat, kaart: rood.id };
  };
  const { s, kaart } = valt();
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler, s.vraag!.geheim], ["bezoek", ORSINI, true]);
  const na = antwoord(s, keuzes(s, "asiel-onder-het-ijs")[0]!);
  assert.deepEqual([f(na).kaarten, f(na).bezoek, f(s).P - f(na).P >= 0], [[kaart], [], true]);
  assert.equal(f(antwoord(s, "pas")).bezoek[0]!.kaart, kaart);
  assert.notEqual(valt((x) => void (f(x).P = 0)).s.vraag?.soort, "bezoek");
});

test("Asiel onder het ijs: ook als het personage wordt doorgegeven; geld op de kaart gaat naar de bank", () => {
  let s = tafel();
  f(s).sporen.G = 3;
  geef(s, "asiel-onder-het-ijs", HALDEN);
  while (s.beurt!.speler !== SARRA) s = pas(s).staat;
  legKaart(s, 6, "OK-handelsraad-lid");
  s = pas(s).staat;
  s = antwoord(s, "doorgeven");
  assert.deepEqual([s.vraag!.soort, s.vraag!.speler], ["bezoek", HALDEN]);
  const na = antwoord(s, keuzes(s, "asiel-onder-het-ijs")[0]!);
  assert.deepEqual([f(na, HALDEN).kaarten, f(na, HALDEN).geld, f(s, HALDEN).P - f(na, HALDEN).P, na.pot], [["OK-handelsraad-lid"], 50, 1, s.pot]);
  assert.notEqual(na.vraag?.soort, "lading");
  const nee = antwoord(s, "pas");
  assert.deepEqual([nee.vraag!.soort, nee.vraag!.speler], ["lading", HALDEN]);
});

// ---------------------------------------------------------------- versnellers met hetzelfde effect
const extra = (s: Staat): Staat => {
  s.beurt!.hoofdacties = 1;
  return s;
};
const versneller = (missie: string, nummer: number, vooraf: (s: Staat) => void = () => {}): Staat => {
  const s = tafel();
  s.missie.id = `MI-${missie}`;
  vooraf(s);
  return doe(s, { soort: "missie-rechts", speler: ORSINI, versneller: nummer });
};
test("Bijlage B: de motor kent alle 16 versnellers", () => {
  assert.deepEqual(inhoud.missies.flatMap((m) => m.versnellers).filter((v) => !v.opbrengst && !v.stap).map((v) => v.naam), []);
});

test("Achterkamerpolitiek: zelfde effect als Onderonsje, voor 5 geld", () => {
  const s = versneller("het-congres-van-europa", 1);
  assert.deepEqual([f(s).onderonsje, f(s).geld], [true, 45]);
});

const rijk = (s: Staat) => void Object.assign(f(s), { geld: 50, legitimiteit: 9, invloed: 9, sporen: { G: 9, T: 9, D: 9, I: 9 } });
const prijsVan = (kaart: string) => inhoud.ontwikkelingskaarten.get(kaart)!.prijs;

test("Headhunter: koop direct een kaart van de lijn, 4 geld goedkoper, zonder extra hoofdactie", () => {
  let s = versneller("de-grote-rekrutering", 0, (x) => { rijk(x); x.lijn[4] = "OK-dr-yuen"; });
  assert.equal(s.vraag!.soort, "headhunter");
  assert.ok(s.vraag!.opties.every((k) => s.lijn.includes(k as string)));
  s = antwoord(s, "OK-dr-yuen");
  // De korting komt in plaats van die van plek 5.
  assert.equal(f(s).geld, 50 - 3 - Math.max(0, prijsVan("OK-dr-yuen") - 4));
  assert.deepEqual([f(s).kaarten.includes("OK-dr-yuen"), s.lijn.length, s.lijn.includes("OK-dr-yuen"), s.beurt!.hoofdacties], [true, 6, false, 0]);
});

test("Headhunter: niet te koop als je daarna geen kaart kunt betalen", () => {
  const s = tafel();
  s.missie.id = "MI-de-grote-rekrutering";
  rijk(s);
  f(s).geld = 3;
  s.lijn = [...inhoud.ontwikkelingskaarten.values()].filter((k) => k.prijs > 4).slice(0, 6).map((k) => k.id);
  assert.match(reden(s, { soort: "missie-rechts", speler: ORSINI, versneller: 0 })!, /geen kaart op de lijn/);
});

test("Talentscout: bekijk de bovenste 3, koop er hooguit 1 met 2 geld korting; de rest blijft op volgorde liggen", () => {
  const boven = ["OK-dr-yuen", "OK-smokkelaarsloods"];
  const s = versneller("de-grote-rekrutering", 1, (x) => {
    rijk(x);
    x.ontwikkelstapel = [...boven, ...x.ontwikkelstapel.filter((k) => !boven.includes(k))];
    x.lijn = x.lijn.map((k) => (boven.includes(k) ? x.ontwikkelstapel.pop()! : k));
  });
  const [een, twee, drie, vier] = s.ontwikkelstapel as [string, string, string, string];
  assert.deepEqual([s.vraag!.soort, s.vraag!.geheim, s.vraag!.opties[0]], ["talentscout", true, "niet"]);
  assert.ok(s.vraag!.opties.slice(1).every((k) => [een, twee, drie].includes(k as string)));
  assert.deepEqual(antwoord(s, "niet").ontwikkelstapel.slice(0, 4), [een, twee, drie, vier]);
  const na = antwoord(s, een);
  assert.deepEqual([f(na).geld, f(na).kaarten.includes(een), na.ontwikkelstapel.slice(0, 3), na.lijn], [47 - prijsVan(een) + 2, true, [twee, drie, vier], s.lijn]);
});

test("Talentscout: wie niets kan betalen, ziet de kaarten wel; minder dan 3 kaarten worden aangevuld met de geschudde aflegstapel", () => {
  const s = versneller("de-grote-rekrutering", 1, (x) => {
    f(x).geld = 3;
    x.ontwikkelstapel = [...inhoud.ontwikkelingskaarten.values()].filter((k) => k.prijs > 2).map((k) => k.id).slice(0, 12);
    x.aflegstapel = x.ontwikkelstapel.splice(2);
  });
  assert.deepEqual([s.vraag, s.ontwikkelstapel.length, s.aflegstapel], [null, 12, []]);
});

test("Investeringsfonds, Restwarmtecontract en Onderzoeksconsortium: een enginekaart of upgrade van level 1, die je nog niet hebt", () => {
  for (const [missie, nummer, soort, prijs] of [["het-ganymedes-akkoord", 1, "engine", 5], ["de-warmtewisseloperatie", 0, "engine", 4], ["de-warmtewisseloperatie", 1, "upgrade", 6]] as const) {
    const level1 = [...inhoud.techniek.values()].filter((t) => t.soort === soort && t.level === 1 && t.werking).map((t) => t.id);
    const s = versneller(missie, nummer, (x) => void f(x).techniek.push(level1[0]!));
    assert.deepEqual(s.vraag!.opties, level1.slice(1));
    const na = antwoord(s, level1[1]!);
    assert.deepEqual([f(na).techniek, f(na).geld], [level1.slice(0, 2), 50 - prijs]);
    const vol = tafel();
    vol.missie.id = `MI-${missie}`;
    f(vol).techniek = level1;
    assert.match(reden(vol, { soort: "missie-rechts", speler: ORSINI, versneller: nummer })!, /level 1 al/);
  }
});

test("Lobbyist: 2 invloed en 1 invloedskaart voor 4 geld", () => {
  const voor = tafel();
  const s = versneller("het-congres-van-europa", 0);
  assert.deepEqual([f(s).geld, f(s).invloed - f(voor).invloed, f(s).invloedskaarten.length - f(voor).invloedskaarten.length], [46, 2, 1]);
});

test("Leerwerkplaats: gebruik een vrije P-tegel zonder P en zonder extra hoofdactie; de tegel is daarna gebruikt", () => {
  const CORPS = "IN-onderhoudscorps-l2";
  const zet: Zet = { soort: "missie-rechts", speler: ORSINI, versneller: 1 };
  const s = metTegel(tafel(), CORPS);
  s.missie.id = "MI-de-open-bouwplaats";
  f(s).P = 0;
  Object.assign(f(s).sporen, { G: 2, T: 3 });
  let na = doe(s, zet);
  assert.ok(na.vraag!.opties.includes(CORPS));
  assert.ok(na.vraag!.opties.every((id) => inhoud.tegels.get(id as string)!.activering!.P > 0), "alleen P-tegels");
  na = antwoord(na, CORPS);
  assert.deepEqual([f(na).P, f(na).geld, na.onderhoudsverlaging, na.beurt!.hoofdacties], [0, 47, 4, 0]);
  while (na.vraag) na = antwoord(na, na.vraag.opties[0]!);
  assert.match(reden(extra(na), { soort: "p-tegel", speler: ORSINI, tegel: CORPS })!, /gebruikt/);
  const tweede = extra(na);
  tweede.tegels = tweede.tegels.filter((t) => t.id === CORPS);
  assert.match(reden(tweede, zet)!, /geen vrije P-tegel/);
});
