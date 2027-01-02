import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { type MogelijkeZet, Motor, Partij, type Staat } from "../../motor/src/index.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { aanZet, zichten } from "../src/spelserver.ts";
import { begin, type Omgeving } from "./omgeving.ts";

const motor = new Motor(laadVanSchijf());
const FAMILIES = ["FB-01", "FB-02", "FB-04"];
let o: Omgeving;
before(async () => void (o = await begin()));
after(() => o?.sluit());

type Account = Awaited<ReturnType<Omgeving["account"]>>;
interface Zicht { stand: number; zetten: MogelijkeZet[]; kan_terug: boolean; zicht: { fase: string } }

/** Drie spelers aan tafel, elk met een eigen account. */
async function tafel(naam: string): Promise<{ partij: string; spelers: Record<string, Account> }> {
  const spelers: Record<string, Account> = {};
  for (const familie of FAMILIES) spelers[familie] = await o.account(`${naam}-${familie}`);
  const [{ id, code }] = (await o.als<{ id: string; code: string }>(spelers["FB-01"]!.id, "select id, code from public.maak_partij($1, 3, 'FB-01')", [naam])) as [{ id: string; code: string }];
  for (const familie of FAMILIES.slice(1)) await o.als(spelers[familie]!.id, "select public.neem_plaats($1, $2)", [code, familie]);
  return { partij: id, spelers };
}

const kijk = async (partij: string, wie: Account): Promise<Zicht> =>
  (await o.als<Zicht & Record<string, unknown>>(wie.id, "select stand, zicht, zetten, kan_terug from public.zichten where partij = $1", [partij]))[0]!;
const volleStaat = async (partij: string): Promise<Staat> =>
  JSON.parse((await o.beheer.query("select staat from geheim.standen where partij = $1", [partij])).rows[0].staat.json);
const wieIsAanZet = async (partij: string, wie: Account): Promise<string | null> =>
  (await o.als<{ aan_zet: string | null }>(wie.id, "select aan_zet from public.partijen where id = $1", [partij]))[0]!.aan_zet;

test("zonder geldige login kan er niets", async () => {
  const { partij, spelers } = await tafel("login");
  assert.equal((await o.stuur(null, { doe: "begin", partij })).status, 401);
  assert.equal((await o.stuur(`${spelers["FB-01"]!.bewijs.slice(0, -6)}AAAAAA`, { doe: "begin", partij })).status, 401);
});

test("alleen wie meespeelt en aan zet is, kan een zet doen", async () => {
  const { partij, spelers } = await tafel("rechten");
  const vreemde = await o.account("vreemde");
  assert.equal((await o.stuur(vreemde.bewijs, { doe: "begin", partij })).status, 403);
  assert.match((await o.stuur(spelers["FB-02"]!.bewijs, { doe: "begin", partij })).antwoord.fout!, /Alleen wie de partij maakte/);
  assert.equal((await o.stuur(spelers["FB-01"]!.bewijs, { doe: "begin", partij })).antwoord.stand, 1);
  assert.match((await o.stuur(spelers["FB-01"]!.bewijs, { doe: "begin", partij })).antwoord.fout!, /al begonnen/);

  const nu = (await wieIsAanZet(partij, spelers["FB-01"]!))!;
  const ander = FAMILIES.find((f) => f !== nu)!;
  const { zetten } = await kijk(partij, spelers[nu]!);
  const zet = zetten.find((z) => z.reden === null)!.zet;
  assert.deepEqual((await kijk(partij, spelers[ander]!)).zetten, [], "wie wacht, krijgt geen zetten");
  assert.equal((await o.stuur(vreemde.bewijs, { doe: "zet", partij, stand: 1, zet })).status, 403);
  assert.equal((await o.stuur(spelers[ander]!.bewijs, { doe: "zet", partij, stand: 1, zet })).status, 403);
  assert.match((await o.stuur(spelers[ander]!.bewijs, { doe: "zet", partij, stand: 1, zet: { ...zet, speler: ander } })).antwoord.fout!, /niet aan zet/);
  assert.equal((await o.stuur(spelers[nu]!.bewijs, { doe: "zet", partij, stand: 7, zet })).status, 409);
  for (const onzin of [null, [], { doe: "zet" }, { doe: "zet", partij, stand: 1, zet: null }, { doe: "begin", partij: "x' or 1=1" }]) {
    assert.equal((await o.stuur(spelers[nu]!.bewijs, onzin)).status, 400);
  }
  const twee = await Promise.all([1, 2].map(() => o.stuur(spelers[nu]!.bewijs, { doe: "zet", partij, stand: 1, zet })));
  assert.deepEqual(twee.map((t) => t.status).sort(), [200, 409], "een dubbele klik telt één keer");
});

