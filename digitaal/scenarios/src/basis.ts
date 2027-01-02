import { kaartmoment } from "../../motor/src/invloedskaarten.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { gaVerder } from "../../motor/src/stappen.ts";
import type { Gebeurtenis, Keuze, Staat, Stap, Vloot, Zet } from "../../motor/src/staat.ts";
import type { Motor } from "../../motor/src/index.ts";

export const [ORSINI, HALDEN, MAREK, LINDQVIST, SARRA] = ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"] as const;
/** De vakjes van het grid, van de Dokring naar buiten: rij 1 t/m 6, vakje 1 t/m 3. */
export const vak = (rij: number, plek: number) => (rij - 1) * 3 + plek - 1;

type Familiewens = Partial<Omit<Staat["families"][string], "sporen" | "id">> & { sporen?: [G: number, T: number, D: number, I: number] };
export interface Stand {
  generatie: number;
  ronde: number;
  /** In beurtvolgorde. */
  families: Record<string, Familiewens>;
  /** Wie nu aan de beurt is; zonder `beurt` begint de stand bij `stappen`. */
  beurt?: string;
  stappen?: Stap[];
  pot: number;
  lijn?: string[];
  /** Bovenop de ontwikkelingsstapel, de bovenste eerst. */
  stapel?: string[];
  tijdlijn?: string[];
  missie?: string;
  /** Tegels naast de drie ankers. */
  tegels?: { id: string; actief?: boolean; koper?: string }[];
  dokring?: string[];
  overig?(s: Staat): void;
}

const ANKERS = ["IN-engineering-bay-l1", "IN-pompstation-l1", "IN-scheepswerf-l1"];
const weg = <T>(lijst: T[], eruit: T[]) => lijst.filter((x) => !eruit.includes(x));

/** Een nieuw spel dat met de hand op deze stand is gezet. */
export function zetStand(motor: Motor, zaad: string, { overig, ...vast }: Stand): { staat: Staat; gebeurtenissen: Gebeurtenis[] } {
  // De motor verandert de staat; het scenario zelf moet gelijk blijven.
  const stand = structuredClone(vast);
  const volgorde = Object.keys(stand.families);
  const s = motor.nieuwSpel({ zaad, families: volgorde }).staat;
  Object.assign(s, { generatie: stand.generatie, ronde: stand.ronde, fase: stand.beurt ? "biedfase" : "statusfase", beurtvolgorde: volgorde, beurt: null, vraag: null, pot: stand.pot, vloten: [] });
  for (const [id, { sporen, ...wens }] of Object.entries(stand.families)) {
    const familie = s.families[id]!;
    Object.assign(familie, { invloed: 0, legitimiteit: 0, invloedskaarten: [] }, wens);
    if (sporen) familie.sporen = { G: sporen[0], T: sporen[1], D: sporen[2], I: sporen[3] };
  }
  const inHuis = Object.values(s.families).flatMap((f) => [...f.kaarten, ...f.bezoek.map((b) => b.kaart)]);
  if (stand.lijn || stand.stapel || inHuis.length > 0) {
    const alles = [...new Set([...(stand.stapel ?? []), ...s.lijn, ...s.ontwikkelstapel])];
    s.lijn = stand.lijn ?? weg(alles, [...inHuis, ...(stand.stapel ?? [])]).slice(0, 6);
    s.ontwikkelstapel = weg(alles, [...s.lijn, ...inHuis]);
  }
  if (stand.tijdlijn) {
    for (const deck of Object.keys(s.eventdecks)) s.eventdecks[deck] = weg(s.eventdecks[deck]!, stand.tijdlijn);
    s.tijdlijn = stand.tijdlijn.map((kaart) => ({ kaart, plaatser: null }));
  }
  if (stand.missie) {
    s.missiestapel = weg([...s.missiestapel, s.missie.id], [stand.missie]);
    s.missie = { id: stand.missie, links: [], barometer: 0 };
  }
  if (stand.tegels) {
    s.tegels = [...ANKERS.map((id) => ({ id, actief: true })), ...stand.tegels.map(({ id, actief = true, koper }) => ({ id, actief, ...(koper && { koper }) }))];
    s.aanbod = weg(s.aanbod, stand.tegels.map((t) => t.id));
  }
  (stand.dokring ?? ["HD-01", "HD-03", "HD-02"]).forEach((kaart, i) => leg(s, i, kaart));
  overig?.(s);
  const rest: Stap[] = [{ doe: "tijdlijn" }, { doe: "herstemmen" }, { doe: "loges" }, kaartmoment("verval", volgorde), { doe: "verval" }, { doe: "lijn-aanvullen" }, { doe: s.ronde < 5 ? "ronde" : "statusfase" }];
  const vanaf = stand.beurt ? volgorde.indexOf(stand.beurt) : 0;
  s.stappen = stand.stappen ?? [...volgorde.map((speler, nummer): Stap => ({ doe: "beurt", nummer, speler })).slice(vanaf), ...rest];
  const tafel = new Tafel(s, motor.inhoud);
  gaVerder(tafel);
  return { staat: s, gebeurtenissen: tafel.gebeurtenissen };
}

