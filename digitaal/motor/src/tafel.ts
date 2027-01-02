import type { Bordeffect, Inhoud, Potdeel, Tegel, Voorwaarde } from "./inhoud.ts";
import { SPOREN, type Baat, type Spoor } from "./opbrengst.ts";
import type { Familie, Gebeurtenis, Staat, Stap, Vraag, Werkplaats } from "./staat.ts";
import { Toeval } from "./toeval.ts";

export const RONDES = 5;
/** Het spel duurt minstens 4 en hooguit 6 generaties (§2). */
export const GENERATIES = { minstens: 4, hooguit: 6 };
/** Staat iemand op zoveel VP op de tracker, dan is dit de laatste generatie (§2). */
export const RACEDOEL = 40;
/** VP gaan nooit omlaag, dus wat hier eenmaal klopt, blijft deze generatie kloppen. */
export const isLaatsteGeneratie = ({ generatie, families }: { generatie: number; families: Record<string, Pick<Familie, "vp">> }): boolean =>
  generatie >= GENERATIES.hooguit || (generatie >= GENERATIES.minstens && Object.values(families).some((f) => f.vp >= RACEDOEL));
export const LIJN = 6;
/** Op de laatste plekken van de lijn, die het eerst vallen, is kopen 1 geld goedkoper (§14). */
export const KORTING_VANAF = 4;
export const HANDLIMIET = 5;
/** Kopen en activeren met geld wordt zoveel duurder per level omhoog en goedkoper per level omlaag (§7, Herstructurering). */
const SCHUIF_PER_LEVEL = 2;
export const TOP: Record<Spoor, number> = { G: 9, T: 9, D: 10, I: 10 };

export class Regelfout extends Error {}

/** Deze tegels lopen nooit onder (§13). */
export const POMPSTATION = "IN-pompstation-l1";
export const NOOIT_ONDER = [POMPSTATION, "IN-scheepswerf-l1"];

/** Zo staat het familiebord bij `gebruikt`, en zo heet het in een keuze. */
export const BORD = "familiebord";

/** De werktafel tijdens één zet: de nieuwe staat plus wat er gebeurde. */
export class Tafel {
  readonly staat: Staat;
  readonly inhoud: Inhoud;
  readonly gebeurtenissen: Gebeurtenis[] = [];
  onthuld = false;
  /** Deze tegel mag nu gebruikt worden, ook als hij deze biedfase al gebruikt is. */
  vrijeTegel: string | null = null;
  /** Een tegel gebruiken kost nu geen P. */
  zonderP = false;
  /** De activatie gebeurt in deze werkplaats, met haar eigen gebruik per biedfase en 1 geld korting. */
  werkplaats: Werkplaats | null = null;

  constructor(staat: Staat, inhoud: Inhoud) {
    this.staat = staat;
    this.inhoud = inhoud;
  }

  familie(id: string): Familie {
    const familie = this.staat.families[id];
    if (!familie) throw new Regelfout(`Onbekende familie: ${id}`);
    return familie;
  }

  kaart(id: string) {
    return this.inhoud.ontwikkelingskaarten.get(id)!;
  }

  /** De tegel zoals hij nu ligt: na Herstructurering met zijn nieuwe level, en gebruiken met geld kost dan ook meer of minder (§7). */
  tegel(id: string): Tegel {
    const tegel = this.inhoud.tegels.get(id)!;
    const verschoven = this.#verschoven(id);
    if (verschoven === 0) return tegel;
    const { activering } = tegel;
    return {
      ...tegel,
      level: tegel.level + verschoven,
      activering: activering && { ...activering, geld: activering.geld > 0 ? Math.max(0, activering.geld + this.prijsschuif(id)) : 0 },
    };
  }
  #verschoven = (id: string): number => this.staat.tegels.find((t) => t.id === id)?.verschoven ?? 0;
  /** Zoveel geld kost iets op deze tegel meer (of minder) doordat hij van level is veranderd (§7). */
  prijsschuif = (id: string): number => SCHUIF_PER_LEVEL * this.#verschoven(id);

