import type { Inhoud, Partij, Staat, Zet } from "../../motor/src/index.ts";
import { plekken } from "./teksten.ts";

/** Wat voor melding het is; dezelfde drie als het feedbackpotlood van Nikki's Vintage. */
export const SOORTEN = { opmerking: "Opmerking", aanpassing: "Aanpassing", vraag: "Vraag" } as const;
export type Soort = keyof typeof SOORTEN;

/** Hoe erg het was. 5 is het ergst; bij waarderen is 5 juist goed, daarom staan daar sterren. */
export const ERG = ["Viel me op, maar maakte niets uit", "Een beetje lastig", "Storend, maar ik kon gewoon doorspelen", "Het bedierf mijn beurt of mijn plan", "Ik kon niet verder, of het spel klopte niet meer"] as const;

/** Deel van het zichtbare scherm, van 0 tot 1. */
export interface Vlak {
  x: number;
  y: number;
  b: number;
  h: number;
}

export interface Onderdeel {
  /** Het ID uit data/, RG-* voor een spelregel of SCHERM-* voor iets wat alleen op het scherm bestaat. */
  id: string;
  naam: string;
}

/** Waar in de partij het gebeurde. Met de zetten erbij is het scherm precies na te maken. */
export interface Moment {
  generatie: number;
  ronde: number;
  fase: Staat["fase"];
  /** Zoveel zetten waren er gedaan. */
  zetten: number;
  scherm: "kolonie" | "ruimte";
  /** Grootte van het venster in punten. */
  venster: { b: number; h: number };
  /** De laatste regels uit het logboek die deze familie mocht zien. */
  laatste: string[];
}

export interface Melding {
  id: string;
  tijd: string;
  familie: string;
  hoe: "klik" | "sleep" | "moment";
  onderdelen: Onderdeel[];
  vlak: Vlak | null;
  moment: Moment;
  soort: Soort | null;
  tekst: string;
  erg: number | null;
}

export interface Waardering {
  tijd: string;
  familie: string;
  onderdeel: Onderdeel;
  /** 1 tot 5, 5 is goed. */
  cijfer: number;
  opmerking: string;
  generatie: number;
  ronde: number;
}

/** Alle feedback bij één partij. */
export interface Feedback {
  /** Het zaad van de partij. */
  partij: string;
  meldingen: Melding[];
  waarderingen: Waardering[];
  /** Tot welke zet de vorige vragenronde ging. */
  gevraagdTot: number;
  /** De families die in de lopende vragenronde nog aan de beurt komen. */
  nogVragen: string[];
  /** Over welke ronde de lopende vragenronde gaat. */
  over: { generatie: number; ronde: number };
  /** Na elke ronde vragen stellen. */
  vragenrondes: boolean;
}

export const nieuweFeedback = (partij: string): Feedback => ({ partij, meldingen: [], waarderingen: [], gevraagdTot: 0, nogVragen: [], over: { generatie: 1, ronde: 1 }, vragenrondes: true });

/** Een bewaard moment waar nog niets bij is verteld. */
export const isOpen = (m: Melding): boolean => m.tekst === "";

export function bewaarMelding(f: Feedback, melding: Melding): Feedback {
  const bestaat = f.meldingen.some((m) => m.id === melding.id);
  return { ...f, meldingen: bestaat ? f.meldingen.map((m) => (m.id === melding.id ? melding : m)) : [...f.meldingen, melding] };
}

export const wisMelding = (f: Feedback, id: string): Feedback => ({ ...f, meldingen: f.meldingen.filter((m) => m.id !== id) });

/** Een nieuw cijfer van dezelfde familie voor hetzelfde onderdeel vervangt het oude. */
export function bewaarWaardering(f: Feedback, w: Waardering): Feedback {
  return { ...f, waarderingen: [...f.waarderingen.filter((x) => x.familie !== w.familie || x.onderdeel.id !== w.onderdeel.id), w] };
}

type Klok = Pick<Staat, "generatie" | "ronde" | "fase">;

/** Is er met deze zet een ronde van de biedfase afgelopen? Dan volgt een vragenronde (Martijn, 30-12-2026). Terugnemen telt niet. */
export const rondeVoorbij = (voor: Klok, na: Klok): boolean => voor.fase === "biedfase" && (na.generatie > voor.generatie || (na.generatie === voor.generatie && (na.ronde > voor.ronde || na.fase === "statusfase" || na.fase === "einde")));

