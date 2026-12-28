import type { Tafel } from "./tafel.ts";

/** Per beurtvolgorde in stap 7a, plus wat Bouwploeg al gebruikte of een laagbonus erbij gaf (§5). */
export const MAX_AANSCHAF = 2;

/** De plekken voor tegels per level bij n spelers (§9). */
export const tegelplekken = (n: number): number[] => [n + 4, n + 1, n - 1, n - 2];

export const plekVrij = (tafel: Tafel, level: number): boolean =>
  tafel.staat.tegels.filter((t) => tafel.tegel(t.id).level === level).length < tegelplekken(Object.keys(tafel.staat.families).length)[level - 1]!;

/** De tegels die deze familie nu kan kopen; `kwijt` is geld dat zij eerst nog uitgeeft. */
export function koopbareTegels(tafel: Tafel, speler: string, kwijt = 0): string[] {
  const familie = tafel.familie(speler);
  return tafel.staat.aanbod.filter((id) => {
    const tegel = tafel.tegel(id);
    return (
      familie.geld - kwijt >= tegel.aanschafGeld &&
      familie.materialen >= tegel.aanschafMaterialen &&
      plekVrij(tafel, tegel.level) &&
      tafel.tekort(speler, tegel.voorwaarde) === null
    );
  });
}

export function bouw(tafel: Tafel, id: string, nieuw = false): void {
  tafel.staat.aanbod = tafel.staat.aanbod.filter((x) => x !== id);
  tafel.staat.tegels.push({ id, actief: true, ...(nieuw ? { nieuw: true as const } : {}) });
}

/** Betaalt een tegel en legt hem neer; de tokens geeft de aanroeper, na zijn eigen vervolgstappen. */
export function koopTegel(tafel: Tafel, speler: string, id: string, nieuw = false): void {
  const { naam, level, aanschafGeld, aanschafMaterialen } = tafel.tegel(id);
  const familie = tafel.familie(speler);
  familie.geld -= aanschafGeld;
  familie.materialen -= aanschafMaterialen;
  bouw(tafel, id, nieuw);
  tafel.meld("aanschaf", `${tafel.huis(speler)} koopt ${naam} (level ${level})`, speler);
}
