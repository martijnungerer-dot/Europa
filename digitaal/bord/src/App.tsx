import { useEffect, useRef, useState } from "react";
import { NOG_NIET, Begin } from "./Begin.tsx";
import { BladAanbieder, kleur, type Tafelblad } from "./Deel.tsx";
import { Huisbalk, Tegenstanders } from "./Huisbalk.tsx";
import { Kolonie } from "./Kolonie.tsx";
import { Ruimte } from "./Ruimte.tsx";
import { HUIS, inhoud, motor } from "./spel.ts";
import { huis } from "./teksten.ts";
import { Venster } from "./Venster.tsx";
import { Verloop } from "./verloop.ts";
import { Vraag } from "./Vraag.tsx";

const OPSLAG = "europa-partij";

/** De browser kan opslag weigeren; dan speel je gewoon zonder. */
function lees(): Verloop | null {
  try {
    const tekst = localStorage.getItem(OPSLAG);
    return tekst ? Verloop.laad(motor, JSON.parse(tekst)) : null;
  } catch {
    return null;
  }
}
function bewaar(spel: Verloop): void {
  try {
    localStorage.setItem(OPSLAG, JSON.stringify(spel.opslaan()));
  } catch {
    // Zie lees().
  }
}

export function App() {
  const [spel, zetSpel] = useState<Verloop | null>(null);
  // De partij die je net stopte gaat voor op wat er bij het openen bewaard was.
  const [vorige, zetVorige] = useState(lees);
  if (!spel) {
    const start = (families: string[], afdekken: boolean) => zetSpel(Verloop.nieuw(motor, { zaad: crypto.randomUUID(), families }, afdekken));
    return <Begin start={start} verder={vorige && (() => zetSpel(vorige))} />;
  }
  return <Bord spel={spel} stop={() => (zetVorige(spel.staat.uitslag ? null : spel), zetSpel(null))} />;
}

function Bord({ spel, stop }: { spel: Verloop; stop(): void }) {
  const [, teken] = useState(0);
  const [venster, open] = useState<string | null>(null);
  const [paneel, zetPaneel] = useState<"logboek" | "hulp" | null>(null);
  const [scherm, schuif] = useState<0 | 1>(0);
  const [vloot, kiesVloot] = useState<string | null>(null);
  const [melding, meld] = useState<string | null>(null);
  const [nieuwsWeg, sluitNieuws] = useState(false);
  const klok = useRef(0);
  const { staat } = spel;

  // Een vraag over het grid lees je op het grid; daarna ga je terug naar waar je was.
  const ruimtevraag = staat.gevecht !== null || staat.vraag?.opties.some((o) => typeof o === "object" && Object.keys(o).join() === "vak") === true;
  const vanaf = useRef<0 | 1 | null>(null);
  useEffect(() => {
    if (ruimtevraag) {
      vanaf.current = scherm;
      schuif(1);
    } else if (vanaf.current !== null) {
      schuif(vanaf.current);
      vanaf.current = null;
    }
    // Alleen als de vraag verandert, niet als je zelf schuift.
  }, [ruimtevraag]);
  useEffect(() => {
    const toets = (e: KeyboardEvent) => {
      const op = e.target instanceof HTMLElement && e.target.getAttribute("role") === "button" ? e.target : null;
      if (op && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        op.click();
      }
      if (e.key !== "Escape") return;
      open(null);
      zetPaneel(null);
      kiesVloot(null);
    };
    window.addEventListener("keydown", toets);
    return () => window.removeEventListener("keydown", toets);
  }, []);

  const toonMelding = (tekst: string) => {
    meld(tekst);
    window.clearTimeout(klok.current);
    klok.current = window.setTimeout(() => meld(null), 4200);
  };
  const voer = (actie: () => void) => {
    const speler = spel.actief;
    meld(null);
    try {
      actie();
      bewaar(spel);
      open(null);
      kiesVloot(null);
      if (spel.nieuweInformatie && speler === spel.actief) toonMelding("Er is nieuwe informatie: wat je hiervoor deed, staat nu vast.");
      if (speler !== spel.actief) sluitNieuws(false);
    } catch (fout) {
      toonMelding(fout instanceof Error ? fout.message : String(fout));
    }
    teken((n) => n + 1);
  };

  const blad: Tafelblad = {
    spel,
    zicht: spel.zicht,
    zetten: spel.bedekt ? [] : spel.mogelijk().filter((z) => z.zet.soort !== "antwoord"),
    doe: (zet) => voer(() => spel.kies(zet)),
    antwoord: (keuze) => voer(() => spel.kies({ soort: "antwoord", speler: staat.vraag!.speler, keuze })),
    open,
  };
  const { beurt, vraag } = staat;
  const wie = spel.actief && huis(inhoud, spel.actief);

  if (spel.bedekt) {
    return (
      <main className="begin afdekscherm" style={kleur(HUIS[spel.actief!]!.kleur)}>
        <div className="beginkader">
          <h1>{wie}</h1>
          <p>Geef het scherm door. Kijkt er niemand mee?</p>
          <div className="knoppen">
            <button className="goud" onClick={() => voer(() => spel.toon())}>Ik ben {wie}</button>
            {spel.kanTerug && <button className="stil" onClick={() => voer(() => spel.terug())}>Laatste actie terugnemen</button>}
          </div>
        </div>
      </main>
    );
  }

  return (
    <BladAanbieder value={blad}>
      <header className="top">
        <span className="stand">
          <b>Generatie {staat.generatie} · Ronde {staat.ronde}</b>
          <span>{{ voorbereiding: "Voorbereiding", biedfase: "Biedfase", statusfase: "Statusfase", einde: "Einde" }[staat.fase]}</span>
          {wie && <span className="wie" style={kleur(HUIS[spel.actief!]!.kleur)}>{wie} is aan zet</span>}
        </span>
        <span className="knoppen">
          <button onClick={() => schuif(scherm ? 0 : 1)}>{scherm ? "← Kolonie" : "Deep Space →"}</button>
          <button onClick={() => zetPaneel(paneel === "logboek" ? null : "logboek")}>Logboek</button>
          <button onClick={() => zetPaneel(paneel === "hulp" ? null : "hulp")}>Speelhulp</button>
          <button onClick={stop}>Stoppen</button>
        </span>
      </header>

      <div className="midden">
        <Tegenstanders />
        <div className="kijker" onPointerDown={(e) => !(e.target as Element).closest(".nieuws") && sluitNieuws(true)}>
          <div className="baan" style={{ transform: `translateX(-${scherm * 50}%)` }}>
            <div className="scherm" inert={scherm !== 0}><Kolonie /></div>
            <div className="scherm" inert={scherm !== 1}><Ruimte gekozen={vloot} kiesVloot={kiesVloot} /></div>
          </div>
          {!nieuwsWeg && spel.nieuws.length > 0 && !venster && (
            <aside className="nieuws">
              <header><b>Sinds je laatste actie</b><button onClick={() => sluitNieuws(true)} aria-label="Sluiten">✕</button></header>
              <ol>{spel.nieuws.slice(-14).map((g, i) => <li key={i}>{g.tekst}</li>)}</ol>
            </aside>
          )}
          <Vraag />
          {venster && <Venster key={venster} sleutel={venster} sluit={() => open(null)} />}
          {staat.uitslag && <Uitslag spel={spel} stop={stop} />}
        </div>
        {paneel && (
          <aside className="paneel">
            <header><b>{paneel === "logboek" ? "Logboek" : "Speelhulp"}</b><button onClick={() => zetPaneel(null)} aria-label="Sluiten">✕</button></header>
            {paneel === "logboek" ? <ol>{spel.logboek.toReversed().slice(0, 200).map((g, i) => <li key={i}>{g.tekst}</li>)}</ol> : <Hulp />}
          </aside>
        )}
      </div>

      <div className="onder">
        <Huisbalk />
        <div className="beurt">
          {beurt && !vraag && (
            <span className="acties-over">
              <i className={beurt.hoofdacties > 0 ? "" : "op"}>Hoofdactie{beurt.hoofdacties > 1 && ` ×${beurt.hoofdacties}`}</i>
              <i className={beurt.gridacties > 0 ? "" : "op"}>Gridactie{beurt.gridacties > 1 && ` ×${beurt.gridacties}`}</i>
            </span>
          )}
          <button className="goud" disabled={!spel.kanVolgende} onClick={() => voer(() => spel.volgende())}>Volgende</button>
          <button className="stil" disabled={!spel.kanTerug} onClick={() => voer(() => spel.terug())}>↶ Terugnemen</button>
          <button className="stil" disabled={vraag ? !vraag.incentive : !beurt} onClick={() => open("alles")}>Alle acties</button>
        </div>
      </div>
      {melding && <div className="melding" role="status">{melding}</div>}
    </BladAanbieder>
  );
}

