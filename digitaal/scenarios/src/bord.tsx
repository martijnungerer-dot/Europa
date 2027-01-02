import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bord } from "../../bord/src/App.tsx";
import { Begin3D } from "../../bord/src/drie/Begin3D.tsx";
import { Gevecht } from "../../bord/src/drie/Gevecht.tsx";
import { isKaart, isOverzicht, kaartart, vraaghand, Voorraad } from "../../bord/src/drie/Kaart.tsx";
import { Gridhuizen, Tafel3D } from "../../bord/src/drie/Tafel3D.tsx";
import { inhoud } from "../../bord/src/spel.ts";
import "../../bord/src/stijl.css";
import "../../bord/src/drie/drie.css";
import "../../bord/src/drie/gevecht.css";
import { Verloop } from "../../bord/src/verloop.ts";
import { Motor, type Gebeurtenis, type Staat } from "../../motor/src/index.ts";
import type { Bericht, Plek } from "./plek.ts";
import { naStap, SCENARIOS } from "./scenarios.ts";

/** Een motor die elk nieuw spel op een vaste stand begint, zodat het gewone bord erop kan draaien. */
class VasteStand extends Motor {
  #stand: { staat: Staat; gebeurtenissen: Gebeurtenis[] };
  constructor(stand: { staat: Staat; gebeurtenissen: Gebeurtenis[] }) {
    super(inhoud);
    this.#stand = stand;
  }
  override nieuwSpel() {
    return { ...this.#stand, onthuld: true };
  }
}
const motor = new Motor(inhoud);
const meld = (bericht: Bericht) => window.parent.postMessage(bericht, "*");

/** Het 3D-bord in een eigen kader, zodat muis, vensters en maten daar gewoon kloppen. */
function Kader() {
  const [plek, zet] = useState<Plek | null>(null);
  useEffect(() => {
    const luister = (e: MessageEvent<Plek>) => {
      if (e.source === window.parent && SCENARIOS[e.data.nr]?.stappen[e.data.stap]) zet(e.data);
    };
    window.addEventListener("message", luister);
    meld("klaar");
    return () => window.removeEventListener("message", luister);
  }, []);
  const spel = useMemo(() => {
    if (!plek) return null;
    const scenario = SCENARIOS[plek.nr]!;
    const begin = naStap(motor, scenario, plek.na ? plek.stap + 1 : plek.stap);
    return Verloop.nieuw(new VasteStand(begin), { zaad: scenario.id, families: begin.staat.beurtvolgorde }, false);
  }, [plek]);
  // Het bord kiest zelf zijn kant met de pijltjestoetsen.
  useEffect(() => {
    if (plek) window.dispatchEvent(new KeyboardEvent("keydown", { key: SCENARIOS[plek.nr]!.stappen[plek.stap]!.scherm === 1 ? "ArrowRight" : "ArrowLeft" }));
  }, [spel]);
  if (!plek || !spel) return null;
  return (
    <Bord
      key={JSON.stringify(plek)}
      spel={spel}
      stop={() => meld("stop")}
      weergave={{ Tafel: Tafel3D, Gridhuizen, Gevecht, Voorraad, Begin: Begin3D, isKaart, isOverzicht, kaartart, pakSchip: (blad, schip) => blad.drie!.pak(vraaghand(blad, schip)) }}
    />
  );
}

createRoot(document.getElementById("root")!).render(<Kader />);
