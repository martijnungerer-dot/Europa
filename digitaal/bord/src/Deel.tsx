import { createContext, useContext, type ReactNode } from "react";
import type { Keuze, MogelijkeZet, Zet, Zicht } from "../../motor/src/index.ts";
import { ICONEN, inhoud } from "./spel.ts";
import { doelplek, plekken } from "./teksten.ts";
import type { Verloop } from "./verloop.ts";

/** Wat elk onderdeel van het bord nodig heeft. */
export interface Tafelblad {
  spel: Verloop;
  zicht: Zicht;
  zetten: MogelijkeZet[];
  doe(zet: Zet): void;
  antwoord(keuze: Keuze): void;
  open(venster: string): void;
  /** Beurt beëindigen of een gemaakte keuze vastleggen. */
  volgende(): void;
  terug(): void;
}
const Blad = createContext<Tafelblad | null>(null);
export const BladAanbieder = Blad.Provider;
export const useBlad = () => useContext(Blad)!;

/** De onderdelen van het bord waar je nu iets kunt doen. Een Incentive kan bijna overal en telt daarom niet mee. */
export const kanHier = (zetten: MogelijkeZet[]): Set<string> =>
  new Set(zetten.filter((z) => !z.reden && z.zet.soort !== "incentive").flatMap((z) => plekken(inhoud, z.zet)));

/** Hier ligt een Incentive: wie dit doet, krijgt een beloning. */
export function Merk({ plek }: { plek: string }) {
  const { zicht } = useBlad();
  const hier = zicht.incentives.filter((i) => doelplek(i.doel) === plek);
  if (hier.length === 0) return null;
  return <i className="merk" title="Hier ligt een Incentive">{hier.map((i) => (i.beloning === "stap" ? "+stap" : `+${i.beloning}`)).join(" ")}</i>;
}

export function Icoon({ naam, maat = 14, uitleg }: { naam: string; maat?: number; uitleg?: string }) {
  return (
    <svg className="icoon" width={maat} height={maat} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden={!uitleg}>
      {uitleg && <title>{uitleg}</title>}
      <rect width={24} height={24} stroke="none" fill="transparent" />
      <g dangerouslySetInnerHTML={{ __html: ICONEN[naam] ?? "" }} />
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
