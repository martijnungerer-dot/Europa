import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { betekenis, symboolOp } from "./symbolen.ts";

interface Wijst { symbool: string; vak: { left: number; top: number; right: number; bottom: number } }

/** Wat er onder de muis ligt: een teken op het scherm, of een symbool op een kaartbeeld. */
function onder(doel: EventTarget | null, x: number, y: number): Wijst | null {
  if (!(doel instanceof Element)) return null;
  const teken = doel.closest<HTMLElement>("[data-symbool]");
  if (teken?.closest(".tab.familie")) return null; // daar zegt het blad ernaast al wie het is
  if (teken) return { symbool: teken.dataset.symbool!, vak: teken.getBoundingClientRect() };
  const kaart = doel.closest<HTMLElement>("[data-beeld]");
  if (!kaart) return null;
  const r = kaart.getBoundingClientRect();
  const p = symboolOp(kaart.dataset.beeld!, (x - r.left) / r.width, (y - r.top) / r.height);
  return p && { symbool: p[0], vak: { left: r.left + p[1] * r.width, top: r.top + p[2] * r.height, right: r.left + (p[1] + p[3]) * r.width, bottom: r.top + (p[2] + p[4]) * r.height } };
}

/** Zweef over een symbool, waar dan ook, en je ziet wat het betekent. Op een aanraakscherm: tik erop. */
export function Uitleg() {
  const [wijst, zet] = useState<Wijst | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const kijk = (e: PointerEvent) => {
      const nu = e.buttons > 0 && e.type === "pointermove" ? null : onder(e.target, e.clientX, e.clientY);
      zet((was) => (was?.symbool === nu?.symbool && was?.vak.left === nu?.vak.left && was?.vak.top === nu?.vak.top ? was : nu));
    };
    const weg = () => zet(null);
    document.addEventListener("pointermove", kijk, { passive: true });
    document.addEventListener("pointerdown", kijk, { passive: true });
    document.addEventListener("wheel", weg, { passive: true });
    return () => { document.removeEventListener("pointermove", kijk); document.removeEventListener("pointerdown", kijk); document.removeEventListener("wheel", weg); };
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !wijst) return;
    const { width: b, height: h } = el.getBoundingClientRect();
    const { vak } = wijst;
    el.style.left = `${Math.max(8, Math.min(innerWidth - b - 8, (vak.left + vak.right) / 2 - b / 2))}px`;
    el.style.top = `${vak.top - h - 10 > 8 ? vak.top - h - 10 : vak.bottom + 10}px`;
  }, [wijst]);
  const tekst = wijst && betekenis(wijst.symbool);
  return tekst && <div ref={ref} className="symbooluitleg" role="tooltip"><b>{tekst[0]}</b><span>{tekst[1]}</span></div>;
}
