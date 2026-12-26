import type { Laagbonus } from "./inhoud.ts";
import type { Spoor } from "./opbrengst.ts";
import type { Tafel } from "./tafel.ts";

export type Munt = 1 | 3 | 5;
export type Conversie = "materiaal-verkopen" | "materiaal-kopen" | "invloed-voor-geld" | "invloed-voor-materiaal";
export type Scheepstype = "2-1" | "1-2" | "2-2";
export type Verkenningsmissie = "verkenningsmissie-1" | "verkenningsmissie-2";
/** Een plek in de beurtvolgorde. */
export type Plekkeuze = { plek: number; richting?: "naar voren" | "naar achteren" };
export type Keuze =
  | string
  | Plekkeuze
  | { vak: number }
  | { geld: number }
  | { schade: Record<string, number> }
  | { schip: string; vloot: string; vak: number | null };

/** Alles wat een speler kan doen, als gegevens. Een partij is een lijst zetten. */
export type Zet =
  | { soort: "bied"; speler: string; factie: string; munt: Munt; gratis?: true }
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
  | { soort: "beweeg"; speler: string; vloot: string; doel: number | "basis" }
  | { soort: "snelheid"; speler: string; bron: "FA-prospecteerders" | "familiebord" }
  /** Koop schepen en haal schepen terug, samen hooguit 3, voor één vloot in de Dokring. */
  | { soort: "scheepswerf"; speler: string; vloot: string; vak: number | null; koop: Scheepstype[]; terug: string[] }
  | { soort: "vloot-wisselen"; speler: string; van: string; naar: string; geef: string[]; neem: string[] }
  | { soort: "verkenningsmissie"; speler: string; missie: Verkenningsmissie; laag: 2 | 3 }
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

export interface Schip {
  id: string;
  aanval: number;
  verdediging: number;
  schade: number;
}

export interface Vloot {
  id: string;
  /** null is een piratenschip. */
  eigenaar: string | null;
  /** Nummer van het vakje op het grid, of null in de basis. */
  vak: number | null;
  /** Volgnummer; in de Dokring claimt de laagste. */
  aankomst: number;
  /** Een piratenschip vertrekt aan het einde van deze generatie. */
  tot: number | null;
  schepen: Schip[];
}

export interface Vak {
  kaart: string | null;
  /** De kaart ligt een halve slag gedraaid. */
  gedraaid: boolean;
  /** Wie dit hemellichaam in de vorige statusfase bezet hield. */
  bezetter: string | null;
  /** Wie de VP bij inname al een keer kreeg. */
  ingenomen: string[];
  /** Wie 1 VP extra krijgt bij inname, door een Verkenningsmissie. */
  verkend: string | null;
}

export interface Gevecht {
  vak: number;
  ronde: number;
  aanvaller: string;
  verdediger: string;
  /** Stappen die elke kant nog kan terugtrekken. */
  terug: { aanvaller: number; verdediger: number };
}

export interface Verkend {
  kaart: string;
  laag: 2 | 3;
  vp: boolean;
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
  /** Schepen op de Scheepswerf. */
  werf: Schip[];
  /** Geheime kaarten uit een Verkenningsmissie. */
  verkenning: Verkend[];
  /** Eenmalige dingen die al gebruikt zijn; het familiebord geldt voor het hele spel. */
  gebruikt: string[];
  /** Bonussen van laag 3 voor deze en voor de volgende generatie. */
  bonussen: Laagbonus[];
  straks: Laagbonus[];
  extraAanschaf: number;
}

export type Stap =
  | { doe: "beurtvolgorde"; wachtend: string[]; plekken: (string | null)[] }
  | { doe: "beurt"; nummer: number; speler: string }
  | { doe: "ronde" | "tijdlijn" | "loges" | "verval" | "lijn-aanvullen" | "statusfase" }
  | { doe: "onthulling" | "facties" | "kaarten-op" | "inkomen" | "onderhoud" | "wetten" | "missie" | "reset" | "eindtelling" }
  | { doe: "beloon"; speler: string; factie: string; plaats: number }
  | { doe: "factiekeuze"; speler: string; factie: string; plaats: number; opties: string[] }
  | { doe: "kies-token"; speler: string; uit: Spoor[]; aantal: number; verschillend?: true }
  | { doe: "aanwijzen"; posities: string[]; beurt: number; rest: number; aangewezen: string[] }
  | { doe: "beschermen"; wachtend: string[]; aangewezen: string[] }
  | { doe: "pot-herstel"; posities: string[]; beurt: number }
  | { doe: "aanschaf"; beurt: number; passen: number; gekocht: Record<string, number> }
  | { doe: "aankomst"; vloot: string }
  | { doe: "ontdek"; vloot: string; opties: string[] }
  | { doe: "leg-kaart"; vloot: string; kaart: string; verkend: string | null }
  | { doe: "gevechtsronde" | "ronde-einde" | "deep-space" | "safe-havens" }
  | { doe: "schade"; vloot: string; aantal: number }
  | { doe: "terugtocht"; kant: "aanvaller" | "verdediger"; verplicht: boolean }
  | { doe: "doorbraak"; vloot: string; vak: number; over: number; snelheid: number }
  | { doe: "schip" | "vloot-weg" | "terugkeer"; speler: string }
  | { doe: "verkenning"; speler: string; laag: 2 | 3; kaarten: string[]; vp: boolean }
  | { doe: "toezegging"; vak: number; wachtend: string[]; toegezegd: Record<string, number> }
  | { doe: "verlies-schip"; vloot: string }
  | { doe: "piraat"; vak: number; schip: string };

export type StapVan<D extends Stap["doe"]> = Extract<Stap, { doe: D }>;

export interface Afhandeling<S extends Stap> {
  /** Voert de stap uit, of geeft een vraag terug die eerst beantwoord moet worden. */
  voer(tafel: Tafel, stap: S): Omit<Vraag, "soort"> | void;
  antwoord?(tafel: Tafel, stap: S, keuze: Keuze, speler: string): void;
}

/** Een keuze die een speler moet maken voordat het spel verder kan. */
export interface Vraag {
  soort: Stap["doe"];
  speler: string;
  tekst: string;
  opties: Keuze[];
  /** Alleen de speler zelf mag de opties zien. */
  geheim?: boolean;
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
  beurt: { speler: string; hoofdacties: number; gridacties: number; snelheid: number } | null;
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
  /** 18 vakjes: 0 t/m 2 de Dokring, 3 t/m 8 laag 2, 9 t/m 17 laag 3; per rij van links naar rechts. */
  grid: Vak[];
  laagdecks: { "2": string[]; "3": string[] };
  /** Hemellichaamkaarten die niet meer meedoen. */
  hemelWeg: string[];
  vloten: Vloot[];
  gevecht: Gevecht | null;
  /** Volgnummer voor nieuwe schepen en vloten en voor de volgorde van aankomst. */
  teller: number;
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
  "zaad" | "toeval" | "stappen" | "ontwikkelstapel" | "eventdecks" | "missiestapel" | "families" | "laagdecks"
> & {
  ontwikkelstapel: number;
  eventdecks: Record<string, number>;
  missiestapel: number;
  laagdecks: { "2": number; "3": number };
  families: Record<string, Omit<Familie, "biedingen" | "verkenning"> & {
    verkenning: (Omit<Verkend, "kaart"> & { kaart: string | null })[];
    biedingen: { factie: string | null; munt: Munt }[] }>;
};
