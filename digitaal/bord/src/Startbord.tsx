import { Partij } from "../../motor/src/index.ts";
import { BladAanbieder, type Tafelblad } from "./Deel.tsx";
import { EigenFamiliebord } from "./Familiebord.tsx";
import { inhoud, motor, rijen } from "./spel.ts";

/** Het familiebord zoals je ermee begint: alles komt uit de opzet van de motor en de teksten uit data/. */
const opzet = Partij.nieuw(motor, { zaad: "familieborden", families: inhoud.families.map((f) => f.id) });
/** Elk bord gezien door de familie zelf: waarmee je begint, mag iedereen weten. */
const bladen = Object.fromEntries(inhoud.families.map(({ id }) => [id, { zicht: motor.zicht(opzet.staat, id) } as Tafelblad]));
export function Startbord({ id }: { id: string }) {
  const { naam } = inhoud.families.find((f) => f.id === id)!;
  const { startbonus, eenmalig_effect } = rijen.families[id]!;
  return (
    <BladAanbieder value={bladen[id]!}>
      <section key={id} className="startbord" aria-label={`Familiebord van ${naam}`} aria-live="polite">
        <EigenFamiliebord id={id} rechts={<><h3>Startbonus</h3><p>{startbonus}</p><h3>Actie van dit huis</h3><p>{eenmalig_effect}</p></>} />
      </section>
    </BladAanbieder>
  );
}
