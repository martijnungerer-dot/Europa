import assert from "node:assert/strict";
import { test } from "node:test";
import { Partij } from "../src/partij.ts";
import type { Staat } from "../src/staat.ts";
import { VERDEDIGINGSWERK } from "../src/techniek.ts";
import { isWet } from "../src/wetkaarten.ts";
import { HALDEN, inhoud, leg, LINDQVIST, MAREK, motor, ORSINI, SARRA, vak, willekeurig } from "./hulp.ts";

export const ALLE = [ORSINI, HALDEN, MAREK, LINDQVIST, SARRA];

export function speelUit(zaad: string, families: string[], controle: (s: Staat) => void = () => {}, vooraf: (s: Staat) => void = () => {}): Partij {
  const partij = Partij.nieuw(motor, { zaad, families });
  vooraf(partij.staat);
  const kies = willekeurig(zaad);
  for (let i = 0; partij.staat.fase !== "einde"; i++) {
    assert.ok(i < 5000, "partij eindigt niet");
    partij.doe(kies(partij.staat));
    controle(partij.staat);
  }
  return partij;
}

/** De regels van §11 die na elke zet moeten kloppen. */
function bewaakGrid(s: Staat): void {
  const opStapel = s.stappen.flatMap((stap) => (stap.doe === "leg-kaart" || stap.doe === "plaats-hemel" ? [stap.kaart] : []));
  const hand = Object.values(s.families).flatMap((f) => f.verkenning.map((k) => k.kaart));
  const kaarten = [...s.grid.flatMap((v) => v.kaart ?? []), ...s.laagdecks["2"], ...s.laagdecks["3"], ...s.hemelWeg, ...hand, ...opStapel];
  assert.deepEqual(kaarten.sort(), [...inhoud.hemellichamen.keys()].sort(), "elke hemellichaamkaart ligt op precies één plek");
  const n = s.beurtvolgorde.length;
  assert.ok(s.grid.slice(3, 9).filter((v) => v.kaart).length <= Math.min(6, n + 2));
  assert.ok(s.grid.slice(9).filter((v) => v.kaart).length <= Math.min(9, n + 5));
  for (const v of s.vloten) {
    // Haalt Kade het laatste schip weg, dan verdwijnt de lege vloot aan het einde van de gevechtsronde.
    assert.ok(v.schepen.length >= (s.gevecht ? 0 : 1) && v.schepen.length <= 3);
    if (!s.gevecht) assert.ok(v.schepen.every((x) => x.schade < x.verdediging), "een gesneuveld schip blijft niet liggen");
  }
  for (const f of Object.values(s.families)) {
    const vloten = s.vloten.filter((v) => v.eigenaar === f.id && v.schepen.length > 0);
    // Tijdens een keuze kan er even een vloot te veel liggen; het vernietigen staat dan al klaar.
    assert.ok(vloten.length <= 5 || s.vraag?.soort === "vloot-weg" || s.stappen.some((x) => x.doe === "vloot-weg"));
    const diep = vloten.filter((v) => v.vak >= 3).map((v) => v.vak);
    assert.equal(new Set(diep).size, diep.length, "twee eigen vloten samen mag alleen in de Dokring");
  }
  if (s.gevecht) return;
  const onderweg = s.stappen.flatMap((x) => (["aankomst", "ontdek", "uitwijk", "doorbraak", "leg-kaart"].includes(x.doe) ? [(x as { vloot: string | null }).vloot] : []));
  for (const v of s.vloten) {
    if (v.eigenaar && !onderweg.includes(v.id)) assert.ok(s.grid[v.vak]!.kaart, "er staat geen vloot op een leeg vakje");
  }
  for (const eigenaar of s.beurtvolgorde) assert.ok(s.grid.filter((v) => v.werk && v.bezetter === eigenaar).length <= 2, "hooguit twee verdedigingswerken geplaatst");
  const hervat = s.stappen.some((x) => x.doe === "hervat");
  s.grid.forEach((vak, i) => {
    if (vak.werk) {
      assert.ok(i >= 3 && vak.kaart && inhoud.hemellichamen.get(vak.kaart)!.soort === "hemellichaam" && vak.bezetter, "een verdedigingswerk staat op een bezet hemellichaam");
      assert.ok(vak.werk.schade < vak.werk.verdediging, "een kapot verdedigingswerk blijft niet staan");
      assert.ok(hervat || s.vloten.every((v) => v.vak !== i || v.eigenaar === vak.bezetter), "naast een verdedigingswerk ligt geen vloot van een ander");
    }
    if (i < 3 || (vak.kaart && inhoud.hemellichamen.get(vak.kaart)!.soort === "safe haven")) return;
    assert.ok(s.vloten.filter((v) => v.vak === i).length <= 1, "vijandige vloten liggen nooit samen buiten een gevecht");
  });
}

