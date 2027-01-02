import type { Motor } from "../../motor/src/motor.ts";
import type { Staat, Zet } from "../../motor/src/staat.ts";
import { GENERATIES, RACEDOEL } from "../../motor/src/tafel.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { gridstand, spoorVp, type Kenmerken } from "./kenmerken.ts";
import { kloon } from "./kloon.ts";
import type { Netwerk } from "./netwerk.ts";

export interface Beoordelaar {
  /** Hoe goed deze stand is voor `wie`; hoger is beter. `klaar`: haar beurt is voorbij. */
  waarde(s: Staat, wie: string, klaar: boolean): number;
}

export interface Speler {
  naam: string;
  kies(s: Staat, zetten: Zet[]): Zet;
}

/** Willekeurig: eerst een soort zet, dan een zet van die soort. Net als in de tests van de motor. */
export function willekeurig(toeval: Toeval): Speler {
  return {
    naam: "willekeurig",
    kies(_, zetten) {
      const soorten = [...new Set(zetten.map((z) => z.soort))];
      const soort = soorten[toeval.getal(soorten.length)];
      const keuze = zetten.filter((z) => z.soort === soort);
      return keuze[toeval.getal(keuze.length)]!;
    },
  };
}

const INKOMEN = [0, 1, 2, 4, 6, 9, 12, 14, 16, 18];

/** Hoeveel generaties er waarschijnlijk nog komen: meestal zijn het er 5, en vanaf generatie 4 telt de race. */
function verwachtNog(s: Staat): number {
  const top = Math.max(...Object.values(s.families).map((f) => f.vp));
  if (s.generatie >= GENERATIES.minstens) return s.generatie < GENERATIES.hooguit && top < RACEDOEL - 10 ? 1 : 0;
  return 5 - s.generatie;
}

/** Een vaste vuistregel: alles omgerekend naar VP met de tabel in §3. Weet niets van samenhang tussen onderdelen. */
export function vuistregel(motor: Motor): Beoordelaar {
  const grid = (s: Staat) => gridstand(s, motor.inhoud);
  const BELONING: Record<string, number> = { "FA-corporatie": 26, "FA-denktank": 24, "FA-kolonistenraad": 27, "FA-prospecteerders": 24, "FA-technisch-gilde": 16 };
  return {
    waarde(s, wie, klaar) {
      const f = s.families[wie]!;
      const rest = verwachtNog(s);
      const nogBeurten = rest * 5 + (s.fase === "statusfase" ? 0 : 5 - s.ronde);
      const geldVp = nogBeurten > 0 ? 0.11 : 0.005;
      const g = grid(s)[wie]!;
      const over = new Set(s.stappen.map((x) => x.doe));
      const bezig = s.fase !== "statusfase";
      let geld = Math.min(f.geld, 25) + 0.4 * Math.max(0, f.geld - 25) + 2 * Math.min(6, f.materialen) + 2.5 * f.invloed + 3 * f.legitimiteit + 2.5 * f.invloedskaarten.length;
      geld += INKOMEN[f.sporen.G]! * (rest + (bezig || over.has("inkomen") ? 1 : 0));
      geld += (f.sporen.T + f.sporen.D + 0.7 * f.sporen.I) * rest;
      geld += f.techniek.length * 3 * rest + (f.vasteP - 2) * 8 * rest;
      geld += s.vloten.filter((v) => v.eigenaar === wie).reduce((n, v) => n + v.schepen.length * (rest > 0 ? 4 : 1) + (v.vak === null ? 0 : v.vak >= 9 ? 3 : v.vak >= 3 ? 2 : 1), 0);
      if (bezig || over.has("deep-space")) geld += g.geld;
      if (bezig || over.has("facties")) {
        const anderen = s.beurtvolgorde.filter((x) => x !== wie);
        const gemiddeld = anderen.reduce((n, x) => n + s.families[x]!.biedingen.reduce((m, b) => m + b.munt, 0), 0) / anderen.length;
        for (const [id, waard] of Object.entries(BELONING)) {
          const bod = f.biedingen.filter((b) => b.factie === id).reduce((n, b) => n + b.munt, 0);
          const kans = bod === 0 ? 0 : bod / (bod + 2 + gemiddeld / 3);
          geld += kans * (rest > 0 ? waard * 0.8 : id === "FA-kolonistenraad" ? 18 : id === "FA-denktank" || id === "FA-technisch-gilde" ? 0 : 9);
        }
      }
      let vp = f.vp + spoorVp(f) + (f.sporen.G + f.sporen.T + f.sporen.D + f.sporen.I) * 0.12;
      if (bezig || over.has("deep-space")) vp += g.vp;
      vp += g.vast * 0.6 * rest;
      if (bezig || over.has("missie")) s.missie.links.forEach((x, i) => { if (x === wie) vp += (i === 0 ? 3 : i === 1 ? 2 : 1) + 0.6; });
      vp += f.P * (bezig ? 0.95 : 0) + f.acties.length * 0.7 + f.latereP * 0.9;
      const beurt = s.beurt?.speler === wie && !klaar ? s.beurt : null;
      if (beurt) vp += beurt.hoofdacties * 0.35 + beurt.gridacties * 0.05;
      return vp + geld * geldVp;
    },
  };
}

