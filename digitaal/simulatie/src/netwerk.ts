/** Een klein neuraal netwerk: gewichten uit een binair bestand (float32), twee verborgen lagen met ReLU. */
export class Netwerk {
  readonly n: number;
  readonly h1: number;
  readonly h2: number;
  readonly #w1: Float32Array;
  readonly #b1: Float32Array;
  readonly #w2: Float32Array;
  readonly #b2: Float32Array;
  readonly #w3: Float32Array;
  readonly #b3: number;
  readonly #a: Float32Array;

  constructor(getallen: Float32Array) {
    const [n, h1, h2] = getallen as unknown as [number, number, number];
    let i = 3;
    const pak = (k: number) => getallen.slice(i, (i += k));
    [this.n, this.h1, this.h2] = [n, h1, h2];
    this.#w1 = pak(n * h1);
    this.#b1 = pak(h1);
    this.#w2 = pak(h1 * h2);
    this.#b2 = pak(h2);
    this.#w3 = pak(h2);
    this.#b3 = pak(1)[0]!;
    this.#a = new Float32Array(h1);
  }

  waarde(x: Float32Array): number {
    const { n, h1, h2 } = this;
    const a = this.#a;
    a.set(this.#b1);
    for (let i = 0; i < n; i++) {
      const v = x[i]!;
      if (v === 0) continue;
      const begin = i * h1;
      for (let j = 0; j < h1; j++) a[j]! += v * this.#w1[begin + j]!;
    }
    let uit = this.#b3;
    for (let k = 0; k < h2; k++) {
      let som = this.#b2[k]!;
      for (let j = 0; j < h1; j++) if (a[j]! > 0) som += a[j]! * this.#w2[j * h2 + k]!;
      if (som > 0) uit += som * this.#w3[k]!;
    }
    return uit;
  }
}
