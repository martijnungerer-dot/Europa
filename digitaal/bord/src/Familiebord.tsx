import type { CSSProperties, ReactNode } from "react";
import zones from "../../../ontwerp/digitaal-bord/kaartstijl/borden/zones-borden.json" with { type: "json" };
import { incentivebeloning, incentivevoorraad } from "../../motor/src/incentives.ts";
import { HANDLIMIET, TOP } from "../../motor/src/tafel.ts";
import { bordbeeld, incentivefiche, kaartbeeld, pionbeeld } from "./beelden.ts";
import { Ficheteken, Icoon, kanHier, kleur, Nat, useBlad } from "./Deel.tsx";
import { EENMALIG, eigenHand } from "./Huisbalk.tsx";
import { HUIS, inhoud, rijen, TEKENS } from "./spel.ts";
import { fichenaam, huis, invloedskaartnaam, SPOORNAAM, techniekdelen } from "./teksten.ts";

/*
 * De familieborden die Martijn op 2-1-2027 goedkeurde (kaartstijl/borden/). Het beeld is leeg; hier komen de getallen,
 * pionnetjes, Incentives, kaarten en fiches erop, op de plekken uit zones-borden.json.
 */
interface Zone { x: number; y: number; b: number; h: number }
type Zones = Record<string, Zone>;
const plek = ({ x, y, b, h }: Zone): CSSProperties => ({ left: `${x * 100}%`, top: `${y * 100}%`, width: `${b * 100}%`, height: `${h * 100}%` });

const SPOREN = ["G", "T", "D", "I"] as const;
/** Het symbool dat in een vakje van een spoor gedrukt staat; zonder symbool legt het vakje het spoor zelf uit. */
const INVAK: Record<string, string> = {
  "T:2": "fiche", "T:3": "reach", "T:5": "upgrade", "T:6": "reach", "T:8": "upgrade",
  "D:2": "reach", "D:4": "reach", "D:7": "vloot", "D:10": "vloot",
  "I:3": "vloot", "I:6": "vloot", "I:8": "vloot", "I:10": "vloot",
};

export type Huisdeelnaam = "populatie" | "incentives" | "eenmalig" | "middelen" | "sporen" | "hand" | "personages" | "techniek" | "fiches";
/** Een deel van het bord dat je in zijn geheel groot kunt vastzetten, los van de rest. */
function Pak({ id, deel, naam, vak, children }: { id: string; deel: Huisdeelnaam; naam: string; vak: Zone; children?: ReactNode }) {
  const { open, drie } = useBlad();
  const sleutel = `deel:${id}:${deel}`;
  // Op het beginscherm ligt er nog geen tafel om iets op vast te zetten.
  return (
    <div className={`fb-pak ${drie?.vast.includes(sleutel) ? "aan" : ""}`} aria-label={naam} {...(drie ? { role: "button", tabIndex: 0, onClick: () => open(sleutel) } : { role: "img" })}>
      <span className="fb-vak fb-greep" style={plek(vak)} />
      {children}
    </div>
  );
}
/** Het vak om een paar vakken heen. */
const om = (...z: Zone[]): Zone => {
  const x = Math.min(...z.map((q) => q.x)), y = Math.min(...z.map((q) => q.y));
  return { x, y, b: Math.max(...z.map((q) => q.x + q.b)) - x, h: Math.max(...z.map((q) => q.y + q.h)) - y };
};

