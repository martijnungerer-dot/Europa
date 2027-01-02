import { Regelfout, type Gebeurtenis, type MogelijkeZet, type Motor, type Staat, type Zet, type Zicht } from "../../../motor/src/index.ts";
import { Toeval } from "../../../motor/src/toeval.ts";
import { gevolgVan, type Spel } from "../verloop.ts";

/** Wat de server over de partij aan deze speler laat zien. */
export interface Tafelstand {
  stand: number;
  status: "bezig" | "klaar" | "gestopt";
  /** `bod`: het hele ruilvoorstel, alleen voor wie erover beslist. */
  zicht: Zicht & { bod?: Staat["stappen"][number] };
  /** Alleen gevuld als deze speler iets moet doen. */
  zetten: MogelijkeZet[];
  kanTerug: boolean;
  logboek: Gebeurtenis[];
}
export type Opdracht = { doe: "zet"; stand: number; zet: Zet } | { doe: "terug"; stand: number };

/** De verbinding met één partij. */
export interface Lijn {
  /** Haalt op wat er nu te zien is; null als `sinds` nog de laatste stand is. */
  haal(sinds: number | null): Promise<Tafelstand | null>;
  stuur(opdracht: Opdracht): Promise<void>;
  /** Roept `sein` aan als er misschien iets nieuws is. Geeft een functie terug om te stoppen. */
  luister(sein: () => void): () => void;
}

/**
 * Het bord rekent hier en daar met een volledige staat. Online kent de browser die niet: wat verborgen is, wordt opgevuld.
 * De stapels krijgen het goede aantal kaarten, maar in de vaste volgorde van data/: daar valt niets uit af te leiden.
 */
export function vulAan({ inhoud }: Motor, { bod, ...zicht }: Tafelstand["zicht"]): Staat {
  const stapel = (n: number, ids: Iterable<string>): string[] => {
    const alles = [...ids];
    return Array.from({ length: n }, (_, i) => alles[i % alles.length]!);
  };
  const laag = (n: 2 | 3) => stapel(zicht.laagdecks[n], [...inhoud.hemellichamen.values()].filter((h) => h.laag === n).map((h) => h.id));
  return {
    ...zicht,
    zaad: "",
    toeval: Toeval.begin("online"),
    stappen: bod ? [bod] : [],
    ontwikkelstapel: stapel(zicht.ontwikkelstapel, inhoud.ontwikkelingskaarten.keys()),
    eventdecks: Object.fromEntries(Object.entries(zicht.eventdecks).map(([deck, n]) => [deck, stapel(n, inhoud.events.keys())])),
    missiestapel: stapel(zicht.missiestapel, inhoud.missies.map((m) => m.id)),
    invloedstapel: stapel(zicht.invloedstapel, inhoud.invloedskaarten.keys()),
    laagdecks: { "2": laag(2), "3": laag(3) },
    wetten: { ...zicht.wetten, stapel: [] },
    // Van een ander staat er null waar een kaart of bod verborgen is; het bord toont daarvan alleen het aantal.
    families: zicht.families as Staat["families"],
  };
}

/** Een partij op de server. Het bord gebruikt haar net zo als een partij aan één scherm (zie Verloop). */
export class OnlineVerloop implements Spel {
  readonly motor: Motor;
  readonly id: string;
  readonly zelf: string;
  /** Wat van een ander geheim is, blijft geheim. */
  readonly afdekken = true;
  readonly bedekt = false;
  concept: Zet | null = null;
  nieuweInformatie = false;
  readonly #lijn: Lijn;
  #nu: Tafelstand;
  #staat: Staat;
  #bezig = false;
  #gelezen: number;
  #gedaan: Zet[] = [];
  #kijkers = new Set<(fout: string | null) => void>();
  #ophalen: Promise<void> | null = null;
  #nogEens = false;

  private constructor(motor: Motor, lijn: Lijn, id: string, zelf: string, nu: Tafelstand) {
    this.motor = motor;
    this.#lijn = lijn;
    this.id = id;
    this.zelf = zelf;
    this.#nu = nu;
    this.#staat = vulAan(motor, nu.zicht);
    // Na opnieuw openen is het nieuws alles na de laatste regel over jezelf.
    this.#gelezen = nu.logboek.findLastIndex((g) => g.speler === zelf) + 1;
  }

  static async open(motor: Motor, lijn: Lijn, id: string, zelf: string): Promise<OnlineVerloop> {
    return new OnlineVerloop(motor, lijn, id, zelf, (await lijn.haal(null))!);
  }

  /** Meldt elke verandering, met een tekst als er iets misging. Zolang er iemand luistert, blijft de verbinding open. */
  volg(meld: (fout: string | null) => void): () => void {
    this.#kijkers.add(meld);
    const stop = this.#lijn.luister(() => void this.ververs());
    void this.ververs();
    return () => {
      this.#kijkers.delete(meld);
      stop();
    };
  }