/** De regels van §9 en §10 die na elke zet moeten kloppen. */
function bewaakTechniek(s: Staat): void {
  const n = s.beurtvolgorde.length;
  const opSchepen = s.vloten.flatMap((v) => v.schepen).flatMap((x) => x.fiche ?? []);
  const fiches = [...opSchepen, ...Object.values(s.families).flatMap((f) => f.fiches)];
  for (const t of inhoud.techniek.values()) {
    if (t.id === VERDEDIGINGSWERK) continue;
    const weg = t.soort === "fiche" ? fiches.filter((x) => x === t.id).length : (s.verkocht[t.id] ?? 0);
    assert.ok(weg <= Math.max(1, n - t.level), `voorraad van ${t.id}`);
  }
  for (const f of Object.values(s.families)) assert.equal(new Set(f.techniek).size, f.techniek.length, "dezelfde upgrade niet twee keer");
  assert.ok(Object.values(s.bezet).every((wie) => wie.length > 0));
}

export function bewaakt(s: Staat): void {
  bewaakTechniek(s);
  assert.ok(s.pot >= 0 && s.potMaterialen >= 0);
  // Kiest iemand bij een verval, dan wordt de lijn pas daarna aangevuld (§5).
  const volgende = s.stappen.find((x) => x.doe === "lijn-aanvullen" || x.doe === "verval");
  assert.ok(s.lijn.length === 6 || (volgende?.doe === "lijn-aanvullen" && s.lijn.length === 5), "de lijn is vol");
  const kaarten = [...s.lijn, ...s.ontwikkelstapel, ...s.aflegstapel, ...s.uitSpel];
  for (const stap of s.stappen) if (stap.doe === "opvang" || stap.doe === "lading" || stap.doe === "leg-personage" || (stap.doe === "bezoek" && !stap.onderweg)) kaarten.push(stap.kaart);
  kaarten.push(...s.opBord.map((p) => p.kaart));
  const opTegel = s.opBord.filter((p) => p.plek.startsWith("IN-")).map((p) => p.plek);
  assert.equal(new Set(opTegel).size, opTegel.length, "op een tegel ligt hooguit één personage");
  for (const f of Object.values(s.families)) {
    for (const veld of ["geld", "materialen", "invloed", "legitimiteit", "P", "vp"] as const) assert.ok(f[veld] >= 0, veld);
    assert.ok(f.sporen.G <= 9 && f.sporen.T <= 9 && f.sporen.D <= 10 && f.sporen.I <= 10);
    kaarten.push(...f.kaarten, ...f.reserveringen, ...f.bezoek.map((b) => b.kaart));
  }
  assert.deepEqual(kaarten.sort(), [...inhoud.ontwikkelingskaarten.keys()].sort(), "elke kaart ligt op precies één plek");
  const invloed = [...s.invloedstapel, ...s.invloedsafleg, ...Object.values(s.families).flatMap((f) => f.invloedskaarten)];
  for (const stap of s.stappen) if (stap.doe === "startkaarten") invloed.push(...stap.terug, ...Object.values(stap.kaarten).flat());
  assert.deepEqual(invloed.sort(), [...inhoud.invloedskaarten.keys()].flatMap((id) => [id, id]).sort(), "elke invloedskaart ligt op precies één plek");
  const { stapel, aangenomen, stemming } = s.wetten;
  // Een herstemming gaat over een wet die al geldt; elke andere wet ligt op één plek, of is uit het spel.
  const wetten = [...stapel, ...aangenomen.map((w) => w.wet), ...s.tijdlijn.map((k) => k.kaart).filter(isWet), ...(stemming && !stemming.herstemming ? [stemming.wet] : [])];
  assert.equal(new Set(wetten).size, wetten.length, "elke wet ligt op hooguit één plek");
  bewaakGrid(s);
  assert.deepEqual([...s.beurtvolgorde].sort(), Object.keys(s.families).sort());
  // Er is altijd precies één ding aan de hand: een beurt, een vraag of het einde. Eén optie mag alleen als er ook iets mag dat er niet bij staat.
  assert.ok(s.vraag ? s.vraag.opties.length > 1 || s.vraag.incentive || s.vraag.reis : s.beurt !== null || s.fase === "einde");
  for (const id of s.beurtvolgorde) {
    const eigen = s.incentives.filter((x) => x.eigenaar === id);
    assert.ok(eigen.filter((x) => x.beloning === "stap").length <= 1 && eigen.filter((x) => x.beloning !== "stap").length <= 3, "voorraad Incentives");
  }
  assert.ok(s.incentives.every((x) => x.deelnemers.length >= 2 && !x.deelnemers.includes(x.eigenaar)));
}

