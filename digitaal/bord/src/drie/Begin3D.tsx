import { useState } from "react";
import type { Beginkeuze } from "../Begin.tsx";
import { achter, beeld, huisbeeld } from "../beelden.ts";
import { BladAanbieder, Icoon, kleur, Pionnen, type Tafelblad } from "../Deel.tsx";
import { Middelen, Sporen } from "../Huisbalk.tsx";
import { HUIS, inhoud, motor, rijen } from "../spel.ts";
import { Partij } from "../../../motor/src/index.ts";

/** Het familiebord zoals je ermee begint: alles komt uit de opzet van de motor en de teksten uit data/. */
const opzet = Partij.nieuw(motor, { zaad: "familieborden", families: inhoud.families.map((f) => f.id) });
/** Elk bord gezien door de familie zelf: waarmee je begint, mag iedereen weten. */
const bladen = Object.fromEntries(inhoud.families.map(({ id }) => [id, { zicht: motor.zicht(opzet.staat, id) } as Tafelblad]));
function Startbord({ id }: { id: string }) {
  const { naam } = inhoud.families.find((f) => f.id === id)!;
  const f = opzet.staat.families[id]!;
  const { richting, startbonus, eenmalig_effect } = rijen.families[id]!;
  return (
    <BladAanbieder value={bladen[id]!}>
      <section key={id} className="balk startbord" style={kleur(HUIS[id]!.kleur)} aria-label={`Familiebord van ${naam}`} aria-live="polite">
        <div className="balkhuis">
          <span className="art" style={achter(huisbeeld(naam))} /><span className="tint" />
          <b>{naam}</b>
          <span className="rol"><Icoon naam={HUIS[id]!.symbool} maat={12} /> {richting}</span>
          <Pionnen wie={id} P={f.P} vast={f.vasteP} groot />
        </div>
        <div className="vak vak-middelen"><Middelen id={id} zonderP /></div>
        <div className="vak vak-sporen"><Sporen id={id} /></div>
        <div className="vak huisactie">
          <h3>Startbonus</h3>
          <p>{startbonus}</p>
          <h3>Actie van dit huis</h3>
          <p>{eenmalig_effect}</p>
        </div>
      </section>
    </BladAanbieder>
  );
}

/** Het beginscherm in de stijl van de tafel: je familieborden liggen klaar en je pakt er een paar. */
export function Begin3D({ start, verder, online }: Beginkeuze) {
  const [gekozen, kies] = useState(["FB-02", "FB-01", "FB-03"]);
  const [afdekken, dek] = useState(false);
  const [alleen, zetAlleen] = useState<string | null>(null);
  const zelf = alleen !== null && gekozen.includes(alleen) ? alleen : null;
  const [toon, zetToon] = useState("FB-02");
  const wissel = (id: string) => kies(gekozen.includes(id) ? gekozen.filter((x) => x !== id) : [...gekozen, id]);
  const goed = gekozen.length >= 3;
  return (
    <main className="begin begin3d" style={{ backgroundImage: `linear-gradient(180deg, rgba(4, 7, 12, .25) 0%, rgba(4, 7, 12, .72) 46%, #0b1016 62%, #10161e 100%), url(${beeld("grid-europa-jupiter")})` }}>
      <h1>Europa</h1>
      <p className="ondertitel">Kies minstens drie families. De volgorde waarin je kiest, is de plaats aan tafel.</p>
      <div className="familieborden">
        {inhoud.families.map(({ id, naam }) => {
          const plek = gekozen.indexOf(id);
          const art = beeld(huisbeeld(naam));
          return (
            <button key={id} className={`familiebord ${plek >= 0 ? "gekozen" : ""} ${toon === id ? "getoond" : ""}`} aria-pressed={plek >= 0} style={kleur(HUIS[id]!.kleur)} onMouseEnter={() => zetToon(id)} onFocus={() => zetToon(id)} onClick={() => { zetToon(id); wissel(id); }}>
              <span className="bordart" style={art ? { backgroundImage: `url(${art})` } : undefined} />
              <i className="metaal"><Icoon naam={HUIS[id]!.symbool} maat={42} /></i>
              <b>{naam}</b>
              <small>{rijen.families[id]!.richting}</small>
              {plek >= 0 && <em>{plek + 1}</em>}
            </button>
          );
        })}
      </div>
      <Startbord id={toon} />
      <div className="beginonder">
        <div className="zelfkeus">
          <span>Wie speel je zelf?</span>
          <button className={zelf === null ? "gekozen" : ""} aria-pressed={zelf === null} onClick={() => zetAlleen(null)}>Alle families</button>
          {gekozen.map((id) => (
            <button key={id} className={zelf === id ? "gekozen" : ""} aria-pressed={zelf === id} style={kleur(HUIS[id]!.kleur)} onClick={() => zetAlleen(id)}><i className="metaal klein"><Icoon naam={HUIS[id]!.symbool} maat={15} /></i>Alleen {inhoud.families.find((f) => f.id === id)!.naam}</button>
          ))}
        </div>
        {zelf !== null ? <p>De andere families doen hun zetten automatisch. Het zijn oefentegenstanders: ze spelen redelijk, niet sterk.</p>
          : <label><input type="checkbox" checked={afdekken} onChange={(e) => dek(e.target.checked)} /> Scherm afdekken als een andere familie aan de beurt is</label>}
        <div className="knoppen">
          <button className="goud" disabled={!goed} onClick={() => start(gekozen, afdekken, zelf)}>{goed ? "Nieuw spel" : "Kies minstens 3 families"}</button>
          {verder && <button className="stil" onClick={verder}>Verder met de vorige partij</button>}
          <button className="stil" onClick={online}>Online spelen</button>
        </div>
        
      </div>
    </main>
  );
}
