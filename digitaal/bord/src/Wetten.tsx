import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { wetkaart, type Variantnaam } from "../../motor/src/wetkaarten.ts";
import { kanHier, useBlad } from "./Deel.tsx";

/** De wetten ingekort, zodat ze in de smalle kolom passen. De volledige tekst staat in het venster van de wet. */
const KORT: Record<Variantnaam, string> = {
  "Progressieve herverdeling": "De hoogste G geeft 2 geld aan de laagste G.",
  "Koloniale reservebijdrage": "Elke familie betaalt 1 geld aan de pot.",
  Burgerdividend: "Elke familie krijgt 1 geld uit de pot.",
  "Publieke exploitatie": "Een tegel vanaf L2 activeren: 1 geld aan de pot.",
  Gebruikersbijdrage: "Een tegel van L3 of L4 activeren: 1 geld aan de pot.",
  "Deregulering van de bouw": "Bouwen kost 1 geld minder, onderhoud 2 meer.",
  "Gemeenschappelijk erfgoed": "Elke claim in laag 2 of 3: 1 geld aan de pot.",
  Exploratievergunningen: "Vanaf je tweede claim: 1 geld per claim aan de pot.",
  "Eerste claimdoctrine": "Claim in laag 2 of 3: jij krijgt 1 van de 2 geld voor de pot.",
  "Open protocollen": "Je T telt 1 hoger; elke technische aankoop kost 1 geld extra.",
  "Publieke certificering": "Technische aankoop 1 geld goedkoper als je T hoger is dan nodig.",
  Patentrechten: "Een technische aankoop: 1 geld naar de hoogste T.",
  "Universele burgerdienst": "Geen Publieke Werken gedaan: 2 geld aan de pot.",
  "Vrijwillige arbeidsreserve": "Hoofdactie en 1 invloed voor 1 tijdelijke P.",
  "Vrije arbeidsmarkt": "4 geld en 1 invloed voor 1 tijdelijke P.",
  Demilitarisering: "Aanvallende vloten hebben −1 aanval.",
  Inzetregels: "Wie een gevecht begint, betaalt 2 geld aan de pot.",
  "Gemilitariseerde grens": "Elke vloot +1 aanval en 1 geld onderhoud.",
  "Collectieve plicht": "Niets aan de missie bijgedragen: 2 geld aan de pot.",
  "Gedeelde verantwoordelijkheid": "Links bijdragen geeft 1 geld.",
  "Vrijwillig initiatief": "Rechts bijdragen geeft 2 geld, links kost 1 meer.",
  Coalitiebestuur: "De winnaar van een factie geeft 1 invloed aan de 2e plaats.",
  Consultatierecht: "De 2e plaats bij een factie krijgt 1 invloed extra.",
  "Mandaat van de winnaar": "De winnaar van een factie krijgt 1 invloed.",
  "Open vestigingsbeleid": "De pot betaalt 2 geld mee aan een Kolonist.",
  "Gereguleerde toelating": "De eerste Kolonist 2 geld goedkoper, elke volgende 2 duurder.",
  Immigratiestop: "Kolonisten 2 geld duurder, onderhoud 1 lager.",
  "Gemeenschappelijke productie": "De pot bouwt voor 2 geld minder.",
  "Gereguleerde aanbesteding": "Tweede tegel in één bouwstap: 2 geld aan de pot.",
  "Beschermde concessies": "Andermans tegel activeren: 1 geld aan de koper.",
  "Menselijke arbeid voorop": "Bij een inname: 1 P voor een verdedigingswerk.",
  "Gereguleerde automatisering": "Je eerste claim geeft jou en de pot 1 geld.",
  "Volledige robotisering": "Elke claim 1 geld extra; Uitgeputte sectoren in de decks.",
};

/** De wetagenda en de aangenomen wetten. Staat in het uitschuifblad van het tabje Wetten in de linkerstrook. */
export function Wetten() {
  const { zicht, zetten, open } = useBlad();
  const { agenda, aangenomen } = zicht.wetten;
  const kan = kanHier(zetten);
  const [nu, ...straks] = agenda.map(wetkaart);
  return (
    <div className="wetten">
      {nu && (
        <>
          <span className="kolomkop">Wetagenda</span>
          <div className="agenda">
            {straks.toReversed().map(({ id, naam }) => <button key={id} className="wet" onClick={() => open(`wet:${id}`)}>{naam}</button>)}
            <button className="wet voor" onClick={() => open(`wet:${nu.id}`)}>
              <span className="wetkop"><em>Nu in stemming</em>{nu.naam}</span>
              {nu.varianten.map(({ naam }) => <span key={naam} className="variant"><b>{naam}</b><small>{KORT[naam]}</small></span>)}
            </button>
          </div>
        </>
      )}
      <span className="kolomkop">Aangenomen</span>
      {aangenomen.length === 0 && <p className="zacht">Nog geen wet aangenomen.</p>}
      {aangenomen.map(({ wet, variant, vanaf }) => {
        const { naam } = wetkaart(wet).varianten[variant];
        return (
          <button key={wet} className={`aangenomen ${kan.has(`wet:${wet}`) ? "kan" : ""}`} title={`${KORT[naam]}${vanaf > zicht.generatie ? ` Geldt vanaf generatie ${vanaf}.` : ""}`} onClick={() => open(`wet:${wet}`)}>
            <b>{naam}</b>
            <span>{[0, 1, 2].map((k) => <i key={k} className={k === variant ? "marker" : ""} />)}</span>
          </button>
        );
      })}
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
