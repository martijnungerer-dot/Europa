import assert from "node:assert/strict";
import { test } from "node:test";
import type { Gebeurtenis, MogelijkeZet, Zet, Zicht } from "../../motor/src/index.ts";
import { aanZet, type Database, verwerk, Weigering } from "../../server/src/spelserver.ts";
import { OnlineVerloop, type Lijn, type Tafelstand } from "../src/online/onlineverloop.ts";
import { potverwachting } from "../src/teksten.ts";
import { gevolgVan } from "../src/verloop.ts";
import { dobbel, motor } from "./hulp.ts";

const FAMILIES = ["FB-01", "FB-02", "FB-04"];
type Rij = { zicht: Zicht; zetten: MogelijkeZet[]; kan_terug: boolean };

/** De echte spelserver met een database in het geheugen; wie speelt, heet hier net als de familie. */
function server() {
  const p = { status: "open" as Tafelstand["status"] | "open", stand: 0, motorversie: 0, inhoud: "", staat: null as { json: string } | null, terug: [] as { json: string }[] };
  let zichten: Record<string, Rij> = {};
  let log: (Gebeurtenis & { zet: number })[] = [];
  let zetten = 0;
  const kijkers = new Set<() => void>();
  const bewaar = (w: Record<string, unknown>) => {
    p.staat = w.p_staat as typeof p.staat;
    p.terug = (w.p_terug as typeof p.terug | undefined) ?? [];
    zichten = JSON.parse(JSON.stringify(w.p_zichten));
    log.push(...((w.p_gebeurtenissen as Gebeurtenis[] | undefined) ?? []).map((g) => ({ ...g, zet: zetten })));
    p.stand++;
    for (const k of kijkers) k();
    return p.stand;
  };
  const database: Database = async (functie, w) => {
    if (functie === "server_lees") return structuredClone({ ...p, familie: w.p_door, tafel: FAMILIES.map((familie) => ({ familie, soort: "mens" })) });
    if (w.p_stand !== undefined && w.p_stand !== p.stand) throw new Weigering("De stand is intussen veranderd", 409);
    if (functie === "server_begin") Object.assign(p, { status: "bezig", motorversie: w.p_motorversie, inhoud: w.p_inhoud });
    if (functie === "server_terug") log = log.filter((g) => g.zet !== zetten--);
    if (functie === "server_zet") zetten++;
    if (w.p_klaar) p.status = "klaar";
    return bewaar(w);
  };
  const lijn = (wie: string): Lijn => ({
    async haal(sinds) {
      if (sinds === p.stand) return null;
      const { zicht, zetten, kan_terug } = structuredClone(zichten[wie]!);
      return { stand: p.stand, status: p.status as Tafelstand["status"], zicht, zetten, kanTerug: kan_terug, logboek: log.filter((g) => !g.alleenVoor || g.alleenVoor === wie || p.status === "klaar").map(({ zet: _, ...g }) => g) };
    },
    async stuur(opdracht) {
      await verwerk(motor, database, wie, { ...opdracht, partij: "p" });
    },
    luister(sein) {
      kijkers.add(sein);
      return () => void kijkers.delete(sein);
    },
  });
  return {
    lijn,
    begin: () => verwerk(motor, database, FAMILIES[0]!, { doe: "begin", partij: "p" }),
    staat: () => JSON.parse(p.staat!.json) as Parameters<typeof motor.zetten>[0],
  };
}

/** Wacht tot de zet verwerkt is en iedereen de nieuwe stand heeft. */
async function rust(tafel: OnlineVerloop[]): Promise<void> {
  do {
    await new Promise((klaar) => setImmediate(klaar));
    await Promise.all(tafel.map((v) => v.ververs()));
  } while (tafel.some((v) => v.bezig));
}

async function aanTafel() {
  const s = server();
  await s.begin();
  const fouten: string[] = [];
  const tafel = await Promise.all(FAMILIES.map((f) => OnlineVerloop.open(motor, s.lijn(f), "p", f)));
  const stop = tafel.map((v) => v.volg((fout) => fout && fouten.push(fout)));
  const wie = () => tafel.find((v) => v.zelf === aanZet(s.staat()));
  return { s, tafel, fouten, wie, stop: () => stop.forEach((f) => f()) };
}

