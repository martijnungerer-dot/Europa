import type { Spoor } from "./opbrengst.ts";

export type Munt = 1 | 3 | 5;
export type Conversie = "materiaal-verkopen" | "materiaal-kopen" | "invloed-voor-geld" | "invloed-voor-materiaal";
export type Keuze = string | { plek: number; richting?: "naar voren" | "naar achteren" };

/** Alles wat een speler kan doen, als gegevens. Een partij is een lijst zetten. */
export type Zet =
  | { soort: "bied"; speler: string; factie: string; munt: Munt }
  | { soort: "koop-kaart"; speler: string; kaart: string; betaal: "geld" | "P" }
  | { soort: "koop-af"; speler: string; kaart: string }
  | { soort: "missie-links"; speler: string }
  | { soort: "missie-rechts"; speler: string; versneller: number }
  | { soort: "publieke-werken"; speler: string }
  | { soort: "ruil"; speler: string; conversies: Conversie[] }
  | { soort: "corporatiekaart"; speler: string }
  | { soort: "loge-wegsturen"; speler: string; kaart: string }
  | { soort: "herstel"; speler: string; tegel: string }
  | { soort: "legitimiteit-omzetten"; speler: string }
  | { soort: "beeindig-beurt"; speler: string }
  | { soort: "antwoord"; speler: string; keuze: Keuze };

export interface MogelijkeZet {
  zet: Zet;
  /** null als de zet mag, anders waarom niet. */
  reden: string | null;
  paragraaf: string;
}

export interface Bod {
  factie: string;
  munt: Munt;
}

export interface Bezoek {
  kaart: string;
  generatie: number;
  ronde: number;
  loge: boolean;
}

export interface Familie {
  id: string;
  sporen: Record<Spoor, number>;
  geld: number;
  materialen: number;
  invloed: number;
  legitimiteit: number;
  /** Alleen het aantal: de kaarten zelf zijn nog niet ontworpen (§14). */
  invloedskaarten: number;
  vasteP: number;
  P: number;
  vp: number;
  vpPolitiek: number;
  biedingen: Bod[];
  /** Gekochte ontwikkelingskaarten van deze generatie. */
  kaarten: string[];
  /** Gevallen personages die bij deze familie liggen. */
  bezoek: Bezoek[];
  /** Gewonnen factie-acties en abilities voor de huidige of eerstvolgende biedfase. */
  acties: string[];
  abilities: string[];
  /** Betaald aan de linkerkant van de missie in deze generatie. */
  bijdrage: number;
  ruilacties: number;
  /** Tijdelijke P die in stap 9 na de reset komt. */
  latereP: number;
}

export type Stap =
  | { doe: "beurtvolgorde"; wachtend: string[]; plekken: (string | null)[] }
  | { doe: "beurt"; nummer: number; speler: string }
  | { doe: "ronde" | "tijdlijn" | "loges" | "verval" | "lijn-aanvullen" | "statusfase" }
  | { doe: "onthulling" | "facties" | "kaarten-op" | "inkomen" | "onderhoud" | "wetten" | "missie" | "reset" | "eindtelling" }
  | { doe: "beloon"; speler: string; factie: string; plaats: number }
  | { doe: "factiekeuze"; speler: string; factie: string; plaats: number; opties: string[] }
  | { doe: "kies-token"; speler: string; uit: Spoor[]; aantal: number }
  | { doe: "aanwijzen"; posities: string[]; beurt: number; rest: number; aangewezen: string[] }
  | { doe: "beschermen"; wachtend: string[]; aangewezen: string[] }
  | { doe: "pot-herstel"; posities: string[]; beurt: number }
  | { doe: "aanschaf"; beurt: number; passen: number; gekocht: Record<string, number> };

/** Een keuze die een speler moet maken voordat het spel verder kan. */
export interface Vraag {
  soort: Stap["doe"];
  speler: string;
  tekst: string;
  opties: Keuze[];
}

export interface Uitslag {
  verloren: boolean;
  stand: { speler: string; vp: number; spoorVp: number }[];
}

export interface Staat {
  zaad: string;
  toeval: number;
  generatie: number;
  ronde: number;
  fase: "voorbereiding" | "biedfase" | "statusfase" | "einde";
  beurtvolgorde: string[];
  beurt: { speler: string; hoofdacties: number; gridacties: number } | null;
  vraag: Vraag | null;
  /** Wat de motor hierna doet; de eerste stap is aan de beurt. */
  stappen: Stap[];
  families: Record<string, Familie>;
  pot: number;
  onderhoudsverlaging: number;
  noodtoestand: boolean;
  tijdlijn: { kaart: string; plaatser: string | null }[];
  eventdecks: Record<string, string[]>;
  /** lijn[0] is plek 1, lijn[8] is plek 9. */
  lijn: string[];
  ontwikkelstapel: string[];
  aflegstapel: string[];
  uitSpel: string[];
  missie: { id: string; links: string[]; barometer: number };
  missiestapel: string[];
  tegels: { id: string; actief: boolean }[];
  aanbod: string[];
  biedingenOpen: boolean;
  /** Per factie plaats 1 t/m 3 van de laatste factieresolutie. */
  rangorde: Record<string, (string | null)[]>;
  /** Iedereen die op het Technisch Gilde bood, van hoog naar laag (§13). */
  gildevolgorde: string[];
  uitslag: Uitslag | null;
}

export interface Gebeurtenis {
  soort: string;
  tekst: string;
  speler?: string;
  /** Alleen deze speler mag de gebeurtenis zien. */
  alleenVoor?: string;
}

export interface Uitkomst {
  staat: Staat;
  gebeurtenissen: Gebeurtenis[];
  /** Er kwam nieuwe informatie vrij; terugdraaien mag dan niet meer. */
  onthuld: boolean;
}

/** Een factie van een tegenstander is null zolang de biedingen geheim zijn. */
export type Zicht = Omit<
  Staat,
  "zaad" | "toeval" | "stappen" | "ontwikkelstapel" | "eventdecks" | "missiestapel" | "families"
> & {
  ontwikkelstapel: number;
  eventdecks: Record<string, number>;
  missiestapel: number;
  families: Record<string, Omit<Familie, "biedingen"> & { biedingen: { factie: string | null; munt: Munt }[] }>;
};
