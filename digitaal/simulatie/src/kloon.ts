/**
 * De motor kopieert bij elke zet de hele stand met structuredClone. De stand is gewone JSON-achtige data,
 * dus een eenvoudige kopie geeft hetzelfde en is een paar keer sneller. test/simulatie.test.ts controleert dat.
 */
export function kloon<T>(x: T): T {
  if (typeof x !== "object" || x === null) return x;
  if (Array.isArray(x)) {
    const uit = x.slice();
    for (let i = 0; i < uit.length; i++) if (typeof uit[i] === "object" && uit[i] !== null) uit[i] = kloon(uit[i]);
    return uit as T;
  }
  const uit = { ...x } as Record<string, unknown>;
  for (const k in uit) {
    const deel = uit[k];
    if (typeof deel === "object" && deel !== null) uit[k] = kloon(deel);
  }
  return uit as T;
}

export const echteKloon = globalThis.structuredClone;
export function zetSnelleKloonAan(): void {
  globalThis.structuredClone = kloon as typeof structuredClone;
}
