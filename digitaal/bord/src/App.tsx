import { useEffect, useRef, useState, type ComponentType } from "react";
import { Aanwijzen } from "./Aanwijzen.tsx";
import { maakAutomaat } from "./automaat.ts";
import { Feedbacklijst, Meldingvenster, Vragenronde } from "./Feedbackvensters.tsx";
import { bewaarMelding, bewaarWaardering, isOpen, nieuweFeedback, rondeVoorbij, teWaarderen, uitvoer, wisMelding, type Feedback, type Melding } from "./feedback.ts";
import { NOG_NIET, Begin, type Beginkeuze } from "./Begin.tsx";
import { barometerdrempel } from "../../motor/src/biedfase.ts";
import { laagVan } from "../../motor/src/grid.ts";
import type { Staat, Zet } from "../../motor/src/index.ts";
import { GENERATIES, RACEDOEL, Tafel } from "../../motor/src/tafel.ts";
import { achter } from "./beelden.ts";
import { type Balkstand, BladAanbieder, kleur, type Drieblad, type Hand, type Tafelblad } from "./Deel.tsx";
import { Beurtknoppen, Huisbalk, INKLAPBAAR, Smallebalk } from "./Huisbalk.tsx";
import { Kolonie, Tegenstanders } from "./Kolonie.tsx";
import { Ruimte } from "./Ruimte.tsx";
import { naarCsv } from "../../logboek/src/csv.ts";
import { logregels } from "../../logboek/src/logregels.ts";
import { HUIS, inhoud, motor } from "./spel.ts";
import { huis, kortPotdeel, racetekst } from "./teksten.ts";
import { Uitleg } from "./Uitleg.tsx";
import { Venster } from "./Venster.tsx";
import { Online, ONLINE } from "./online/Online.tsx";
import { OnlineVerloop } from "./online/onlineverloop.ts";
import { type Spel, Verloop } from "./verloop.ts";
import { Vraag } from "./Vraag.tsx";
import { Linkerstrook, Linksoverzicht } from "./Linkerstrook.tsx";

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
function bewaar(spel: Spel): void {
  // Online bewaart de server de partij.
  if (!(spel instanceof Verloop)) return;
  try {
    localStorage.setItem(OPSLAG, JSON.stringify(spel.opslaan()));
  } catch {
    // Zie lees().
  }
}

function leesFeedback(zaad: string): Feedback {
  try {
    return { ...nieuweFeedback(zaad), ...JSON.parse(localStorage.getItem(`europa-feedback:${zaad}`) ?? "{}") };
  } catch {
    return nieuweFeedback(zaad);
  }
}

function geefBestand(inhoud: string, type: string, naam: string): void {
  const url = URL.createObjectURL(new Blob([inhoud], { type }));
  Object.assign(document.createElement("a"), { href: url, download: naam }).click();
  URL.revokeObjectURL(url);
}
/** Alle acties van de partij als CSV, voor het logboek in Airtable. */
function download(spel: Verloop): void {
  const { partij } = spel.opslaan();
  const naam = partij.opties.zaad.slice(0, 8);
  geefBestand(naarCsv(logregels(motor, partij, naam, new Date()).acties), "text/csv", `europa-${naam}.csv`);
}

/** Een andere weergave van de tafel, zoals de 3D-tafel. De rest van het scherm en alle regels blijven hetzelfde. */
export interface Weergave {
  Tafel: ComponentType<{ scherm: 0 | 1; schuif(naar: 0 | 1): void; vloot: string | null; kiesVloot(id: string | null): void; venster: string | null }>;
  Gridhuizen: ComponentType;
  /** Het gevecht, groot in beeld. */
  Gevecht: ComponentType;
  /** Je pionnen, fiches en Incentives, om te pakken en neer te leggen. */
  Voorraad: ComponentType;
  Begin: ComponentType<Beginkeuze>;
  /** Wordt dit onderdeel groot vastgezet in plaats van in een venster geopend? */
  isKaart(id: string): boolean;
  /** Laat de tafel dit venster zelf zien? */
  isOverzicht(id: string): boolean;
  /** Een schip uit een vraag in de hand nemen. */
  pakSchip(blad: Tafelblad, schip: string): void;
  /** Het beeld van een kaart waar een vraag over gaat en die niet op tafel ligt. */
  kaartart(blad: Tafelblad, id: string): string | undefined;
}

