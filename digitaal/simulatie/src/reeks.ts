/**
 * Speelt een reeks partijen en schrijft per partij één regel JSON.
 * node src/reeks.ts <naam> <van> <tot> <uitbestand> <aantal spelers of 0 voor wisselend> <spelers, met komma's; de laatste vult de tafel> [bewaak]
 * De families en de plekken aan tafel worden geloot. Een fout komt met alle zetten in <uitbestand>.fout-<n>.json.
 */
import { appendFileSync, writeFileSync } from "node:fs";
import { Toeval } from "../../motor/src/toeval.ts";
import { speel } from "./spel.ts";
import { FAMILIES, maakSpeler, opstelling } from "./tafels.ts";

const [naam, van, tot, uit, aantal, lijst, bewaak] = process.argv.slice(2) as [string, string, string, string, string, string, string?];
const o = opstelling(process.env.GEWICHTEN, process.env.KENMERKEN);
const soorten = lijst.split(",");
const { bewaakt } = bewaak ? await import("../../motor/test/bewaking.ts") : { bewaakt: () => {} };
writeFileSync(uit, "");
for (let i = Number(van); i < Number(tot); i++) {
  const zaad = `${naam}-${i}`;
  const toeval = new Toeval(Toeval.begin(`spelers-${zaad}`));
  const n = Number(aantal) || 3 + (i % 3);
  const families = toeval.schud(FAMILIES).slice(0, n);
  const spelers = Object.fromEntries(families.map((f, k) => [f, maakSpeler(soorten[Math.min(k, soorten.length - 1)]!, o, toeval)]));
  // De plek aan tafel hangt niet af van het soort speler.
  const tafel = toeval.schud(families);
  try {
    const { verslag } = speel(o.motor, zaad, tafel, spelers, bewaak ? { naZet: (_, __, na) => na.fase !== "einde" && bewaakt(na) } : {});
    appendFileSync(uit, `${JSON.stringify(verslag)}\n`);
  } catch (fout) {
    const { log = [], message, stack } = fout as Error & { log?: unknown[] };
    writeFileSync(`${uit}.fout-${i}.json`, JSON.stringify({ zaad, families: tafel, spelers: Object.fromEntries(Object.entries(spelers).map(([f, s]) => [f, s.naam])), fout: message, stack, zetten: log }));
    console.log(`fout in ${zaad}: ${message.split("\n")[0]}`);
  }
}