/** Spelregels die een eigen ID hebben op de pagina met waarderingen. */
export const REGELNAAM: Record<string, string> = {
  "RG-missie-links": "Missie links: samen bijdragen",
  "RG-missie-rechts": "Missie rechts: versnellers",
  "RG-pot": "De gemeenschapspot en het onderhoud",
  "RG-publieke-werken": "Publieke Werken",
  "RG-noodprotocol": "Het Noodprotocol en leegpompen",
  "RG-ruilen-pot": "Ruilen met de pot",
  "RG-bewegen": "Bewegen over hyperlanes",
  "RG-vloten": "Vloten splitsen en samenvoegen",
  "RG-safe-haven": "Safe Havens",
  "RG-incentive": "Gewone Incentive",
  "RG-verdedigingswerk": "Verdedigingswerk",
  "RG-ontdekken": "Ontdekken",
  "RG-tijdlijn": "De tijdlijn met gebeurtenissen",
  "RG-generatieschip": "Het generatieschip",
};

/** Bij deze zetten gaat het oordeel over de spelregel, want er hoort geen eigen kaart of tegel bij. */
const REGEL: Partial<Record<Zet["soort"], string>> = {
  "missie-links": "RG-missie-links",
  "missie-rechts": "RG-missie-rechts",
  "publieke-werken": "RG-publieke-werken",
  leegpompen: "RG-noodprotocol",
  ruil: "RG-ruilen-pot",
  speculeer: "RG-ruilen-pot",
  markt: "RG-ruilen-pot",
  beweeg: "RG-bewegen",
  handel: "RG-safe-haven",
  incentive: "RG-incentive",
  "plaats-werk": "RG-verdedigingswerk",
  verkenningsmissie: "RG-ontdekken",
};

/** De naam van een kaart, tegel of factie uit data/. */
export const naamUitData = (inhoud: Inhoud, id: string): string | undefined =>
  inhoud.ontwikkelingskaarten.get(id)?.naam ??
  inhoud.tegels.get(id)?.naam ??
  inhoud.events.get(id)?.naam ??
  inhoud.hemellichamen.get(id)?.naam ??
  inhoud.generatieschip.get(id)?.naam ??
  inhoud.facties.find((x) => x.id === id)?.naam ??
  inhoud.families.find((x) => x.id === id)?.naam ??
  inhoud.missies.find((x) => x.id === id)?.naam ??
  (inhoud.invloedskaarten.has(id) ? `Invloedskaart ${[inhoud.invloedskaarten.get(id)!.bord, inhoud.invloedskaarten.get(id)!.grid].map((e) => inhoud.invloedseffecten.get(e)!.naam).join(" / ")}` : undefined);

/** Hooguit drie onderdelen die de familie sinds de vorige vragenronde echt gebruikte. Wat nog geen cijfer heeft, gaat voor. */
export function teWaarderen(inhoud: Inhoud, f: Feedback, zetten: readonly Zet[], familie: string, hooguit = 3): Onderdeel[] {
  const gebruikt = new Map<string, Onderdeel>();
  for (const zet of zetten.slice(f.gevraagdTot)) {
    if (zet.speler !== familie) continue;
    const regel = REGEL[zet.soort];
    if (regel) gebruikt.set(regel, { id: regel, naam: REGELNAAM[regel]! });
    else for (const id of plekken(inhoud, zet)) {
      const naam = naamUitData(inhoud, id);
      if (naam) gebruikt.set(id, { id, naam });
    }
  }
  const heeft = new Set(f.waarderingen.filter((w) => w.familie === familie).map((w) => w.onderdeel.id));
  return [...gebruikt.values()].sort((a, b) => Number(heeft.has(a.id)) - Number(heeft.has(b.id))).slice(0, hooguit);
}

type OpgeslagenPartij = ReturnType<Partij["opslaan"]>;

/** Alles voor de regisseur in één bestand: de feedback en de partij waarmee elk moment na te spelen is. */
export const uitvoer = ({ partij: _, gevraagdTot: __, nogVragen: ___, over: ____, vragenrondes: _____, ...feedback }: Feedback, partij: OpgeslagenPartij | { online: string }) => ({ soort: "europa-feedback", versie: 1, ...feedback, partij });
