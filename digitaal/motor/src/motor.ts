import { beurtzetten, statusIncentives, voerBeurtzetUit } from "./biedfase.ts";
import { weigerDoorreis } from "./deepspace.ts";
import { plaatsIncentive, weigerIncentive } from "./incentives.ts";
import type { Inhoud } from "./inhoud.ts";
import { zetOp, type Spelopties } from "./opzet.ts";
import type { Keuze, MogelijkeZet, Staat, Uitkomst, Vraag, Zet, Zicht, Middel } from "./staat.ts";
import { MIDDELEN } from "./staat.ts";
import { beantwoordVraag, gaVerder } from "./stappen.ts";
import { Regelfout, Tafel } from "./tafel.ts";
import { voorraad } from "./techniek.ts";
import { Toeval } from "./toeval.ts";

/** De spelregels van Europa, zonder scherm. Elke functie laat de staat die je meegeeft ongemoeid. */
export class Motor {
  readonly inhoud: Inhoud;
  /** Verandert zodra de spelinhoud in data/ verandert. */
  readonly kenmerk: string;

  constructor(inhoud: Inhoud) {
    this.inhoud = inhoud;
    const alles = Object.values(inhoud).map((deel) => (deel instanceof Map ? [...deel.values()] : deel));
    this.kenmerk = Toeval.begin(JSON.stringify(alles)).toString(16);
  }

  nieuwSpel(opties: Spelopties): Uitkomst {
    return this.#rondAf(zetOp(this.inhoud, opties));
  }

  /** Wat kan er nu? Ook wat niet mag, met de reden en de paragraaf. */
  zetten(staat: Staat): MogelijkeZet[] {
    if (staat.vraag) {
      const { speler, opties } = staat.vraag;
      const antwoorden = opties.map((keuze): MogelijkeZet => ({ zet: { soort: "antwoord", speler, keuze }, reden: null, paragraaf: "" }));
      return [...antwoorden, ...statusIncentives(new Tafel(staat, this.inhoud))];
    }
    return staat.beurt ? beurtzetten(new Tafel(staat, this.inhoud)) : [];
  }

  /** Voert een zet uit, of gooit een Regelfout met de reden. */
  doe(staat: Staat, zet: Zet): Uitkomst {
    if (staat.fase === "einde") throw new Regelfout("Het spel is afgelopen");
    const tafel = new Tafel(structuredClone(staat), this.inhoud);
    const { vraag } = tafel.staat;
    if (vraag) {
      const incentive = zet.soort === "incentive" && vraag.incentive;
      if (zet.soort !== "antwoord" && !incentive) throw new Regelfout("Beantwoord eerst de vraag die openstaat");
      if (zet.speler !== vraag.speler) throw new Regelfout("Deze vraag is niet voor jou");
      if (zet.soort === "incentive") {
        const nee = weigerIncentive(tafel, zet);
        if (nee) throw new Regelfout(`${nee} (§14)`);
        plaatsIncentive(tafel, zet);
        // De vraag komt opnieuw, met wat er na het betalen nog kan.
        tafel.staat.vraag = null;
        return this.#rondAf(tafel);
      }
      const keuze = vraag.opties.find((o) => zelfde(o, zet.keuze)) ?? this.#doorreis(tafel, zet.keuze);
      if (keuze === undefined) throw new Regelfout("Die keuze kan niet");
      beantwoordVraag(tafel, keuze);
      // De keuze van een tegenstander in jouw beurt is nieuwe informatie; terugdraaien mag dan niet meer.
      if (staat.beurt && staat.beurt.speler !== vraag.speler) tafel.onthuld = true;
    } else {
      if (zet.soort === "antwoord") throw new Regelfout("Er staat geen vraag open");
      voerBeurtzetUit(tafel, zet);
    }
    return this.#rondAf(tafel);
  }

  /** De staat zoals deze speler hem mag zien. */
  zicht(staat: Staat, kijker: string): Zicht {
    const { zaad: _z, toeval: _t, stappen: _s, ontwikkelstapel, eventdecks, missiestapel, laagdecks, invloedstapel, families, vraag, beurt, wetten, ...open } = structuredClone(staat);
    return {
      ...open,
      // Een kaart die klaarligt, blijft geheim.
      beurt: beurt && beurt.speler !== kijker ? { ...beurt, klaar: [] } : beurt,
      ontwikkelstapel: ontwikkelstapel.length,
      eventdecks: Object.fromEntries(Object.entries(eventdecks).map(([deck, kaarten]) => [deck, kaarten.length])),
      missiestapel: missiestapel.length,
      invloedstapel: invloedstapel.length,
      voorraad: Object.fromEntries([...this.inhoud.techniek.values()].map((t) => [t.id, voorraad(new Tafel(staat, this.inhoud), t)])),
      wetten: { ...wetten, stapel: wetten.stapel.length },
      laagdecks: { "2": laagdecks["2"].length, "3": laagdecks["3"].length },
      vraag: vraagVoor(vraag, kijker),
      families: Object.fromEntries(
        Object.entries(families).map(([id, familie]) => {
          const geheim = id !== kijker && !staat.biedingenOpen;
          const verkenning = familie.verkenning.map((k) => (id === kijker ? k : { ...k, kaart: null }));
          const fiches = familie.fiches.map((x) => (id === kijker ? x : null));
          const invloedskaarten = familie.invloedskaarten.map((x) => (id === kijker ? x : null));
          // Na afloop mag iedereen alles zien.
          const middelen = id === kijker || staat.fase === "einde" ? {} : (Object.fromEntries(MIDDELEN.map((m) => [m, null])) as Record<Middel, null>);
          return [id, { ...familie, ...middelen, verkenning, fiches, invloedskaarten, afgeluisterd: id === kijker ? familie.afgeluisterd : null, ingezien: id === kijker ? familie.ingezien : [], mandaat: geheim ? null : familie.mandaat, biedingen: familie.biedingen.map((b) => (geheim && !b.open ? { factie: null, munt: null } : b)) }];
        }),
      ),
    };
  }

  /** Een doorreis met tussenstops staat niet bij de opties, maar mag wel als de vraag over een reis gaat. */
  #doorreis(tafel: Tafel, keuze: Keuze): Keuze | undefined {
    const { reis } = tafel.staat.vraag!;
    if (!reis || typeof keuze !== "object" || !("route" in keuze)) return undefined;
    const nee = weigerDoorreis(tafel, reis, keuze);
    if (nee) throw new Regelfout(`${nee} (§11)`);
    return keuze;
  }

  #rondAf(tafel: Tafel): Uitkomst {
    gaVerder(tafel);
    return { staat: tafel.staat, gebeurtenissen: tafel.gebeurtenissen, onthuld: tafel.onthuld };
  }
}

function vraagVoor(vraag: Vraag | null, kijker: string): Zicht["vraag"] {
  if (!vraag?.geheim || vraag.speler === kijker) return vraag;
  return vraag.anoniem ? { soort: vraag.soort, speler: "", tekst: "Er wordt gewacht op een keuze", opties: [], geheim: true, anoniem: true } : { ...vraag, opties: [] };
}

function zelfde(a: unknown, b: unknown): boolean {
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return a === b;
  const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
  return Object.keys({ ...x, ...y }).every((k) => zelfde(x[k], y[k]));
}