const TAPKAARTEN = ["de-zwarte-kaper", "kolonel-reyk", "veteraan-kade", "bergingskapitein", "protocolchef", "dubbelagent", "gezant-mira", "smokkelaarsloods", "admiraal-thessaly"].map((k) => `OK-${k}`);

const LIGGERS = ["ploegbaas-mei", "sluismeester-kaan", "noor-haddad", "livia-castellane", "amara-diallo"].map((k) => `OK-${k}`);

/** Partijen waarin elke familie veel vloten en geld heeft; in twee bestanden, zodat ze naast elkaar lopen. */
export function vloten(van: number, tot: number): void {
  test(`willekeurige partijen ${van} tot ${tot} met veel vloten: het hele grid en de personages komen aan bod en blijven kloppen`, () => {
    const gezien = new Set<string>();
    for (let i = van; i < tot; i++) {
      const { logboek } = speelUit(`ruimte-${i}`, ALLE.slice(0, 3 + (i % 3)), bewaakt, (s) => {
        for (const f of Object.values(s.families)) {
          Object.assign(f, { geld: 200, materialen: 60 });
          Object.assign(f.sporen, { T: 6, D: 7, I: 8 });
          f.techniek.push("IN-engineering-bay-l1:upgrade");
        }
        s.pot = 300;
        s.potMaterialen = 100;
        // In de helft van de partijen zijn twee hemellichamen in laag 2 al bezet en bewaakt, zodat er ook tegen verdedigingswerken gevochten wordt.
        const bewaakt = s.laagdecks["2"].filter((k) => inhoud.hemellichamen.get(k)!.soort === "hemellichaam").slice(0, 2 * (i % 2));
        bewaakt.forEach((k, j) => {
          const bezetter = s.beurtvolgorde[j]!;
          leg(s, vak(2, 1 + 2 * j), k);
          const werk = { id: `S${s.teller++}`, aanval: 1, verdediging: 3, schade: 0, fiche: null, drone: false };
          Object.assign(s.grid[vak(2, 1 + 2 * j)]!, { bezetter, ingenomen: [bezetter], werk });
        });
        // Elke familie begint met een paar kaarten die je omdraait, zodat ook die vaak aan bod komen.
        // In een op de vijf partijen ligt De Zwarte Kaper op de lijn in plaats van bij een familie, zodat hij ook vervalt en een piratenschip brengt.
        const kaperOpLijn = (k: string) => i % 5 === 0 && k === "OK-de-zwarte-kaper";
        const kaarten = s.ontwikkelstapel.filter((k) => TAPKAARTEN.includes(k) && !kaperOpLijn(k));
        s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => !kaarten.includes(k));
        kaarten.forEach((k, j) => s.families[s.beurtvolgorde[(i + j) % s.beurtvolgorde.length]!]!.kaarten.push(k));
        // En de personages die op het bord blijven, vallen in de eerste ronden.
        const liggers = s.ontwikkelstapel.filter((k) => LIGGERS.includes(k) || kaperOpLijn(k));
        s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => !liggers.includes(k));
        liggers.forEach((k, j) => s.ontwikkelstapel.push(s.lijn.splice(5 - j, 1, k)[0]!));
      });
      for (const g of logboek) gezien.add(g.soort);
    }
    for (const soort of ["ontdekking", "gevecht", "gesneuveld", "terugtocht", "claim", "inname", "bezetting", "safe-haven", "piraat", "landing", "verval", "incentive", "tap", "evacuatie", "op-bord", "blokje", "vertrek", "verdedigingswerk"]) {
      assert.ok(gezien.has(soort), `${soort} komt voor`);
    }
  });
}
