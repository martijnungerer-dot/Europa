/**
 * Meet wat een onderdeel waard is: dezelfde stand wordt een paar keer verder gespeeld, met en zonder een gratis extra.
 * node src/giften.ts <van> <tot> <uitbestand> <groep: personages|middelen|techniek|facties>
 *
 * Er wordt gespeeld tot het begin van de volgende generatie (of het einde); daar schat het netwerk de rest.
 * Zo is het verschil per meting veel kleiner dan de toevallige spreiding van een hele partij.
 * Met EINDE=1 wordt elke partij uitgespeeld: meer toeval, maar het oordeel van het netwerk telt dan niet mee.
 */
import { appendFileSync, writeFileSync } from "node:fs";
import { voerKoopeffect } from "../../motor/src/biedfase.ts";
import { beloon } from "../../motor/src/facties.ts";
import { koopeffect } from "../../motor/src/personages.ts";
import type { Staat } from "../../motor/src/staat.ts";
import { gaVerder } from "../../motor/src/stappen.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { spoorVp } from "./kenmerken.ts";
import { kloon } from "./kloon.ts";
import { FAMILIES, maakSpeler, opstelling, type Opstelling } from "./tafels.ts";

type Gift = { id: string; geef(t: Tafel, wie: string): boolean };

const [van, tot, uit, groep] = process.argv.slice(2) as [string, string, string, string];
const o = opstelling(process.env.GEWICHTEN, process.env.KENMERKEN);
const { motor } = o;
const NIETS: Gift = { id: "niets", geef: () => true };

/** Haalt een personage van de stapel waar hij ligt; van de lijn halen verandert te veel. */
function pakKaart(s: Staat, kaart: string): boolean {
  for (const stapel of ["ontwikkelstapel", "aflegstapel", "uitSpel"] as const) {
    const i = s[stapel].indexOf(kaart);
    if (i >= 0) return (s[stapel].splice(i, 1), true);
  }
  return false;
}

const personages: Gift[] = [...motor.inhoud.ontwikkelingskaarten.values()].map((k) => ({
  id: k.id,
  geef(t, wie) {
    const effect = koopeffect(t, k.id);
    if ((!k.opbrengst && !effect) || t.tekort(wie, k.voorwaarde) || effect?.weiger?.(t, wie) || !pakKaart(t.staat, k.id)) return false;
    voerKoopeffect(t, wie, k.id);
    return true;
  },
}));

const doe = (id: string, wat: (t: Tafel, wie: string) => void): Gift => ({ id, geef: (t, wie) => (wat(t, wie), true) });
const token = (spoor: "G" | "T" | "D" | "I"): Gift => ({ id: `stap ${spoor}`, geef: (t, wie) => t.familie(wie).sporen[spoor] < (spoor === "G" || spoor === "T" ? 9 : 10) && (t.token(wie, spoor, 1), true) });
const middelen: Gift[] = [
  doe("3 geld", (t, w) => { t.familie(w).geld += 3; }),
  doe("6 geld", (t, w) => { t.familie(w).geld += 6; }),
  doe("2 materialen", (t, w) => { t.familie(w).materialen += 2; }),
  doe("2 invloed", (t, w) => { t.familie(w).invloed += 2; }),
  doe("1 P", (t, w) => { t.familie(w).P += 1; }),
  doe("1 legitimiteit", (t, w) => { t.familie(w).legitimiteit += 1; }),
  doe("1 invloedskaart", (t, w) => t.geef(w, [{ soort: "invloedskaarten", aantal: 1 }], "gift")),
  doe("1 hoofdactie", (t) => { t.staat.beurt!.hoofdacties += 1; }),
  doe("1 gridactie", (t) => { t.staat.beurt!.gridacties += 1; }),
  doe("1 schip", (t, w) => t.geef(w, [{ soort: "schip" }], "gift")),
  doe("1 VP", (t, w) => { t.familie(w).vp += 1; }),
  token("G"), token("T"), token("D"), token("I"),
];

const techniek: Gift[] = [...motor.inhoud.techniek.values()].filter((x) => x.soort !== "fiche" && x.werking).map((x) => ({
  id: x.id,
  geef(t, wie) {
    const f = t.familie(wie);
    const drempel = [1, 3, 6, 9][x.level - 1]!;
    if (f.techniek.includes(x.id) || f.sporen.T < drempel) return false;
    f.techniek.push(x.id);
    return true;
  },
}));

