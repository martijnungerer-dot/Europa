import { useEffect, useRef, useState } from "react";
import type { Zicht } from "../../motor/src/index.ts";
import { wetkaart } from "../../motor/src/wetkaarten.ts";
import { naamUitData, REGELNAAM, type Onderdeel, type Vlak } from "./feedback.ts";
import { inhoud } from "./spel.ts";

export interface Aanwijzing {
  hoe: "klik" | "sleep";
  onderdelen: Onderdeel[];
  vlak: Vlak;
}

/** Vakken op het bord waar een spelregel bij hoort. */
const BIJ_REGEL: Record<string, string> = { pot: "RG-pot", "publieke-werken": "RG-publieke-werken", tijdlijn: "RG-tijdlijn", deck: "RG-ontdekken", vloot: "RG-vloten", generatieschip: "RG-generatieschip" };

/** Van de sleutel op het bord naar een vast ID met een naam. */
function onderdeel(el: Element, zicht: Zicht): Onderdeel {
  const sleutel = el.getAttribute("data-onderdeel")!;
  const [soort, rest = ""] = sleutel.split(":");
  const regel = BIJ_REGEL[soort!];
  if (regel) return { id: regel, naam: REGELNAAM[regel]! };
  const id = soort === "missie" ? zicht.missie.id : soort === "vak" ? (zicht.grid[Number(rest)]!.kaart ?? "SCHERM-onbekend-vak") : ["event", "wet", "familie"].includes(soort!) ? rest : sleutel;
  const naam = naamUitData(inhoud, id) ?? (soort === "wet" ? wetkaart(rest).naam : undefined);
  if (naam) return { id, naam };
  return { id: `SCHERM-${id.replace(/^SCHERM-/, "").replace(":", "-")}`, naam: (el.getAttribute("aria-label") ?? id.replace("SCHERM-", "").replaceAll("-", " ")).replace(/^./, (c) => c.toUpperCase()) };
}

const uniek = (lijst: Onderdeel[]) => [...new Map(lijst.map((o) => [o.id, o])).values()];

/** Een geel vlak over het hele scherm: tik op iets, of sleep over wat je bedoelt. */
export function Aanwijzen({ zicht, klaar, stop }: { zicht: Zicht; klaar(a: Aanwijzing): void; stop(): void }) {
  const laag = useRef<HTMLDivElement>(null);
  const [van, zetVan] = useState<{ x: number; y: number } | null>(null);
  const [tot, zetTot] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const toets = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      stop();
    };
    window.addEventListener("keydown", toets, true);
    return () => window.removeEventListener("keydown", toets, true);
  }, []);
  const doos = van && tot && { x: Math.min(van.x, tot.x), y: Math.min(van.y, tot.y), b: Math.abs(van.x - tot.x), h: Math.abs(van.y - tot.y) };

  const los = (e: React.PointerEvent) => {
    if (!van) return;
    const punt = { x: e.clientX, y: e.clientY };
    const d = { x: Math.min(van.x, punt.x), y: Math.min(van.y, punt.y), b: Math.abs(van.x - punt.x), h: Math.abs(van.y - punt.y) };
    const klik = d.b < 12 && d.h < 12;
    const onder = (x: number, y: number) => document.elementsFromPoint(x, y).filter((el) => !laag.current!.contains(el)).flatMap((el) => el.closest("[data-onderdeel]") ?? [])[0];
    let gevonden: Element[] = [];
    if (!klik) {
      // Alles wat voor minstens de helft in het vlak ligt en echt te zien is. Ligt iets in iets anders, dan telt het binnenste.
      const raak = [...document.querySelectorAll("[data-onderdeel]")].filter((el) => {
        const r = el.getBoundingClientRect();
        const b = Math.min(r.right, d.x + d.b) - Math.max(r.left, d.x);
        const h = Math.min(r.bottom, d.y + d.h) - Math.max(r.top, d.y);
        if (b <= 0 || h <= 0 || b * h < (r.width * r.height) / 2) return false;
        const boven = onder(Math.max(r.left, d.x) + b / 2, Math.max(r.top, d.y) + h / 2);
        return boven !== undefined && el.contains(boven);
      });
      gevonden = raak.filter((el) => !raak.some((ander) => ander !== el && el.contains(ander)));
    }
    if (gevonden.length === 0) gevonden = [onder(d.x + d.b / 2, d.y + d.h / 2) ?? []].flat();
    const vlak = klik ? (gevonden[0]?.getBoundingClientRect() ?? new DOMRect(punt.x - 30, punt.y - 20, 60, 40)) : new DOMRect(d.x, d.y, d.b, d.h);
    const rond = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 1000) / 1000;
    klaar({
      hoe: klik ? "klik" : "sleep",
      onderdelen: uniek(gevonden.map((el) => onderdeel(el, zicht))),
      vlak: { x: rond(vlak.x / innerWidth), y: rond(vlak.y / innerHeight), b: rond(vlak.width / innerWidth), h: rond(vlak.height / innerHeight) },
    });
  };
  return (
    <div
      ref={laag}
      className="wijslaag"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        zetVan({ x: e.clientX, y: e.clientY });
        zetTot({ x: e.clientX, y: e.clientY });
      }}
      onPointerMove={(e) => van && zetTot({ x: e.clientX, y: e.clientY })}
      onPointerUp={los}
      onPointerCancel={() => zetVan(null)}
    >
      {!van && <div className="wijsbalk"><span>Tik op iets, of sleep over wat je bedoelt.</span><button className="klein" onPointerDown={(e) => e.stopPropagation()} onClick={stop}>Annuleren</button></div>}
      {doos && <div className="wijsvlak" style={{ left: doos.x, top: doos.y, width: doos.b, height: doos.h }} />}
    </div>
  );
}
