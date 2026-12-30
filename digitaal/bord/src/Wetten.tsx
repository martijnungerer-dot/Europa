import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { wetkaart } from "../../motor/src/wetkaarten.ts";
import { kanHier, useBlad } from "./Deel.tsx";
import { Wetkaart } from "./Linkerstrook.tsx";

/** De wetagenda en de aangenomen wetten. Staat in het uitschuifblad van het tabje Wetten in de linkerstrook. */
export function Wetten() {
  const { zicht, open } = useBlad();
  const { agenda, aangenomen } = zicht.wetten;
  const [nu, ...straks] = agenda.map(wetkaart);
  return (
    <div className="wetten">
      <span className="kolomkop">Aangenomen</span>
      {aangenomen.length === 0 && <p className="zacht">Nog geen wet aangenomen.</p>}
      {aangenomen.map(({ wet, variant, vanaf }) => <Wetkaart key={wet} wet={wet} variant={variant} label={vanaf > zicht.generatie ? `Geldt vanaf generatie ${vanaf}` : undefined} />)}
      {nu && (
        <>
          <span className="kolomkop">Wetagenda</span>
          <Wetkaart wet={nu.id} label="Nu in stemming" />
          <div className="agenda">
            {straks.map(({ id, naam }) => <button key={id} className="wet" onClick={() => open(`wet:${id}`)}>{naam}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

/** Publieke Werken: een actie van de hele kolonie, onderaan de linkerstrook. */
export function PubliekeWerken() {
  const { zetten, open } = useBlad();
  const kan = kanHier(zetten);
  return (
    <button
      className={`werken ${kan.has("publieke-werken") ? "kan" : ""}`}
      onClick={() => open("publieke-werken")}
      title={`Publieke Werken: betaal ${W.P} P en je hoofdactie. Je krijgt ${W.vp} VP en ${W.materialen} materialen, en het onderhoud daalt ${W.onderhoud} geld.`}
    >
      <small>Publieke Werken</small>
      <b>{W.P} P · {W.vp} VP · {W.materialen} mat.</b>
      <small className="gewoon">onderhoud −{W.onderhoud}</small>
    </button>
  );
}
