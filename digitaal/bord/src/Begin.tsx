import { useState } from "react";
import { HUIS, inhoud, rijen } from "./spel.ts";
import { Icoon, kleur } from "./Deel.tsx";

export const NOG_NIET = [
  "Op het gewone bord heeft Deep Space nog de eerste opmaak, zonder beeld van de hemellichamen",
];

export interface Beginkeuze { start(families: string[], afdekken: boolean, zelf: string | null): void; verder: (() => void) | null; online(): void }

export function Begin({ start, verder, online }: Beginkeuze) {
  const [gekozen, kies] = useState(["FB-02", "FB-01", "FB-03"]);
  const [afdekken, dek] = useState(false);
  const [alleen, zetAlleen] = useState<string | null>(null);
  const zelf = alleen !== null && gekozen.includes(alleen) ? alleen : null;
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
        <h2>Wie speel je zelf?</h2>
        <div className="zelfkeus">
          <button className={zelf === null ? "gekozen" : ""} aria-pressed={zelf === null} onClick={() => zetAlleen(null)}>Alle families, aan één scherm</button>
          {gekozen.map((id) => (
            <button key={id} className={zelf === id ? "gekozen" : ""} aria-pressed={zelf === id} style={kleur(HUIS[id]!.kleur)} onClick={() => zetAlleen(id)}>Alleen {inhoud.families.find((f) => f.id === id)!.naam}</button>
          ))}
        </div>
        {zelf !== null && <p className="zacht">De andere families doen hun zetten automatisch. Het zijn oefentegenstanders: ze spelen redelijk, niet sterk.</p>}
        <label hidden={zelf !== null}><input type="checkbox" checked={afdekken} onChange={(e) => dek(e.target.checked)} /> Scherm afdekken als een andere familie aan de beurt is. Zet dit uit als je alleen wilt uitproberen.</label>
        <div className="knoppen">
          <button className="goud" disabled={!goed} onClick={() => start(gekozen, afdekken, zelf)}>{goed ? "Nieuw spel" : "Kies minstens 3 families"}</button>
          {verder && <button className="stil" onClick={verder}>Verder met de vorige partij</button>}
          <button className="stil" onClick={online}>Online spelen</button>
        </div>
        <details><summary>Wat nog niet werkt</summary><ul>{NOG_NIET.map((x) => <li key={x}>{x}</li>)}</ul></details>
      </div>
    </main>
  );
}
