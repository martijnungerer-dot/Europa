import { useState } from "react";
import { HUIS, inhoud, rijen } from "./spel.ts";
import { Icoon, kleur } from "./Deel.tsx";

export const NOG_NIET = [
  "Magistraat Corwin, en de wetsvariant Menselijke arbeid voorop: je kunt erop stemmen, maar zij doet nog niets",
  "De invloedskaarten: je ziet alleen hoeveel je er hebt",
  "Ruilen op een Safe Haven",
  "Verdedigingswerken kopen en plaatsen",
  "Het koopeffect van zeven personages en een deel van de factie-acties; die staan in het logboek als \"voert de motor nog niet uit\"",
  "Het effect van 12 van de 38 eventkaarten; de kaart komt wel langs en legt geld in de pot",
  "De eenmalige actie van je huis, behalve die van Huis Marek",
  "Art voor de overige personages, vier tegels en de hemellichamen",
];

export function Begin({ start, verder }: { start(families: string[], afdekken: boolean): void; verder: (() => void) | null }) {
  const [gekozen, kies] = useState(["FB-02", "FB-01", "FB-03"]);
  const [afdekken, dek] = useState(false);
  const wissel = (id: string) => kies(gekozen.includes(id) ? gekozen.filter((x) => x !== id) : [...gekozen, id]);
  const goed = gekozen.length >= 3;
  return (
    <main className="begin">
      <div className="beginkader">
        <h1>Europa</h1>
        <p>Eerste speelbare versie. Je speelt met 3 tot 5 families aan één scherm.</p>
        <h2>Wie doen er mee?</h2>
        <p className="zacht">De volgorde waarin je klikt, is ook de plaats aan tafel.</p>
        <div className="huizen">
          {inhoud.families.map(({ id, naam }) => {
            const plek = gekozen.indexOf(id);
            return (
              <button key={id} className={plek >= 0 ? "gekozen" : ""} aria-pressed={plek >= 0} style={kleur(HUIS[id]!.kleur)} onClick={() => wissel(id)}>
                <i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={18} /></i>
                <b>{naam}</b>
                <small>{rijen.families[id]!.richting}</small>
                <em>{plek >= 0 ? plek + 1 : ""}</em>
              </button>
            );
          })}
        </div>
        <label><input type="checkbox" checked={afdekken} onChange={(e) => dek(e.target.checked)} /> Scherm afdekken als een andere familie aan de beurt is. Zet dit uit als je alleen wilt uitproberen.</label>
        <div className="knoppen">
          <button className="goud" disabled={!goed} onClick={() => start(gekozen, afdekken)}>{goed ? "Nieuw spel" : "Kies minstens 3 families"}</button>
          {verder && <button className="stil" onClick={verder}>Verder met de vorige partij</button>}
        </div>
        <details><summary>Wat nog niet werkt</summary><ul>{NOG_NIET.map((x) => <li key={x}>{x}</li>)}</ul></details>
      </div>
    </main>
  );
}