  huis(id: string): string {
    return this.inhoud.families.find((f) => f.id === id)!.naam;
  }

  factie(id: string): string {
    return this.inhoud.facties.find((f) => f.id === id)!.naam;
  }

  meld(soort: string, tekst: string, speler?: string): void {
    this.gebeurtenissen.push(speler ? { soort, tekst, speler } : { soort, tekst });
  }

  fluister(soort: string, tekst: string, speler: string): void {
    this.gebeurtenissen.push({ soort, tekst, speler, alleenVoor: speler });
  }

  /** Een kaarttekst die geldt, maar die de motor nog niet kan uitvoeren. */
  meldOpen(waar: string, tekst: string, speler?: string): void {
    this.meld("open-effect", `${waar}: "${tekst}" (voert de motor nog niet uit)`, speler);
  }

  schud<T>(lijst: readonly T[]): T[] {
    const toeval = new Toeval(this.staat.toeval);
    const uit = toeval.schud(lijst);
    this.staat.toeval = toeval.stand;
    return uit;
  }

  eerst(...stappen: Stap[]): void {
    this.staat.stappen.unshift(...stappen);
  }

  vraag(vraag: Vraag): void {
    this.staat.vraag = vraag;
  }

  token(speler: string, spoor: Spoor, aantal: number): void {
    const sporen = this.familie(speler).sporen;
    sporen[spoor] = Math.min(TOP[spoor], sporen[spoor] + aantal);
  }

  /** Middelen uit de bank. Tokens naar keuze worden een vraag aan de speler. */
  geef(speler: string, baten: readonly Baat[], waarvoor: string): void {
    const familie = this.familie(speler);
    const keuzes: Stap[] = [];
    for (const baat of baten) {
      if (baat.soort === "token") this.token(speler, baat.spoor, baat.aantal);
      else if (baat.soort === "keuzetoken") {
        const { uit, aantal } = baat;
        keuzes.push({ doe: "kies-token", speler, uit, aantal });
      } else if (baat.soort === "schip") keuzes.push({ doe: "schip", speler });
      else if (baat.soort === "invloedskaarten") this.trekInvloedskaarten(speler, baat.aantal);
      else familie[baat.soort] += baat.aantal;
    }
    this.eerst(...keuzes);
    this.meld("ontvangst", `${this.huis(speler)} ontvangt ${beschrijf(baten)} (${waarvoor})`, speler);
  }

  /** Een eventkaart of inname vult de pot; geeft terug wat het was, voor de melding (§12). */
  vulPot(deel: Potdeel): string {
    this.staat.pot += deel.geld;
    this.staat.potMaterialen += deel.materialen;
    return noemPotdeel(deel);
  }

  /** Verlies door een kaart: wie niet alles heeft, geeft wat hij heeft (§14). */
  neem(speler: string, baten: readonly Baat[], naarPot: boolean, waarvoor: string): void {
    const familie = this.familie(speler);
    for (const baat of baten) {
      if (baat.soort === "token" || baat.soort === "keuzetoken" || baat.soort === "schip" || baat.soort === "invloedskaarten") throw new Error("Dit verlies bestaat niet");
      const echt = Math.min(familie[baat.soort], baat.aantal);
      familie[baat.soort] -= echt;
      if (naarPot && baat.soort === "geld") this.staat.pot += echt;
      this.meld("verlies", `${this.huis(speler)} verliest ${echt} ${NAMEN[baat.soort]} (${waarvoor})`, speler);
    }
  }

  tekort(speler: string, voorwaarde: Voorwaarde, korting = 0): string | null {
    const familie = this.familie(speler);
    for (const spoor of SPOREN) {
      const nodig = (voorwaarde[spoor] ?? 0) - korting;
      if (familie.sporen[spoor] < nodig) return `Je hebt ${spoor} ≥ ${nodig} nodig; je hebt ${spoor} ${familie.sporen[spoor]}`;
    }
    const nodig = (voorwaarde.legitimiteit ?? 0) - korting;
    return familie.legitimiteit < nodig ? `Je hebt ${nodig} legitimiteit nodig; je hebt ${familie.legitimiteit}` : null;
  }

