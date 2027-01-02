import { useEffect, useState } from "react";
import type { Soort } from "./toneel.ts";

/** Plaatjes van losse stukken, precies zoals ze op de 3D-tafel staan. Het toneel maakt ze; wie ze nodig heeft, wacht erop. */
export interface Stukbeeld { url: string; mm: number }
const klaar = new Map<string, Stukbeeld>();
const wachters = new Set<() => void>();
let maker: ((stuk: Soort) => Stukbeeld) | null = null;
export function zetMaker(maak: ((stuk: Soort) => Stukbeeld) | null): void {
  maker = maak;
  if (maak) for (const w of wachters) w();
}
export function useStukbeeld(stuk: Soort): Stukbeeld | null {
  const sleutel = JSON.stringify(stuk);
  const [, teken] = useState(0);
  useEffect(() => {
    const w = () => {
      if (!klaar.has(sleutel) && maker) klaar.set(sleutel, maker(stuk));
      teken((n) => n + 1);
    };
    w();
    wachters.add(w);
    return () => void wachters.delete(w);
  }, [sleutel]);
  return klaar.get(sleutel) ?? null;
}
export function Stukplaatje({ stuk, breed, klasse = "" }: { stuk: Soort; breed: number; klasse?: string }) {
  const b = useStukbeeld(stuk);
  return b ? <img className={`stukbeeld ${klasse}`} src={b.url} alt="" draggable={false} style={{ width: breed, height: breed }} /> : null;
}