/** Wat op elk familiebord open ligt: sporen, pionnetjes, Incentives en het eenmalige effect. */
function Open({ id, z, onEenmalig, kan = false }: { id: string; z: Zones; onEenmalig?(): void; kan?: boolean }) {
  const { zicht } = useBlad();
  const f = zicht.families[id]!;
  const { gewoon, ultiem } = incentivevoorraad(zicht, id);
  const op = f.gebruikt.includes("familiebord");
  const titel = `${rijen.families[id]!.eenmalig_effect}${op ? " (gebruikt)" : ""}`;
  const token = <i className={`fb-token ${op ? "op" : ""}`}>{op ? "✕" : "1×"}</i>;
  // De ultieme heeft haar eigen plek, de tweede; de gewone liggen op de andere drie.
  const ligt = [gewoon > 0, ultiem > 0, gewoon > 1, gewoon > 2];
  return (
    <>
      <Pak id={id} deel="sporen" naam="De sporen groot" vak={om(...SPOREN.flatMap((s) => [z[`${s}:1`]!, z[`${s}:${TOP[s]}`]!]))}>
      {SPOREN.map((s) => (
        <div key={s} role="img" aria-label={`Spoor ${SPOORNAAM[s]}: ${f.sporen[s]}`} style={kleur(TEKENS.zeshoek[s]!.kleur)}>
          {Array.from({ length: TOP[s] }, (_, i) => `${s}:${i + 1}`).map((vak, i) => <i key={vak} className={`fb-stap ${i < f.sporen[s] ? "vol" : ""}`} data-symbool={INVAK[vak] ?? s} style={plek(z[vak]!)} />)}
        </div>
      ))}
      </Pak>
      <Pak id={id} deel="populatie" naam={`Populatie: ${f.P} beschikbaar, vaste voorraad ${f.vasteP}`} vak={z.populatie!}>
        {[1, 2, 3].map((n) => n <= f.P && <img key={n} className="fb-pion" src={pionbeeld(id)} alt="" draggable={false} data-symbool="populatie" style={plek(z[`populatie:${n}`]!)} />)}
        {f.P > 3 && <b className="fb-meer" style={plek(z["populatie:3"]!)}>+{f.P - 3}</b>}
      </Pak>
      <Pak id={id} deel="incentives" naam={`Nog ${gewoon} gewone ${gewoon === 1 ? "Incentive" : "Incentives"}${ultiem ? " en 1 ultieme" : ""}`} vak={z.incentives!}>
        {ligt.map((daar, i) => {
          const symbool = i === 1 ? "ultieme-incentive" : "incentive";
          const stijl = plek(z[`incentive:${i + 1}`]!);
          return daar
            ? <img key={i} className="fb-incentive" src={incentivefiche(id, i === 1 ? "ultiem" : incentivebeloning(f.sporen.I))} alt="" draggable={false} data-symbool={symbool} style={stijl} />
            : <span key={i} className="fb-vak" data-symbool={symbool} style={stijl} />;
        })}
      </Pak>
      {onEenmalig
        ? <button className={`fb-eenmalig ${kan ? "kan" : ""}`} style={plek(z.eenmalig!)} title={titel} aria-label={`Eenmalig: ${EENMALIG[id]}`} onClick={onEenmalig}>{token}</button>
        : <Pak id={id} deel="eenmalig" naam={titel} vak={z.eenmalig!}><span className="fb-eenmalig" style={plek(z.eenmalig!)} title={titel}>{token}</span></Pak>}
    </>
  );
}

/** Het bord van een ander: zonder voorraad en hand, want die zijn geheim (§3). */
export function Familiebord({ id, onClick }: { id: string; onClick?(): void }) {
  const f = useBlad().zicht.families[id]!;
  const naam = huis(inhoud, id);
  return (
    <div className="fb fb-ander" data-onderdeel={`familie:${id}`} style={{ ...kleur(HUIS[id]!.kleur), backgroundImage: `url(${bordbeeld(`${id}-tegenstander`)})` }}>
      {onClick && <button className="fb-open" onClick={onClick} aria-label={`Open het familiebord van ${naam}`} />}
      <span className="fb-vp" aria-label={`${f.vp} VP`}><b>{f.vp}</b><small>VP</small></span>
      <span className="fb-nat"><Nat id={id} /></span>
      <Open id={id} z={(zones as Record<string, Zones>)[`${id}-tegenstander`]!} />
    </div>
  );
}

