import { laagVan } from "../../motor/src/grid.ts";
import { inhoud } from "./spel.ts";
import { useBlad } from "./Deel.tsx";
import { huis, keuzetekst, plaatsnaam, schipkort } from "./teksten.ts";

/** De vraag die de motor stelt, met alle geldige antwoorden. */
export function Vraag() {
  const { spel, zicht, antwoord } = useBlad();
  const { vraag, gevecht } = zicht;
  if (!vraag) return null;
  const gekozen = spel.concept?.soort === "antwoord" ? JSON.stringify(spel.concept.keuze) : null;
  const opGrid = !gevecht && vraag.opties.every((o) => typeof o === "object" && Object.keys(o).join() === "vak" && laagVan((o as { vak: number }).vak) > 1);
  const prijs = (keuze: unknown) => {
    if (vraag.soort !== "aanschaf" || typeof keuze !== "string") return null;
    const tegel = inhoud.tegels.get(keuze);
    return tegel ? `${tegel.aanschafGeld} geld en ${tegel.aanschafMaterialen} mat.` : null;
  };
  return (
    <div className="vraag" role="dialog" aria-label="Keuze">
      <div className="vraagkop">
        <small>{huis(inhoud, vraag.speler)}</small>
        <b>{vraag.tekst}</b>
      </div>
      {gevecht && (
        <p className="gevechtregel">
          Gevecht bij {plaatsnaam(inhoud, zicht, gevecht.vak)}, ronde {gevecht.ronde}:{" "}
          {[gevecht.aanvaller, gevecht.verdediger].map((id) => {
            const vloot = zicht.vloten.find((v) => v.id === id);
            return vloot ? `${huis(inhoud, vloot.eigenaar)} (${vloot.schepen.map((s) => `${schipkort(s)}${s.schade > 0 ? `, ${s.schade} schade` : ""}`).join("; ")})` : "verslagen vloot";
          }).join(" tegen ")}
        </p>
      )}
      {opGrid ? <p>Klik een oplichtend vakje aan.</p> : <div className="antwoorden">
        {vraag.opties.map((keuze) => {
          const sleutel = JSON.stringify(keuze);
          return (
            <button key={sleutel} className={sleutel === gekozen ? "gekozen" : ""} onClick={() => antwoord(keuze)}>
              {keuzetekst(inhoud, zicht, keuze)}
              {prijs(keuze) && <small>{prijs(keuze)}</small>}
            </button>
          );
        })}
      </div>}
      {vraag.speler !== zicht.beurt?.speler && <p className="zacht">{gekozen ? "Klopt het? Druk op Volgende." : "Je keuze staat pas vast als je op Volgende drukt."}</p>}
    </div>
  );
}
