import { useState } from "react";
import { ERG, isOpen, SOORTEN, type Feedback, type Melding, type Onderdeel, type Soort, type Waardering } from "./feedback.ts";
import { kleur } from "./Deel.tsx";
import { HUIS, inhoud } from "./spel.ts";
import { huis } from "./teksten.ts";

const plek = ({ moment, onderdelen }: Melding) => `${onderdelen.map((o) => o.naam).join(", ") || "Dit moment"} · generatie ${moment.generatie}, ronde ${moment.ronde}`;

function Kader({ titel, tint, sluit, children }: { titel: string; tint: string; sluit?: () => void; children: React.ReactNode }) {
  return (
    <div className="achter feedbacklaag">
      <div className="venster" role="dialog" aria-modal aria-label={titel} style={kleur(tint)}>
        <header><b>{titel}</b>{sluit && <button onClick={sluit} aria-label="Sluiten">✕</button>}</header>
        <div className="vensterlijf">{children}</div>
      </div>
    </div>
  );
}

/** Wat was er, en hoe erg was het? */
function Velden({ soort, tekst, erg, zet }: Pick<Melding, "soort" | "tekst" | "erg"> & { zet(deel: Partial<Melding>): void }) {
  return (
    <>
      <div className="keuzes" role="group" aria-label="Soort">
        {(Object.keys(SOORTEN) as Soort[]).map((s) => <button key={s} className={`klein ${soort === s ? "gekozen" : ""}`} aria-pressed={soort === s} onClick={() => zet({ soort: s })}>{SOORTEN[s]}</button>)}
      </div>
      <textarea aria-label="Je feedback" placeholder="Wat gebeurde er, en wat had je verwacht?" maxLength={4000} rows={4} value={tekst} onChange={(e) => zet({ tekst: e.target.value })} autoFocus />
      <fieldset className="erg">
        <legend>Hoe erg was het? <span className="zacht">(mag je overslaan)</span></legend>
        {ERG.map((uitleg, i) => (
          <button key={uitleg} className={erg === i + 1 ? "gekozen" : ""} aria-pressed={erg === i + 1} onClick={() => zet({ erg: erg === i + 1 ? null : i + 1 })}><b>{i + 1}</b>{uitleg}</button>
        ))}
      </fieldset>
    </>
  );
}

/** Het venster na het aanwijzen, of om een bewaard moment alsnog uit te leggen. */
export function Meldingvenster({ melding, families, bewaar, sluit }: { melding: Melding; families: string[]; bewaar(m: Melding): void; sluit(): void }) {
  const [nu, zetNu] = useState({ ...melding, soort: melding.soort ?? "opmerking" });
  const zet = (deel: Partial<Melding>) => zetNu({ ...nu, ...deel } as typeof nu);
  return (
    <Kader titel="Feedback" tint={HUIS[nu.familie]!.kleur} sluit={sluit}>
      <p className="zacht">{plek(melding)}</p>
      {nu.onderdelen.length > 1 && (
        <p>Gaat het maar over een deel hiervan? Haal de rest weg: {nu.onderdelen.map((o) => <button key={o.id} className="klein" onClick={() => zet({ onderdelen: nu.onderdelen.filter((x) => x !== o) })} aria-label={`${o.naam} weghalen`}>{o.naam} ✕</button>)}</p>
      )}
      {families.length > 1 && <div className="keuzes" role="group" aria-label="Van wie is deze feedback?">{families.map((id) => <button key={id} className={`klein ${nu.familie === id ? "gekozen" : ""}`} aria-pressed={nu.familie === id} onClick={() => zet({ familie: id })}>{huis(inhoud, id)}</button>)}</div>}
      <Velden {...nu} zet={zet} />
      <p className="knoppen"><button className="goud" disabled={!nu.tekst.trim()} onClick={() => bewaar({ ...nu, tekst: nu.tekst.trim() })}>Bewaren</button></p>
    </Kader>
  );
}

export function Sterren({ cijfer, zet, naam }: { cijfer: number; zet(n: number): void; naam: string }) {
  return (
    <span className="cijfersterren" role="group" aria-label={`Cijfer voor ${naam}`}>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} className={n <= cijfer ? "vol" : ""} aria-pressed={n === cijfer} aria-label={`${n} van 5`} onClick={() => zet(n === cijfer ? 0 : n)}>★</button>)}
    </span>
  );
}

