import { HANDLIMIET, TOP } from "../../motor/src/tafel.ts";
import { achter, huisbeeld } from "./beelden.ts";
import { CATEGORIE, HUIS, inhoud, rijen, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, kleur, useBlad } from "./Deel.tsx";
import { fichenaam, huis, invloedskaartnaam, middeltekst, SPOORNAAM } from "./teksten.ts";

const SPOREN = ["G", "T", "D", "I"] as const;
/** De eenmalige actie van elk huis in een paar woorden; de hele tekst staat in data/familieborden.csv. */
const EENMALIG: Record<string, string> = {
  "FB-01": "ruil zonder ruilactie",
  "FB-02": "−2 geld op infra",
  "FB-03": "+1 snelheid",
  "FB-04": "win een gelijke stand",
  "FB-05": "laat opnieuw stemmen",
};

export function Middelen({ id }: { id: string }) {
  const { zicht } = useBlad();
  const f = zicht.families[id]!;
  const rij: [string | number, string, string][] = [
    [f.geld, "Geld", "goudfiche"],
    [f.materialen, "Mat.", "grijs"],
    [`${f.P}/${f.vasteP}`, "Pop.", "groen"],
    [f.invloed, "Invl.", "roze"],
    [f.legitimiteit, "Leg.", "blauw"],
  ];
  return <div className="middelen">{rij.map(([n, naam, tint]) => <span key={naam}><i className={`fiche ${tint}`}>{n}</i><small>{naam}</small></span>)}</div>;
}

export function Sporen({ id }: { id: string }) {
  const { zicht } = useBlad();
  const { sporen } = zicht.families[id]!;
  return (
    <div className="sporen">
      {SPOREN.map((spoor) => (
        <div key={spoor} className="spoor" style={kleur(SPOORKLEUR[spoor])} title={`${SPOORNAAM[spoor]}: ${sporen[spoor]}. Goud: hier krijg je VP.`}>
          <b>{spoor}</b>
          {Array.from({ length: TOP[spoor] }, (_, i) => i + 1).map((n) => <i key={n} className={`${n <= sporen[spoor] ? "vol" : ""} ${[4, 6, 8, TOP[spoor]].includes(n) ? "vp" : ""}`}>{n}</i>)}
        </div>
      ))}
    </div>
  );
}

/** Beëindigen en ongedaan maken staan op beide schermen rechtsonder. */
export function Beurtknoppen() {
  const { spel, volgende, terug } = useBlad();
  return (
    <div className="beurt" data-onderdeel="SCHERM-beurtknoppen">
      <button className="goud" disabled={!spel.kanVolgende} onClick={volgende}>{spel.staat.vraag ? "Volgende" : "Beurt beëindigen"}</button>
      <button className="stil" disabled={!spel.kanTerug} onClick={terug}>↶ Ongedaan maken</button>
    </div>
  );
}

interface Stapelkaart {
  id: string;
  naam: string;
  regel: string;
  tint: string;
  kan: boolean;
  weg?: boolean;
}

/** Van elke kaart blijft de kopregel zichtbaar. Wat je nu kunt gebruiken, ligt vooraan. */
function Stapel({ titel, kaarten }: { titel: string; kaarten: Stapelkaart[] }) {
  const { open } = useBlad();
  const rij = [...kaarten].sort((a, b) => Number(a.kan) - Number(b.kan)).slice(-4);
  return (
    <div className="stapel">
      <span className="stapelkop"><span>{titel}</span><span>{kaarten.length}</span></span>
      <div>
        {rij.map((k, i) => (
          <button key={`${k.id}${i}`} data-onderdeel={k.id} className={`${k.kan ? "kan" : ""} ${k.weg ? "getapt" : ""}`} style={{ ...kleur(k.tint), top: i * 15 }} onClick={() => open(k.id)}>
            <b>{k.naam}</b><small>{k.regel}</small>
          </button>
        ))}
        {rij.length === 0 && <span className="leegvak" />}
      </div>
    </div>
  );
}