export function geleerd(net: Netwerk, kenmerken: Kenmerken): Beoordelaar {
  return { waarde: (s, wie, klaar) => net.waarde(kenmerken.lees(s, wie, klaar)) };
}

/** Hoeveel zetten van een soort de speler hooguit bekijkt; de rest valt willekeurig af. */
const HOOGUIT: Record<string, number> = { incentive: 6, handel: 6, beweeg: 45, ruil: 34, "koop-techniek": 30, scheepswerf: 30, "bied-dubbel": 25, invloedskaart: 14, afluisteren: 1 };
const MAX_ZETTEN_PER_BEURT = 14;

export interface Opties { temperatuur: number; dwaal: number }

/**
 * Bekijkt elke mogelijke zet één stap vooruit, speelt eigen vervolgvragen en gevechten uit en kiest de stand die het meest waard is.
 * Verborgen kaarten worden eerst opnieuw geschud, zodat de speler niets ziet wat zij niet mag weten.
 */
export class Denker implements Speler {
  readonly naam: string;
  readonly #motor: Motor;
  readonly #oordeel: Beoordelaar;
  readonly #toeval: Toeval;
  readonly #opties: Opties;
  #beurt = "";
  #gedaan = 0;

  constructor(naam: string, motor: Motor, oordeel: Beoordelaar, toeval: Toeval, opties: Opties) {
    this.naam = naam;
    this.#motor = motor;
    this.#oordeel = oordeel;
    this.#toeval = toeval;
    this.#opties = opties;
  }

