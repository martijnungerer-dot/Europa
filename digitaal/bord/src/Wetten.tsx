import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { wetkaart } from "../../motor/src/wetkaarten.ts";
import { kanHier, useBlad } from "./Deel.tsx";
import { rijen } from "./spel.ts";

/** Linksboven, boven de tegenstanders: de geldende wetten en Publieke Werken. De wet waar de tafel nog over stemt, ligt op de tijdlijn. */
export function Wetten() {
  const { zicht, zetten, open } = useBlad();
  const { aangenomen, herstemmingen } = zicht.wetten;
  const kan = kanHier(zetten);
  return (
    <div className="wetten">
      {aangenomen.length > 0 && <span className="kolomkop">Geldende wetten</span>}
      {aangenomen.map(({ wet, variant }) => {
        const { naam } = wetkaart(wet).varianten[variant];
        const opnieuw = herstemmingen.some((h) => h.wet === wet);
        return (
          <button key={wet} data-onderdeel={`wet:${wet}`} className={`aangenomen ${kan.has(`wet:${wet}`) ? "kan" : ""}`} title={`${rijen.wetten[naam]!.kaarttekst}${opnieuw ? " De tafel stemt aan het einde van deze ronde opnieuw." : ""}`} onClick={() => open(`wet:${wet}`)}>
            <b>{naam}</b>
            {opnieuw && <small>Opnieuw in stemming</small>}
            <span>{[0, 1, 2].map((k) => <i key={k} className={k === variant ? "marker" : ""} />)}</span>
          </button>
        );
      })}
      <button
        data-onderdeel="publieke-werken"
        className={`werken ${kan.has("publieke-werken") ? "kan" : ""}`}
        onClick={() => open("publieke-werken")}
        title={`Publieke Werken: betaal ${W.P} P en je hoofdactie. Je krijgt ${W.vp} VP en ${W.materialen} materialen, en het onderhoud daalt ${W.onderhoud} geld.`}
      >
        <small>Publieke Werken</small>
        <b>{W.P} P · {W.vp} VP · {W.materialen} mat.</b>
        <small className="gewoon">onderhoud −{W.onderhoud}</small>
      </button>
    </div>
  );
}