export function Huisbalk() {
  const { spel, zicht, zetten, open } = useBlad();
  const id = spel.kijker;
  const f = zicht.families[id]!;
  const kan = kanHier(zetten);
  const { kleur: k, symbool } = HUIS[id]!;
  const personen = [...f.kaarten, ...f.bezoek.map((b) => b.kaart)].map((kaart): Stapelkaart => {
    const { naam, categorie, effecttekst } = inhoud.ontwikkelingskaarten.get(kaart)!;
    return { id: kaart, naam, regel: effecttekst, tint: SPOORKLEUR[CATEGORIE[categorie]!.tint], kan: kan.has(kaart), weg: f.getapt.includes(kaart) };
  });
  const engine = f.techniek.map((t): Stapelkaart => {
    const { tegel, tekst } = inhoud.techniek.get(t)!;
    return { id: tegel, naam: inhoud.tegels.get(tegel)!.naam, regel: tekst, tint: "#0f7f8c", kan: false };
  }).concat(f.fiches.map((fiche): Stapelkaart => ({ id: "bezit", naam: "Fiche, gesloten", regel: fiche ? fichenaam(inhoud, fiche) : "", tint: "#5b6f8c", kan: kan.has("bezit") })));
  const gebruikt = f.gebruikt.includes("familiebord");
  const eenmaligKan = zetten.some((z) => !z.reden && (z.zet.soort === "herstemming" || (z.zet.soort === "snelheid" && z.zet.bron === "familiebord")));
  const extra = kan.has("huis");
  // Als middel kan elke kaart altijd; de gouden rand is voor een effect dat nu kan.
  const speelbaar = new Set(zetten.flatMap(({ zet, reden }) => (zet.soort === "invloedskaart" && zet.gebruik !== "middel" && !reden ? [zet.kaart] : [])));
  const klaar = zicht.beurt?.speler === id ? zicht.beurt.klaar.map((k) => k.kaart) : [];
  const hand = f.invloedskaarten.filter((x) => x !== null).map((kaart) => {
    const plek = klaar.indexOf(kaart);
    if (plek >= 0) klaar.splice(plek, 1);
    return { id: kaart, ligtKlaar: plek >= 0 };
  });
  return (
    <footer className="balk" data-onderdeel="SCHERM-huisbalk" style={kleur(k)}>
      <button data-onderdeel={`familie:${id}`} className="balkhuis" onClick={() => open(`familie:${id}`)} title="Open je familiebord">
        <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="tint" />
        <small>Eigen homestead</small>
        <b>{huis(inhoud, id)}</b>
        <span className="rol"><Icoon naam={symbool} maat={12} /> {rijen.families[id]!.richting}</span>
        <em>VP {f.vp}</em>
      </button>
      <div className="vak vak-middelen" data-onderdeel="SCHERM-middelen">
        <Middelen id={id} />
        <button className={`eenmalig ${extra ? "kan" : ""} ${gebruikt && !extra ? "op" : ""}`} title={rijen.families[id]!.eenmalig_effect} onClick={() => open(extra ? "huis" : `familie:${id}`)}>
          <span>{extra && !eenmaligKan ? "Extra's van je huis" : `Eenmalig: ${EENMALIG[id]}`}</span>
          <i>{extra ? "Kan nu" : gebruikt ? "Gebruikt" : "Actief"}</i>
        </button>
      </div>
      <div className="vak vak-sporen" data-onderdeel="SCHERM-sporen"><Sporen id={id} /></div>
      <div className="vak vak-hand" data-onderdeel="SCHERM-hand">
        <span className="vakkop"><span className="kolomkop">Hand · invloedskaarten</span><small>{hand.length} van {HANDLIMIET}</small></span>
        <div className="hand">
          {hand.map(({ id: kaart, ligtKlaar }, i) => {
            const { bord, grid } = inhoud.invloedskaarten.get(kaart)!;
            return (
              <button key={i} data-onderdeel={kaart} className={speelbaar.has(kaart) ? "kan" : ""} style={{ left: `min(${i * 122}px, calc((100% - 116px) * ${i / Math.max(1, hand.length - 1)}))`, zIndex: i }} onClick={() => open(kaart)} title={`Invloedskaart: ${invloedskaartnaam(inhoud, kaart)}`}>
                <b><Icoon naam="invloed" maat={11} /> {ligtKlaar ? "Ligt klaar" : middeltekst(inhoud, kaart)}</b><span /><small>{inhoud.invloedseffecten.get(bord)!.naam}</small><small>{inhoud.invloedseffecten.get(grid)!.naam}</small>
              </button>
            );
          })}
        </div>
      </div>
      <div className="vak vak-eigen">
        <span className="vakkop"><span className="kolomkop">Eigen kaarten</span><button onClick={() => open("bezit")}>alles bekijken ›</button></span>
        <div className="stapels"><Stapel titel="Engine" kaarten={engine} /><Stapel titel="Personen" kaarten={personen} /></div>
      </div>
      <Beurtknoppen />
    </footer>
  );
}
