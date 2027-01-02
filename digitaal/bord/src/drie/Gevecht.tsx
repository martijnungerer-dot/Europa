import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { aanval, vrijeBonussen, type Kant } from "../../../motor/src/deepspace.ts";
import { buren, kaartOp, verbonden } from "../../../motor/src/grid.ts";
import type { Keuze } from "../../../motor/src/index.ts";
import type { Hemellichaam, Laagbonus } from "../../../motor/src/inhoud.ts";
import type { Baat } from "../../../motor/src/opbrengst.ts";
import type { Gevecht as Strijd, Schip } from "../../../motor/src/staat.ts";
import { Tafel } from "../../../motor/src/tafel.ts";
import type { Techniek } from "../../../motor/src/techniek.ts";
import { beeld, zegel } from "../beelden.ts";
import { Icoon, Teken, useBlad } from "../Deel.tsx";
import { HUIS, inhoud } from "../spel.ts";
import { huis, invloedskaartnaam, keuzetekst, plaatsnaam } from "../teksten.ts";
import { scheepsvorm } from "./doelwitten.ts";
import { hemelbeeld, kaartart } from "./Kaart.tsx";
import { verdeelstand, type Verdeling } from "./schade.ts";
import { Stukplaatje } from "./stukbeeld.tsx";

const art = import.meta.glob<string>("../../../../ontwerp/digitaal-bord/kaartstijl/hemelart/*.webp", { query: "?inline", import: "default", eager: true });
const hemelart = (id: string | null): string | undefined => art[`../../../../ontwerp/digitaal-bord/kaartstijl/hemelart/${id}.webp`];

const KANTEN = ["aanvaller", "verdediger"] as const;
/** Waar de schepen staan, gerekend vanaf de buitenrand van hun eigen kant. */
const PLEKKEN = [
  { x: 215, y: 150, b: 172 },
  { x: 80, y: 400, b: 150 },
  { x: 284, y: 426, b: 150 },
];
const WERKPLEK = { x: 244, y: 160, b: 130 };
const WERK_ERNAAST = { x: 70, y: 176, b: 130 };
/** De hyperlanes vanaf het midden van het hemellichaam: waar de lijn begint en waar hij ophoudt. */
const LANES = {
  N: [0, -172, 0, -212], NO: [225, -165, 330, -250], O: [330, -27, 760, -27], ZO: [225, 143, 428, 366],
  Z: [0, 228, 0, 370], ZW: [-225, 143, -428, 366], W: [-330, -27, -760, -27], NW: [-225, -165, -330, -250],
} as const;
const WIT = "#9aa4ae";
const VASTE_KNOP: Record<string, string> = { pas: "Passen", niet: "Niet doen", doorvechten: "Doorvechten" };
const BALK: Record<Laagbonus, string> = { aanschaf: "een tegel kopen in de statusfase", bod: "volgende generatie een bod van 1", gridactie: "volgende generatie een gridactie extra", invloedskaart: "een invloedskaart", schip: "een schip 2-1 of 1-2" };
const BAAT: Partial<Record<Baat["soort"], string>> = { materialen: "materiaal" };

/** Upgrades die in een gevecht tellen. */
const telt = ({ werking }: Techniek) => werking?.soort === "doorlopend" && (["aanval", "aanvalBijDrie", "negeer", "negeerEersteRonde"] as const).some((w) => werking.geeft[w]);
/** De naam van een fiche of upgrade staat voorop in de tekst; daarna volgt wat het doet. */
function deelTekst(tekst: string): [string, string] {
  const i = tekst.search(/ (?=[+]\d|Eenmalig|Elk |Nog |Wint )/);
  return i < 0 ? [tekst, ""] : [tekst.slice(0, i), tekst.slice(i + 1).replace(/ \(.*?\)/g, "")];
}