  /** Haalt de stand op. Komt er intussen nog een seintje, dan volgt er meteen nog een keer. */
  async ververs(): Promise<void> {
    if (this.#ophalen) {
      this.#nogEens = true;
      return this.#ophalen;
    }
    this.#ophalen = (async () => {
      try {
        do {
          this.#nogEens = false;
          const nu = await this.#lijn.haal(this.#nu.stand);
          if (nu && (nu.stand > this.#nu.stand || nu.status !== this.#nu.status)) this.#neem(nu);
        } while (this.#nogEens);
      } catch {
        // Even geen verbinding: het volgende seintje of de volgende controle probeert het opnieuw.
      } finally {
        this.#ophalen = null;
      }
    })();
    return this.#ophalen;
  }

  #neem(nu: Tafelstand): void {
    const vraag = JSON.stringify(this.#nu.zicht.vraag);
    this.#nu = nu;
    this.nieuweInformatie = false;
    this.#staat = vulAan(this.motor, nu.zicht);
    this.#gelezen = Math.min(this.#gelezen, nu.logboek.length);
    if (JSON.stringify(nu.zicht.vraag) !== vraag) this.concept = null;
    this.#meld(null);
  }

  #meld(fout: string | null): void {
    for (const kijker of this.#kijkers) kijker(fout);
  }

  get gestopt(): boolean {
    return this.#nu.status === "gestopt";
  }
  /** Er is een zet onderweg naar de server. */
  get bezig(): boolean {
    return this.#bezig;
  }
  get staat(): Staat {
    return this.#staat;
  }
  get zicht(): Zicht {
    return this.#nu.zicht;
  }
  get gedaan(): readonly Zet[] {
    return this.#gedaan;
  }
  get kijker(): string {
    return this.zelf;
  }
  get logboek(): Gebeurtenis[] {
    return this.#nu.logboek;
  }
  get nieuws(): Gebeurtenis[] {
    return this.#nu.logboek.slice(this.#gelezen);
  }
  get allesOpen(): boolean {
    return this.#nu.status === "klaar";
  }

  /** Leeg bij een anonieme vraag aan een ander: dan mag je niet weten op wie je wacht (§14). */
  get actief(): string | null {
    const { vraag, beurt } = this.#nu.zicht;
    return vraag?.speler ?? beurt?.speler ?? null;
  }
  /** Er is iets gaande waar jij niets aan kunt doen: een ander is aan zet, of je zet is onderweg. */
  get automaat(): boolean {
    return this.actief !== null && (this.actief !== this.zelf || this.#bezig || this.gestopt);
  }

  mogelijk(): MogelijkeZet[] {
    return this.#nu.zetten;
  }
  toon(): void {
    // Het scherm is altijd van dezelfde speler.
  }

  get #definitief(): boolean {
    const { vraag, beurt } = this.#nu.zicht;
    return vraag !== null && vraag.speler !== beurt?.speler;
  }

  kies(zet: Zet): void {
    if (this.#bezig) throw new Regelfout("Je vorige zet is nog onderweg");
    if (this.automaat) throw new Regelfout("Een andere familie is aan zet");
    if (this.#definitief) {
      this.concept = zet;
      this.nieuweInformatie = false;
    } else void this.#stuur({ doe: "zet", stand: this.#nu.stand, zet });
  }

  get kanVolgende(): boolean {
    return !this.automaat && (this.#nu.zicht.vraag ? this.concept !== null : this.#nu.zicht.beurt !== null);
  }
  volgende(): void {
    if (!this.kanVolgende) throw new Regelfout("Maak eerst een keuze");
    void this.#stuur({ doe: "zet", stand: this.#nu.stand, zet: this.concept ?? { soort: "beeindig-beurt", speler: this.zelf } });
  }

  get kanTerug(): boolean {
    return !this.automaat && (this.concept !== null || this.#nu.kanTerug);
  }
  terug(): void {
    this.nieuweInformatie = false;
    if (this.concept) this.concept = null;
    else if (this.kanTerug) void this.#stuur({ doe: "terug", stand: this.#nu.stand });
  }

  async #stuur(opdracht: Opdracht): Promise<void> {
    const inBeurt = this.#nu.zicht.beurt?.speler === this.zelf;
    const begin = this.#nu.logboek.length;
    this.#bezig = true;
    this.nieuweInformatie = false;
    let fout: string | null = null;
    try {
      await this.#lijn.stuur(opdracht);
      if (opdracht.doe === "zet") this.#gedaan.push(opdracht.zet);
      else this.#gedaan.pop();
      this.concept = null;
    } catch (e) {
      fout = e instanceof Error ? e.message : String(e);
    }
    // Ook na een fout: misschien kwam de zet wel aan, of is de stand intussen veranderd.
    await this.ververs();
    this.#bezig = false;
    if (fout === null && this.#nu.stand > opdracht.stand) {
      const mijn = this.actief === this.zelf;
      // Eigen gebeurtenissen zijn geen nieuws; wat na het doorgeven gebeurt wel.
      this.#gelezen = mijn ? this.#nu.logboek.length : Math.min(begin + 1, this.#nu.logboek.length);
      this.nieuweInformatie = opdracht.doe === "zet" && opdracht.zet.soort !== "beeindig-beurt" && inBeurt && mijn && !this.#nu.kanTerug;
    }
    this.#meld(fout);
  }

  /** Hangt het gevolg af van iets wat de browser niet weet, dan blijft het leeg. */
  gevolg(zet: Zet): string | null {
    try {
      return gevolgVan(this.motor, this.#staat, zet);
    } catch {
      return null;
    }
  }
}