const facties: Gift[] = motor.inhoud.facties.flatMap(({ id }) => [1, 2, 3].map((plaats) => ({
  id: `${id}:${plaats}`,
  geef(t: Tafel, wie: string) {
    beloon(t, wie, id, plaats);
    const f = t.familie(wie);
    // De tijdelijke P komt normaal net voor deze beurt; de stemming en haar 2 VP zitten er niet in.
    f.P += f.latereP;
    f.latereP = 0;
    return true;
  },
})));

const GROEPEN: Record<string, { giften: Gift[]; perStand: number; start: (s: Staat) => boolean }> = {
  personages: { giften: personages, perStand: 7, start: () => true },
  middelen: { giften: middelen, perStand: 7, start: () => true },
  techniek: { giften: techniek, perStand: 7, start: () => true },
  facties: { giften: facties, perStand: 7, start: (s) => s.ronde === 1 && s.generatie >= 2 },
};
const { giften, perStand, start } = GROEPEN[groep]!;

interface Uitkomst { marge: number; vp: number }

/** Speelt verder tot de eerste biedbeurt van de volgende generatie. */
function vervolg(o: Opstelling, begin: Staat, wie: string, zaad: string): Uitkomst {
  const toeval = new Toeval(Toeval.begin(zaad));
  const speler = maakSpeler("geleerd", o, toeval);
  let s = begin;
  const g = s.generatie;
  for (let i = 0; i < 6000 && s.fase !== "einde" && (process.env.EINDE || !(s.generatie > g && s.beurt)); i++) {
    s = motor.doe(s, speler.kies(s, motor.zetten(s).filter((z) => z.reden === null).map((z) => z.zet))).staat;
  }
  const f = s.families[wie]!;
  if (s.fase !== "einde") return { marge: o.oordeel.waarde(s, wie, false), vp: f.vp };
  const vp = (id: string) => s.families[id]!.vp + spoorVp(s.families[id]!);
  const anderen = Object.keys(s.families).filter((x) => x !== wie);
  return { marge: s.uitslag!.verloren ? -20 : vp(wie) - anderen.reduce((n, x) => n + vp(x), 0) / anderen.length + (s.uitslag!.stand[0]!.speler === wie ? 6 : 0), vp: vp(wie) };
}

writeFileSync(uit, "");
for (let i = Number(van); i < Number(tot); i++) {
  const zaad = `gift-${groep}-${i}`;
  const toeval = new Toeval(Toeval.begin(zaad));
  const families = toeval.schud(FAMILIES).slice(0, 4);
  const speler = maakSpeler("geleerd", o, toeval);
  let s = motor.nieuwSpel({ zaad, families }).staat;
  // Uit elke partij één stand per generatie, bij een willekeurige beurt.
  const doel = new Map([1, 2, 3, 4, 5].map((g) => [g, groep === "facties" ? toeval.getal(4) : toeval.getal(20)]));
  const teller = new Map<number, number>();
  while (s.fase !== "einde") {
    const beurt = s.beurt && !s.vraag && s.beurt.hoofdacties === 1 && s.beurt.gridacties >= 1 && !s.beurt.laatsteTegel ? s.beurt : null;
    const g = s.generatie;
    if (beurt && start(s)) {
      const nr = teller.get(g) ?? 0;
      teller.set(g, nr + 1);
      if (nr === doel.get(g)) {
        const wie = beurt.speler;
        const mogelijk = toeval.schud(giften).slice(0, perStand + 6);
        const regel: Record<string, Uitkomst & { nu: number }> = {};
        let aantal = 0;
        for (const gift of [NIETS, ...mogelijk]) {
          if (aantal > perStand) break;
          try {
            const t = new Tafel(kloon(s), motor.inhoud);
            if (!gift.geef(t, wie)) continue;
            gaVerder(t);
            const nu = o.oordeel.waarde(t.staat, wie, false);
            regel[gift.id] = { ...vervolg(o, t.staat, wie, `${zaad}-${g}`), nu };
            aantal++;
          } catch (fout) {
            console.log(`fout bij ${gift.id} in ${zaad}: ${(fout as Error).message.split("\n")[0]}`);
          }
        }
        appendFileSync(uit, `${JSON.stringify({ g, ronde: s.ronde, uit: regel })}\n`);
      }
    }
    s = motor.doe(s, speler.kies(s, motor.zetten(s).filter((z) => z.reden === null).map((z) => z.zet))).staat;
  }
}
