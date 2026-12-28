import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { kanHier, useBlad } from "./Deel.tsx";

/**
 * Een voorbeeld van de wetagenda, tot de motor wetten kent. De teksten komen ingekort uit §19.2;
 * vijf wetten liggen vanaf het begin op volgorde en elke generatie komt de bovenste in stemming.
 */
export const WETTEN: { naam: string; varianten: [naam: string, tekst: string][]; voorbeeld: number }[] = [
  {
    naam: "Verdeling van de koloniale welvaart",
    voorbeeld: 2,
    varianten: [
      ["Progressieve herverdeling", "De hoogste G geeft 2 geld aan de laagste G."],
      ["Koloniale reservebijdrage", "Elke familie betaalt 1 geld aan de pot."],
      ["Burgerdividend", "Elke familie krijgt 1 geld uit de pot."],
    ],
  },
  {
    naam: "Het bestuursstatuut",
    voorbeeld: 1,
    varianten: [
      ["Coalitiebestuur", "De winnaar van een factie geeft 1 invloed aan de 2e plaats."],
      ["Consultatierecht", "De 2e plaats bij een factie krijgt 1 invloed extra."],
      ["Mandaat van de winnaar", "De winnaar van een factie krijgt 1 invloed."],
    ],
  },
  {
    naam: "Handvest voor infrastructuur",
    voorbeeld: 0,
    varianten: [
      ["Publieke exploitatie", "Een tegel vanaf L2 activeren: 1 geld aan de pot."],
      ["Gebruikersbijdrage", "Een tegel van L3 of L4 activeren: 1 geld aan de pot."],
      ["Deregulering van de bouw", "Bouwen kost 1 geld minder, onderhoud 2 meer."],
    ],
  },
  {
    naam: "De veiligheidsdoctrine",
    voorbeeld: 1,
    varianten: [
      ["Demilitarisering", "Aanvallende vloten hebben −1 aanval."],
      ["Inzetregels", "Wie een gevecht begint, betaalt 2 geld aan de pot."],
      ["Gemilitariseerde grens", "Elke vloot +1 aanval en 1 geld onderhoud."],
    ],
  },
  {
    naam: "Het kennisstatuut",
    voorbeeld: 0,
    varianten: [
      ["Open protocollen", "Je T telt 1 hoger; elke technische aankoop kost 1 geld extra."],
      ["Publieke certificering", "Technische aankoop 1 geld goedkoper als je T hoger is dan nodig."],
      ["Patentrechten", "Een technische aankoop: 1 geld naar de hoogste T."],
    ],
  },
];

/** Linksboven, boven de tegenstanders: de wetagenda, de aangenomen wetten en Publieke Werken. */
export function Wetten() {
  const { zicht, zetten, open } = useBlad();
  const nu = Math.min(zicht.generatie, WETTEN.length) - 1;
  const achter = WETTEN.slice(nu + 1).toReversed();
  return (
    <div className="wetten">
      <span className="kolomkop">Wetagenda <i>voorbeeld</i></span>
      <div className="agenda">
        {achter.map((wet) => <button key={wet.naam} className="wet" onClick={() => open(`wet:${WETTEN.indexOf(wet)}`)}>{wet.naam}</button>)}
        <button className="wet voor" onClick={() => open(`wet:${nu}`)}>
          <span className="wetkop"><em>Nu in stemming</em>{WETTEN[nu]!.naam}</span>
          {WETTEN[nu]!.varianten.map(([naam, tekst]) => <span key={naam} className="variant"><b>{naam}</b><small>{tekst}</small></span>)}
        </button>
      </div>
      {nu > 0 && <span className="kolomkop">Aangenomen <i>voorbeeld</i></span>}
      {WETTEN.slice(0, nu).map((wet, i) => (
        <button key={wet.naam} className="aangenomen" title={wet.naam} onClick={() => open(`wet:${i}`)}>
          <b>{wet.varianten[wet.voorbeeld]![0]}</b>
          <span>{[0, 1, 2].map((k) => <i key={k} className={k === wet.voorbeeld ? "marker" : ""} />)}</span>
        </button>
      ))}
      <button
        className={`werken ${kanHier(zetten).has("publieke-werken") ? "kan" : ""}`}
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