export function leg(s: Staat, plek: number, kaart: string, meer: Partial<Staat["grid"][number]> = {}): void {
  for (const laag of ["2", "3"] as const) s.laagdecks[laag] = weg(s.laagdecks[laag], [kaart]);
  s.grid[plek] = { kaart, gedraaid: false, bezetter: null, ingenomen: [], verkend: null, werk: null, gebruikt: [], balkOp: false, ...meer };
}
/** Deze wetten gelden al, en deze ligt nog op de tijdlijn; de rest blijft in de stapel. */
export function wetten(s: Staat, aangenomen: Staat["wetten"]["aangenomen"], opTijdlijn?: { kaart: string; plaatser: string }): void {
  s.wetten = { ...s.wetten, aangenomen, stapel: weg(s.wetten.stapel, [...aangenomen.map((w) => w.wet), ...(opTijdlijn ? [opTijdlijn.kaart] : [])]) };
  if (opTijdlijn) s.tijdlijn.unshift(opTijdlijn);
}
/** Deze kaarten liggen bovenop het laagdeck. */
export function bovenop(s: Staat, laag: "2" | "3", ...kaarten: string[]): void {
  s.laagdecks[laag] = [...kaarten, ...weg(s.laagdecks[laag], kaarten)];
}
/** Schepen als "2-1", met een fiche erbij als ["2-1", fiche]. */
export function vloot(s: Staat, eigenaar: string | null, plek: number | null, ...schepen: (string | [string, string])[]): Vloot {
  const nieuw: Vloot = {
    id: `V${s.teller++}`, eigenaar, vak: plek, tot: null, extra: false,
    schepen: schepen.map((x) => {
      const [waarden, fiche] = typeof x === "string" ? [x, null] : x;
      const [aanval, verdediging] = waarden.split("-").map(Number);
      return { id: `S${s.teller++}`, aanval: aanval!, verdediging: verdediging!, schade: 0, fiche, drone: false };
    }),
  };
  s.vloten.push(nieuw);
  return nieuw;
}

type ZonderSpeler<Z> = Z extends Zet ? Omit<Z, "speler"> : never;
type Beurtzet = ZonderSpeler<Exclude<Zet, { soort: "antwoord" }>>;

/** Speelt een stap van een scenario na en onthoudt wat er gebeurde. */
export class Loper {
  readonly motor: Motor;
  staat: Staat;
  readonly gebeurtenissen: Gebeurtenis[] = [];

  constructor(motor: Motor, staat: Staat) {
    this.motor = motor;
    this.staat = staat;
  }

  #doe(zet: Zet): void {
    const uit = this.motor.doe(this.staat, zet);
    this.staat = uit.staat;
    this.gebeurtenissen.push(...uit.gebeurtenissen);
  }

  zet(zet: Beurtzet): this {
    this.#doe({ ...zet, speler: this.staat.beurt?.speler ?? this.staat.vraag!.speler } as Zet);
    return this;
  }

  volgende(): this {
    return this.zet({ soort: "beeindig-beurt" });
  }

  /** Beantwoordt de vraag die openstaat. Een functie kiest zelf uit de opties. */
  antwoord(keuze: Keuze | ((opties: Keuze[]) => Keuze | undefined)): this {
    const { vraag } = this.staat;
    if (!vraag) throw new Error("Er staat geen vraag open");
    const gekozen = typeof keuze === "function" ? keuze(vraag.opties) : keuze;
    if (gekozen === undefined) throw new Error(`Geen passend antwoord op: ${vraag.tekst}`);
    this.#doe({ soort: "antwoord", speler: vraag.speler, keuze: gekozen });
    return this;
  }

  /** Antwoordt zolang er vragen van deze soort komen. */
  zolang(soort: string, keuze: (staat: Staat) => Keuze): this {
    while (this.staat.vraag?.soort === soort) this.antwoord(keuze(this.staat));
    return this;
  }

  /** Speelt een invloedskaart in de eigen beurt, of legt hem klaar voor de volgende actie. */
  kaart(kaart: string, gebruik: "bord" | "grid"): this {
    return this.zet({ soort: "invloedskaart", kaart, gebruik });
  }

  /** Speelt een invloedskaart op het moment dat de motor ernaar vraagt. */
  speel(speelt: string, doel?: string): this {
    return this.antwoord((o) => o.find((x) => typeof x === "object" && "speelt" in x && x.speelt === speelt && x.doel === doel));
  }
}
