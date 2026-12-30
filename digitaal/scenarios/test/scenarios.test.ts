import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { Motor } from "../../motor/src/index.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import { naStap, SCENARIOS } from "../src/scenarios.ts";

const motor = new Motor(laadVanSchijf());
const pad = (naam: string) => new URL(naam, import.meta.url);
/** Eén uitkomst per stap die ook in de uitleg staat, als stuk van het logboek. */
const VERWACHT: Record<string, string[]> = {
  "1-eerste-ronde": ["Huis Marek krijgt een schip 2-1 in de Dokring, vakje 2", "Huis Marek krijgt een schip 2-1", "Beurtvolgorde: Huis Marek, Huis Sarra, Huis Orsini, Huis Halden", "Huis Marek biedt 3 geld", "1 VP, 3 materialen en 3 minder onderhoud", "Huis Halden koopt voor 9 geld: Railgun-sloten", "Huis Marek ontvangt 3 geld (Cryo-transport 'Aurora')"],
  "2-kaart-kopen": ["Huis Orsini koopt Contractarbeiders", "Huis Halden ontvangt 1 T-token (afkoopbonus)", "Sluismeester Kaan gaat van het bord", "krijgt 1 VP", "Huis Orsini ontvangt 2 geld (Handelsmagnaat Kesh)"],
  "3-techniek-keten": ["Huis Halden gebruikt Onderhoudscorps", "Huis Halden kiest 1 stap op het D-spoor", "Huis Halden koopt voor 6 geld: Whisperdrive", "Huis Halden koopt een verdedigingswerk", "Huis Orsini koopt voor 9 geld: Railgun-sloten"],
  "4-ontdekken": ["Huis Marek ontdekt Handelsboei Himalia", "Huis Marek speelt Extra vlucht", "Huis Marek doet Publieke Werken", "Kwantumfysicus Aldric valt", "Huis Orsini zet een schip op"],
  "5-gevecht": ["Inzetregels: Huis Marek betaalt 2 geld", "Huis Marek speelt Koud geschut", "Huis Lindqvist verliest 2 schip(pen)", "Huis Marek speelt Vuur tijdens de terugtocht", "Huis Marek ontvangt 3 materialen (Bergingskapitein)"],
  "6-bezet-houden": ["Huis Marek zet een verdedigingswerk op Kristalveld Carme", "laat schepen achter in rij 3, vakje 2", "Huis Marek krijgt 1 VP van Kristalveld Carme", "Huis Marek verliest 1 schip(pen)", "Huis Marek houdt Kristalveld Carme bezet: 2 geld en 1 VP"],
  "7-missie-incentive": ["een ultieme Incentive", "Huis Sarra ontvangt 2 invloedskaart(en)", "Huis Orsini speelt Dubbele bijdrage", "Huis Lindqvist ruilt met de pot", "Huis Marek speelt Publieke garantie", "Wapendepot loopt onder"],
  "8-facties": ["Huis Orsini bood 5 op De Corporatie", "van De Prospecteerders naar De Denktank", "Huis Sarra gaat bij De Denktank van plaats 3 naar 2", "Huis Orsini gaat bij Het Technisch Gilde van plaats 2 naar 1", "Huis Orsini staat op plaats 1 bij Het Technisch Gilde", "Generatie 4 begint", "Huis Sarra legt De wet op"],
  "9-noodprotocol": ["De pot krijgt 4 geld bij Vrije arbeidsmarkt", "Huis Sarra wijst Engineering Bay aan", "Huis Halden beschermt Wapendepot zonder te betalen", "Engineering Bay loopt onder", "Huis Halden koopt", "Huis Lindqvist krijgt 3 VP van de missie", "Beurtvolgorde:"],
  "10-einde": ["Huis Lindqvist stemt met 15 stemkracht", "Huis Lindqvist speelt Motie van orde", "De pot bouwt Wapenarsenaal voor 12 geld", "Huis Lindqvist wint met 38 VP"],
};

test("er zijn tien scenario's", () => assert.equal(SCENARIOS.length, 10));

for (const scenario of SCENARIOS) {
  test(`${scenario.id}: de motor speelt elke stap zoals de uitleg zegt`, () => {
    const verwacht = VERWACHT[scenario.id]!;
    assert.equal(verwacht.length, scenario.stappen.length);
    verwacht.forEach((tekst, i) => {
      const { gebeurtenissen } = naStap(motor, scenario, i + 1);
      assert.ok(gebeurtenissen.some((g) => g.tekst.includes(tekst)), `stap ${i + 1}: "${tekst}" niet in\n${gebeurtenissen.map((g) => g.tekst).join("\n")}`);
    });
  });
  test(`${scenario.id}: kaarten en regels bestaan, en terugspringen geeft dezelfde stand`, () => {
    const regels = readdirSync(pad("../../../regels/"));
    for (const { kaarten = [], regels: verwijzingen } of scenario.stappen) {
      for (const kaart of kaarten) assert.ok(existsSync(pad(`../public/kaarten/${kaart}.jpg`)), kaart);
      for (const regel of verwijzingen) {
        const nummer = /^§(\d+)/.exec(regel)?.[1]?.padStart(2, "0");
        assert.ok(regels.some((b) => b.startsWith(nummer ?? regel.slice(0, 9).toLowerCase().replace(" ", "-"))), regel);
      }
    }
    assert.deepEqual(naStap(motor, scenario, scenario.stappen.length), naStap(motor, scenario, scenario.stappen.length));
  });
}

test("1-eerste-ronde: Huis Marek houdt Extra vlucht en Nieuwe Grens", () => {
  const { invloedskaarten } = naStap(motor, SCENARIOS[0]!, 2).staat.families["FB-03"]!;
  assert.deepEqual([...invloedskaarten].sort(), ["IK-12", "IK-20"]);
});
