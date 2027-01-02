import { Partij } from "../../motor/src/index.ts";
import { achter, huisbeeld } from "./beelden.ts";
import { BladAanbieder, Icoon, kleur, Pionnen, type Tafelblad } from "./Deel.tsx";
import { Middelen, Sporen } from "./Huisbalk.tsx";
import { HUIS, inhoud, motor, rijen } from "./spel.ts";

/** Het familiebord zoals je ermee begint: alles komt uit de opzet van de motor en de teksten uit data/. */
const opzet = Partij.nieuw(motor, { zaad: "familieborden", families: inhoud.families.map((f) => f.id) });
/** Elk bord gezien door de familie zelf: waarmee je begint, mag iedereen weten. */
const bladen = Object.fromEntries(inhoud.families.map(({ id }) => [id, { zicht: motor.zicht(opzet.staat, id) } as Tafelblad]));
export function Startbord({ id }: { id: string }) {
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
