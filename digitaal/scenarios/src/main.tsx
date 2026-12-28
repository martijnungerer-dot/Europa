import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bord } from "../../bord/src/App.tsx";
import { inhoud, rijen } from "../../bord/src/spel.ts";
import "../../bord/src/stijl.css";
import { Verloop } from "../../bord/src/verloop.ts";
import { Motor, type Gebeurtenis, type Staat } from "../../motor/src/index.ts";
import { useAntwoorden, type Stand } from "./antwoorden.ts";
import { naStap, SCENARIOS } from "./scenarios.ts";
import "./pagina.css";

/** Een motor die elk nieuw spel op een vaste stand begint, zodat het gewone bord erop kan draaien. */
class VasteStand extends Motor {
  #stand: { staat: Staat; gebeurtenissen: Gebeurtenis[] };
  constructor(stand: { staat: Staat; gebeurtenissen: Gebeurtenis[] }) {
    super(inhoud);
    this.#stand = stand;
  }
  override nieuwSpel() {
    return { ...this.#stand, onthuld: true };
  }
}
const motor = new Motor(inhoud);
/** Smaller dan dit schuiven de vakken onderin over elkaar; dan wordt het bord verkleind. */
const BORDBREEDTE = 1400;
const PLEK = "europa-scenarios-plek";
const STANDTEKST: Record<Stand, string> = {
  laden: "Antwoorden laden",
  online: "Antwoorden zijn bewaard",
  bewaren: "Bezig met bewaren",
  lokaal: "Alleen bewaard in deze browser",
  mislukt: "Online bewaren lukt niet; je antwoord staat wel in deze browser",
};

const regelbestanden = Object.keys(import.meta.glob("../../../regels/*.md")).map((pad) => pad.split("/").at(-1)!);
function regellink(regel: string): string {
  const nummer = /^§(\d+)/.exec(regel)?.[1]?.padStart(2, "0");
  const begin = nummer ? `${nummer}-` : regel.slice(0, 9).toLowerCase().replace(" ", "-");
  return `https://github.com/martijnungerer-dot/Europa/blob/main/regels/${regelbestanden.find((b) => b.startsWith(begin))}`;
}

const kaartnaam = (id: string) => rijen.kaarten[id]?.naam ?? (id.startsWith("IK") ? `Invloedskaart ${Number(id.slice(3))}` : "Eventkaart");

function beginplek(): { nr: number; stap: number } {
  try {
    const { nr, stap } = JSON.parse(localStorage.getItem(PLEK) ?? "{}");
    if (SCENARIOS[nr]?.stappen[stap]) return { nr, stap };
  } catch {
    // Dan bij het begin beginnen.
  }
  return { nr: 0, stap: 0 };
}

function Pagina() {
  const [plek, zetPlek] = useState(() => ({ ...beginplek(), na: false }));
  const [beurt, opnieuw] = useState(0);
  const [dicht, klap] = useState(false);
  const [groot, vergroot] = useState<string | null>(null);
  const { antwoorden, stand, bewaar } = useAntwoorden();
  const { nr, stap } = plek;
  const scenario = SCENARIOS[nr]!;
  const nu = scenario.stappen[stap]!;
  const na = plek.na || !nu.doe;
  const id = (s: number, i: number) => `${SCENARIOS[s]!.id}--${i + 1}`;
  const antwoord = antwoorden[id(nr, stap)] ?? { keus: null, tekst: "" };
  const gedaan = (s: number) => SCENARIOS[s]!.stappen.filter((_, i) => antwoorden[id(s, i)]?.keus).length;

  const spel = useMemo(() => {
    const begin = naStap(motor, scenario, na ? stap + 1 : stap);
    return Verloop.nieuw(new VasteStand(begin), { zaad: scenario.id, families: begin.staat.beurtvolgorde }, false);
  }, [nr, stap, na, beurt]);

  // Het bord kiest zelf zijn kant met de pijltjestoetsen.
  useEffect(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: nu.scherm === 1 ? "ArrowRight" : "ArrowLeft" }));
  }, [spel]);
  const paneel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    paneel.current?.scrollTo(0, 0);
    try {
      localStorage.setItem(PLEK, JSON.stringify({ nr, stap }));
    } catch {
      // Zonder opslag begin je de volgende keer vooraan.
    }
  }, [nr, stap]);

  const vak = useRef<HTMLDivElement>(null);
  const [maat, zetMaat] = useState<React.CSSProperties>({});
  useEffect(() => {
    const kijk = new ResizeObserver(([vlak]) => {
      const { width, height } = vlak!.contentRect;
      const zoom = Math.min(1, Math.max(0.55, width / BORDBREEDTE));
      zetMaat({ zoom, width: Math.max(BORDBREEDTE, width / zoom), height: height / zoom });
    });
    kijk.observe(vak.current!);
    return () => kijk.disconnect();
  }, []);

  const ga = (s: number, i: number, erna = false) => zetPlek({ nr: s, stap: i, na: erna });
  const laatste = stap === scenario.stappen.length - 1;
  const verder = !na
    ? { tekst: "Speel deze stap", doe: () => ga(nr, stap, true) }
    : !laatste
      ? { tekst: "Volgende stap", doe: () => ga(nr, stap + 1) }
      : { tekst: nr < SCENARIOS.length - 1 ? "Volgend scenario" : "Terug naar het eerste", doe: () => ga((nr + 1) % SCENARIOS.length, 0) };
  const terug = plek.na && nu.doe ? () => ga(nr, stap) : stap > 0 ? () => ga(nr, stap - 1, true) : null;

  return (
    <div className={dicht ? "pagina dicht" : "pagina"}>
      {/* Toetsen in het paneel zijn niet voor het bord. */}
      <aside className="uitleg" onKeyDown={(e) => e.stopPropagation()}>
        <div className="keuze">
          <label htmlFor="scenario">Scenario</label>
          <select id="scenario" value={nr} onChange={(e) => ga(Number(e.target.value), 0)}>
            {SCENARIOS.map((s, i) => (
              <option key={s.id} value={i}>{i + 1}. {s.titel}{gedaan(i) > 0 ? ` (${gedaan(i)} van ${s.stappen.length} beoordeeld)` : ""}</option>
            ))}
          </select>
        </div>
        <div className="verhaal" ref={paneel}>
          {stap === 0 && (
            <div className="doel">
              <p>{scenario.doel}</p>
              <p className="raakt">Komt langs: {scenario.raakt.join(", ")}.</p>
            </div>
          )}
          <nav className="stappen" aria-label="Stappen">
            {scenario.stappen.map((s, i) => (
              <button key={s.kop} title={s.kop} aria-label={`Stap ${i + 1}: ${s.kop}`} aria-current={i === stap ? "step" : undefined} className={antwoorden[id(nr, i)]?.keus ?? ""} onClick={() => ga(nr, i)}>{i + 1}</button>
            ))}
          </nav>
          <h1>{nu.kop}</h1>
          {nu.doe ? (
            <div className="voorna" role="group" aria-label="Wat het bord laat zien">
              <button aria-pressed={!na} onClick={() => ga(nr, stap)}>Bord ervoor</button>
              <button aria-pressed={na} onClick={() => ga(nr, stap, true)}>Bord erna</button>
            </div>
          ) : (
            <p className="kijk">Bij deze stap verandert er niets op het bord.</p>
          )}
          <p>{nu.tekst}</p>
          <p><button className="opnieuw" onClick={() => opnieuw(beurt + 1)}>Zelf gespeeld? Zet deze stand terug</button></p>
          {nu.kaarten && (
            <div className="kaarten">
              {nu.kaarten.map((k) => (
                <button key={k} onClick={() => vergroot(k)} className={k.startsWith("EV") ? "liggend" : ""} aria-label="Kaart vergroten">
                  <img src={`./kaarten/${k}.jpg`} alt={kaartnaam(k)} />
                </button>
              ))}
            </div>
          )}
          <h2>Wat het bord moet laten zien</h2>
          <p>{nu.bord}</p>
          {nu.let && <><h2>Let op</h2><p>{nu.let}</p></>}
          <h2>Regels</h2>
          <ul className="regels">{nu.regels.map((r) => <li key={r}><a href={regellink(r)} target="_blank" rel="noreferrer">{r}</a></li>)}</ul>
          <fieldset>
            <legend>Klopt dit zo?</legend>
            <div className="voorna">
              {(["klopt", "anders"] as const).map((k) => (
                <button key={k} aria-pressed={antwoord.keus === k} onClick={() => bewaar(id(nr, stap), { keus: antwoord.keus === k ? null : k })}>{k === "klopt" ? "Klopt" : "Anders"}</button>
              ))}
            </div>
            <textarea id="opmerking" rows={3} placeholder="Wat moet er anders, of wat mis je?" aria-label="Opmerking" value={antwoord.tekst} onChange={(e) => bewaar(id(nr, stap), { tekst: e.target.value, ...(antwoord.keus === null && { keus: "anders" }) })} />
            <small role="status">{STANDTEKST[stand]}</small>
          </fieldset>
        </div>
        <div className="voet">
          <button onClick={() => terug?.()} disabled={!terug}>Terug</button>
          <button className="verder" onClick={verder.doe}>{verder.tekst}</button>
        </div>
      </aside>
      <div className="bordvak" ref={vak}>
        <div className="bord" style={maat}>
          <Bord key={`${nr}-${stap}-${na}-${beurt}`} spel={spel} stop={() => opnieuw(beurt + 1)} />
        </div>
        <button className="klap" aria-expanded={!dicht} onClick={() => klap(!dicht)}>{dicht ? "Uitleg tonen" : "Uitleg verbergen"}</button>
      </div>
      {groot && (
        <div className="groot" role="dialog" aria-label="Kaart" onClick={() => vergroot(null)}>
          <img src={`./kaarten/${groot}.jpg`} alt={kaartnaam(groot)} />
          <button autoFocus onKeyDown={(e) => e.key === "Escape" && vergroot(null)}>Sluiten</button>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Pagina />);