function Hulp() {
  return (
    <div className="hulp">
      <h4>Je beurt</h4>
      <p>Je hebt één hoofdactie en één gridactie. Wat nu kan, heeft een gouden rand. Klik erop om te zien wat je kunt doen en wat het kost.</p>
      <h4>Vloten</h4>
      <p>Klik op Deep Space op je vloot en daarna op een oplichtend vakje. Nieuwe schepen koop je bij de Scheepswerf in de kolonie.</p>
      <h4>Incentives</h4>
      <p>Vanaf I 1 kun je geld bieden voor een actie van een ander. Plaatsen kost 2 geld, een ultieme 8. Klik op het onderdeel van het bord en kies Incentive plaatsen. Waar er een ligt, staat een roze label met de beloning.</p>
      <h4>Terugnemen</h4>
      <p>Alles wat je doet kun je terugnemen, tot je op Volgende drukt. Dat kan niet meer als je nieuwe informatie hebt gekregen: een kaart van een stapel (ook de nieuwe kaart op de lijn als je koopt of afkoopt), een ontdekking op het grid, of een keuze van een andere familie. Wat je daarna doet, kun je wel weer terugnemen.</p>
      <h4>Wat nog niet werkt</h4>
      <ul>{NOG_NIET.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

function Uitslag({ spel, stop }: { spel: Verloop; stop(): void }) {
  const { verloren, stand } = spel.staat.uitslag!;
  return (
    <div className="achter">
      <div className="venster" role="dialog" aria-label="Uitslag" style={kleur("#a87a22")}>
        <header><b>{verloren ? "De kolonie is verloren" : `${huis(inhoud, stand[0]!.speler)} wint`}</b></header>
        <div className="vensterlijf">
          <ol>{stand.map(({ speler, vp, spoorVp }) => <li key={speler}>{huis(inhoud, speler)}: {vp} VP, waarvan {spoorVp} van de sporen</li>)}</ol>
          <button className="goud" onClick={stop}>Terug naar het begin</button>
        </div>
      </div>
    </div>
  );
}
