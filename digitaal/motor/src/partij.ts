import type { Motor } from "./motor.ts";
import type { Spelopties } from "./opzet.ts";
import type { Gebeurtenis, Staat, Zet } from "./staat.ts";
import { Regelfout } from "./tafel.ts";

/** Ophogen als dezelfde zetten door een wijziging in de motor iets anders opleveren. */
export const MOTORVERSIE = 35;

export interface OpgeslagenPartij {
  versie: number;
  inhoud: string;
  opties: Spelopties;
  zetten: Zet[];
}

/** Een partij aan één scherm: zetten doen, terugdraaien, opslaan en terugspelen. */
export class Partij {
  readonly #motor: Motor;
  readonly #opties: Spelopties;
  readonly #zetten: Zet[] = [];
  #staat: Staat;
  #logboek: Gebeurtenis[];
  #terug: { staat: Staat; logboek: number }[] = [];

  private constructor(motor: Motor, opties: Spelopties) {
    const { staat, gebeurtenissen } = motor.nieuwSpel(opties);
    this.#motor = motor;
    this.#opties = opties;
    this.#staat = staat;
    this.#logboek = gebeurtenissen;
  }

  static nieuw(motor: Motor, opties: Spelopties): Partij {
    return new Partij(motor, opties);
  }

  static laad(motor: Motor, opslag: OpgeslagenPartij): Partij {
    if (opslag.versie !== MOTORVERSIE || opslag.inhoud !== motor.kenmerk) {
      throw new Regelfout("Deze partij is opgeslagen met een andere versie van de motor of van data/");
    }
    const partij = new Partij(motor, opslag.opties);
    for (const zet of opslag.zetten) partij.doe(zet);
    return partij;
  }

  get staat(): Staat {
    return this.#staat;
  }

  /** Alle gebeurtenissen, ook de geheime. Toon spelers alleen logboekVoor. */
  get logboek(): readonly Gebeurtenis[] {
    return this.#logboek;
  }

  logboekVoor(kijker: string): Gebeurtenis[] {
    return this.#logboek.filter((g) => !g.alleenVoor || g.alleenVoor === kijker);
  }

  doe(zet: Zet): void {
    const vorige = { staat: this.#staat, logboek: this.#logboek.length };
    const uit = this.#motor.doe(this.#staat, zet);
    this.#staat = uit.staat;
    this.#logboek.push(...uit.gebeurtenissen);
    this.#zetten.push(zet);
    // Terugdraaien kan binnen de beurt, tot er nieuwe informatie vrijkomt (besluit 15-12-2026, K3b).
    if (uit.onthuld || !vorige.staat.beurt || zet.soort === "beeindig-beurt") this.#terug = [];
    else this.#terug.push(vorige);
  }

  get kanOngedaan(): boolean {
    return this.#terug.length > 0;
  }

  maakOngedaan(): void {
    const vorige = this.#terug.pop();
    if (!vorige) throw new Regelfout("Er is niets dat je ongedaan kunt maken");
    this.#staat = vorige.staat;
    this.#logboek.length = vorige.logboek;
    this.#zetten.pop();
  }

  opslaan(): OpgeslagenPartij {
    return { versie: MOTORVERSIE, inhoud: this.#motor.kenmerk, opties: this.#opties, zetten: [...this.#zetten] };
  }
}