  trekKaart(): string {
    const s = this.staat;
    if (s.ontwikkelstapel.length === 0) {
      s.ontwikkelstapel = this.schud(s.aflegstapel);
      s.aflegstapel = [];
    }
    const kaart = s.ontwikkelstapel.shift();
    if (!kaart) throw new Error("De ontwikkelingskaarten zijn op");
    this.onthuld = true;
    return kaart;
  }

  /** Is de trekstapel leeg, dan wordt de geschudde aflegstapel de nieuwe (§14). */
  trekInvloedskaarten(speler: string, aantal: number): void {
    const s = this.staat;
    for (let i = 0; i < aantal; i++) {
      if (s.invloedstapel.length === 0) {
        s.invloedstapel = this.schud(s.invloedsafleg);
        s.invloedsafleg = [];
      }
      const kaart = s.invloedstapel.shift();
      if (!kaart) return this.meld("invloedskaart", "De invloedskaarten zijn op");
      this.familie(speler).invloedskaarten.push(kaart);
      this.onthuld = true;
      this.fluister("invloedskaart", `Je trekt ${this.invloedskaart(kaart)}`, speler);
    }
  }

  /** Een invloedskaart heeft geen eigen naam; de twee effecten samen zeggen welke het is. */
  invloedskaart(id: string): string {
    const { bord, grid } = this.inhoud.invloedskaarten.get(id)!;
    return `${this.inhoud.invloedseffecten.get(bord)!.naam} / ${this.inhoud.invloedseffecten.get(grid)!.naam}`;
  }

  /** Nieuwe kaarten komen op plek 1; alles schuift op (§14). */
  vulLijnAan(): void {
    while (this.staat.lijn.length < LIJN) this.staat.lijn.unshift(this.trekKaart());
  }

  /** Heeft deze familie dit eenmalige effect van haar bord nog (§4)? */
  bordOver(speler: string, effect: Bordeffect): boolean {
    return this.inhoud.families.find((f) => f.id === speler)!.eenmalig === effect && !this.familie(speler).gebruikt.includes(BORD);
  }

  gebruikBord(speler: string): void {
    this.familie(speler).gebruikt.push(BORD);
    this.meld("familiebord", `${this.huis(speler)} gebruikt het eenmalige effect van het familiebord`, speler);
  }

  actieveLevels(): number {
    return this.staat.tegels.filter((t) => t.actief).reduce((som, t) => som + this.tegel(t.id).level, 0);
  }

  /** De werkende tegels die nu kunnen onderlopen (§13). */
  kanOnderlopen(): string[] {
    const { tegels, beschermd } = this.staat;
    return tegels.filter((t) => t.actief && !beschermd.includes(t.id) && !NOOIT_ONDER.includes(t.id)).map((t) => t.id);
  }

  zetTegel(id: string, actief: boolean): void {
    this.staat.tegels.find((t) => t.id === id)!.actief = actief;
  }
}

const NAMEN = {
  geld: "geld",
  materialen: "materialen",
  invloed: "losse invloed",
  legitimiteit: "legitimiteit",
  invloedskaarten: "invloedskaart(en)",
  P: "tijdelijke P",
};

/** "1 geld en 2 materialen"; wat nul is, valt weg. */
export function noemPotdeel({ geld, materialen }: Potdeel): string {
  const delen = [geld > 0 && `${geld} geld`, materialen > 0 && `${materialen} ${materialen === 1 ? "materiaal" : "materialen"}`].filter(Boolean);
  return delen.join(" en ") || "0 geld";
}

export function beschrijf(baten: readonly Baat[]): string {
  return baten
    .map((b) => {
      if (b.soort === "token") return `${b.aantal} ${b.spoor}-token`;
      if (b.soort === "schip") return "1 schip";
      if (b.soort === "keuzetoken") return `${b.aantal} token naar keuze`;
      return `${b.aantal} ${NAMEN[b.soort]}`;
    })
    .join(" en ");
}
