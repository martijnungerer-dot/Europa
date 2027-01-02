import { createContext, useContext, type ReactNode } from "react";
import { TECHTEKENS, techteken } from "./techtekens.ts";
import type { Keuze, MogelijkeZet, Zet, Zicht } from "../../motor/src/index.ts";
import { incentivevoorraad } from "../../motor/src/incentives.ts";
import { HUIS, ICONEN, inhoud, TEKENS } from "./spel.ts";
import { zegel } from "./beelden.ts";
import { symboolVan } from "./symbolen.ts";
import { doelplek, plekken } from "./teksten.ts";
import type { Spel } from "./verloop.ts";
import type { Soort } from "./drie/toneel.ts";

/** Iets dat je in je hand hebt en nog ergens neerlegt: een gekocht schip, een pion, een fiche of een Incentive. */
export interface Hand {
  vorm: Soort;
  titel: string;
  /** Waar het heen kan, op de naam van het onderdeel, en wat er dan gebeurt. */
  opties: Map<string, () => void>;
  /** Het hangt aan de cursor. Anders ligt het rechts in beeld klaar. */
  vast: boolean;
  /** Je kunt je beurt pas afmaken als het ligt. */
  moet: boolean;
  opGrid: boolean;
  /** Een aankoop op de Scheepswerf waar nog iets bij kan. */
  werf?: { waar: string; koop: string[]; werken: number };
  /** Het hoeft nergens heen: een klik is genoeg. */
  klaar?(): void;
}
/** Wat alleen de 3D-tafel gebruikt: de kaarten die groot vaststaan en wat je in je hand hebt. */
export interface Drieblad {
  vast: string[];
  zetVast(ids: string[]): void;
  hand: Hand | null;
  pak(hand: Hand | null): void;
  /** Een aankoop op de Scheepswerf die wacht terwijl je eerst iets anders neerlegt. */
  wacht: Hand["werf"] | null;
  laatWachten(werf: Hand["werf"] | null): void;
  /** De zetten van het vakje waar je boven zweeft: daarvoor licht het bord groen op. */
  zweef: Zet[] | null;
  zetZweef(zetten: Zet[] | null): void;
  /** Bij welke kaart de keuzes openstaan, en voor welk vakje. */
  paneel: { id: string; zone: string } | null;
  zetPaneel(paneel: { id: string; zone: string } | null): void;
  zeg(tekst: string): void;
  /** Het beeld van een kaart die niet op tafel ligt, zoals een invloedskaart in je hand. */
  kaartart(id: string): string | undefined;
  /** Wanneer de laatste zet gedaan is, om een dubbelklik te herkennen. */
  laatste: { current: number };
}

/** Wat elk onderdeel van het bord nodig heeft. */
export interface Tafelblad {
  spel: Spel;
  zicht: Zicht;
  zetten: MogelijkeZet[];
  doe(zet: Zet): void;
  antwoord(keuze: Keuze): void;
  open(venster: string | null): void;
  /** Beurt beëindigen of een gemaakte keuze vastleggen. */
  volgende(): void;
  terug(): void;
  /** De informatiebalk van je eigen familie onderaan: dicht, even kijken (zweven) of vast open. */
  balk: Balkstand;
  zetBalk(stand: Balkstand): void;
  drie?: Drieblad;
}
export type Balkstand = "weg" | "dicht" | "kijk" | "vast";
const Blad = createContext<Tafelblad | null>(null);
export const BladAanbieder = Blad.Provider;
export const useBlad = () => useContext(Blad)!;

/** De onderdelen van het bord waar je nu iets kunt doen. Een Incentive kan bijna overal en telt daarom niet mee. */
export const kanHier = (zetten: MogelijkeZet[]): Set<string> =>
  new Set(zetten.filter((z) => !z.reden && z.zet.soort !== "incentive").flatMap((z) => plekken(inhoud, z.zet)));

/** Dit huis is ondergelopen en moet eerst leegpompen (§13). */
export function Nat({ id, kort = false }: { id: string; kort?: boolean }) {
  if (!useBlad().zicht.families[id]!.ondergelopen) return null;
  return <i className="nat" title="Dit huis staat onder water: op de kolonie kan het alleen leegpompen, een gridactie mag wel">{kort ? "≈" : "Onder water"}</i>;
}

/** Hier ligt een Incentive: wie dit doet, krijgt een beloning. */
export function Merk({ plek }: { plek: string }) {
  const { zicht } = useBlad();
  const hier = zicht.incentives.filter((i) => doelplek(i.doel) === plek);
  if (hier.length === 0) return null;
  return <i className="merk" title="Hier ligt een Incentive">{hier.map((i) => (i.beloning === "stap" ? "+stap" : `+${i.beloning}`)).join(" ")}</i>;
}

/** `symbool`: de betekenis als die anders is dan die van het icoon zelf (een categorie, een verdedigingswerk). Zie symbolen.ts. */
export function Icoon({ naam, maat = 14, uitleg, symbool = symboolVan(naam) }: { naam: string; maat?: number; uitleg?: string; symbool?: string }) {
  return (
    <svg className="icoon" data-symbool={symbool} width={maat} height={maat} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden={!uitleg}>
      {uitleg && !symbool && <title>{uitleg}</title>}
      <rect width={24} height={24} stroke="none" fill="transparent" />
      <g dangerouslySetInnerHTML={{ __html: ICONEN[naam] ?? "" }} />
    </svg>
  );
}