export function App({ weergave }: { weergave?: Weergave }) {
  const [spel, zetSpel] = useState<Spel | null>(null);
  const [online, zetOnline] = useState(() => location.hash.startsWith(ONLINE));
  const gaOnline = (aan: boolean) => {
    // Wie de pagina vernieuwt of een uitnodiging opent, komt zo weer bij het online deel uit.
    history.replaceState(null, "", aan ? ONLINE : location.pathname + location.search);
    zetOnline(aan);
  };
  // De partij die je net stopte gaat voor op wat er bij het openen bewaard was.
  const [vorige, zetVorige] = useState(lees);
  if (!spel && online) return <Online speel={zetSpel} terug={() => gaOnline(false)} />;
  if (!spel) {
    const start = (families: string[], afdekken: boolean, zelf: string | null) => zetSpel(Verloop.nieuw(motor, { zaad: crypto.randomUUID(), families }, afdekken, zelf));
    const Kies = weergave?.Begin ?? Begin;
    return <Kies start={start} verder={vorige && (() => zetSpel(vorige))} online={() => gaOnline(true)} />;
  }
  return <Bord {...(weergave && { weergave })} spel={spel} stop={() => {
    if (spel instanceof Verloop) zetVorige(spel.staat.uitslag ? null : spel);
    zetSpel(null);
  }} />;
}

