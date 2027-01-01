import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { achter } from "./beelden.ts";
import { kanHier, useBlad } from "./Deel.tsx";
import { Wetkaart } from "./Linkerstrook.tsx";

/** Linksboven, boven de tegenstanders: de geldende wetten en Publieke Werken. De wet waar de tafel nog over stemt, ligt op de tijdlijn. */
export function Wetten() {
  const { zicht } = useBlad();
  const { aangenomen, herstemmingen } = zicht.wetten;
  return (
    <div className="wetten">
      <span className="kolomkop">Geldende wetten</span>
      {aangenomen.length === 0 && <p className="zacht">Nog geen wet aangenomen. De wet waar de tafel over stemt, ligt op de tijdlijn.</p>}
      {aangenomen.map(({ wet, variant }) => <Wetkaart key={wet} wet={wet} variant={variant} label={herstemmingen.some((h) => h.wet === wet) ? "Opnieuw in stemming" : undefined} />)}
    </div>
  );
}

export function PubliekeWerken() {
  const { zetten, open } = useBlad();
  const kan = kanHier(zetten);
  return (
    <button
      data-onderdeel="publieke-werken"
      className={`werken ${kan.has("publieke-werken") ? "kan" : ""}`}
      onClick={() => open("publieke-werken")}
      title={`Publieke Werken: betaal ${W.P} P en je hoofdactie. Je krijgt ${W.vp} VP en ${W.materialen} materialen, en het onderhoud daalt ${W.onderhoud} geld.`}
    >
      <span className="art" style={achter("publieke-werken")} /><span className="sluier" />
      <small>Publieke Werken</small>
      <b>{W.P} P · {W.vp} VP · {W.materialen} mat.</b>
      <small className="gewoon">onderhoud −{W.onderhoud}</small>
    </button>

  );
}