/** Je eigen bord als brede balk. `rechts` komt op de plek van de kaarten, als er nog geen kaarten zijn. */
export function EigenFamiliebord({ id, rechts, knoppen }: { id: string; rechts?: ReactNode; knoppen?: ReactNode }) {
  const blad = useBlad();
  const f = blad.zicht.families[id]!;
  const z = (zones as Record<string, Zones>)[id]!;
  return (
    <div className="fb fb-eigen" style={{ ...kleur(HUIS[id]!.kleur), backgroundImage: `url(${bordbeeld(id)})` }}>
      {knoppen}
      <b className="fb-getal fb-vpgetal" style={plek(z.VP!)} aria-label={`${f.vp} VP`}>{f.vp}</b>
      <span className="fb-nat"><Nat id={id} /></span>
      {([["geld", f.geld], ["materiaal", f.materialen], ["invloed", f.invloed], ["legitimiteit", f.legitimiteit]] as const).map(([wat, n]) => (
        <span key={wat} className="fb-middel" data-symbool={wat} style={plek(z[wat]!)}><b className="fb-getal">{n}</b></span>
      ))}
      {rechts ? <><Open id={id} z={z} /><div className="fb-rechts" style={{ left: `${z.hand!.x * 100}%`, width: `${(1 - z.hand!.x) * 100}%` }}>{rechts}</div></> : <Kaarten id={id} z={z} />}
    </div>
  );
}

function Kaarten({ id, z }: { id: string; z: Zones }) {
  const { zicht, zetten, open, drie } = useBlad();
  const f = zicht.families[id]!;
  const kan = kanHier(zetten);
  const bezit = kan.has("bezit");
  const { hand, speelbaar, eenmaligKan } = eigenHand(id, f, zicht, zetten);
  const extra = kan.has("huis");
  const personen = [...f.kaarten, ...f.bezoek.map((b) => b.kaart)];
  return (
    <>
      <button className="fb-open" style={{ width: `${z.geld!.x * 100}%` }} onClick={() => open(`familie:${id}`)} aria-label="Open je familiebord" />
      <Open id={id} z={z} kan={extra || eenmaligKan} onEenmalig={() => { open(`deel:${id}:eenmalig`); if (extra) drie?.zetPaneel({ id: `deel:${id}:eenmalig`, zone: "rest" }); }} />
      <Pak id={id} deel="middelen" naam="Je middelen groot" vak={om(z.geld!, z.legitimiteit!)} />
      <section className="fb-kaarten" data-onderdeel="SCHERM-hand" style={plek(z.hand!)} aria-label={`Invloedskaarten: ${hand.length} van ${HANDLIMIET}`}>
        {hand.map(({ id: kaart, ligtKlaar }, i) => (
          <button key={i} data-onderdeel={kaart} className={`${speelbaar.has(kaart) ? "kan" : ""} ${ligtKlaar ? "ligtklaar" : ""}`} onClick={() => open(kaart)} aria-label={`Invloedskaart: ${invloedskaartnaam(inhoud, kaart)}${ligtKlaar ? ", ligt klaar" : ""}`}>
            <img src={drie?.kaartart(kaart)} alt="" draggable={false} />
          </button>
        ))}
      </section>
      <section className="fb-kaarten" data-onderdeel="SCHERM-eigen-kaarten" style={plek(z.personages!)} aria-label={`Personages: ${personen.length}`}>
        {personen.map((kaart) => (
          <button key={kaart} data-onderdeel={kaart} className={`${kan.has(kaart) ? "kan" : ""} ${f.getapt.includes(kaart) ? "getapt" : ""}`} onClick={() => open(kaart)} aria-label={`${inhoud.ontwikkelingskaarten.get(kaart)!.naam}${f.getapt.includes(kaart) ? " (gebruikt)" : ""}`}>
            <img src={kaartbeeld(kaart)} alt="" draggable={false} />
          </button>
        ))}
      </section>
      <section className="fb-kaarten" style={plek(z.engine!)} aria-label={`Upgrades en enginekaarten: ${f.techniek.length}`}>
        {f.techniek.map((t) => {
          const { tegel, tekst } = inhoud.techniek.get(t)!;
          const [naam, effect] = techniekdelen(tekst);
          const upgrade = t.endsWith(":upgrade");
          return (
            <button key={t} className="fb-techniek" onClick={() => open(tegel)} title={`${naam}: ${effect}`}>
              <small>{upgrade ? "Upgrade" : "Enginekaart"}</small><b>{naam}</b><Icoon naam={upgrade ? "upgrade" : "engine"} /><span>{effect}</span>
            </button>
          );
        })}
      </section>
      <section className="fb-fiches" style={plek(z.fiches!)} aria-label={`Technologiefiches: ${f.fiches.length}`}>
        {f.fiches.map((fiche, i) => (
          <button key={i} className={bezit ? "kan" : ""} onClick={() => open(`deel:${id}:fiches`)} title={fiche ? fichenaam(inhoud, fiche) : "Fiche"}><i><Ficheteken fiche={fiche} /></i><span>{fiche && techniekdelen(fichenaam(inhoud, fiche))[0]}</span></button>
        ))}
      </section>
      {([["hand", "hand", "Al je invloedskaarten groot"], ["personages", "personages", "Al je personages groot"], ["techniek", "engine", "Al je upgrades en enginekaarten groot"], ["fiches", "fiches", "Al je technologiefiches groot"]] as const).map(([deel, zone, naam]) => <Pak key={deel} id={id} deel={deel} naam={naam} vak={{ ...z[zone]!, h: 0.105 }} />)}
      <button className="fb-alles" onClick={() => open("bezit")}>alles bekijken ›</button>
    </>
  );
}