function Bord({ spel, stop, weergave }: { spel: Spel; stop(): void; weergave?: Weergave }) {
  const [getekend, teken] = useState(0);
  const [venster, zetVenster] = useState<string | null>(null);
  // Op de 3D-tafel staan kaarten groot vast, met hooguit drie naast elkaar; al het andere opent in een venster.
  const [vast, zetVast] = useState<string[]>([]);
  const [hand, pak] = useState<Hand | null>(null);
  const [wachtend, laatWachten] = useState<Hand["werf"] | null>(null);
  /** Pak je iets anders terwijl er een gekocht schip ligt, dan blijft dat schip klaarliggen. */
  const neem = (nieuw: Hand | null) => {
    laatWachten(nieuw && !nieuw.werf ? hand?.werf ?? wachtend : null);
    pak(nieuw);
  };
  const [zweef, zetZweef] = useState<Zet[] | null>(null);
  const [kaartpaneel, zetKaartpaneel] = useState<Drieblad["paneel"]>(null);
  const laatste = useRef(0);
  const open = (id: string | null) => {
    zetZweef(null);
    zetKaartpaneel(null);
    if (id && weergave?.isKaart(id)) {
      zetVenster(null);
      zetVast((nu) => (nu.includes(id) ? nu : [...nu, id].slice(-3)));
    } else {
      zetVenster(id);
      if (id) zetVast([]);
    }
  };
  const [paneel, zetPaneel] = useState<"logboek" | "hulp" | "feedback" | null>(null);
  const [feedback, zetFeedback] = useState(() => {
    const f = leesFeedback(spel.id);
    // Een online partij die je opnieuw opent, kent je eerdere zetten niet meer.
    return { ...f, gevraagdTot: Math.min(f.gevraagdTot, spel.gedaan.length) };
  });
  const [wijst, zetWijst] = useState(false);
  const [melding, zetMelding] = useState<Melding | null>(null);
  const [scherm, schuif] = useState<0 | 1>(0);
  const [vloot, kiesVloot] = useState<string | null>(null);
  const [bericht, meld] = useState<string | null>(null);
  const [nieuwsWeg, sluitNieuws] = useState(false);
  const [balk, zetBalk] = useState<Balkstand>(INKLAPBAAR ? "dicht" : "vast");
  const klok = useRef(0);
  const { staat } = spel;

  // Een vraag over het grid lees je op het grid; daarna ga je terug naar waar je was.
  const ruimtevraag = staat.gevecht !== null || staat.vraag?.opties.some((o) => typeof o === "object" && Object.keys(o).join() === "vak") === true || staat.vraag?.reis !== undefined;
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
  // Een nieuwe vraag of een andere familie: wat groot stond, maakt plaats.
  const moment = `${spel.kijker}|${staat.vraag ? `${staat.vraag.speler}${staat.vraag.soort}${staat.vraag.tekst}` : ""}`;
  useEffect(() => { zetVast([]); pak(null); laatWachten(null); zetZweef(null); }, [moment]);
  useEffect(() => {
    const toets = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, textarea")) return;
      const op = e.target instanceof HTMLElement && e.target.getAttribute("role") === "button" ? e.target : null;
      if (op && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        op.click();
      }
      if (e.key === "ArrowRight") schuif(1);
      if (e.key === "ArrowLeft") schuif(0);
      if (e.key !== "Escape") return;
      open(null);
      zetVast([]);
      pak(null);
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
  /** `stil`: een zet van een automatische familie; wat jij open hebt staan, blijft open. */
  const voer = (actie: () => void, stil = false) => {
    const speler = spel.actief;
    const { generatie, ronde, fase } = staat;
    if (!stil) meld(null);
    if (!stil) laatste.current = performance.now();
    try {
      actie();
      bewaar(spel);
      if (feedback.vragenrondes && rondeVoorbij({ generatie, ronde, fase }, spel.staat)) {
        bewaarFeedback({ ...feedback, nogVragen: spel.zelf ? [spel.zelf] : [...spel.staat.beurtvolgorde], over: { generatie, ronde } });
      }
      if (!stil) { open(null); pak(null); }
      if (!stil) kiesVloot(null);
      if (spel.nieuweInformatie && speler === spel.actief) toonMelding("Er is nieuwe informatie: wat je hiervoor deed, staat nu vast.");
      if (speler !== spel.actief) sluitNieuws(false);
    } catch (fout) {
      toonMelding(fout instanceof Error ? fout.message : String(fout));
    }
    teken((n) => n + 1);
  };

  // Online verandert het bord ook door wat een ander doet, en komt een fout pas na het antwoord van de server.
  const online = spel instanceof OnlineVerloop ? spel : null;
  const klokstand = useRef({ generatie: staat.generatie, ronde: staat.ronde, fase: staat.fase });
  const verwerkOnline = useRef<(fout: string | null) => void>(() => undefined);
  verwerkOnline.current = (fout) => {
    const { generatie, ronde, fase } = spel.staat;
    if (feedback.vragenrondes && rondeVoorbij(klokstand.current, { generatie, ronde, fase })) {
      bewaarFeedback({ ...feedback, nogVragen: [spel.kijker], over: { generatie: klokstand.current.generatie, ronde: klokstand.current.ronde } });
    }
    klokstand.current = { generatie, ronde, fase };
    if (fout) toonMelding(fout);
    else if (spel.nieuweInformatie) toonMelding("Er is nieuwe informatie: wat je hiervoor deed, staat nu vast.");
    sluitNieuws(false);
    teken((n) => n + 1);
  };
  useEffect(() => online?.volg((fout) => verwerkOnline.current(fout)), [online]);

  const bewaarFeedback = (nieuw: Feedback) => {
    zetFeedback(nieuw);
    try {
      localStorage.setItem(`europa-feedback:${nieuw.partij}`, JSON.stringify(nieuw));
    } catch {
      toonMelding("Je browser bewaart de feedback niet. Download hem voordat je dit venster sluit.");
    }
  };
  const nieuweMelding = (deel: Partial<Melding>): Melding => ({
    id: crypto.randomUUID(),
    tijd: new Date().toISOString(),
    familie: spel.kijker,
    hoe: "moment",
    onderdelen: [],
    vlak: null,
    moment: {
      generatie: staat.generatie,
      ronde: staat.ronde,
      fase: staat.fase,
      zetten: spel.gedaan.length,
      scherm: scherm === 0 ? "kolonie" : "ruimte",
      venster: { b: innerWidth, h: innerHeight },
      laatste: spel.logboek.slice(-3).map((g) => g.tekst),
    },
    soort: null,
    tekst: "",
    erg: null,
    ...deel,
  });
  const [vraagt, ...daarna] = feedback.nogVragen;
  // De automatische families zetten één voor één, met een korte pauze, zodat je kunt volgen wat er gebeurt.
  const [automaat] = useState(() => maakAutomaat(spel.id));
  const wacht = spel instanceof Verloop && spel.automaat && !vraagt && !melding && !wijst;
  useEffect(() => {
    if (!wacht) return;
    const klokje = window.setTimeout(() => voer(() => spel instanceof Verloop && spel.speelAutomaat(automaat), true), 450);
    return () => window.clearTimeout(klokje);
  }, [wacht, getekend]);
  const vragenronde = vraagt && !melding && !wijst && (
    <Vragenronde
      key={vraagt}
      familie={vraagt}
      nog={daarna.length}
      ronde={`Ronde ${feedback.over.ronde} van generatie ${feedback.over.generatie}`}
      open={feedback.meldingen.filter((m) => m.familie === vraagt && isOpen(m))}
      onderdelen={teWaarderen(inhoud, feedback, spel.gedaan, vraagt)}
      klaar={(meldingen, cijfers) => {
        let nieuw = meldingen.reduce((f, m) => bewaarMelding(f, m.id ? m : { ...nieuweMelding({ ...m, familie: vraagt, soort: "opmerking" }), moment: { ...nieuweMelding({}).moment, ...feedback.over, fase: "biedfase" } }), feedback);
        nieuw = cijfers.reduce((f, c) => bewaarWaardering(f, { ...c, familie: vraagt, tijd: new Date().toISOString(), ...feedback.over }), nieuw);
        bewaarFeedback({ ...nieuw, nogVragen: daarna, gevraagdTot: daarna.length > 0 ? nieuw.gevraagdTot : spel.gedaan.length });
      }}
    />
  );

  const blad: Tafelblad = {
    spel,
    zicht: spel.zicht,
    zetten: spel.bedekt || spel.automaat ? [] : spel.mogelijk().filter((z) => z.zet.soort !== "antwoord"),
    doe: (zet) => voer(() => {
      spel.kies(zet);
      // De kaart die je kocht of gebruikte, ligt niet meer waar hij lag.
      if ("kaart" in zet) zetVast((nu) => nu.filter((id) => id !== zet.kaart));
    }),
    antwoord: (keuze) => voer(() => spel.kies({ soort: "antwoord", speler: staat.vraag!.speler, keuze })),
    open,
    volgende: () => voer(() => { spel.volgende(); zetVast([]); }),
    terug: () => (hand ? neem(null) : voer(() => spel.terug())),
    balk,
    zetBalk,
    ...(weergave && { drie: { vast, zetVast, hand, pak: neem, wacht: wachtend, laatWachten, zweef, zetZweef, paneel: kaartpaneel, zetPaneel: zetKaartpaneel, zeg: toonMelding, kaartart: (id: string) => weergave.kaartart(blad, id), laatste } }),
  };
  const fasenaam = { voorbereiding: "Voorbereiding", biedfase: "Biedfase", statusfase: "Generatiewissel", einde: "Einde" }[staat.fase];
  const wie = spel.actief && huis(inhoud, spel.actief);

  if (spel.bedekt) {
    return (
      <main className="begin afdekscherm" style={kleur(HUIS[spel.actief!]!.kleur)}>
        {vragenronde}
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

  const vloten = (laag: number) => {
    const n = blad.zicht.vloten.filter((v) => v.vak !== null && laagVan(v.vak) === laag).length;
    return `${n} ${n === 1 ? "vloot" : "vloten"}`;
  };
  const eigen = blad.zicht.families[spel.kijker]!;
  const feedbackknoppen = (
    <>
          <button className="feedbackknop" onClick={() => zetWijst(true)} title="Tik op iets op het bord, of sleep eroverheen, en zeg wat je ervan vindt">✎ Feedback geven</button>
          <button
            onClick={() => {
              bewaarFeedback(bewaarMelding(feedback, nieuweMelding({})));
              toonMelding(feedback.vragenrondes ? "Moment bewaard. Na deze ronde vraag ik wat er was." : "Moment bewaard. Je vindt het bij Mijn feedback.");
            }}
            title="Eén tik en je speelt door; uitleggen doe je later"
          >
            Bewaar dit moment
          </button>
          <button onClick={() => zetPaneel(paneel === "feedback" ? null : "feedback")}>Mijn feedback{feedback.meldingen.length > 0 && ` (${feedback.meldingen.length})`}</button>
    </>
  );
  return (
    <BladAanbieder value={blad}>
      <header className="top" data-onderdeel="SCHERM-bovenbalk">
        <span className="stand">
          <i className="lampje" />
          <b>Generatie {staat.generatie} · Ronde {staat.ronde}</b>
          <span title={`Haalt iemand ${RACEDOEL} VP op het scorespoor, dan is dat de laatste generatie. Het spel duurt ${GENERATIES.minstens} tot ${GENERATIES.hooguit} generaties.`}>{racetekst(staat)}</span>
          <s />
          <span className="fase">{fasenaam}{online && spel.automaat ? ` — ${online.gestopt ? "de partij is gestopt" : online.bezig ? "je zet gaat naar de server…" : wie ? `${wie} is aan zet` : "er wordt gewacht op een keuze"}` : wie && (spel.automaat ? ` — ${wie} is aan zet (automatisch)` : ` — ${wie}: ${opdracht(staat)}`)}</span>
        </span>
        <span className="knoppen">
          {!weergave && feedbackknoppen}
          {weergave && document.fullscreenEnabled && <button onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toonMelding("Je browser laat volledig scherm hier niet toe."))}>Volledig scherm</button>}
          <button onClick={() => zetPaneel(paneel === "logboek" ? null : "logboek")}>Logboek</button>
          <button onClick={() => zetPaneel(paneel === "hulp" ? null : "hulp")}>Speelhulp</button>
        </span>
      </header>

      <main className={`kijker op-${scherm} ${weergave ? "drie" : ""}`} onPointerDown={(e) => !(e.target as Element).closest(".nieuws") && sluitNieuws(true)}>
        {weergave ? (
          <div className="driebord">
            <div className="driemidden">
              <weergave.Tafel scherm={scherm} schuif={schuif} vloot={vloot} kiesVloot={kiesVloot} venster={venster} />
              <Linkerstrook />
              {scherm === 0 ? (
                <button className="strook naar-ruimte" onClick={() => schuif(1)} title="Naar Deep Space">
                  <span className="strookkop"><i>←</i>Deep Space</span>
                  <span className="strookvakken">
                    <span><small>Missie</small><b>{staat.missie.barometer}/{barometerdrempel(new Tafel(staat, inhoud))}</b></span>
                    <span><small>Laag 3</small>{vloten(3)}</span>
                    <span><small>Laag 2</small>{vloten(2)}</span>
                    <span><small>Dokring</small>{vloten(1)}</span>
                  </span>
                  <span className="strookvoet">← Grid</span>
                </button>
              ) : (
                <div className="strook naar-kolonie">
                  <button className="strookkop" onClick={() => schuif(0)} title="Terug naar de kolonie"><i>→</i>Kolonie</button>
                  <weergave.Gridhuizen />
                </div>
              )}
              {balk !== "dicht" && balk !== "weg" && <Huisbalk />}
            </div>
            <Smallebalk voorraad={<weergave.Voorraad />} />
            <div className="feedbackrij">{feedbackknoppen}</div>
          </div>
        ) : (
        <div className="baan" style={{ transform: `translateX(-${scherm * 50}%)` }}>
          <section className="scherm" inert={scherm !== 0} aria-label="De kolonie">
            <div className="bodem" style={achter("hoofdbord-koepelstad")}>
              <div className="boven">
                <Linkerstrook />
                <Kolonie />
              </div>
              {balk !== "vast" && <Smallebalk />}
              {balk !== "dicht" && <Huisbalk />}
            </div>
            <button className="strook naar-ruimte" onClick={() => schuif(1)} title="Naar Deep Space">
              <span className="strookkop"><i>→</i>Deep Space</span>
              <span className="strookvakken">
                <span><small>Missie</small><b>{staat.missie.barometer}/{barometerdrempel(new Tafel(staat, inhoud))}</b></span>
                <span><small>Laag 3</small>{vloten(3)}</span>
                <span><small>Laag 2</small>{vloten(2)}</span>
                <span><small>Dokring</small>{vloten(1)}</span>
              </span>
              <span className="strookvoet">Grid →</span>
            </button>
          </section>
          <section className="scherm" inert={scherm !== 1} aria-label="Deep Space">
            <button className="strook naar-kolonie" onClick={() => schuif(0)} title="Terug naar de kolonie">
              <span className="strookkop"><i>←</i>Kolonie</span>
              <span className="strookvakken">
                <span className="potvak"><small>Pot</small><b>{kortPotdeel({ geld: staat.pot, materialen: staat.potMaterialen })}</b></span>
                <span><small>Fase</small>{fasenaam.replace("fase", "")}</span>
                <span style={{ background: HUIS[spel.kijker]!.kleur }}><small>{huis(inhoud, spel.kijker).replace("Huis ", "")}</small>{eigen.geld} G<em>{eigen.materialen}M·{eigen.P}P·{eigen.invloed}I</em></span>
              </span>
              <span className="strookvoet">← Terug</span>
            </button>
            <Ruimte gekozen={vloot} kiesVloot={kiesVloot} />
            <aside className="kolom rechts"><Tegenstanders /><Beurtknoppen /></aside>
          </section>
        </div>
        )}
        {!nieuwsWeg && spel.nieuws.length > 0 && !venster && (
          <aside className="nieuws" data-onderdeel="SCHERM-nieuws">
            <header><b>Sinds je laatste actie</b><button onClick={() => sluitNieuws(true)} aria-label="Sluiten">✕</button></header>
            <ol>{spel.nieuws.slice(-14).map((g, i) => <li key={i}>{g.tekst}</li>)}</ol>
          </aside>
        )}
        {weergave && <weergave.Gevecht />}
        <Vraag {...(weergave && { inHand: (schip: string) => weergave.pakSchip(blad, schip), kaartart: (id: string) => weergave.kaartart(blad, id) })} />
        {venster === "links" ? <Linksoverzicht sluit={() => open(null)} /> : venster && !weergave?.isOverzicht(venster) && <Venster key={venster} sleutel={venster} sluit={() => open(null)} />}
        {paneel && (
          <aside className="paneel" data-onderdeel={`SCHERM-${paneel}`}>
            <header><b>{{ logboek: "Logboek", hulp: "Speelhulp", feedback: "Mijn feedback" }[paneel]}</b><button onClick={() => zetPaneel(null)} aria-label="Sluiten">✕</button></header>
            {paneel === "logboek" && spel instanceof Verloop && spel.allesOpen && <p className="knoppen"><button className="klein" onClick={() => download(spel)}>Download alle acties</button></p>}
            {paneel === "logboek" ? <ol>{spel.logboek.toReversed().slice(0, 200).map((g, i) => <li key={i}>{g.tekst}</li>)}</ol> : paneel === "feedback" ? (
              <>
                <label className="aanuit"><input type="checkbox" checked={feedback.vragenrondes} onChange={(e) => bewaarFeedback({ ...feedback, vragenrondes: e.target.checked })} /> Vragenronde na elke ronde</label>
                <Feedbacklijst
                  feedback={feedback}
                  mag={(familie) => spel.allesOpen || familie === spel.kijker}
                  bewerk={zetMelding}
                  wis={(id) => bewaarFeedback(wisMelding(feedback, id))}
                  download={() => geefBestand(JSON.stringify(uitvoer(feedback, spel instanceof Verloop ? spel.opslaan().partij : { online: spel.id })), "application/json", `europa-feedback-${feedback.partij.slice(0, 8)}.json`)}
                />
                {!spel.allesOpen && spel instanceof Verloop && <p className="hulp zacht">In de download staan ook de geheime biedingen.</p>}
              </>
            ) : <Hulp opTafel={weergave !== undefined} alles={() => (zetPaneel(null), open("alles"))} stop={stop} online={online !== null} />}
          </aside>
        )}
        {staat.uitslag && <Uitslag spel={spel} stop={stop} />}
      </main>
      {bericht && <div className="melding" role="status">{bericht}</div>}
      {wijst && <Aanwijzen zicht={blad.zicht} stop={() => zetWijst(false)} klaar={(a) => (zetWijst(false), zetMelding(nieuweMelding(a)))} />}
      {melding && <Meldingvenster key={melding.id} melding={melding} families={spel.afdekken ? [spel.kijker] : staat.beurtvolgorde} sluit={() => zetMelding(null)} bewaar={(m) => (bewaarFeedback(bewaarMelding(feedback, m)), zetMelding(null), toonMelding("Bewaard. Dank je!"))} />}
      {vragenronde}
      <Uitleg />
    </BladAanbieder>
  );
}

/** Wat de familie die aan zet is nu moet doen. */
function opdracht({ beurt, vraag }: Staat): string {
  if (vraag) return "maak een keuze";
  const over = [
    ...(beurt!.hoofdacties > 0 ? [beurt!.hoofdacties > 1 ? `${beurt!.hoofdacties} hoofdacties` : "een hoofdactie"] : []),
    ...(beurt!.gridacties > 0 ? [beurt!.gridacties > 1 ? `${beurt!.gridacties} gridacties` : "een gridactie"] : []),
  ];
  return over.length > 0 ? `kies ${over.join(" of ")}` : "je acties zijn op, beëindig je beurt";
}

function Hulp({ alles, stop, opTafel, online }: { alles(): void; stop(): void; opTafel: boolean; online: boolean }) {
  return (
    <div className="hulp">
      <p className="knoppen"><button className="klein" onClick={alles}>Alles wat je nu kunt doen</button><button className="klein" onClick={stop}>{online ? "Terug naar mijn partijen" : "Partij stoppen"}</button></p>
      {opTafel && (
        <>
          <h4>De muis</h4>
          <p>Zweef over een kaart en hij komt omhoog. Houd je muis stil op een kader en je ziet alles wat erin ligt. Links klikken zet een kaart, een vloot of een deel van een familiebord groot vast, hooguit drie naast elkaar. Rechts klikken haalt weg of legt terug. Met het muiswiel schuif je langs de tafel.</p>
          <p>De vakjes op een grote kaart zijn de knoppen. Zweef erover en op het bord wordt groen waar ze voor zijn. Eén klik doet de actie, een dubbelklik bevestigt hem meteen.</p>
          <p>Pionnen, technologiefiches en Incentives pak je onderaan. Wat op het grid moet, licht op: rechts bij de kolonie, en onder de Dokring als je op het grid bent. Klik erop, en daarna op een groene plek.</p>
        </>
      )}
      <h4>Je beurt</h4>
      <p>Je hebt één hoofdactie en één gridactie. Wat nu kan, heeft een gouden rand. Klik erop om te zien wat je kunt doen en wat het kost.</p>
      <h4>Vloten</h4>
      <p>Klik rechts op de strook Deep Space, of druk op de pijltjestoets. Klik daar op je vloot en daarna op een oplichtend vakje. Het cijfer bij een vloot is het aantal schepen. Kom je op een hemellichaam aan, dan kies je meteen een bonus; met een gridactie kies je er later nog een. Nieuwe schepen koop je bij de Scheepswerf in de kolonie.</p>
      <h4>Incentives</h4>
      <p>Vanaf I 1 kun je geld bieden voor een actie van een ander. Plaatsen kost 2 geld, een ultieme 8. {opTafel ? "Pak de Incentive onderaan en klik op een groene plek." : "Klik op het onderdeel van het bord en kies Incentive plaatsen."} Waar er een ligt, staat een roze label met de beloning.</p>
      <h4>Feedback</h4>
      <p>Met Feedback geven tik je op een onderdeel, of sleep je over een stuk van het scherm. Geen tijd? Bewaar dit moment, en vertel het na de ronde. Na elke ronde is er een korte vragenronde voor iedereen.</p>
      <h4>Terugnemen</h4>
      <p>Alles wat je doet kun je terugnemen, tot je je beurt beëindigt. Dat kan niet meer als je nieuwe informatie hebt gekregen: een kaart van een stapel (ook de nieuwe kaart op de lijn als je koopt of afkoopt), een ontdekking op het grid, of een keuze van een andere familie. Wat je daarna doet, kun je wel weer terugnemen.</p>
      <h4>Wat nog niet werkt</h4>
      <ul>{NOG_NIET.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

function Uitslag({ spel, stop }: { spel: Spel; stop(): void }) {
  const { winnaars, stand } = spel.staat.uitslag!;
  const gelijk = stand.filter((x) => x.vp === stand[0]!.vp).length > 1;
  return (
    <div className="achter">
      <div className="venster" role="dialog" aria-label="Uitslag" style={kleur("#a87a22")}>
        <header><b>{winnaars.map((id) => huis(inhoud, id)).join(" en ")} {winnaars.length > 1 ? "winnen samen" : "wint"}</b></header>
        <div className="vensterlijf">
          {gelijk && <p>Gelijk in VP: eerst tellen de onderdelen van het generatieschip, daarna alle stappen op de sporen. Is dat ook gelijk, dan winnen jullie samen.</p>}
          <ol>{stand.map(({ speler, vp, spoorVp, delen, stappen }) => (
            <li key={speler}>{huis(inhoud, speler)}: {vp} VP, waarvan {spoorVp} van de sporen{gelijk && vp === stand[0]!.vp && ` (${delen} ${delen === 1 ? "onderdeel" : "onderdelen"}, ${stappen} stappen)`}</li>
          ))}</ol>
          <button className="goud" onClick={stop}>Terug naar het begin</button>
        </div>
      </div>
    </div>
  );
}