  kies(s: Staat, alle: Zet[]): Zet {
    if (alle.length === 1) return alle[0]!;
    const t = this.#toeval;
    const wie = alle[0]!.speler;
    const beurt = `${s.generatie}:${s.ronde}:${s.fase}:${wie}`;
    if (beurt !== this.#beurt) [this.#beurt, this.#gedaan] = [beurt, 0];
    const eind = alle.find((z) => z.soort === "beeindig-beurt");
    if (eind && ++this.#gedaan > MAX_ZETTEN_PER_BEURT) return eind;
    if (this.#opties.dwaal > 0 && t.getal(1000) < this.#opties.dwaal * 1000) return willekeurig(t).kies(s, alle);

    // Met een huis onder water kan zij op de kolonie niets anders; de waarde van een stand laat dat niet zien.
    const pomp = alle.find((z) => z.soort === "leegpompen" && z.huis === wie);
    if (pomp) return pomp;

    const zetten = this.#dun(s, alle);
    const gok = verberg(s, wie, t);
    let beste: Zet | null = null;
    let hoogste = -Infinity;
    for (const zet of zetten) {
      let w: number;
      if (zet.soort === "beeindig-beurt") w = this.#oordeel.waarde(gok, wie, true);
      else {
        try {
          w = this.#rust(this.#motor.doe(gok, zet).staat, wie, 2, 10);
        } catch {
          // Door het schudden van verborgen kaarten kan een zet in de gok net niet meer; dan telt hij niet mee.
          continue;
        }
      }
      if (this.#opties.temperatuur > 0) w -= this.#opties.temperatuur * Math.log(-Math.log((t.getal(1e9) + 1) / (1e9 + 2)));
      if (w > hoogste) [hoogste, beste] = [w, zet];
    }
    return beste ?? eind ?? zetten[0]!;
  }

  #dun(s: Staat, alle: Zet[]): Zet[] {
    const perSoort = new Map<string, Zet[]>();
    for (const z of alle) {
      // Een klaargelegde kaart niet weer terugnemen, anders blijft de speler heen en weer gaan.
      if (z.soort === "invloedskaart" && s.beurt?.klaar.some((k) => k.kaart === z.kaart)) continue;
      const lijst = perSoort.get(z.soort);
      if (lijst) lijst.push(z);
      else perSoort.set(z.soort, [z]);
    }
    return [...perSoort].flatMap(([soort, lijst]) => {
      const max = HOOGUIT[soort] ?? 60;
      return lijst.length <= max ? lijst : this.#toeval.schud(lijst).slice(0, max);
    });
  }

  /** Beantwoordt open vragen tot de stand rustig is, en geeft dan de waarde. */
  #rust(s: Staat, wie: string, diepte: number, stappen: number): number {
    const inBeurt = s.fase === "biedfase" && s.beurt?.speler === wie;
    while (s.vraag && stappen-- > 0 && s.fase !== "einde" && (inBeurt || s.gevecht || s.vraag.speler === wie)) {
      const { speler } = s.vraag;
      let opties = s.vraag.opties;
      if (opties.length > 9) opties = this.#toeval.schud(opties).slice(0, 9);
      if (opties.length === 1) { s = this.#motor.doe(s, { soort: "antwoord", speler, keuze: opties[0]! }).staat; continue; }
      let beste = s;
      let hoogste = -Infinity;
      for (const keuze of opties) {
        const dan = this.#motor.doe(s, { soort: "antwoord", speler, keuze }).staat;
        const w = speler === wie && diepte > 0 ? this.#rust(dan, wie, diepte - 1, 4) : this.#oordeel.waarde(dan, speler, false);
        if (w > hoogste) [hoogste, beste] = [w, dan];
      }
      if (speler === wie && diepte > 0) return hoogste;
      s = beste;
    }
    return this.#oordeel.waarde(s, wie, false);
  }
}

/** Een kopie waarin alles wat `wie` niet kan zien opnieuw geschud is. */
export function verberg(echt: Staat, wie: string, toeval: Toeval): Staat {
  const s = kloon(echt);
  s.toeval = toeval.getal(4294967295);
  s.ontwikkelstapel = toeval.schud(s.ontwikkelstapel);
  s.missiestapel = toeval.schud(s.missiestapel);
  // Wie drie wetten trok en er één kiest, ziet die bovenste kaarten wel.
  if (s.stappen[0]?.doe !== "wet-kiezen") s.wetten.stapel = toeval.schud(s.wetten.stapel);
  // Uit welke fase elke kaart van de stapel komt, weet iedereen; welke kaart het is niet.
  for (const deck of Object.keys(s.eventdecks)) {
    const perFase = Map.groupBy(toeval.schud(s.eventdecks[deck]!), (id) => id.slice(0, 3));
    s.eventdecks[deck] = s.eventdecks[deck]!.map((id) => perFase.get(id.slice(0, 3))!.pop()!);
  }
  // Wie kaarten uit een laagdeck bekijkt, kent de bovenste.
  if (!["kies-hemel", "laagvolgorde"].includes(s.vraag?.soort ?? "")) for (const laag of ["2", "3"] as const) s.laagdecks[laag] = toeval.schud(s.laagdecks[laag]);
  const anderen = Object.values(s.families).filter((f) => f.id !== wie);
  // Bij een vraag aan een ander of een gevecht liggen kaarten vast in de opties; laat de handen dan heel.
  if (!s.vraag && !s.stappen.some((x) => x.doe === "startkaarten")) {
    const pool = toeval.schud([...s.invloedstapel, ...anderen.flatMap((f) => f.invloedskaarten)]);
    for (const f of anderen) f.invloedskaarten = pool.splice(0, f.invloedskaarten.length);
    s.invloedstapel = pool;
  } else s.invloedstapel = toeval.schud(s.invloedstapel);
  if (!s.biedingenOpen) {
    // Het geld van anderen is openbaar, de factie niet.
    const facties = ["FA-corporatie", "FA-denktank", "FA-kolonistenraad", "FA-prospecteerders", "FA-technisch-gilde"];
    for (const f of anderen) for (const b of f.biedingen) if (!b.open) b.factie = facties[toeval.getal(5)]!;
  }
  return s;
}
