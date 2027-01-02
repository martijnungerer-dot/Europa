import { Fragment, useState, type ComponentType } from "react";
import { buren, laagVan, omgedraaid } from "../../motor/src/grid.ts";
import type { Hemellichaam, Vloot, Zet, Zicht } from "../../motor/src/index.ts";
import { achter } from "./beelden.ts";
import { HUIS, inhoud } from "./spel.ts";
import { Icoon, kanHier, Kop, Merk, useBlad } from "./Deel.tsx";
import { beginReis, bezwaar, doorreizen, eindes, schepenHier, stop, tussenstops, wissel, type Reis } from "./reis.ts";
import { huis, plaatsnaam, schipkort, zettekst } from "./teksten.ts";

const EINDE = { N: [50, 0], NO: [100, 0], O: [100, 50], ZO: [100, 100], Z: [50, 100], ZW: [0, 100], W: [0, 50], NW: [0, 0] } as const;
const RICHTINGEN = Object.keys(EINDE) as (keyof typeof EINDE)[];
const RIJEN = [5, 4, 3, 2, 1, 0];

/** Waar een reis kan eindigen, met de zet die dat doet. */
interface Einde {
  doel: number | "basis";
  zet: Zet;
}

/** De bonussen op de kaart; een gebruikte is doorgestreept. */
export function Bonussen({ hemel, gebruikt }: { hemel: Hemellichaam; gebruikt: number[] }) {
  return hemel.keuzes.map(({ tekst }, i) => (
    <Fragment key={i}>{i > 0 && " / "}{gebruikt.includes(i) ? <s title="Al gekozen">{tekst}</s> : tekst}</Fragment>
  ));
}

const hemeltekst = ({ keuzes }: Hemellichaam, gebruikt: number[]) =>
  keuzes.length === 0 ? undefined : `Kies 1 bonus bij aankomst: ${keuzes.map(({ tekst }, i) => `${tekst}${gebruikt.includes(i) ? " (al gekozen)" : ""}`).join(" / ")}`;

/** Wat een andere weergave van het grid nodig heeft; de reis, de vragen en wat er mag, blijven hier. */
export interface Gridbeeld {
  klik(vak: number): void;
  isDoel(vak: number): boolean;
  kanHier(vak: number): boolean;
  gekozenVak: number | "basis" | null;
  /** De vloot die je nu laat vliegen. */
  gekozen: string | null;
  kanVliegen(vloot: Vloot): boolean;
  klikVloot(vloot: Vloot): void;
  /** Je vloot of je keuze kan naar de basis. */
  naarBasis: (() => void) | null;
}