/** Eén bonus van het hemellichaam, met de tekens van de kaart. */
function Bonus({ bonus: { tekst, baten, fiche } }: { bonus: Hemellichaam["keuzes"][number] }) {
  if (fiche) return <span title={tekst}>fiche L{fiche}</span>;
  return (
    <span title={tekst}>
      {baten.map((b, i) =>
        b.soort === "schip" ? <i key={i}>schip</i> : b.soort === "token" ? <i key={i}>{b.aantal > 1 && b.aantal}<Teken naam={b.spoor} maat={26} /></i>
        : b.soort === "keuzetoken" ? <i key={i}>{b.uit.flatMap((s, j) => [...(j ? ["/"] : []), <Teken key={s} naam={s} maat={26} />])}</i>
        : zegel(BAAT[b.soort] ?? b.soort) ? <i key={i}>{b.aantal}<Teken naam={BAAT[b.soort] ?? b.soort} maat={26} /></i> : <i key={i}>{tekst}</i>)}
    </span>
  );
}

/** Wat de aanvaller wint als hij het vakje verovert; de verdediger houdt het dan niet. */
function Tewinnen({ tafel, gevecht, aanvaller }: { tafel: Tafel; gevecht: Strijd; aanvaller: string | null }) {
  const kaart = kaartOp(tafel, gevecht.vak);
  if (!kaart) return null;
  const vak = tafel.staat.grid[gevecht.vak]!;
  const vrij = vrijeBonussen(tafel, gevecht.vak);
  const inname = aanvaller && vak.bezetter !== aanvaller ? (vak.ingenomen.includes(aanvaller) ? 0 : kaart.vp) + (vak.verkend === aanvaller ? 1 : 0) : 0;
  const delen = [
    vrij.length > 0 && <div key="bonus" title="Wint de aanvaller en blijft hij, dan kiest hij meteen één bonus die nog vrij is"><small>{vrij.length > 1 ? "Kies 1" : "Bonus"}</small>{vrij.map((i) => <Bonus key={i} bonus={kaart.keuzes[i]!} />)}</div>,
    inname > 0 && <div key="vp" title="Ligt de vloot hier nog in de statusfase, dan is het hemellichaam van dit huis"><small>Inname</small><span><b>{inname} VP</b></span></div>,
    kaart.vpBezit > 0 && <div key="bezit" title="Elke generatie dat je het daarna bezet houdt"><small>Per generatie</small><span><b>{kaart.vpBezit} VP</b></span></div>,
    kaart.balk && !vak.balkOp && <div key="balk" title={BALK[kaart.balk]}><small>Onderste balk</small><span>{BALK[kaart.balk]}</span></div>,
    (kaart.potwaarde.geld > 0 || kaart.potwaarde.materialen > 0) && <div key="pot" title="Gaat bij inname naar de gemeenschapspot"><small>Naar de pot</small><span>{kaart.potwaarde.geld > 0 && <i>{kaart.potwaarde.geld}<Teken naam="geld" maat={26} /></i>}{kaart.potwaarde.materialen > 0 && <i>{kaart.potwaarde.materialen}<Teken naam="materiaal" maat={26} /></i>}</span></div>,
    kaart.soort === "safe haven" && <div key="haven"><small>Safe Haven</small><span>een extra hoofdactie</span></div>,
  ].filter(Boolean);
  return delen.length > 0 ? <div className="g-winst"><strong>Te winnen</strong>{delen}</div> : null;
}

