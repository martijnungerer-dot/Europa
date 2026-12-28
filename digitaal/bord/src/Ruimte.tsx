import { buren, laagVan, omgedraaid } from "../../motor/src/grid.ts";
import type { Vloot, Zet } from "../../motor/src/index.ts";
import { HUIS, inhoud, rijen } from "./spel.ts";
import { kanHier, Kop, Merk, useBlad } from "./Deel.tsx";
import { huis, plaatsnaam, schipkort } from "./teksten.ts";

type Beweging = Extract<Zet, { soort: "beweeg" }>;
const EINDE = { N: [50, 0], NO: [100, 0], O: [100, 50], ZO: [100, 100], Z: [50, 100], ZW: [0, 100], W: [0, 50], NW: [0, 0] } as const;
const RICHTINGEN = Object.keys(EINDE) as (keyof typeof EINDE)[];
const RIJEN = [5, 4, 3, 2, 1, 0];

export function Ruimte({ gekozen, kiesVloot }: { gekozen: string | null; kiesVloot(id: string | null): void }) {
  const { zicht, zetten, doe, antwoord, open, spel } = useBlad();
  const kan = kanHier(zetten);
  const bewegingen = zetten.filter((z) => !z.reden).map((z) => z.zet).filter((z): z is Beweging => z.soort === "beweeg" && z.vloot === gekozen);
  const doelen = new Set(bewegingen.map((z) => z.doel));
  const opties = spel.bedekt ? [] : (zicht.vraag?.opties ?? []);
  const vakopties = new Set(opties.flatMap((o) => (typeof o === "object" && Object.keys(o).length === 1 && "vak" in o ? [o.vak] : [])));
  const gekozenVak = spel.concept?.soort === "antwoord" && typeof spel.concept.keuze === "object" && "vak" in spel.concept.keuze ? spel.concept.keuze.vak : null;

  const laneOpen = (vak: number, r: keyof typeof EINDE) => {
    const { kaart, gedraaid } = zicht.grid[vak]!;
    return !kaart || inhoud.hemellichamen.get(kaart)!.lanes.includes(gedraaid ? omgedraaid(r) : r);
  };
  const naar = (doel: number | "basis") => {
    const zet = bewegingen.filter((z) => z.doel === doel);
    if (zet.length === 1) doe(zet[0]!);
    else open(`beweeg:${gekozen}:${doel}`);
    kiesVloot(null);
  };
  const klik = (vak: number) => {
    if (vakopties.has(vak)) antwoord({ vak });
    else if (doelen.has(vak)) naar(vak);
    else open(`vak:${vak}`);
  };
  const fiche = (vloot: Vloot) => {
    const eigen = vloot.eigenaar === spel.actief && kan.has(`vloot:${vloot.id}`);
    const kleur = vloot.eigenaar ? HUIS[vloot.eigenaar]!.kleur : "#1a1a1a";
    return (
      <span
        key={vloot.id}
        role="button"
        tabIndex={0}
        className={`vloot ${eigen ? "kan" : ""} ${gekozen === vloot.id ? "gekozen" : ""}`}
        style={{ background: kleur }}
        title={`${huis(inhoud, vloot.eigenaar)}: ${vloot.schepen.map(schipkort).join(", ") || "leeg"}${eigen ? ". Klik om te bewegen" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          if (eigen && gekozen !== vloot.id) kiesVloot(vloot.id);
          else {
            kiesVloot(null);
            open(`vloot:${vloot.id}`);
          }
        }}
      >
        <b>{vloot.eigenaar ? huis(inhoud, vloot.eigenaar).replace("Huis ", "")[0] : "☠"}</b>
        {vloot.schepen.map((s) => (
          <i key={s.id} className={s.schade > 0 ? "schade" : ""}>{schipkort(s)}{s.fiche ? "•" : ""}</i>
        ))}
      </span>
    );
  };

  const vakje = (vak: number) => {
    const { kaart, gedraaid, bezetter } = zicht.grid[vak]!;
    const hemel = kaart ? inhoud.hemellichamen.get(kaart)! : null;
    const doel = doelen.has(vak) || vakopties.has(vak);
    return (
      <div key={vak} role="button" tabIndex={0} className={`cel ${hemel ? "" : "onbekend"} ${doel ? "doel" : ""} ${gekozenVak === vak ? "gekozen" : ""} ${zicht.gevecht?.vak === vak ? "gevecht" : ""}`} onClick={() => klik(vak)}>
        <svg className="lanes" viewBox="0 0 100 100" preserveAspectRatio="none">
          {RICHTINGEN.filter((r) => laneOpen(vak, r)).map((r) => {
            const buur = buren(vak).find((b) => b.richting === r);
            const verbonden = buur !== undefined && laneOpen(buur.vak, omgedraaid(r));
            return <line key={r} x1={50} y1={50} x2={EINDE[r][0]} y2={EINDE[r][1]} className={verbonden ? (hemel ? "open" : "leeg") : "dicht"} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <span className="kern">
          <b>{hemel?.naam ?? "Onbekend"}</b>
          {hemel && <small>{hemel.soort === "safe haven" ? "Safe Haven" : rijen.hemel[kaart!]!.links}{hemel.vp > 0 && <em>{hemel.vp} VP</em>}{gedraaid && " ↻"}</small>}
          {bezetter && <small className="bezet" style={{ color: HUIS[bezetter]!.kleur }}>bezet door {huis(inhoud, bezetter)}</small>}
        </span>
        <Merk plek={`vak:${vak}`} />
        <span className="vloten">{zicht.vloten.filter((v) => v.vak === vak).map(fiche)}</span>
      </div>
    );
  };

  const basis = zicht.vloten.filter((v) => v.vak === null && v.schepen.length > 0);
  return (
    <div className="ruimte">
      <Heelal />
      {gekozen && (
        <div className="reisbalk">
          Klik een oplichtend vakje aan om daarheen te gaan.
          <button className="klein" onClick={() => open(`vloot:${gekozen}`)}>Schepen bekijken</button>
          <button className="klein" onClick={() => kiesVloot(null)}>Annuleren</button>
        </div>
      )}
      {([3, 2, 1] as const).map((laag) => (
        <section key={laag} className={`zone zone-${laag}`}>
          <Kop rechts={laag === 1 ? "Neutraal terrein · hier vecht niemand" : undefined}>{["", "Laag 1 · Dokring", "Laag 2 · Strategische zone", "Laag 3 · Wilde grens"][laag]}</Kop>
          <div className="zonerij">
            <div className="cellen">{RIJEN.flatMap((rij) => [0, 1, 2].map((k) => rij * 3 + k)).filter((vak) => laagVan(vak) === laag).map(vakje)}</div>
            {laag === 1 ? (
              <button className={`deck basis ${doelen.has("basis") || opties.includes("basis") ? "doel" : ""}`} onClick={() => (doelen.has("basis") ? naar("basis") : opties.includes("basis") && antwoord("basis"))}>
                <small>Basis</small>
                <span className="vloten">{basis.map(fiche)}</span>
                {basis.length === 0 && <small>{plaatsnaam(inhoud, zicht, null) && "leeg"}</small>}
              </button>
            ) : (
              <button className={`deck ${kan.has(`deck:${laag}`) ? "kan" : ""}`} onClick={() => open(`deck:${laag}`)}>
                <small>Laag {laag}</small>
                <b>Stapel</b>
                <small>{zicht.laagdecks[laag]} kaarten</small>
              </button>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Jupiter in de verte en Europa met de groene gloed van de koepels onder de Dokring; naar het voorstel in kaartstijl. */
function Heelal() {
  return (
    <svg className="heelal" viewBox="0 0 1200 860" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="nevel"><stop offset="0" stopColor="#3a5fb8" stopOpacity=".34" /><stop offset="1" stopColor="#3a5fb8" stopOpacity="0" /></radialGradient>
        <radialGradient id="gloed"><stop offset="0" stopColor="#ffb46a" stopOpacity=".4" /><stop offset="1" stopColor="#e8823f" stopOpacity="0" /></radialGradient>
        <radialGradient id="schaduw" cx=".3" cy=".22" r=".85"><stop offset="0" stopColor="#fff" stopOpacity=".1" /><stop offset=".4" stopColor="#000" stopOpacity=".05" /><stop offset="1" stopColor="#02030c" stopOpacity=".9" /></radialGradient>
        <radialGradient id="ijs" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#9fd6c4" /><stop offset=".12" stopColor="#2f8f78" /><stop offset=".5" stopColor="#0f4a40" /><stop offset="1" stopColor="#062019" /></radialGradient>
        <clipPath id="jup"><circle cx="1085" cy="470" r="170" /></clipPath>
        <filter id="wolk"><feTurbulence type="fractalNoise" baseFrequency=".004 .06" numOctaves={3} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={22} /><feGaussianBlur stdDeviation={1.2} /></filter>
      </defs>
      <ellipse cx="260" cy="150" rx="420" ry="190" fill="url(#nevel)" />
      <ellipse cx="760" cy="90" rx="380" ry="150" fill="url(#nevel)" />
      {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(i * 397) % 1200} cy={(i * 211) % 640} r={0.6 + (i % 4) * 0.4} fill="#dbe9ff" opacity={0.25 + (i % 5) * 0.14} />)}
      <circle cx="1085" cy="470" r="400" fill="url(#gloed)" />
      <g clipPath="url(#jup)">
        <rect x="900" y="290" width="400" height="360" fill="#ad6836" />
        <g filter="url(#wolk)" transform="rotate(-14 1085 470)">
          {["#d39a5c", "#a86a43", "#dba768", "#8e5536", "#c88a55", "#e3b577", "#b3714a", "#cf9a63", "#96593a", "#cc8f52"].map((k, i) => <rect key={i} x="850" y={290 + i * 36} width="500" height={20 + (i % 3) * 7} fill={k} />)}
          <ellipse cx="1030" cy="540" rx="30" ry="13" fill="#b4472c" />
        </g>
        <circle cx="1085" cy="470" r="170" fill="url(#schaduw)" />
      </g>
      <circle cx="600" cy="2650" r="1960" fill="#4be0a8" opacity=".12" />
      <circle cx="600" cy="2650" r="1935" fill="#4be0a8" opacity=".12" />
      <circle cx="600" cy="2650" r="1910" fill="url(#ijs)" />
    </svg>
  );
}
