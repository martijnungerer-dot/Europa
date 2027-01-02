import { vervul } from "./incentives.ts";
import { isWerkplaats } from "./inhoud.ts";
import type { Tafel } from "./tafel.ts";
import { tegelprijs } from "./wetten.ts";

/** Per beurtvolgorde in stap 7a, plus wat Bouwploeg al gebruikte of een laagbonus erbij gaf (§5). */
export const MAX_AANSCHAF = 2;

/** Zoveel VP krijgt wie zelf een tegel van level 1, 2, 3 of 4 koopt; de pot geeft niemand VP (§9). */
export const TEGEL_VP = [0, 0, 2, 3];

/** De plekken voor tegels per level bij n spelers (§9). */
export const tegelplekken = (n: number): number[] => [n + 4, n + 1, n - 1, n - 2];

export const plekVrij = (tafel: Tafel, level: number): boolean =>
  tafel.staat.tegels.filter((t) => tafel.tegel(t.id).level === level && !isWerkplaats(t.id)).length < tegelplekken(Object.keys(tafel.staat.families).length)[level - 1]!;

/** Het bord van Huis Halden: één keer per spel 2 geld korting in stap 7a (§4). */
export const BORDKORTING = 2;

/** De tegels die deze familie nu kan kopen; `kwijt` is geld dat zij eerst nog uitgeeft, `korting` gaat van de prijs af. */
export function koopbareTegels(tafel: Tafel, speler: string, kwijt = 0, korting = 0): string[] {
  const familie = tafel.familie(speler);
  return tafel.staat.aanbod.filter((id) => {
    const tegel = tafel.tegel(id);
    return (
      familie.geld - kwijt >= tegelprijs(tafel, id) - korting &&
      familie.materialen >= tegel.aanschafMaterialen &&
      plekVrij(tafel, tegel.level) &&
      tafel.tekort(speler, tegel.voorwaarde) === null
    );
  });
}

export function bouw(tafel: Tafel, id: string, { nieuw = false, koper }: { nieuw?: boolean; koper?: string } = {}): void {
  tafel.staat.aanbod = tafel.staat.aanbod.filter((x) => x !== id);
  tafel.staat.tegels.push({ id, actief: true, ...(nieuw && { nieuw: true as const }), ...(koper !== undefined && { koper }) });
}

/** Betaalt een tegel en legt hem neer; de tokens geeft de aanroeper, na zijn eigen vervolgstappen. */
export function koopTegel(tafel: Tafel, speler: string, id: string, nieuw = false, korting = 0): void {
  const { naam, level, aanschafMaterialen } = tafel.tegel(id);
  const familie = tafel.familie(speler);
  familie.geld -= Math.max(0, tegelprijs(tafel, id) - korting);
  familie.materialen -= aanschafMaterialen;
  bouw(tafel, id, { nieuw, koper: speler });
  tafel.meld("aanschaf", `${tafel.huis(speler)} koopt ${naam} (level ${level})`, speler);
  const vp = TEGEL_VP[level - 1]!;
  if (vp === 0) return;
  familie.vp += vp;
  tafel.meld("vp", `${tafel.huis(speler)} krijgt ${vp} VP voor ${naam}`, speler);
}

/** Een tegel buiten de bouwstap van de statusfase; hij telt mee voor het maximum per generatie (§14, Bijlage B), behalve met Versnelde Bouw (§7). */
export function koopTussendoor(tafel: Tafel, speler: string, id: string, nieuw: boolean, bovenop = false): void {
  const { naam, tokens } = tafel.tegel(id);
  koopTegel(tafel, speler, id, nieuw);
  if (!bovenop) tafel.familie(speler).extraAanschaf -= 1;
  if (tokens.length > 0) tafel.geef(speler, tokens, naam);
  vervul(tafel, speler, { soort: "tegel", actie: "kopen", tegel: id });
}
