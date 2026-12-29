import { Partij, Regelfout, type Gebeurtenis, type Motor, type MogelijkeZet, type OpgeslagenPartij, type Staat, type Zet, type Zicht } from "../../motor/src/index.ts";

type Spelopties = OpgeslagenPartij["opties"];

export interface Opslag {
  afdekken: boolean;
  partij: OpgeslagenPartij;
}

const MIDDELEN = [
  ["geld", "geld"],
  ["materialen", "mat."],
  ["invloed", "invloed"],
  ["legitimiteit", "legitimiteit"],
  ["P", "P"],
  ["vp", "VP"],
] as const;
/** Bij deze zetten komt er een kaart bij op de lijn, maar de eigen kosten staan gewoon op de kaart. */
const KOSTEN_BEKEND = ["koop-kaart", "koop-af"];

/**
 * Een partij aan één scherm. Binnen je beurt is alles terug te nemen tot je op Volgende drukt, behalve als er
 * nieuwe informatie vrijkwam (Martijn, 28-12-2026). Een keuze buiten je eigen beurt staat pas vast na Volgende.
 */
export class Verloop {
  readonly motor: Motor;
  /** Tussen twee families in gaat er een scherm over de stand. */
  readonly afdekken: boolean;
  readonly #partij: Partij;
  /** Een gekozen antwoord dat pas na Volgende geldt. */
  concept: Zet | null = null;
  /** De laatste zet gaf nieuwe informatie. */
  nieuweInformatie = false;
  #kijker: string | null = null;
  /** Tot waar elke familie het logboek al zag. */
  #gelezen: Record<string, number> = {};

  private constructor(motor: Motor, partij: Partij, afdekken: boolean) {
    this.motor = motor;
    this.#partij = partij;
    this.afdekken = afdekken;
    if (!afdekken) this.toon();
  }

  static nieuw(motor: Motor, opties: Spelopties, afdekken: boolean): Verloop {
    return new Verloop(motor, Partij.nieuw(motor, opties), afdekken);
  }

  static laad(motor: Motor, { partij, afdekken }: Opslag): Verloop {
    return new Verloop(motor, Partij.laad(motor, partij), afdekken);
  }

  opslaan(): Opslag {
    return { afdekken: this.afdekken, partij: this.#partij.opslaan() };
  }

  get staat(): Staat {
    return this.#partij.staat;
  }

  /** Wie er nu iets moet doen; null als het spel is afgelopen. */
  get actief(): string | null {
    const { vraag, beurt } = this.staat;
    return vraag?.speler ?? beurt?.speler ?? null;
  }

  get kijker(): string {
    return this.#kijker ?? this.actief ?? this.staat.beurtvolgorde[0]!;
  }

  get bedekt(): boolean {
    return this.actief !== null && this.actief !== this.#kijker;
  }

  get zicht(): Zicht {
    return this.motor.zicht(this.staat, this.kijker);
  }

  get logboek(): Gebeurtenis[] {
    return this.#partij.logboekVoor(this.kijker);
  }

  /** Er is niets meer geheim: de partij is klaar, of het scherm wordt nooit afgedekt. */
  get allesOpen(): boolean {
    return !this.afdekken || this.staat.uitslag !== null;
  }

  /** Wat er gebeurde sinds deze familie zelf iets deed. */
  get nieuws(): Gebeurtenis[] {
    return this.#partij.logboek.slice(this.#gelezen[this.kijker] ?? 0).filter((g) => !g.alleenVoor || g.alleenVoor === this.kijker);
  }

  /** De familie die aan zet is, neemt het scherm over. */
  toon(): void {
    this.#kijker = this.actief ?? this.#kijker;
  }

  mogelijk(): MogelijkeZet[] {
    return this.motor.zetten(this.staat);
  }

  /** Een keuze buiten de eigen beurt is niet terug te draaien en vraagt daarom om Volgende. */
  get #definitief(): boolean {
    const { vraag, beurt } = this.staat;
    return vraag !== null && vraag.speler !== beurt?.speler;
  }

  kies(zet: Zet): void {
    if (this.bedekt) throw new Regelfout("Het scherm is nog afgedekt");
    if (this.#definitief) {
      this.concept = zet;
      this.nieuweInformatie = false;
    } else this.#doe(zet);
  }

  get kanVolgende(): boolean {
    return !this.bedekt && (this.staat.vraag ? this.concept !== null : this.staat.beurt !== null);
  }

  volgende(): void {
    if (!this.kanVolgende) throw new Regelfout("Maak eerst een keuze");
    const zet: Zet = this.concept ?? { soort: "beeindig-beurt", speler: this.staat.beurt!.speler };
    this.concept = null;
    this.#doe(zet);
    this.nieuweInformatie = false;
  }

  get kanTerug(): boolean {
    if (this.concept) return true;
    // Ook als er een vraag voor een ander klaarstaat, mag alleen de familie van de beurt terug.
    const eigen = !this.afdekken || this.#kijker === this.staat.beurt?.speler;
    return eigen && this.#partij.kanOngedaan;
  }

  terug(): void {
    if (this.concept) this.concept = null;
    else if (this.kanTerug) {
      this.#partij.maakOngedaan();
      this.#gelezen[this.kijker] = Math.min(this.#gelezen[this.kijker] ?? 0, this.#partij.logboek.length);
      if (!this.afdekken) this.toon();
    }
    this.nieuweInformatie = false;
  }

  #doe(zet: Zet): void {
    const inBeurt = this.staat.beurt !== null;
    const speler = this.kijker;
    const begin = this.#partij.logboek.length;
    this.#partij.doe(zet);
    // Eigen gebeurtenissen zijn geen nieuws; wat na het doorgeven gebeurt wel.
    const door = this.actief !== speler;
    this.#gelezen[speler] = door ? begin + 1 : this.#partij.logboek.length;
    this.nieuweInformatie = inBeurt && !this.#partij.kanOngedaan;
    if (!this.afdekken) this.toon();
  }

  /** Wat een zet je direct kost of oplevert. Null als daar nieuwe informatie voor nodig is. */
  gevolg(zet: Zet): string | null {
    const { staat, onthuld } = this.motor.doe(this.staat, zet);
    if (onthuld && !KOSTEN_BEKEND.includes(zet.soort)) return null;
    const [oud, nieuw] = [this.staat.families[zet.speler]!, staat.families[zet.speler]!];
    const verschillen = [
      ...MIDDELEN.map(([veld, naam]) => [nieuw[veld] - oud[veld], naam] as const),
      [nieuw.invloedskaarten.length - oud.invloedskaarten.length, "invloedskaart"] as const,
      ...(["G", "T", "D", "I"] as const).map((spoor) => [nieuw.sporen[spoor] - oud.sporen[spoor], `${spoor}-spoor`] as const),
    ];
    return verschillen.flatMap(([n, naam]) => (n === 0 ? [] : [`${n > 0 ? "+" : "−"}${Math.abs(n)} ${naam}`])).join(" · ") || null;
  }
}
