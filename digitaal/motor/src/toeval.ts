/**
 * Toeval met een zaadgetal (mulberry32). De stand is één getal in de spelstaat,
 * zodat hetzelfde zaad en dezelfde zetten altijd hetzelfde spel geven.
 */
export class Toeval {
  stand: number;

  constructor(stand: number) {
    this.stand = stand;
  }

  static begin(zaad: string): number {
    let h = 2166136261;
    for (const teken of zaad) h = Math.imul(h ^ teken.codePointAt(0)!, 16777619);
    return h >>> 0;
  }

  /** Een geheel getal van 0 tot en met grens - 1. */
  getal(grens: number): number {
    this.stand = (this.stand + 0x6d2b79f5) >>> 0;
    let t = this.stand;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * grens);
  }

  schud<T>(lijst: readonly T[]): T[] {
    const uit = [...lijst];
    for (let i = uit.length - 1; i > 0; i--) {
      const j = this.getal(i + 1);
      [uit[i], uit[j]] = [uit[j]!, uit[i]!];
    }
    return uit;
  }
}