/** Na elke ronde komt elke familie één keer langs: eerst de bewaarde momenten, dan een cijfer voor wat je gebruikte. */
export function Vragenronde({ familie, nog, ronde, open, onderdelen, klaar }: {
  familie: string;
  nog: number;
  ronde: string;
  open: Melding[];
  onderdelen: Onderdeel[];
  klaar(meldingen: Melding[], cijfers: Pick<Waardering, "onderdeel" | "cijfer" | "opmerking">[]): void;
}) {
  const [momenten, zetMomenten] = useState(open.map((m) => ({ ...m, soort: m.soort ?? ("opmerking" as Soort) })));
  const [cijfers, zetCijfers] = useState(onderdelen.map((onderdeel) => ({ onderdeel, cijfer: 0, opmerking: "" })));
  const [algemeen, zetAlgemeen] = useState("");
  const verander = (i: number, deel: { cijfer?: number; opmerking?: string }) => zetCijfers(cijfers.map((c, j) => (i === j ? { ...c, ...deel } : c)));
  return (
    <Kader titel={`Vragenronde: ${huis(inhoud, familie)}`} tint={HUIS[familie]!.kleur}>
      <p className="zacht">{ronde} is klaar. Alles mag je overslaan.{nog > 0 && ` Hierna nog ${nog} ${nog === 1 ? "familie" : "families"}.`}</p>
      {momenten.map((m, i) => (
        <section key={m.id} className="vraagblok">
          <h4>Je bewaarde dit moment. Wat was er?</h4>
          <p className="zacht">{plek(m)}{m.moment.laatste.length > 0 && <><br />{m.moment.laatste.at(-1)}</>}</p>
          <Velden {...m} zet={(deel) => zetMomenten(momenten.map((x, j) => (i === j ? ({ ...x, ...deel } as typeof x) : x)))} />
        </section>
      ))}
      {cijfers.length > 0 && <h4>Hoe speelt dit? Vijf sterren is goed.</h4>}
      {cijfers.map((c, i) => (
        <div key={c.onderdeel.id} className="cijferrij">
          <span>{c.onderdeel.naam}</span><Sterren naam={c.onderdeel.naam} cijfer={c.cijfer} zet={(cijfer) => verander(i, { cijfer })} />
          {c.cijfer > 0 && <input aria-label={`Waarom ${c.cijfer} van 5 voor ${c.onderdeel.naam}?`} placeholder="Waarom?" maxLength={1000} value={c.opmerking} onChange={(e) => verander(i, { opmerking: e.target.value })} />}
        </div>
      ))}
      <h4>Viel je nog iets op in deze ronde?</h4>
      <textarea aria-label="Viel je nog iets op in deze ronde?" rows={2} maxLength={4000} value={algemeen} onChange={(e) => zetAlgemeen(e.target.value)} />
      <p className="knoppen">
        <button className="goud" onClick={() => klaar([...momenten.map((m) => ({ ...m, tekst: m.tekst.trim() })).filter((m) => m.tekst), ...(algemeen.trim() ? [{ tekst: algemeen.trim() } as Melding] : [])], cijfers.filter((c) => c.cijfer > 0))}>Klaar</button>
      </p>
    </Kader>
  );
}

/** Alles wat er bij deze partij is gemeld, met een download voor de regisseur. */
export function Feedbacklijst({ feedback, mag, bewerk, wis, download }: { feedback: Feedback; mag(familie: string): boolean; bewerk(m: Melding): void; wis(id: string): void; download(): void }) {
  const meldingen = feedback.meldingen.filter((m) => mag(m.familie)).toReversed();
  const cijfers = feedback.waarderingen.filter((w) => mag(w.familie)).toReversed();
  return (
    <div className="hulp">
      <p className="knoppen"><button className="klein" onClick={download}>Download alle feedback</button></p>
      <h4>Meldingen</h4>
      {meldingen.length === 0 && <p className="zacht">Nog niets gemeld.</p>}
      {meldingen.map((m) => (
        <div key={m.id} className="gemeld">
          <small>{huis(inhoud, m.familie)} · {plek(m)}</small>
          <p>{isOpen(m) ? <em className="zacht">Bewaard moment, nog zonder uitleg</em> : m.tekst}{m.erg && <b> · {m.erg} van 5: {ERG[m.erg - 1]!.toLowerCase()}</b>}</p>
          <span className="knoppen"><button className="klein" onClick={() => bewerk(m)}>{isOpen(m) ? "Vertellen" : "Aanpassen"}</button><button className="klein" onClick={() => wis(m.id)}>Weghalen</button></span>
        </div>
      ))}
      <h4>Cijfers</h4>
      {cijfers.length === 0 && <p className="zacht">Nog geen cijfers. Die geef je na elke ronde.</p>}
      {cijfers.map((w) => <p key={w.familie + w.onderdeel.id}>{"★".repeat(w.cijfer)}{"☆".repeat(5 - w.cijfer)} {w.onderdeel.naam} <small className="zacht">({huis(inhoud, w.familie)}){w.opmerking && `: ${w.opmerking}`}</small></p>)}
    </div>
  );
}
