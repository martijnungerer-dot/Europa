import { weigerBeurtzet } from "../../../motor/src/biedfase.ts";
import type { MogelijkeZet, Zet } from "../../../motor/src/index.ts";
import { Tafel } from "../../../motor/src/tafel.ts";
import { useBlad, type Hand, type Tafelblad } from "../Deel.tsx";
import { HUIS, inhoud } from "../spel.ts";
import { levering } from "../teksten.ts";
import { scheepsvorm } from "./doelwitten.ts";
import { Stukplaatje } from "./stukbeeld.tsx";

type Werfzet = Extract<Zet, { soort: "scheepswerf" }>;
export type Werfkeus = "2-1" | "1-2" | "2-2" | "werk";
const zelfde = (a: readonly string[], b: readonly string[]) => [...a].sort().join() === [...b].sort().join();
const vormVan = (type: string) => { const [a, v] = type.split("-").map(Number); return { t: scheepsvorm(a!, v!) }; };

const magWerf = (zetten: MogelijkeZet[], waar: string) => zetten.flatMap(({ zet, reden }) => (zet.soort === "scheepswerf" && !reden && (zet.werkplaats ?? "") === waar ? [zet] : []));
/** Wat er in je hand komt als je hier op de werf nog een schip (of verdedigingswerk) bij neemt; null als dat niet kan. */
export function werfstap(blad: Tafelblad, waar: string, wat: Werfkeus): Hand | null {
  const { drie } = blad;
  const nu = drie!.hand?.werf?.waar === waar ? drie!.hand.werf : { waar, koop: [], werken: 0 };
  const straks = { ...nu };
  if (wat === "werk") straks.werken += 1;
  else straks.koop = [...nu.koop, wat];
  return werfhand(blad, straks);
}

/** Een aankoop op de werf als iets om neer te leggen: waar hij heen kan, en wat er dan gebeurt. */
export function werfhand({ zetten, spel, zicht, doe }: Tafelblad, straks: NonNullable<Hand["werf"]>): Hand | null {
  const { koop, werken } = straks;
  const mag = magWerf(zetten, straks.waar);
  const tafel = new Tafel(spel.staat, inhoud);
  const leeg = koop.length === 0;
  const kan: Werfzet[] = leeg
    ? mag.filter((z) => z.vloot === "geen" && z.werken === werken)
    : mag.filter((z) => z.vloot !== "geen" && zelfde(z.koop, koop)).map((z) => (werken > 0 ? { ...z, werken } : z)).filter((z) => werken === 0 || weigerBeurtzet(tafel, z) === null);
  if (kan.length === 0) return null;
  const opties = new Map<string, () => void>();
  for (const z of kan) if (z.vloot !== "geen") opties.set(z.vloot === "nieuw" ? `vak:${z.vak}` : `vloot:${z.vloot}`, () => doe(z));
  // Mag er geen nieuwe vloot meer bij, dan is het vakje van een vloot waar het schip bij kan ook goed.
  for (const z of kan) {
    const vak = zicht.vloten.find((v) => v.id === z.vloot)?.vak;
    if (vak != null && !opties.has(`vak:${vak}`)) opties.set(`vak:${vak}`, () => doe(z));
  }
  const schepen = koop.map(vormVan);
  return {
    vorm: schepen.length > 0 ? { soort: "vloot", kleur: HUIS[spel.kijker]!.kleur, schepen } : { soort: "techfiche", teken: "werk" },
    titel: levering(koop, werken), opties, vast: false, moet: true, opGrid: true, werf: straks,
    ...(leeg && { klaar: () => doe(kan[0]!) }),
  };
}

/** De werf zonder eigen kaartbeeld, zoals de Vashti Fabriek: de schepen zelf zijn de knoppen. */
export function Werfknoppen({ waar, reden }: { waar: string; reden: string | null }) {
  const blad = useBlad();
  if (reden) return <p className="zacht">{reden}</p>;
  return (
    <div className="werfknoppen">
      {(["2-1", "1-2", "2-2", "werk"] as const).map((wat) => {
        const hand = werfstap(blad, waar, wat);
        if (!hand && wat === "werk") return null;
        return (
          <button key={wat} disabled={!hand} onClick={() => hand && blad.drie!.pak(hand)} aria-label={wat === "werk" ? "Verdedigingswerk 1-3" : `Schip ${wat}`}>
            <Stukplaatje stuk={wat === "werk" ? { soort: "techfiche", teken: "werk" } : { soort: "vloot", kleur: HUIS[blad.spel.kijker]!.kleur, schepen: [vormVan(wat)] }} breed={84} />
            <b>{wat === "werk" ? "1-3" : wat}</b>
          </button>
        );
      })}
    </div>
  );
}
export const heeftWerf = (zetten: MogelijkeZet[]) => zetten.some((z) => z.zet.soort === "scheepswerf");