function Vechtschip({ schip, kant, kleur, familie, werk, plek, gevecht, extra, klik, keuze }: {
  schip: Schip; kant: Kant; kleur: string; familie: string | null; werk: boolean; plek: { x: number; y: number; b: number }; gevecht: Strijd; extra: number; klik: (() => void) | undefined; keuze: boolean;
}) {
  const pantser = schip.verdediging + (gevecht.decoy[schip.id] ?? 0);
  const schade = schip.schade + extra;
  const fiche = schip.fiche ? inhoud.techniek.get(schip.fiche) : undefined;
  const level = fiche?.level ? `L${fiche.level}` : null;
  return (
    <button className={`g-schip ${klik ? "kan" : ""} ${keuze ? "gekozen" : ""} ${schade >= pantser ? "dood" : ""}`} style={{ [kant === "aanvaller" ? "left" : "right"]: plek.x, top: plek.y, width: plek.b }} disabled={!klik} onClick={klik}
      aria-label={`${werk ? "Verdedigingswerk" : "Schip"} ${schip.aanval}-${schip.verdediging}, ${schade} schade`}>
      {werk && zegel(`werk-${familie}`) ? <img src={zegel(`werk-${familie}`)} alt="" style={{ width: 92, height: 110 }} /> : <Stukplaatje stuk={{ soort: "vloot", kleur, schepen: [{ t: scheepsvorm(schip.aanval, schip.verdediging) }], hoek: kant === "aanvaller" ? -0.45 : Math.PI - 0.45 }} breed={plek.b} />}
      <span className="g-stand">
        <Teken naam="aanval" maat={24} uitleg={`Aanval ${schip.aanval}`} />{schip.aanval}
        <span title={`Verdediging ${pantser}, ${schade} schade`}>{Array.from({ length: pantser }, (_, i) => <i key={i} className={i < schade ? "raak" : ""} />)}</span>
        {fiche && <em title={fiche.tekst} className={gevecht.emp.includes(schip.id) ? "uit" : ""}>{level ?? "fiche"}</em>}
      </span>
      {gevecht.schild.includes(schip.id) && <small className="g-schild">Schild: geen schade deze ronde</small>}
    </button>
  );
}