export function Ruimte({ gekozen: aangeklikt, kiesVloot, Beeld }: { gekozen: string | null; kiesVloot(id: string | null): void; Beeld?: ComponentType<Gridbeeld> }) {
  const { zicht, zetten, doe, antwoord, open, spel } = useBlad();
  const kan = kanHier(zetten);
  /** Vakjes waar een schip van jou nu zijn verdedigingswerk kan neerzetten. */
  const werkhier = new Set(zetten.flatMap((z) => (z.zet.soort === "plaats-werk" && !z.reden ? werkplek(zicht, z.zet.schip) : [])));
  /** Hemellichamen waar je nu nog een bonus kunt kiezen. */
  const activeerbaar = new Set(zetten.flatMap((z) => (z.zet.soort === "activeer" && !z.reden ? [z.zet.vak] : [])));
  const [bezig, zetReis] = useState<Reis | null>(null);
  const [stopt, zetStopt] = useState(false);
  const [keuzes, zetKeuzes] = useState<Einde[]>([]);
  // Vraagt de motor of een vloot doorreist, dan stel je die reis hier net zo samen als een gewone beweging.
  const door = spel.bedekt ? undefined : zicht.vraag?.reis;
  const gekozen = door?.vloot ?? aangeklikt;
  const vloot = zicht.vloten.find((v) => v.id === gekozen);
  const reis = vloot ? (bezig?.vloot === gekozen ? bezig : beginReis(spel.staat, vloot.id)) : null;
  const bewegingen: Einde[] = !reis ? [] : door
    ? doorreizen(inhoud, spel.staat, reis).map((keuze) => ({ doel: keuze.doel, zet: { soort: "antwoord", speler: zicht.vraag!.speler, keuze } }))
    : eindes(inhoud, spel.staat, reis).map((zet) => ({ doel: zet.doel, zet }));
  const reden = reis && bezwaar(inhoud, spel.staat, reis);
  const stops = reis ? tussenstops(inhoud, spel.staat, reis) : [];
  const stopkeuze = stopt && stops.length > 0;
  const doelen = new Set<number | "basis">(stopkeuze ? stops : bewegingen.map((z) => z.doel));
  const verander = (nieuw: Reis | null) => {
    zetReis(nieuw);
    zetStopt(false);
    zetKeuzes([]);
  };
  const kies = (id: string | null) => {
    verander(null);
    kiesVloot(id);
  };
  const opties = spel.bedekt ? [] : (zicht.vraag?.opties ?? []);
  const vakopties = new Set(opties.flatMap((o) => (typeof o === "object" && Object.keys(o).length === 1 && "vak" in o ? [o.vak] : [])));
  const concept = spel.concept?.soort === "antwoord" && typeof spel.concept.keuze === "object" ? spel.concept.keuze : null;
  const gekozenVak = !concept ? null : "vak" in concept ? concept.vak : "doel" in concept ? concept.doel : null;

  const laneOpen = (vak: number, r: keyof typeof EINDE) => {
    const { kaart, gedraaid } = zicht.grid[vak]!;
    return !kaart || inhoud.hemellichamen.get(kaart)!.lanes.includes(gedraaid ? omgedraaid(r) : r);
  };
  const voer = (zet: Zet) => {
    kies(null);
    if (zet.soort === "antwoord") antwoord(zet.keuze);
    else doe(zet);
  };
  const naar = (doel: number | "basis") => {
    if (stopkeuze) return verander(stop(reis!, doel as number));
    const zet = bewegingen.filter((z) => z.doel === doel);
    if (zet.length > 1) return zetKeuzes(zet);
    voer(zet[0]!.zet);
  };
  const klik = (vak: number) => {
    if (doelen.has(vak)) naar(vak);
    else if (vakopties.has(vak) && !door) antwoord({ vak });
    else open(`vak:${vak}`);
  };
  const kanVliegen = (vloot: Vloot) => vloot.eigenaar === spel.actief && kan.has(`vloot:${vloot.id}`);
  const klikVloot = (vloot: Vloot) => {
    if (kanVliegen(vloot) && gekozen !== vloot.id) kies(vloot.id);
    else {
      kies(null);
      open(`vloot:${vloot.id}`);
    }
  };
  const isDoel = (vak: number) => doelen.has(vak) || (vakopties.has(vak) && !door);
  const fiche = (vloot: Vloot) => {
    const eigen = kanVliegen(vloot);
    const kleur = vloot.eigenaar ? HUIS[vloot.eigenaar]!.kleur : "#1a1a1a";
    return (
      <span
        key={vloot.id}
        data-onderdeel={`vloot:${vloot.id}`}
        role="button"
        tabIndex={0}
        className={`vloot ${eigen ? "kan" : ""} ${gekozen === vloot.id ? "gekozen" : ""}`}
        style={{ background: kleur }}
        title={`${huis(inhoud, vloot.eigenaar)}: ${vloot.schepen.map(schipkort).join(", ") || "leeg"}${eigen ? ". Klik om te bewegen" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          klikVloot(vloot);
        }}
      >
        {vloot.eigenaar ? huis(inhoud, vloot.eigenaar).replace("Huis ", "")[0] : "☠"}
        {vloot.schepen.length > 1 && <i className={vloot.schepen.some((s) => s.schade > 0) ? "schade" : ""}>{vloot.schepen.length}</i>}
        {vloot.schepen.length === 1 && vloot.schepen[0]!.schade > 0 && <i className="schade">!</i>}
      </span>
    );
  };

  const vakje = (vak: number) => {
    const { kaart, bezetter, ingenomen, werk, gebruikt } = zicht.grid[vak]!;
    const hemel = kaart ? inhoud.hemellichamen.get(kaart)! : null;
    const doel = isDoel(vak);
    return (
      <div key={vak} data-onderdeel={`vak:${vak}`} role="button" tabIndex={0} className={`cel ${hemel ? "" : "onbekend"} ${hemel?.soort === "safe haven" ? "haven" : ""} ${werkhier.has(vak) || activeerbaar.has(vak) ? "kan" : ""} ${doel ? "doel" : ""} ${gekozenVak === vak ? "gekozen" : ""} ${zicht.gevecht?.vak === vak ? "gevecht" : ""}`} onClick={() => klik(vak)}>
        <svg className="lanes" viewBox="0 0 100 100" preserveAspectRatio="none">
          {RICHTINGEN.filter((r) => laneOpen(vak, r)).map((r) => {
            const buur = buren(vak).find((b) => b.richting === r);
            const verbonden = buur !== undefined && laneOpen(buur.vak, omgedraaid(r));
            return <line key={r} x1={50} y1={50} x2={EINDE[r][0]} y2={EINDE[r][1]} className={verbonden ? (hemel ? "open" : "leeg") : "dicht"} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {hemel && (
          <span className="kern" style={bezetter ? { borderColor: HUIS[bezetter]!.kleur } : undefined} title={hemeltekst(hemel, gebruikt)}>
            <b>{hemel.soort === "safe haven" && <Icoon naam="schild" maat={12} uitleg="Safe Haven" />} {hemel.naam}</b>
            <span><small>{hemel.soort === "safe haven" ? "Safe Haven" : <Bonussen hemel={hemel} gebruikt={gebruikt} />}</small>{hemel.vp > 0 && <em>{hemel.vp}VP</em>}{bezetter && <i className="stip" style={{ background: HUIS[bezetter]!.kleur }} title={`Bezet door ${huis(inhoud, bezetter)}`} />}</span>
          </span>
        )}
        <span className="rand">{ingenomen.filter((f) => f !== bezetter).map((f) => <i key={f} className="stip" style={{ background: HUIS[f]!.kleur }} title={`${huis(inhoud, f)} kreeg hier de VP al; telt niet als bezet`} />)}
          {werk && <i className="werkmarker" style={{ background: HUIS[bezetter!]!.kleur }} title={`Verdedigingswerk van ${huis(inhoud, bezetter)}: ${schipkort(werk)}${werk.schade > 0 ? `, ${werk.schade} schade` : ""}`}><Icoon naam="schild" maat={10} /></i>}
        </span>
        <Merk plek={`vak:${vak}`} />
        <span className="vloten">{zicht.vloten.filter((v) => v.vak === vak).map(fiche)}</span>
      </div>
    );
  };

  const basis = zicht.vloten.filter((v) => v.vak === null && v.schepen.length > 0);
  const naarBasis = doelen.has("basis") || (opties.includes("basis") && !door);
  const klikBasis = () => (doelen.has("basis") ? naar("basis") : opties.includes("basis") && antwoord("basis"));
  const balken = (
    <>
      {reis && keuzes.length > 0 && (
        <div className="vraag" role="dialog" aria-label="Hoe ga je erheen?">
          <div className="vraagkop"><b>Hoe ga je erheen?</b></div>
          <div className="antwoorden">
            {keuzes.map(({ zet }) => <button key={JSON.stringify(zet)} onClick={() => voer(zet)}>{zettekst(inhoud, zicht, zet)}</button>)}
          </div>
        </div>
      )}
      {reis && (
        <div className="reisbalk" data-onderdeel="SCHERM-reisbalk">
          {reis.route.length > 0 || reis.hier !== vloot!.vak ? `Bij ${plaatsnaam(inhoud, zicht, reis.hier)}. ` : ""}
          {stopkeuze ? "Klik het vakje aan waar je onderweg stopt." : reis.mee.length === 0 ? "Kies minstens één schip dat verder vliegt." : bewegingen.length === 0 ? `Zo kun je nergens heen${reden ? `: ${reden[0]!.toLowerCase()}${reden.slice(1)}` : ""}.` : "Klik een oplichtend vakje aan om daarheen te gaan."}
          {schepenHier(spel.staat, reis).length > 1 && (
            <span className="meevliegers">
              Vliegt mee:
              {schepenHier(spel.staat, reis).map((s) => (
                <button key={s.id} className={reis.mee.includes(s.id) ? "aan" : ""} aria-pressed={reis.mee.includes(s.id)} title={s.schade > 0 ? `${s.schade} schade` : undefined} onClick={() => verander(wissel(reis, s.id))}>
                  {schipkort(s)}{s.schade > 0 ? "!" : ""}
                </button>
              ))}
            </span>
          )}
          {stops.length > 0 && <button className={`klein ${stopkeuze ? "aan" : ""}`} aria-pressed={stopkeuze} title="Laat onderweg schepen achter of pik er op" onClick={() => zetStopt(!stopt)}>Tussenstop</button>}
          <button className="klein" onClick={() => open(`vloot:${gekozen}`)}>Schepen bekijken</button>
          <button className="klein" onClick={() => kies(null)}>{door ? "Opnieuw" : "Annuleren"}</button>
        </div>
      )}
    </>
  );
  if (Beeld) {
    return (
      <>
        {balken}
        <Beeld klik={klik} isDoel={isDoel} kanHier={(vak) => werkhier.has(vak) || activeerbaar.has(vak)} gekozenVak={typeof gekozenVak === "number" ? gekozenVak : gekozenVak === "basis" ? "basis" : null} gekozen={gekozen} kanVliegen={kanVliegen} klikVloot={klikVloot} naarBasis={naarBasis ? klikBasis : null} />
      </>
    );
  }
  return (
    <div className="ruimte" data-onderdeel="SCHERM-deep-space" style={achter("grid-europa-jupiter")}>
      <Sterren />
      {balken}
      {([3, 2, 1] as const).map((laag) => (
        <section key={laag} className={`zone zone-${laag}`}>
          <Kop rechts={["", "Neutraal terrein · alle 8 routes open", "5–8 routes", "Blauwe lijnen = aangesloten route · klik een tegel voor details"][laag]}>
            {["", "Laag 1 · Dokring", "Laag 2 · Strategische zone", "Laag 3 · Wilde grens"][laag]}
            {laag === 3 && <i className="pil">Grootste opbrengst · 1–8 routes</i>}
          </Kop>
          <div className="zonerij">
            <div className="cellen">{RIJEN.flatMap((rij) => [0, 1, 2].map((k) => rij * 3 + k)).filter((vak) => laagVan(vak) === laag).map(vakje)}</div>
            <div className="zijde">
              {laag > 1 ? (
                <button data-onderdeel={`deck:${laag}`} className={`deck ${kan.has(`deck:${laag}`) ? "kan" : ""}`} onClick={() => open(`deck:${laag}`)}>
                  <small>Laag {laag}</small>
                  <i>{laag === 3 ? "✦" : "◈"}</i>
                  <span><b>Deck</b><small>{zicht.laagdecks[laag as 2 | 3]} kaarten</small></span>
                </button>
              ) : basis.length > 0 || naarBasis ? (
                <button className={`deck ${naarBasis ? "doel" : ""}`} onClick={klikBasis}>
                  <small>Basis</small>
                  <span className="vloten">{basis.map(fiche)}</span>
                </button>
              ) : <span className="vast">Dokring ligt vast bij start</span>}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

const werkplek = (zicht: Zicht, schip: string) => zicht.vloten.filter((v) => v.schepen.some((s) => s.id === schip)).map((v) => v.vak);

/** Een paar twinkelende sterren in laag 3, voor het beeld van Jupiter en Europa. */
function Sterren() {
  return (
    <div className="sterren" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 29 + 7) % 98}%`, top: `${(i * 19 + 11) % 94}%`, width: i % 3 ? 1.4 : 2.2, height: i % 3 ? 1.4 : 2.2, animationDelay: `${(i % 6) * 0.6}s` }} />)}
    </div>
  );
}
