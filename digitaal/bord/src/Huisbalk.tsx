import { reach, vlootlimiet } from "../../motor/src/grid.ts";
import { Tafel, TOP } from "../../motor/src/tafel.ts";
import { HUIS, inhoud, rijen, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, kleur, useBlad } from "./Deel.tsx";
import { factienaam, huis, SPOORNAAM } from "./teksten.ts";

const SPOREN = ["G", "T", "D", "I"] as const;

export function Tegenstanders() {
  const { zicht, open, spel } = useBlad();
  return (
    <aside className="tegenstanders">
      <span className="label">Families</span>
      {zicht.beurtvolgorde.map((id) => {
        const f = zicht.families[id]!;
        const { kleur: k, symbool } = HUIS[id]!;
        return (
          <button key={id} className={`familie kader ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(k)} onClick={() => open(`familie:${id}`)}>
            <span className="familiekop"><i className="zegel"><Icoon naam={symbool} maat={12} /></i><b>{huis(inhoud, id).replace("Huis ", "")}</b><em>{f.vp} VP</em></span>
            <span className="familievoet"><span>{f.geld}G · {f.materialen}M</span><span>{f.P}/{f.vasteP}P</span></span>
          </button>
        );
      })}
    </aside>
  );
}

export function Middelen({ id }: { id: string }) {
  const { zicht } = useBlad();
  const f = zicht.families[id]!;
  const rij: [string, string | number, string, string][] = [
    ["geld", f.geld, "Geld", "goud"],
    ["materiaal", f.materialen, "Mat.", "grijs"],
    ["populatie", `${f.P}/${f.vasteP}`, "Pop.", "groen"],
    ["invloed", f.invloed, "Invl.", "roze"],
    ["legitimiteit", f.legitimiteit, "Leg.", "blauw"],
  ];
  return (
    <div className="middelen">
      {rij.map(([icoon, n, naam, tint]) => (
        <span key={icoon}><i className={`fiche ${tint}`}>{n}</i><small>{naam}</small></span>
      ))}
    </div>
  );
}

export function Sporen({ id }: { id: string }) {
  const { zicht } = useBlad();
  const { sporen } = zicht.families[id]!;
  return (
    <div className="sporen">
      {SPOREN.map((spoor) => (
        <div key={spoor} className="spoor" style={kleur(SPOORKLEUR[spoor])} title={`${SPOORNAAM[spoor]}: ${sporen[spoor]}`}>
          <b>{spoor}</b>
          {Array.from({ length: TOP[spoor] }, (_, i) => <i key={i} className={i < sporen[spoor] ? "vol" : ""}>{i + 1}</i>)}
        </div>
      ))}
    </div>
  );
}

export function Huisbalk() {
  const { spel, zicht, zetten, open } = useBlad();
  const id = spel.kijker;
  const f = zicht.families[id]!;
  const kan = kanHier(zetten);
  const tafel = new Tafel(spel.staat, inhoud);
  const { kleur: k, symbool } = HUIS[id]!;
  const eigenkaarten = [...f.kaarten, ...f.bezoek.map((b) => b.kaart)];
  return (
    <footer className="balk" style={kleur(k)}>
      <button className="balkhuis" onClick={() => open(`familie:${id}`)}>
        <small>Jouw huis</small>
        <b><Icoon naam={symbool} maat={18} /> {huis(inhoud, id)}</b>
        <span>{rijen.families[id]!.richting}</span>
        <em>{f.vp} VP</em>
      </button>
      <div className="vak">
        <Middelen id={id} />
        <div className="beurtregel">
          <span>Reach {reach(tafel, id)}</span>
          <span>Vloten {zicht.vloten.filter((v) => v.eigenaar === id).length}/{vlootlimiet(tafel, id)}</span>
          <span>Invloedskaarten {f.invloedskaarten}</span>
        </div>
        {kan.has("huis") && <button className="klein kan" onClick={() => open("huis")}>Extra's van je huis</button>}
      </div>
      <div className="vak"><Sporen id={id} /></div>
      <div className="vak eigen">
        <small className="label">Eigen kaarten</small>
        <div className="stapel">
          {eigenkaarten.map((kaart) => (
            <button key={kaart} className={`${f.getapt.includes(kaart) ? "getapt" : ""} ${kan.has(kaart) ? "kan" : ""}`} onClick={() => open(kaart)}>{inhoud.ontwikkelingskaarten.get(kaart)!.naam}</button>
          ))}
          {f.techniek.map((t) => <button key={t} className="techniek" title={inhoud.techniek.get(t)!.tekst} onClick={() => open(inhoud.techniek.get(t)!.tegel)}>{inhoud.techniek.get(t)!.tekst}</button>)}
          {f.verkenning.map((v, i) => v.kaart && <button key={i} className="techniek">Geheim: {inhoud.hemellichamen.get(v.kaart)!.naam}</button>)}
          {f.afgeluisterd && <button className="techniek" title={`${huis(inhoud, f.afgeluisterd.familie)} op ${factienaam(inhoud, f.afgeluisterd.factie)}`} onClick={() => open(f.afgeluisterd!.factie)}>Onderschept: {f.afgeluisterd.munten.join(" + ") || "niets"}</button>}
          {eigenkaarten.length + f.techniek.length + f.verkenning.length === 0 && <span className="leeg">Nog geen kaarten</span>}
        </div>
      </div>
    </footer>
  );
}
