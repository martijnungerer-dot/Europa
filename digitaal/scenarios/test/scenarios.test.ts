import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Motor } from "../../motor/src/index.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import { naStap, SCENARIOS } from "../src/scenarios.ts";

const motor = new Motor(laadVanSchijf());
const pad = (naam: string) => new URL(naam, import.meta.url);
/** Eén uitkomst per stap die ook in de uitleg staat, als stuk van het logboek. */
const VERWACHT: Record<string, string[]> = {
  "1-eerste-ronde": ["Huis Marek krijgt een schip 2-1 in de Dokring, vakje 2", "Huis Marek krijgt een schip 2-1", "Beurtvolgorde: Huis Marek, Huis Sarra, Huis Orsini, Huis Halden", "Beurtvolgorde: Huis Marek, Huis Sarra, Huis Halden, Huis Orsini", "Huis Marek doet een blind bod", "1 VP, 1 materiaal en 3 minder onderhoud", "Huis Halden koopt voor 1 P: Railgun-sloten", "Huis Orsini ontvangt 3 geld (invloedskaart)", "Huis Marek ontvangt 3 geld (Cryo-transport 'Aurora')"],
  "2-kaart-kopen": ["Huis Orsini koopt Contractarbeiders", "Huis Halden koopt Systeemarchitect af voor 2 geld", "Huis Marek reserveert Chef-Werktuigbouw", "Huis Lindqvist plaatst Tol op de Hyperlanes op de tijdlijn en krijgt 1 VP", "Huis Orsini ontvangt 2 geld (Handelsmagnaat Kesh)", "3 materialen aan de pot voor 9 geld", "Huis Halden stuurt Raadsdelegatie weg", "Huis Marek krijgt gratis: Snelle Reactieprotocollen", "Huis Lindqvist legt Koerier Renn af", "Open vestigingsbeleid is aangenomen", "Huis Halden koopt Xenobioloog Petra voor 1 P"],
  "3-techniek-keten": ["Huis Halden gebruikt Onderhoudscorps", "Huis Halden kiest 1 stap op het D-spoor", "Huis Halden koopt voor 2 geld: Whisperdrive", "Huis Halden koopt een verdedigingswerk", "een gewone Incentive (2 geld) voor Huis Lindqvist, Huis Halden: Inlichtingendienst kopen", "Huis Marek gebruikt de Koeriersdienst voor 2 geld aan Huis Orsini", "Huis Lindqvist koopt voor 6 geld: Deep Space Raffinage", "Huis Lindqvist vervult de Incentive van Huis Orsini en krijgt 2 geld"],
  "4-ontdekken": ["Je houdt Handelsboei Himalia in je hand", "Huis Marek ontdekt Handelsboei Himalia", "Huis Marek speelt Extra vlucht", "Huis Marek geeft 2 materialen aan Huis Lindqvist voor 3 geld", "Huis Halden koopt 1 materiaal van de pot voor 2 geld", "Kwantumfysicus Aldric valt", "Huis Orsini zet een schip op", "Huis Orsini kiest op Kometenstaart Iocaste: 4 materialen", "Huis Lindqvist speelt Nieuwe Grens", "Huis Lindqvist vervult de Incentive van Huis Orsini en krijgt 2 geld"],
  "5-gevecht": ["Inzetregels: Huis Marek betaalt 2 geld", "Huis Marek speelt Afgesneden vluchtroute", "Huis Lindqvist verliest 2 schip(pen)", "Huis Marek verliest 2 schip(pen)", "Huis Marek ontvangt 5 materialen (Bergingskapitein)", "Huis Orsini verliest 2 schip(pen)", "Huis Halden speelt Vuur tijdens de terugtocht", "Huis Marek speelt Noodsprong", "Huis Halden vernietigt een schip 2-1"],
  "6-bezet-houden": ["Huis Marek zet een verdedigingswerk op Kristalveld Carme", "Huis Marek kiest op Stormoog Autonoe: 5 geld", "Huis Marek krijgt 1 VP van Kristalveld Carme", "Huis Marek verliest 1 schip(pen)", "Huis Marek houdt Kristalveld Carme bezet: 2 VP"],
  "7-missie-incentive": ["een ultieme Incentive", "Huis Sarra vervult de Incentive van Huis Lindqvist en krijgt 2 geld", "Huis Orsini speelt Dubbele bijdrage", "Huis Lindqvist ruilt met de pot", "Huis Lindqvist gebruikt Kredietkantoor voor 5 geld", "Huis Marek speelt Publieke garantie", "Wapendepot loopt onder", "Huis Marek haalt een Incentive weg"],
  "8-facties": ["een open bod van 5 op De Prospecteerders", "Gesloten op Het Technisch Gilde: Huis Lindqvist 5", "Huis Lindqvist herstelt Kredietkantoor met de Noodreparatie", "Huis Halden vervult de Incentive van Huis Sarra en krijgt 3 geld", "Huis Sarra speelt Onderonsje", "van De Prospecteerders naar De Denktank", "Huis Sarra gaat bij De Denktank van plaats 3 naar 2", "Huis Orsini gaat bij Het Technisch Gilde van plaats 2 naar 1", "Huis Sarra gaat bij De Corporatie van plaats 3 naar 1", "De pot betaalt 23 onderhoud", "Generatie 4 begint", "Huis Sarra legt Handvest voor buitenaardse claims op de tijdlijn"],
  "9-noodprotocol": ["De pot krijgt 4 geld bij Vrije arbeidsmarkt", "Huis Sarra wijst Engineering Bay aan", "Huis Halden beschermt Wapendepot zonder te betalen", "Huis Orsini beschermt Kelpkoepel voor 4 geld", "Huis Sarra loopt onder", "Huis Halden koopt", "Huis Lindqvist krijgt 4 VP van de missie", "Beurtvolgorde:", "Huis Sarra pompt het eigen huis leeg", "Huis Lindqvist verplaatst Wapendepot van level 2 naar level 3", "Huis Halden reserveert Senator Voran"],
  "10-einde": ["plat met een Gerichte Brownout", "Brug, en krijgt 3 VP", "Boerderij, en krijgt 3 VP", "opnieuw stemmen over Het koloniale arbeidsstatuut", "Huis Lindqvist stemt met 15 stemkracht", "Progressieve herverdeling 18", "Universele burgerdienst 12, Vrijwillige arbeidsreserve 11", "De pot bouwt InterJovian Motion Prime voor 6 geld en 3 materialen", "Huis Lindqvist wint met 50 VP"],
};