test("een hele partij: geheimen blijven geheim, terugnemen werkt en de opslag klopt met de motor", async () => {
  const { partij, spelers } = await tafel("helemaal");
  const toeval = new Toeval(Toeval.begin("server"));
  let { stand } = (await o.stuur(spelers["FB-01"]!.bewijs, { doe: "begin", partij })).antwoord;
  const zaad = (await volleStaat(partij)).zaad;
  let zetten = 0;
  let terug = 0;
  let anoniem = 0;
  for (;;) {
    const echt = await volleStaat(partij);
    const nu = aanZet(echt);
    // Bij een anonieme vraag ziet niemand aan de partij op wie er gewacht wordt (§14).
    if (echt.vraag?.anoniem) anoniem++;
    assert.equal(await wieIsAanZet(partij, spelers["FB-01"]!), echt.vraag?.anoniem ? null : nu);
    if (!nu) break;
    const mijn = await kijk(partij, spelers[nu]!);
    assert.equal(mijn.stand, stand);
    if (mijn.kan_terug && zetten % 9 === 0) {
      const uit = await o.stuur(spelers[nu]!.bewijs, { doe: "terug", partij, stand });
      assert.equal(uit.status, 200, uit.antwoord.fout);
      stand = uit.antwoord.stand;
      terug++;
      zetten++;
      continue;
    }
    const mag = mijn.zetten.filter((z) => z.reden === null);
    const soorten = [...new Set(mag.map((z) => z.zet.soort))];
    const soort = soorten[toeval.getal(soorten.length)];
    const keuze = mag.filter((z) => z.zet.soort === soort);
    const uit = await o.stuur(spelers[nu]!.bewijs, { doe: "zet", partij, stand, zet: keuze[toeval.getal(keuze.length)]!.zet });
    assert.equal(uit.status, 200, uit.antwoord.fout);
    stand = uit.antwoord.stand;
    zetten++;

    const staat = await volleStaat(partij);
    for (const familie of FAMILIES) {
      const alles = await o.als(spelers[familie]!.id, "select (select jsonb_agg(z) from public.zichten z) as z, (select jsonb_agg(g) from public.gebeurtenissen g) as g");
      assert.ok(!JSON.stringify(alles).includes(zaad), "het zaad komt nooit bij een speler");
      const { bod, ...zicht } = (await kijk(partij, spelers[familie]!)).zicht as Zicht["zicht"] & { bod?: unknown };
      assert.equal(bod !== undefined, familie === aanZet(staat) && staat.stappen[0]?.doe === "handel", "het bod gaat alleen naar wie erover beslist");
      assert.deepEqual(zicht, JSON.parse(JSON.stringify(motor.zicht(staat, familie))));
    }
  }
  assert.ok(zetten > 100 && terug > 0 && anoniem > 0, `${zetten} zetten, ${terug} terug, ${anoniem} anoniem`);
  const [{ status }] = (await o.als<{ status: string }>(spelers["FB-02"]!.id, "select status from public.partijen where id = $1", [partij])) as [{ status: string }];
  assert.equal(status, "klaar");

  const opslag = (await o.beheer.query("select public.server_opslag($1) as uit", [partij])).rows[0].uit;
  const nagespeeld = Partij.laad(motor, opslag);
  assert.equal(JSON.stringify(await volleStaat(partij)), JSON.stringify(nagespeeld.staat), "de database laat de volgorde in de staat met rust");
  const regels = await o.als<{ tekst: string }>(spelers["FB-04"]!.id, "select tekst from public.gebeurtenissen where partij = $1 order by nr", [partij]);
  assert.deepEqual(regels.map((r) => r.tekst), nagespeeld.logboek.map((g) => g.tekst), "na afloop is het hele logboek open");
});

test("terugnemen kan alleen wie zelf aan de beurt is, ook als een ander een vraag krijgt", () => {
  const toeval = new Toeval(Toeval.begin("vraag"));
  let gezien = 0;
  for (let nr = 0; gezien < 5; nr++) {
    assert.ok(nr < 40, "er moet een vraag aan een andere familie voorkomen");
    let { staat } = motor.nieuwSpel({ zaad: `vraag-${nr}`, families: FAMILIES });
    for (let nu = aanZet(staat); nu; nu = aanZet(staat)) {
      if (staat.beurt && staat.beurt.speler !== nu) {
        gezien++;
        const uit = zichten(motor, staat, [staat]) as Record<string, { kan_terug: boolean }>;
        assert.deepEqual(FAMILIES.map((f) => uit[f]!.kan_terug), [false, false, false]);
      }
      const mag = motor.zetten(staat).filter((z) => z.reden === null);
      const soorten = [...new Set(mag.map((z) => z.zet.soort))];
      const soort = soorten[toeval.getal(soorten.length)];
      const keuze = mag.filter((z) => z.zet.soort === soort);
      staat = motor.doe(staat, keuze[toeval.getal(keuze.length)]!.zet).staat;
    }
  }
});

test("een partij van een oudere versie van de regels wordt geweigerd", async () => {
  const { partij, spelers } = await tafel("versie");
  await o.stuur(spelers["FB-01"]!.bewijs, { doe: "begin", partij });
  await o.beheer.query("update public.partijen set motorversie = 0 where id = $1", [partij]);
  const uit = await o.stuur(spelers["FB-01"]!.bewijs, { doe: "terug", partij, stand: 1 });
  assert.equal(uit.status, 409);
  assert.match(uit.antwoord.fout!, /oudere versie/);
});
