/**
 * Speelt oefenpartijen en schrijft voor elke bewaarde stand de kenmerken en het doel weg (float32).
 * node src/oefen.ts <van> <tot> <uitbestand> <namenbestand> [gewichten] [temperatuur] [dwaal]
 */
import { existsSync, readFileSync, openSync, writeSync, closeSync, writeFileSync } from "node:fs";
import { Motor } from "../../motor/src/motor.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { Kenmerken, spoorVp } from "./kenmerken.ts";
import { zetSnelleKloonAan } from "./kloon.ts";
import { Netwerk } from "./netwerk.ts";
import { speel } from "./spel.ts";
import { Denker, geleerd, vuistregel } from "./speler.ts";

export const LAMBDA = 0.96;
/** Verliest de hele tafel, dan is dat voor iedereen erger dan ruim verliezen. */
const VERLOREN = -20;
const WINST = 6;
const FAMILIES = ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"];

const leesNet = (pad: string) => {
  const b = readFileSync(pad);
  return new Netwerk(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
};

const [van, tot, uit, namen, gewichten = "", temperatuur = "0.4", dwaal = "0.03"] = process.argv.slice(2) as [string, string, string, string];
zetSnelleKloonAan();
const motor = new Motor(laadVanSchijf());
const kenmerken = new Kenmerken(motor.inhoud);
if (!existsSync(namen)) {
  const lijst = kenmerken.verzamel(motor.nieuwSpel({ zaad: "namen", families: FAMILIES }).staat);
  writeFileSync(namen, JSON.stringify(lijst));
}
kenmerken.vastleggen(JSON.parse(readFileSync(namen, "utf8")));
const net = gewichten && gewichten !== "-" ? leesNet(gewichten) : null;
const oordeel = net ? geleerd(net, kenmerken) : vuistregel(motor);
const bestand = openSync(uit, "w");
const som = { partijen: 0, fouten: 0, verloren: 0, vp: 0, winst: 0, spelers: 0 };

for (let i = Number(van); i < Number(tot); i++) {
  const toeval = new Toeval(Toeval.begin(`oefen-${i}`));
  const families = toeval.schud(FAMILIES).slice(0, i % 5 < 3 ? 4 : i % 5 === 3 ? 3 : 5);
  const speler = new Denker(net ? "geleerd" : "vuistregel", motor, oordeel, toeval, { temperatuur: Number(temperatuur), dwaal: Number(dwaal) });
  const rijen: Record<string, Float32Array[]> = Object.fromEntries(families.map((f) => [f, []]));
  try {
    const { staat } = speel(motor, `oefen-${i}`, families, Object.fromEntries(families.map((f) => [f, speler])), {
      naZet(voor, zet, na) {
        if (na.fase === "einde") return;
        rijen[zet.speler]!.push(zet.soort === "beeindig-beurt" ? kenmerken.lees(voor, zet.speler, true) : kenmerken.lees(na, zet.speler));
      },
    });
    const verloren = staat.uitslag!.verloren;
    const vp = Object.fromEntries(families.map((f) => [f, staat.families[f]!.vp + spoorVp(staat.families[f]!)]));
    for (const f of families) {
      const anderen = families.filter((x) => x !== f);
      const winnaar = staat.uitslag!.stand[0]?.speler === f;
      let doel = verloren ? VERLOREN : vp[f]! - anderen.reduce((n, x) => n + vp[x]!, 0) / anderen.length + (winnaar ? WINST : 0);
      const lijst = rijen[f]!;
      const w = kenmerken.aantal;
      for (let t = lijst.length - 1; t >= 0; t--) {
        const x = lijst[t]!;
        if (toeval.getal(3) === 0) {
          const rij = new Float32Array(w + 1);
          rij.set(x);
          rij[w] = doel;
          writeSync(bestand, new Uint8Array(rij.buffer));
        }
        if (net) doel = LAMBDA * doel + (1 - LAMBDA) * net.waarde(x);
      }
      som.vp += vp[f]!;
      som.spelers++;
    }
    som.partijen++;
    if (verloren) som.verloren++;
  } catch (fout) {
    som.fouten++;
    const { log = [], message, stack } = fout as Error & { log?: unknown[] };
    writeFileSync(`${uit}.fout-${i}.json`, JSON.stringify({ zaad: `oefen-${i}`, families, fout: message, stack, zetten: log }));
  }
}
closeSync(bestand);
console.log(JSON.stringify({ ...som, vp: som.vp / Math.max(1, som.spelers) }));