/** Een gevecht uitvergroot, met het hemellichaam op de achtergrond (ontwerp goedgekeurd door Martijn, 2-1-2027). */
export function Gevecht() {
  const blad = useBlad();
  const { spel, zicht, antwoord } = blad;
  const { gevecht, vraag } = zicht;
  const vak = useRef<HTMLDivElement>(null);
  const [maat, zetMaat] = useState({ s: 1, b: 1600, h: 900 });
  const [weg, zetWeg] = useState(false);
  const [tot, zetTot] = useState<Verdeling>({});
  const [kies, zetKies] = useState<{ id: string; opties: Keuze[] } | null>(null);
  const sleutel = `${gevecht?.vak}:${gevecht?.ronde}:${vraag?.soort}:${vraag?.speler}:${JSON.stringify(vraag?.opties)}`;
  useEffect(() => { zetTot({}); zetKies(null); }, [sleutel]);
  useEffect(() => zetWeg(false), [gevecht?.vak, gevecht?.aanvaller]);
  useLayoutEffect(() => {
    const el = vak.current;
    if (!el) return;
    const meet = () => {
      const s = Math.min(el.clientWidth / 1600, el.clientHeight / 880);
      zetMaat({ s, b: el.clientWidth / s, h: el.clientHeight / s });
    };
    meet();
    const kijk = new ResizeObserver(meet);
    kijk.observe(el);
    return () => kijk.disconnect();
  }, [gevecht === null, weg]);
  if (!gevecht) return null;

  const tafel = new Tafel(spel.staat, inhoud);
  const veld = zicht.grid[gevecht.vak]!;
  const zijden = KANTEN.map((kant) => {
    const vloot = zicht.vloten.find((v) => v.id === gevecht[kant]);
    const werk = kant === "verdediger" ? veld.werk : null;
    const familie = vloot?.eigenaar ?? (werk ? veld.bezetter : null);
    return { kant, familie, schepen: vloot?.schepen ?? [], werk, kleur: familie ? HUIS[familie]!.kleur : WIT };
  });
  const mijn = vraag && !spel.automaat && !spel.bedekt && vraag.speler === spel.kijker ? vraag : null;
  // Vechten twee andere huizen terwijl jij niets hoeft te doen, dan blijf je het gewone bord zien.
  if (!mijn && !zijden.some((z) => z.familie === spel.kijker)) return null;
  if (weg) return <button className="g-open" onClick={() => zetWeg(false)}>Terug naar het gevecht</button>;

  const concept = spel.concept?.soort === "antwoord" ? spel.concept.keuze : null;
  const isGekozen = (o: Keuze) => concept !== null && JSON.stringify(o) === JSON.stringify(concept);
  const opties = mijn?.opties ?? [];
  const schade = opties.flatMap((o) => (typeof o === "object" && "schade" in o ? [o] : []));
  const mijnkant = zijden.find((z) => z.familie === mijn?.speler);
  const verdeling = concept && typeof concept === "object" && "schade" in concept ? concept.schade : tot;
  const stand = schade.length > 0 && mijnkant ? verdeelstand(verdeling, schade.map((o) => o.schade), mijnkant.schepen, mijnkant.werk, gevecht) : null;

  /** Antwoorden die bij een kaart in je hand, een schip of een personage horen. Heeft er een er meer dan één, dan kies je daarna. */
  const groep = new Map<string, Keuze[]>();
  for (const o of opties) {
    if (typeof o !== "object") continue;
    const id = "speelt" in o ? o.speelt : "inzet" in o ? o.inzet : "schip" in o && "vloot" in o ? o.schip : null;
    if (id) groep.set(id, [...(groep.get(id) ?? []), o]);
  }
  const pak = (id: string) => {
    const o = groep.get(id)!;
    if (o.length === 1) return antwoord(o[0]!);
    zetKies(kies?.id === id ? null : { id, opties: o });
  };
  const aan = (id: string) => kies?.id === id || (groep.get(id) ?? []).some(isGekozen);
  const wegen = opties.flatMap((o) => (typeof o === "object" && "vak" in o && typeof o.vak === "number" && Object.keys(o).length === 1 ? [{ vak: o.vak, keuze: o as Keuze }] : []));
  const knoppen = opties.filter((o): o is string => typeof o === "string" && o in VASTE_KNOP);
  const geplaatst = new Set<Keuze>([...schade, ...[...groep.values()].flat(), ...wegen.map((w) => w.keuze), ...knoppen]);
  const rest = opties.filter((o) => !geplaatst.has(o));

  const hand = mijn ? zicht.families[mijn.speler]!.invloedskaarten : null;
  const eigenHand = (hand ?? []).filter((k) => k !== null);
  const toonHand = mijn && (mijn.soort === "kaartmoment" || eigenHand.some((k) => groep.has(k))) ? eigenHand : [];
  const fase = vraag?.soort === "kaartmoment" ? 0 : vraag?.soort === "schade" || vraag?.soort === "evacuatie" ? 1 : vraag?.soort === "terugtocht" ? 2 : -1;
  const naam = plaatsnaam(inhoud, zicht, gevecht.vak);
  const aanvaller = zijden[0]!.familie;
  const lanes = buren(gevecht.vak).filter((b) => verbonden(tafel, gevecht.vak, b.vak, b.richting));
  const midden = maat.b / 2;
  const waar = mijn ? mijn.tekst : vraag?.speler && vraag.speler !== spel.kijker ? `${huis(inhoud, vraag.speler)} is aan zet` : "Even wachten op een ander huis";

  return (
    <div className="gevecht" ref={vak} data-onderdeel="SCHERM-gevecht" role="dialog" aria-label={`Gevecht bij ${naam}`} onContextMenu={(e) => e.preventDefault()}>
      <div className="g-toneel" style={{ width: maat.b, height: maat.h, transform: `scale(${maat.s})` }}>
        <div className="g-art" style={{ left: midden - 650, backgroundImage: veld.kaart ? `url(${hemelart(veld.kaart)})` : undefined }} />
        <div className="g-licht" style={{ "--a": zijden[0]!.kleur, "--v": zijden[1]!.kleur } as React.CSSProperties} />
        <svg className="g-lanes" viewBox={`0 0 ${maat.b} ${maat.h}`} aria-hidden="true">
          <defs><radialGradient id="g-gloed"><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#dfe6ff" stopOpacity=".55" /><stop offset="1" stopColor="#b9c4ff" stopOpacity="0" /></radialGradient></defs>
          {lanes.map(({ vak: naar, richting }) => {
            const [x1, y1, x2, y2] = LANES[richting].map((n, i) => n + (i % 2 ? 372 : midden)) as [number, number, number, number];
            const vlucht = wegen.some((w) => w.vak === naar);
            return <g key={richting}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={vlucht ? "#8ff5c6" : "#dfe5ee"} strokeOpacity={vlucht ? 0.9 : 0.5} strokeWidth="1.6" /><circle cx={x2} cy={y2} r="17" fill="url(#g-gloed)" /><circle cx={x2} cy={y2} r="4" fill={vlucht ? "#8ff5c6" : "#fff"} /></g>;
          })}
        </svg>
        <div className="g-kop">
          <h1>{naam}</h1>
          <div className="g-stappen"><span>Ronde {gevecht.ronde}</span>{["Inzetten", "Schade", "Terugtrekken"].map((t, i) => <span key={t} className={i === fase ? "nu" : ""}>{t}</span>)}</div>
          <Tewinnen tafel={tafel} gevecht={gevecht} aanvaller={aanvaller} />
        </div>
        {zijden.map(({ kant, familie, schepen, werk, kleur }) => {
          const aantal = vlootkaartjes(tafel, familie, schepen, groep);
          const gespeeld = gevecht.gespeeld.filter((g) => g.speler === familie);
          return (
            <div key={kant} className={`g-kant ${kant}`}>
              <div className="g-huis">{familie && zegel(familie) ? <img src={zegel(familie)} alt="" /> : <Icoon naam="aanval" maat={44} />}<div><b>{huis(inhoud, familie)}</b><small>{kant === "aanvaller" ? "Aanvaller" : "Verdediger"}</small></div></div>
              {[...(werk ? [werk] : []), ...schepen].map((schip) => {
                const isWerk = schip === werk;
                const i = schepen.indexOf(schip) + (werk && schepen.length < 3 ? 1 : 0);
                const kanSchade = stand !== null && concept === null && kant === mijnkant?.kant && stand.kan.includes(schip.id);
                const klik = kanSchade ? () => zetTot({ ...tot, [schip.id]: (tot[schip.id] ?? 0) + 1 }) : groep.has(schip.id) ? () => pak(schip.id) : undefined;
                return <Vechtschip key={schip.id} schip={schip} kant={kant} kleur={kleur} familie={familie} werk={isWerk} plek={isWerk ? (schepen.length < 3 ? WERKPLEK : WERK_ERNAAST) : PLEKKEN[i]!} gevecht={gevecht} extra={stand && kant === mijnkant?.kant ? (verdeling[schip.id] ?? 0) : 0} klik={klik} keuze={aan(schip.id)} />;
              })}
              <div className="g-totaal" style={{ [kant === "aanvaller" ? "left" : "right"]: midden - 178 }} title="Alle schade die deze kant in deze ronde doet"><Teken naam="aanval" maat={40} />{aanval(tafel, gevecht, kant)}</div>
              <div className={`g-rij ${aantal.length + gespeeld.length > 3 ? "vol" : ""}`}>
                {aantal.map((k) => {
                  const kan = k.keuze !== null && groep.has(k.keuze);
                  return <button key={k.id} className={`g-kaartje ${kan ? "kan" : ""} ${kan && aan(k.keuze!) ? "gekozen" : ""}`} disabled={!kan} onClick={() => pak(k.keuze!)}>{k.beeld && <img src={k.beeld} alt="" />}<b>{k.naam}</b><span>{k.tekst}</span></button>;
                })}
                {gespeeld.map(({ effect }) => <div key={effect} className="g-kaartje gespeeld"><small>Gespeeld</small><b>{inhoud.invloedseffecten.get(effect)!.naam}</b><span>{inhoud.invloedseffecten.get(effect)!.tekst}</span></div>)}
              </div>
            </div>
          );
        })}
        {stand ? (
          <div className="g-schade">
            {stand.over > 0 ? `Klik op je schepen: nog ${stand.over} schade te verdelen` : "Zo verdeel je de schade"}
            <div>{Array.from({ length: Object.values(verdeling).reduce((t, n) => t + n, 0) + stand.over }, (_, i) => <i key={i} className={i < stand.over ? "" : "op"} />)}</div>
          </div>
        ) : kies ? (
          <div className="g-lijst">{kies.opties.map((o) => <button key={JSON.stringify(o)} className={isGekozen(o) ? "gekozen" : ""} onClick={() => antwoord(o)}>{keuzetekst(inhoud, zicht, o)}</button>)}</div>
        ) : (
          <div className="g-hand">
            {wegen.map((w) => {
              const k = zicht.grid[w.vak]!.kaart;
              return <button key={w.vak} className={`g-weg ${isGekozen(w.keuze) ? "gekozen" : ""}`} onClick={() => antwoord(w.keuze)}>{k && <img src={hemelbeeld(k)} alt="" />}<b>{plaatsnaam(inhoud, zicht, w.vak)}</b></button>;
            })}
            {toonHand.map((id, i) => {
              const kan = groep.has(id);
              return <button key={i} className={`g-invloed ${kan ? "kan" : "niet"} ${aan(id) ? "gekozen" : ""}`} aria-disabled={!kan} data-beeld={`invloed/${id}`} aria-label={invloedskaartnaam(inhoud, id)} onClick={() => kan && pak(id)}><img src={kaartart(blad, id)} alt="" /></button>;
            })}
            {rest.length > 0 && <div className="g-lijst los">{rest.map((o) => <button key={JSON.stringify(o)} className={isGekozen(o) ? "gekozen" : ""} onClick={() => antwoord(o)}>{keuzetekst(inhoud, zicht, o)}</button>)}</div>}
          </div>
        )}
        <div className="g-balk">
          {vraag?.speler && zegel(vraag.speler) && <img src={zegel(vraag.speler)} alt="" />}
          <b>{vraag?.speler ? huis(inhoud, vraag.speler) : ""}</b>
          <span>{waar}{concept !== null ? ". Klopt het? Druk op Volgende" : ""}</span>
          {kies && <button className="uit" onClick={() => zetKies(null)}>Andere keuze</button>}
          {stand && concept === null && Object.keys(tot).length > 0 && <button className="uit" onClick={() => zetTot({})}>Opnieuw verdelen</button>}
          {stand && concept === null && <button disabled={!stand.klaar} onClick={() => antwoord({ schade: stand.klaar! })}>Zo verdelen</button>}
          {concept === null && knoppen.map((o) => <button key={o} onClick={() => antwoord(o)}>{VASTE_KNOP[o]}</button>)}
          {concept !== null && spel.kanVolgende && <button onClick={blad.volgende}>Volgende</button>}
          {spel.kanTerug && !spel.automaat && <button className="uit" onClick={blad.terug}>Ongedaan maken</button>}
          <button className="uit" onClick={() => zetWeg(true)}>Bord bekijken</button>
        </div>
      </div>
    </div>
  );
}