const Fiche = ({ wie }: { wie: string }) => <i className="fb-huisfiche" style={kleur(HUIS[wie]!.kleur)}><Icoon naam={HUIS[wie]!.symbool} /></i>;

/** Het generatieschip: een onderdeel dat je nu kunt bouwen licht goud op en is zelf de knop. */
export function Schipbord() {
  const { zicht, zetten, doe } = useBlad();
  const z = (zones as Record<string, Zones>).generatieschip!;
  return (
    <div className="fb fb-ander fb-schip" style={{ backgroundImage: `url(${bordbeeld("generatieschip")})` }}>
      {[...inhoud.generatieschip].map(([id, { naam, spoor, P }]) => {
        const wie = zicht.generatieschip.find((g) => g.deel === id)?.familie;
        const bouw = zetten.find((m) => !m.reden && m.zet.soort === "schipdeel" && m.zet.deel === id);
        return (
          <div key={id}>
            <button data-onderdeel={id} className={`fb-deel ${bouw ? "kan" : ""}`} style={plek(z[id]!)} disabled={!bouw} onClick={() => bouw && doe(bouw.zet)} aria-label={`${naam}: ${wie ? `gebouwd door ${huis(inhoud, wie)}` : bouw ? "bouwen" : "nog niet gebouwd"}`}>
              <i data-symbool={spoor} /><i data-symbool={P > 0 ? "populatie" : "geld"} />
            </button>
            {wie && <span className="fb-vak" style={plek(z[`${id}:token`]!)}><Fiche wie={wie} /></span>}
          </div>
        );
      })}
    </div>
  );
}

/** Publieke Werken, zo groot als een tegel. Kun je het nu doen, dan is het onderste vak de knop. */
export function Werkenbord() {
  const { zetten, doe } = useBlad();
  const kan = zetten.find((m) => !m.reden && m.zet.soort === "publieke-werken");
  return (
    <div className="fb fb-werken" style={{ backgroundImage: `url(${bordbeeld("publieke-werken")})` }}>
      <button className={`fb-deel ${kan ? "kan" : ""}`} style={plek((zones as Record<string, Zones>)["publieke-werken"]!.actie!)} disabled={!kan} onClick={() => kan && doe(kan.zet)} aria-label="Publieke Werken doen">
        <i data-symbool="materiaal" /><i data-symbool="geld" /><i data-symbool="populatie" />
      </button>
    </div>
  );
}