test("een hele partij online: iedereen ziet zijn eigen kant en het gevolg van een zet klopt met de echte stand", async () => {
  const { s, tafel, fouten, wie } = await aanTafel();
  const kans = dobbel(7);
  let [terug, vergeleken, zetten] = [0, 0, 0];
  for (let v = wie(); v; v = wie()) {
    assert.deepEqual(tafel.filter((x) => !x.automaat).map((x) => x.zelf), [v.zelf], "alleen wie aan zet is, kan iets doen");
    const staat = s.staat();
    for (const x of tafel) {
      assert.deepEqual(potverwachting(motor.inhoud, x.staat), potverwachting(motor.inhoud, staat));
      if (x !== v) assert.deepEqual([x.mogelijk(), x.kanVolgende, x.kanTerug], [[], false, false]);
    }
    if (v.kanTerug && kans(8) === 0) {
      v.terug();
      terug++;
      await rust(tafel);
      continue;
    }
    const mag = v.mogelijk().filter((z) => z.reden === null).map((z) => z.zet);
    const soorten = [...new Set(mag.map((z) => z.soort))];
    const soort = soorten[kans(soorten.length)];
    const keuze = mag.filter((z) => z.soort === soort);
    const zet: Zet = keuze[kans(keuze.length)]!;
    if (!staat.vraag && zet.soort !== "beeindig-beurt") {
      const online = v.gevolg(zet);
      // Leeg laten mag als de browser het niet kan weten; iets anders zeggen dan de server nooit.
      if (online !== null) assert.equal(online, gevolgVan(motor, staat, zet), JSON.stringify(zet));
      if (gevolgVan(motor, staat, zet) !== null) vergeleken += online === null ? 0 : 1;
      if (gevolgVan(motor, staat, zet) !== null) assert.notEqual(online, null, `geen gevolg bij ${JSON.stringify(zet)}`);
    }
    v.kies(zet);
    if (v.concept) v.volgende();
    zetten++;
    await rust(tafel);
  }
  assert.deepEqual(fouten, []);
  assert.ok(zetten > 100 && terug > 0 && vergeleken > 50, `${zetten} zetten, ${terug} terug, ${vergeleken} vergeleken`);
  for (const v of tafel) assert.deepEqual([v.allesOpen, v.actief, v.automaat, v.staat.uitslag !== null], [true, null, false, true]);
});

test("buiten je beurt geldt een keuze pas na Volgende, en een ander ziet er niets van", async () => {
  const { tafel, wie } = await aanTafel();
  const v = wie()!;
  assert.equal(v.staat.beurt, null);
  const ander = tafel.find((x) => x !== v)!;
  const voor = ander.zicht;
  const zet = v.mogelijk()[0]!.zet;
  v.kies(zet);
  await rust(tafel);
  assert.deepEqual([v.concept, v.kanVolgende, v.kanTerug], [zet, true, true]);
  assert.equal(ander.zicht, voor);
  v.terug();
  assert.deepEqual([v.concept, v.kanVolgende], [null, false]);
  v.kies(zet);
  v.volgende();
  assert.equal(v.automaat, true, "zolang de zet onderweg is, kun je niets doen");
  assert.throws(() => v.kies(zet), /onderweg/);
  await rust(tafel);
  assert.notEqual(ander.zicht, voor);
});

test("weigert de server een zet, dan hoor je waarom en speel je gewoon verder", async () => {
  const { tafel, wie, fouten } = await aanTafel();
  for (let v = wie()!; !v.staat.beurt; v = wie()!) {
    v.kies(v.mogelijk().find((z) => !z.reden)!.zet);
    if (v.concept) v.volgende();
    await rust(tafel);
  }
  const v = wie()!;
  v.kies({ soort: "antwoord", speler: v.zelf, keuze: "pas" });
  await rust(tafel);
  assert.deepEqual(fouten, ["Er staat geen vraag open"]);
  assert.equal(v.automaat, false);
});

test("wat verborgen is, komt ook niet via de aangevulde staat op het bord", async () => {
  const { s, tafel } = await aanTafel();
  const echt = s.staat();
  for (const v of tafel) {
    assert.equal(v.staat.zaad, "");
    assert.notDeepEqual(v.staat.ontwikkelstapel, echt.ontwikkelstapel);
    assert.equal(v.staat.ontwikkelstapel.length, echt.ontwikkelstapel.length);
    for (const ander of FAMILIES.filter((f) => f !== v.zelf)) assert.ok(v.staat.families[ander]!.invloedskaarten.every((k) => k === null));
  }
});