/** Het eigen symbool van een technologiefiche. */
export function Ficheteken({ fiche }: { fiche: string | null }) {
  const sleutel = (fiche && techteken(inhoud.techniek.get(fiche)?.tekst)) || null;
  if (!sleutel) return <Icoon naam="fiche" symbool="fiche" />;
  const { lijn, getal, naam } = TECHTEKENS[sleutel]!;
  return (
    <svg className="icoon" data-symbool={`tech:${sleutel}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={naam}>
      <rect width={24} height={24} stroke="none" fill="transparent" /><path d={lijn} />
      {getal && <text x={12} y={12.5} textAnchor="middle" fontSize={14} fontWeight={800} fontFamily="Barlow, sans-serif" fill="currentColor" stroke="none">{getal}</text>}
    </svg>
  );
}

export const kleur = (k: string) => ({ "--k": k }) as React.CSSProperties;

export function Kop({ children, rechts, tint = "" }: { children: ReactNode; rechts?: ReactNode; tint?: string }) {
  return (
    <div className={`kop ${tint}`}>
      <span>{children}</span>
      {rechts && <span className="kop-rechts">{rechts}</span>}
    </div>
  );
}

/**
 * De populatie van een familie als pionnetjes op rondjes. Een pion staat op elk rondje met beschikbare
 * populatie; een gebruikt pionnetje is weg en laat een leeg rondje achter. Gestippelde rondjes zijn
 * plekken die de familie nog kan krijgen (de vaste voorraad gaat tot 3).
 */
export function Pionnen({ wie, P, vast, groot }: { wie: string; P: number; vast: number; groot?: boolean }) {
  const plekken = Math.max(3, vast, P);
  const gebruikt = Math.max(0, vast - P);
  const tekst = `Populatie: ${P} beschikbaar${gebruikt ? `, ${gebruikt} gebruikt` : ""}, vaste voorraad ${vast} van hoogstens 3`;
  return (
    <span className={`pionnen ${groot ? "groot" : ""}`} style={kleur(HUIS[wie]!.kleur)} role="img" aria-label={tekst} data-symbool="populatie">
      {Array.from({ length: plekken }, (_, i) => (
        <i key={i} className={i < P ? (i < vast ? "staat" : "staat extra") : i < vast ? "leeg" : "kan"}>
          {i < P && <svg viewBox="0 0 12 16" aria-hidden="true"><circle cx="6" cy="3.6" r="3.1" /><path d="M6 6.2c-1.5 0-2.2.9-2.5 2.3L2.2 14.4h7.6L8.5 8.5C8.2 7.1 7.5 6.2 6 6.2z" /></svg>}
        </i>
      ))}
    </span>
  );
}

/** Hoeveel Incentives een familie nog kan plaatsen: gewone, en de ultieme in goud. Mag iedereen zien (§3). */
export function Incentivestand({ wie }: { wie: string }) {
  const { gewoon, ultiem } = incentivevoorraad(useBlad().zicht, wie);
  const tekst = `Nog ${gewoon} gewone ${gewoon === 1 ? "Incentive" : "Incentives"}${ultiem ? " en 1 ultieme" : ""}`;
  return (
    <span className="incentivestand" role="img" aria-label={tekst}>
      {Array.from({ length: gewoon }, (_, i) => <i key={i}><Icoon naam="geschenk" maat={13} /></i>)}
      {gewoon + ultiem === 0 && <i className="op"><Icoon naam="geschenk" maat={13} /></i>}
      {ultiem > 0 && <i className="ultiem"><Icoon naam="geschenk" maat={13} symbool="ultieme-incentive" /></i>}
    </span>
  );
}

/**
 * Een teken precies zoals op de kaarten: een middel (geld, materiaal, populatie, invloed, legitimiteit) in een
 * gekleurd rondje, een spoortoken (G, T, D, I) in een zeshoek. Kleuren en symbolen komen uit dezelfde bestanden.
 */
export function Teken({ naam, maat = 22, uitleg }: { naam: string; maat?: number; uitleg?: string }) {
  const glim = zegel(naam === "?" ? "keuze" : naam);
  if (glim) return <img className="teken glim" src={glim} alt={uitleg ?? ""} data-symbool={symboolVan(naam)} style={{ width: maat * (TEKENS.zeshoek[naam] ? 1.14 : 1.08), height: maat * 1.08 }} />;
  const hex = TEKENS.zeshoek[naam];
  if (hex) return <i className="teken hex" style={{ background: hex.kleur, color: hex.inkt ?? "#fff", width: maat * 1.12, height: maat }} data-symbool={symboolVan(naam)} aria-label={uitleg}><Icoon naam={hex.icoon} maat={maat * 0.62} /></i>;
  const rond = TEKENS.rond[naam]!;
  return <i className="teken rond" style={{ color: rond.kleur, background: rond.vlak, borderColor: rond.kleur, width: maat, height: maat }} data-symbool={symboolVan(naam)} aria-label={uitleg}><Icoon naam={naam} maat={maat * 0.68} /></i>;
}