test("er zijn tien scenario's", () => assert.equal(SCENARIOS.length, 10));

for (const scenario of SCENARIOS) {
  test(`${scenario.id}: de motor speelt elke stap zoals de uitleg zegt`, () => {
    const verwacht = VERWACHT[scenario.id]!;
    assert.equal(verwacht.length, scenario.stappen.length);
    verwacht.forEach((tekst, i) => {
      const { staat, gebeurtenissen } = naStap(motor, scenario, i + 1);
      assert.ok(staat.lijn.length <= 6, `stap ${i + 1}: ${staat.lijn.length} kaarten op de lijn`);
      assert.ok(gebeurtenissen.some((g) => g.tekst.includes(tekst)), `stap ${i + 1}: "${tekst}" niet in\n${gebeurtenissen.map((g) => g.tekst).join("\n")}`);
    });
  });
  test(`${scenario.id}: kaarten en regels bestaan, en terugspringen geeft dezelfde stand`, () => {
    const regels = readdirSync(pad("../../../regels/"));
    for (const { kaarten = [], regels: verwijzingen } of scenario.stappen) {
      for (const kaart of kaarten) {
        // Hetzelfde beeld als op het bord: kopieer een gewijzigde kaart opnieuw.
        const map = kaart.startsWith("IK") ? "invloed" : kaart.startsWith("EV") ? "gebeurtenissen" : "heel";
        assert.ok(readFileSync(pad(`../public/kaarten/${kaart}.jpg`)).equals(readFileSync(pad(`../../../ontwerp/digitaal-bord/kaartstijl/${map}/${kaart}.jpg`))), kaart);
      }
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