interface Kaartje { id: string; naam: string; tekst: string; beeld: string | undefined; keuze: string | null }
/** Alles wat deze kant in het gevecht meebrengt: fiches op de schepen, upgrades die tellen en personages die je kunt omdraaien. */
function vlootkaartjes(tafel: Tafel, familie: string | null, schepen: Schip[], groep: Map<string, Keuze[]>): Kaartje[] {
  const maak = (t: Techniek, id: string, keuze: string | null): Kaartje => {
    const [naam, tekst] = deelTekst(t.tekst);
    return { id, naam, tekst, beeld: beeld(t.tegel), keuze };
  };
  const fiches = schepen.flatMap((s) => { const t = s.fiche ? inhoud.techniek.get(s.fiche) : undefined; return t ? [maak(t, s.id, s.id)] : []; });
  if (!familie || schepen.length === 0) return fiches;
  const { techniek } = tafel.familie(familie);
  const upgrades = techniek.flatMap((id) => { const t = inhoud.techniek.get(id); return t && telt(t) ? [maak(t, id, null)] : []; });
  const personages = [...groep.keys()].flatMap((id) => { const k = inhoud.ontwikkelingskaarten.get(id); return k && tafel.familie(familie).kaarten.includes(id) ? [{ id, naam: k.naam, tekst: k.effecttekst, beeld: undefined, keuze: id }] : []; });
  return [...fiches, ...personages, ...upgrades];
}
