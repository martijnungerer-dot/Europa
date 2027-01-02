import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { tegelplekken } from "../../../motor/src/aanschaf.ts";
import { koopprijs } from "../../../motor/src/biedfase.ts";
import { vlootsnelheid } from "../../../motor/src/deepspace.ts";
import { laagVan, reach, vlootlimiet } from "../../../motor/src/grid.ts";
import type { Vloot, Zicht } from "../../../motor/src/index.ts";
import { Tafel } from "../../../motor/src/tafel.ts";
import { isWet } from "../../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../../motor/src/wetten.ts";
import { beeld, kaartbeeld, tegelbeeld, zegel } from "../beelden.ts";
import { Icoon, kanHier, kleur, Merk, useBlad } from "../Deel.tsx";
import { bordtegels, Factiegroot, Gebruikt, LosOpBord, SPOORTEKEN, tijdlijnplek, voorwaarde } from "../Kolonie.tsx";
import { Bonussen, Ruimte, type Gridbeeld } from "../Ruimte.tsx";
import { CATEGORIE, FACTIE, HUIS, inhoud, SPOORKLEUR } from "../spel.ts";
import { factienaam, huis, kortPotdeel, plekken, schipkort, tijdlijnnaam, voorbijeEvents } from "../teksten.ts";
import { doelwitten, munten, plekVan, scheepsvorm } from "./doelwitten.ts";
import * as P from "./platen.ts";
import { isWerkplaats } from "../../../motor/src/inhoud.ts";
import schipbestand from "./schip.bin?inline";
import { GRIDBORD, Toneel, VLAK, type Bord, type Gloed, type Plaat, type Stuk } from "./toneel.ts";

const hemelbeelden = import.meta.glob<string>("../../../../ontwerp/digitaal-bord/kaartstijl/hemel/*.jpg", { query: "?inline", import: "default", eager: true });
const hemelbeeld = (id: string): string | undefined => hemelbeelden[`../../../../ontwerp/digitaal-bord/kaartstijl/hemel/${id}.jpg`];
const schip = () => Uint8Array.from(atob(schipbestand.split(",")[1]!), (c) => c.charCodeAt(0)).buffer;
const huisfiche = (id: string) => ({ id, kleur: HUIS[id]!.kleur, symbool: HUIS[id]!.symbool });

interface Ctx {
  toneel: Toneel;
  /** Telt op als alles op een andere plek in beeld staat. */
  beeldnr: number;
  wijs(id: string | null, el?: HTMLElement): void;
  /** Hoe een onderdeel oplicht, en of het donker wordt omdat je met iets anders bezig bent. */
  licht(id: string): { gloed?: Gloed | undefined; dof: boolean };
  /** Een onderdeel dat een geldig antwoord is op de vraag van de motor. */
  antwoordop(id: string): (() => void) | null;
}
const TafelCtx = createContext<Ctx | null>(null);
const useTafel = () => useContext(TafelCtx)!;

export interface Tafelstand {
  scherm: 0 | 1;
  schuif(naar: 0 | 1): void;
  vloot: string | null;
  kiesVloot(id: string | null): void;
  /** Het venster dat openstaat: daar werk je nu mee. */
  venster: string | null;
  kijkhoek: number;
}

export function Tafel3D({ scherm, schuif, vloot, kiesVloot, venster, kijkhoek }: Tafelstand) {
  const { zicht, zetten, antwoord, spel } = useBlad();
  const doek = useRef<HTMLCanvasElement>(null);
  const vak = useRef<HTMLDivElement>(null);
  const [toneel, zetToneel] = useState<Toneel | null>(null);
  const [fout, zetFout] = useState(false);
  const [beeldnr, tel] = useState(0);
  const [wijst, zetWijst] = useState<{ id: string; r: DOMRect } | null>(null);
  const klok = useRef(0);

  useEffect(() => {
    let t: Toneel;
    try {
      t = new Toneel(doek.current!, schip(), () => tel((n) => n + 1));
    } catch {
      zetFout(true);
      return;
    }
    const meet = () => t.maat(vak.current!.clientWidth, vak.current!.clientHeight);
    meet();
    const kijk = new ResizeObserver(meet);
    kijk.observe(vak.current!);
    zetToneel(t);
    return () => {
      kijk.disconnect();
      t.weg();
      zetToneel(null);
    };
  }, []);
  useEffect(() => toneel?.hoek(kijkhoek), [toneel, kijkhoek]);
  useEffect(() => {
    toneel?.toonGrid(scherm === 1);
    zetWijst(null);
  }, [toneel, scherm]);

  // Het venster komt aan de kant waar het onderdeel zelf niet ligt.
  useLayoutEffect(() => {
    const el = venster ? vak.current!.querySelector(`.vlak[data-onderdeel="${CSS.escape(venster)}"]`) : null;
    const r = el?.getBoundingClientRect();
    vak.current!.closest<HTMLElement>(".drie")!.dataset.kant = r && r.left + r.width / 2 > window.innerWidth * 0.6 ? "links" : "rechts";
  }, [venster]);

  const kan = kanHier(zetten);
  const vraag = spel.bedekt || spel.automaat ? null : zicht.vraag;
  const opties = new Map((vraag?.opties ?? []).flatMap((o) => { const p = plekVan(o); return p ? [[p, o] as const] : []; }));
  // Gaat de vraag over tegels onderaan, dan staat hij bovenaan, zodat je ze kunt zien en aanklikken.
  const tegelvraag = (vraag?.soort === "aanschaf") || [...opties.keys()].some((id) => inhoud.tegels.has(id));
  useLayoutEffect(() => { vak.current!.closest<HTMLElement>(".drie")!.dataset.vraag = tegelvraag ? "boven" : "onder"; }, [tegelvraag]);
  // Waar je nu mee werkt: het onderdeel zelf wit, alles waar je het voor kunt gebruiken groen, de rest donkerder.
  const hier = venster ? zetten.filter((z) => !z.reden && z.zet.soort !== "incentive" && plekken(inhoud, z.zet).includes(venster)) : [];
  const doelen = new Set(hier.flatMap((z) => doelwitten(z.zet)));
  const los = venster !== null && ["facties", "infra", "alles", "links", "bezit", "huis"].every((w) => !venster.startsWith(w));
  const licht: Ctx["licht"] = (id) => {
    if (los) return id === venster ? { gloed: "gekozen", dof: false } : doelen.has(id) ? { gloed: "doel", dof: false } : { dof: true };
    if (opties.has(id)) return { gloed: "doel", dof: false };
    return { gloed: kan.has(id) ? "kan" : undefined, dof: false };
  };
  const ctx: Ctx | null = toneel && {
    toneel, beeldnr, licht,
    antwoordop: (id) => (opties.has(id) ? () => antwoord(opties.get(id)!) : null),
    wijs: (id, el) => {
      window.clearTimeout(klok.current);
      if (!id || !el) return zetWijst(null);
      const r = el.getBoundingClientRect();
      klok.current = window.setTimeout(() => zetWijst({ id, r }), 220);
    },
  };
  return (
    <div ref={vak} className={`tafel3d ${scherm === 1 ? "op-grid" : ""}`}>
      <canvas ref={doek} aria-hidden />
      {fout && <p className="geen3d">Deze browser kan geen 3D tonen. Zet hardwareversnelling aan, of gebruik het gewone bord.</p>}
      {ctx && (
        <TafelCtx.Provider value={ctx}>
          <div className="vlakken kolonievlakken" inert={scherm !== 0}><Koloniedeel /></div>
          {scherm === 1 && <button className="terugvlak" onClick={() => schuif(0)} aria-label="Terug naar de kolonie" title="Terug naar de kolonie" />}
          <div className="vlakken gridvlakken" inert={scherm !== 1} hidden={scherm !== 1}><Ruimte gekozen={vloot} kiesVloot={kiesVloot} Beeld={Griddeel} /></div>
          {wijst && !venster && <Voorbeeld key={wijst.id} id={wijst.id} bij={wijst.r} />}
        </TafelCtx.Provider>
      )}
    </div>
  );
}

/* ---------- het klikvlak over iets op tafel ---------- */

interface Vlakmaat { x: number; z: number; b: number; h: number; y?: number; hoog?: number }
/**
 * Een gewone knop precies over een onderdeel op de 3D-tafel. Zo werken aanwijzen, klikken, het toetsenbord,
 * een schermlezer en de feedbackmodule net als op het platte bord.
 */
function Vlak({ bord, maat, id, wijst = id, titel, onClick, children, klasse = "", ...rest }: {
  bord: Bord; maat: Vlakmaat; id: string; wijst?: string | null; titel: string; onClick(): void; children?: ReactNode; klasse?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "title">) {
  const { toneel, beeldnr, wijs, licht } = useTafel();
  const l = licht(id);
  const stijl = useMemo(() => {
    const { x, z, b, h, y = 1, hoog = 0 } = maat;
    const hoeken = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => toneel.scherm(bord, x + (i * b) / 2, j < 0 ? y + hoog : y, z + (j * h) / 2));
    const [xs, ys] = [hoeken.map((p) => p[0]), hoeken.map((p) => p[1])];
    const [l, t] = [Math.min(...xs), Math.min(...ys)];
    return {
      left: l, top: t, width: Math.max(...xs) - l, height: Math.max(...ys) - t,
      ...(hoog === 0 && { clipPath: `polygon(${hoeken.map(([px, py]) => `${(px - l).toFixed(1)}px ${(py - t).toFixed(1)}px`).join(", ")})` }),
    };
    // beeldnr: venstermaat of kijkhoek veranderde.
  }, [toneel, beeldnr, bord, maat.x, maat.z, maat.b, maat.h, maat.y, maat.hoog]);
  return (
    <button
      data-onderdeel={id} data-licht={l.gloed} className={`vlak ${klasse} ${l.dof ? "dof" : ""}`} style={stijl} aria-label={titel}
      onClick={() => { wijs(null); onClick(); }}
      onMouseEnter={(e) => wijst && wijs(wijst, e.currentTarget)} onMouseLeave={() => wijs(null)}
      onFocus={(e) => wijst && e.currentTarget.matches(":focus-visible") && wijs(wijst, e.currentTarget)} onBlur={() => wijs(null)}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------- de kolonie ---------- */

const LINKS = -374;
const BREED = 748;
const RAND = 7;
const BOVEN = -VLAK.h / 2 + 7;
const TEGEL = { b: 74, h: 47.9 };
const KAART = { b: 73, h: 102 };
const EVENT = { b: 103, h: 62.9 };
const VOORBIJ = { b: 88, h: 62.9 };
const FAC = { b: 142, h: 72 };
const rij = (boven: number, h: number) => ({ z: boven, h: h + RAND * 2, midden: boven + RAND + h / 2 });
const R1 = rij(BOVEN, EVENT.h);
const R2 = rij(R1.z + R1.h + 5, KAART.h);
const R3 = rij(R2.z + R2.h + 5, FAC.h);
const R4 = rij(R3.z + R3.h + 6, TEGEL.h);
const R5 = rij(R4.z + R4.h + 4, TEGEL.h);
const R6 = rij(R5.z + R5.h + 4, TEGEL.h);
/** De plek van nummer `i` van `n` als de rij van de linkerlijn tot de rechterlijn loopt. */
const opRij = (i: number, n: number, b: number, breed = BREED - RAND * 2, links = LINKS + RAND) => links + b / 2 + (n > 1 ? (i * (breed - b)) / (n - 1) : 0);
const STAP = (BREED - RAND * 2 - TEGEL.b) / 8;
const tegelplek = (level: number, i: number) => {
  const r = level === 1 ? R4 : level === 2 ? R5 : R6;
  return { x: LINKS + RAND + TEGEL.b / 2 + (i + (level === 4 ? 5 : 0)) * STAP, z: r.midden };
};
const LEVELKADER = ([1, 2, 3, 4] as const).map((level) => {
  const n = tegelplekken(5)[level - 1]!;
  const van = tegelplek(level, 0);
  return { x: van.x - TEGEL.b / 2 - RAND, z: van.z - TEGEL.h / 2 - RAND, b: (n - 1) * STAP + TEGEL.b + RAND * 2, h: TEGEL.h + RAND * 2, kleur: "#8fd0b8", nummer: level };
});
const KADERS: P.Kader[] = [
  { x: LINKS, z: R1.z, b: BREED, h: R1.h, kleur: "#c9964c" },
  { x: LINKS, z: R2.z, b: BREED, h: R2.h, kleur: "#c9964c" },
  { x: LINKS, z: R3.z, b: BREED, h: R3.h, kleur: "#b79ae0" },
  ...LEVELKADER,
];
const maatVan = (k: P.Kader): Vlakmaat => ({ x: k.x + k.b / 2, z: k.z + k.h / 2, b: k.b, h: k.h, y: 0 });

function Koloniedeel() {
  const { spel, zicht, open, zetten } = useBlad();
  const { toneel, licht, antwoordop } = useTafel();
  const tafel = new Tafel(spel.staat, inhoud);
  const platen: Plaat[] = [{ id: "bord", x: 0, z: 0, b: VLAK.b, h: VLAK.h, d: 5, y: -5, rand: "goud", beeld: P.koloniebord(KADERS, beeld("hoofdbord-koepelstad"), VLAK.b, VLAK.h) }];
  const stukken: Stuk[] = [];
  const vlakken: ReactNode[] = [];
  const klik = (id: string) => antwoordop(id) ?? (() => open(id));
  const leg = (id: string, sleutel: string, beeldje: Plaat["beeld"], maat: { x: number; z: number; b: number; h: number }, titel: string, meer: Partial<Plaat> = {}, binnen?: ReactNode) => {
    platen.push({ id: sleutel, ...maat, beeld: beeldje, ...licht(id), ...meer });
    vlakken.push(<Vlak key={sleutel} bord="kolonie" id={id} maat={{ ...maat, y: (meer.d ?? 0.9) + (meer.y ?? 0) }} titel={titel} onClick={klik(id)}>{binnen}<Merk plek={id} /></Vlak>);
  };

  // Kaders: een klik opent alles wat erin ligt, groot en met acties.
  vlakken.push(<Vlak key="k-facties" bord="kolonie" id="SCHERM-facties" wijst={null} maat={maatVan(KADERS[2]!)} titel="Alle facties groot" onClick={() => open("facties")} />);
  LEVELKADER.forEach((k) => vlakken.push(<Vlak key={`k-${k.nummer}`} bord="kolonie" id="SCHERM-infrastructuur" wijst={null} maat={maatVan(k)} titel={`Alle tegels van level ${k.nummer} groot`} onClick={() => open(`infra:${k.nummer}`)} />));

  // Tijdlijn: alles schuift naar rechts, naar het vak Voorbij.
  const n = Math.max(5, zicht.tijdlijn.length);
  zicht.tijdlijn.forEach(({ kaart, plaatser }, i) => {
    const wet = isWet(kaart);
    const naam = tijdlijnnaam(inhoud, kaart);
    const e = wet ? null : inhoud.events.get(kaart)!;
    const maat = { ...EVENT, x: opRij(n - 1 - i, n, EVENT.b, 534), z: R1.midden };
    const plaatje = P.gebeurtenis(kaart, naam, wet ? "De tafel stemt over deze wet." : e!.effecttekst || "Geen extra effect.", e ? kortPotdeel(e.waarde) : "", beeld(kaart), EVENT.b, EVENT.h, i === 0, wet, plaatser ? HUIS[plaatser]!.kleur : null);
    leg(tijdlijnplek(kaart), kaart, plaatje, maat, naam, { y: i * 0.05 });
  });
  const voorbij = voorbijeEvents(inhoud, spel.logboek);
  const laatste = voorbij.at(-1);
  const voorbijplek = { ...VOORBIJ, x: LINKS + RAND + 541 + VOORBIJ.b / 2, z: R1.midden };
  if (laatste) leg(tijdlijnplek(laatste), `voorbij:${laatste}`, P.naamkaart(`v-${voorbij.length}-${laatste}`, `Voorbij (${voorbij.length}): ${tijdlijnnaam(inhoud, laatste)}`, beeld(laatste), VOORBIJ.b, VOORBIJ.h), voorbijplek, `Voorbij: ${voorbij.map((k) => tijdlijnnaam(inhoud, k)).join(", ")}`, { dof: true });
  else platen.push({ id: "voorbij-leeg", ...voorbijplek, d: 0.15, beeld: P.leegvak("Voorbij", VOORBIJ.b, VOORBIJ.h, "#c9805988") });
  if (kanHier(zetten).has("tijdlijn")) vlakken.push(<Vlak key="corp" bord="kolonie" id="tijdlijn" wijst={null} klasse="plus" maat={{ x: LINKS + RAND + 14, z: R1.z + 12, b: 24, h: 20, y: 4 }} titel="Plaats een Corporatiekaart" onClick={() => open("tijdlijn")}>+</Vlak>);

  // De pot: munten en blokjes liggen er echt.
  const pot = { b: 98, h: EVENT.h, x: LINKS + BREED - RAND - 49, z: R1.midden };
  leg("pot", "pot", P.potvlak(zicht.pot, zicht.potMaterialen, pot.b, pot.h), pot, `Pot: ${zicht.pot} geld en ${zicht.potMaterialen} materialen`, { d: 1.4 });
  munten(zicht.pot, 9).forEach((w, i) => stukken.push({ id: `pot${i}`, soort: "munt", waarde: w, x: pot.x - 32 + Math.floor(i / 3) * 17, z: pot.z - 4 - (i % 3) * 1.2, y: 1.4 + (i % 3) * 1.9 }));
  for (let i = 0; i < Math.min(8, zicht.potMaterialen); i++) stukken.push({ id: `mat${i}`, soort: "blok", x: pot.x - 36 + (i % 4) * 11, z: pot.z + 20, y: 1.4 + (i > 3 ? 8 : 0), maat: 0.95 });

  // De lijn met ontwikkelingskaarten, de stapel en het vak Vervallen.
  zicht.lijn.forEach((id, i) => {
    const kaart = inhoud.ontwikkelingskaarten.get(id)!;
    const { prijs } = koopprijs(tafel, spel.kijker, id);
    const af = kaartbeeld(id);
    leg(id, id, af ? P.heel(id, af, KAART.b, KAART.h) : P.naamkaart(id, kaart.naam, beeld(id), KAART.b, KAART.h), { ...KAART, x: opRij(i + 1, 8, KAART.b), z: R2.midden },
      `${kaart.naam}, ${prijs} geld, ${voorwaarde(kaart.voorwaarde)}`, {}, prijs !== kaart.prijs && <span className="nuprijs" title={`Nu ${prijs} geld in plaats van ${kaart.prijs}`}><i className="munt">{prijs}</i></span>);
  });
  platen.push({ id: "stapel", ...KAART, x: opRij(0, 8, KAART.b), z: R2.midden, d: 1 + Math.min(14, zicht.ontwikkelstapel * 0.3), beeld: P.achterkant("EUROPA", `nog ${zicht.ontwikkelstapel}`, KAART.b, KAART.h) });
  const weg = zicht.aflegstapel.at(-1);
  const wegplek = { ...KAART, x: opRij(7, 8, KAART.b), z: R2.midden };
  if (weg) leg(weg, `weg:${weg}`, kaartbeeld(weg) ? P.heel(weg, kaartbeeld(weg)!, KAART.b, KAART.h) : P.naamkaart(weg, inhoud.ontwikkelingskaarten.get(weg)!.naam, beeld(weg), KAART.b, KAART.h), wegplek, `Vervallen: ${zicht.aflegstapel.map((k) => inhoud.ontwikkelingskaarten.get(k)!.naam).join(", ")}`, { dof: true });
  else platen.push({ id: "weg-leeg", ...wegplek, d: 0.15, beeld: P.leegvak("Vervallen", KAART.b, KAART.h, "#a9def588") });

  // Facties met de biedingen.
  const volgorde = zicht.beurtvolgorde;
  inhoud.facties.forEach(({ id }, i) => {
    const maat = { ...FAC, x: opRij(i, 5, FAC.b), z: R3.midden };
    leg(id, id, P.factie(id, factienaam(inhoud, id).replace(/^(De|Het) /, ""), FACTIE[id]!.kleur, beeld(id), zegel(SPOORTEKEN[FACTIE[id]!.spoor]!), volgorde.map((w) => HUIS[w]!.kleur), FAC.b, FAC.h), maat, factienaam(inhoud, id), { d: 2.2, rand: "karton" });
    volgorde.forEach((wie, j) => {
      const [bx, bz] = P.biedplek(j, volgorde.length, FAC.b, FAC.h);
      zicht.families[wie]!.biedingen.filter((b) => b.factie === id).forEach((b, k) => stukken.push({ id: `bod:${id}:${wie}:${k}`, soort: "munt", waarde: b.munt, x: maat.x - FAC.b / 2 + bx, z: maat.z - FAC.h / 2 + bz - k * 1.5, y: 2.2 + k * 1.9, maat: 0.92 }));
    });
  });

  // Infrastructuur: kartonnen tegels, lege plekken als uitsparing.
  const tegels = bordtegels(zicht, tafel);
  for (const level of [1, 2, 3, 4]) {
    const hier = tegels.filter((t) => tafel.tegel(t.id).level === level && !isWerkplaats(t.id));
    // Werkplaatsen nemen geen plek in: die liggen in de vrije ruimte naast laag 2.
    [...hier, ...(level === 1 ? tegels.filter((t) => isWerkplaats(t.id)) : [])].forEach(({ id, actief, gebouwd }, i) => {
      const t = inhoud.tegels.get(id)!;
      const p = i < hier.length ? tegelplek(level, i) : tegelplek(2, tegelplekken(5)[1]! + i - hier.length);
      const gast = zicht.opBord.find((q) => q.plek === id);
      const regels = [
        ...(gast ? [inhoud.ontwikkelingskaarten.get(gast.kaart)!.naam] : []),
        ...(zicht.werkplaatsen.some((w) => w.soort === "tinkerwerkplaats" && w.tegel === id) ? ["Tinkerwerkplaats"] : []),
        ...(level !== t.level ? [`was level ${t.level}`] : []),
        ...(zicht.brownout.includes(id) ? ["Brownout"] : []),
        ...(gebouwd && !actief ? ["ondergelopen"] : []),
      ];
      leg(id, id, P.tegel({ id, naam: t.naam, url: beeld(id), gebouwd, geld: gebouwd ? 0 : tegelprijs(tafel, id), materialen: gebouwd ? 0 : t.aanschafMaterialen, regels }, zegel("materiaal"), TEGEL.b, TEGEL.h), { ...TEGEL, ...p }, `${t.naam}${gebouwd ? (actief ? "" : ", ondergelopen") : ", nog niet gebouwd"}`,
        gebouwd ? { d: 2.2, rand: "karton", onderwater: !actief } : { d: 0.3 });
      ["", ":upgrade", ":engine"].flatMap((deel) => (zicht.bezet[id + deel] ?? []).map((wie) => ({ deel, wie }))).forEach(({ deel, wie }, k) =>
        stukken.push({ id: `op:${id}${deel}:${k}`, soort: "familiefiche", huis: huisfiche(wie), x: p.x - TEGEL.b / 2 + 11 + k * 15, z: p.z + TEGEL.h / 2 - 10, y: 2.2 }));
    });
    const spelers = volgorde.length;
    const over = Math.max(0, tegelplekken(5)[level - 1]! - Math.max(hier.length, tegelplekken(spelers)[level - 1]!));
    for (let i = 0; i < over; i++) platen.push({ id: `over:${level}:${i}`, ...TEGEL, ...tegelplek(level, tegelplekken(5)[level - 1]! - over + i), d: 0.15, beeld: P.leegvak(`bij ${5 - over + i + 1} spelers`, TEGEL.b, TEGEL.h, "#7fc4a833") });
  }

  useLayoutEffect(() => toneel.zet("kolonie", platen, stukken));
  return <>{vlakken}<div className="losopbord"><LosOpBord /></div></>;
}

/* ---------- Deep Space ---------- */

const celplek = (vak: number) => ({ x: -144 + (vak % 3) * 97, z: 163 - Math.floor(vak / 3) * 65 });
const ZIJ = 150;

/** Waar de vloten op een vakje staan: naast elkaar, en kleiner als het er veel zijn. */
const vlootplek = (i: number, n: number) => ({ dx: (i - (n - 1) / 2) * Math.min(38, 78 / n) + (n === 1 ? 4 : 0), maat: n > 2 ? 0.7 : n === 2 ? 0.98 : 1.3 });

function Griddeel({ klik, isDoel, kanHier: kanVak, gekozenVak, gekozen, kanVliegen, klikVloot, naarBasis }: Gridbeeld) {
  const { zicht, open } = useBlad();
  const { toneel, licht } = useTafel();
  const sleep = useRef<{ id: string; x: number; y: number; bezig: boolean } | null>(null);
  const platen: Plaat[] = [{ id: "bord", x: 0, z: 0, b: GRIDBORD.b, h: GRIDBORD.h, d: 5, y: -5, rand: "goud", beeld: P.gridbord(zicht.grid.map((_, v) => { const { x, z } = celplek(v); return [x, z]; }), beeld("grid-europa-jupiter"), GRIDBORD.b, GRIDBORD.h) }];
  const stukken: Stuk[] = [];
  const vlakken: ReactNode[] = [];
  const kiest = gekozen !== null || zicht.grid.some((_, v) => isDoel(v));

  const zetVloot = (v: Vloot, x: number, z: number, maat: number) => {
    const eigen = kanVliegen(v);
    const l = licht(`vloot:${v.id}`);
    const gloed: Gloed | undefined = gekozen === v.id ? "gekozen" : l.gloed ?? (eigen ? "kan" : undefined);
    stukken.push({
      id: `vloot:${v.id}`, soort: "vloot", kleur: v.eigenaar ? HUIS[v.eigenaar]!.kleur : "#23262c", x, z, y: 1.1, maat, gloed,
      schepen: v.schepen.slice(0, 3).map((s) => ({ t: scheepsvorm(s.aanval, s.verdediging), ...(s.fiche && { tech: inhoud.techniek.get(s.fiche)?.level ?? 1 }) })),
    });
    const schade = v.schepen.reduce((a, s) => a + s.schade, 0);
    const d = (v.schepen.length > 1 ? 36 : 22) * maat;
    const naar = (e: React.PointerEvent) => {
      const r = e.currentTarget.closest(".tafel3d")!.getBoundingClientRect();
      toneel.sleep(v.id, e.clientX - r.left, e.clientY - r.top);
    };
    vlakken.push(
      <Vlak
        key={`v:${v.id}`} bord="grid" id={`vloot:${v.id}`} klasse={`schepen ${eigen ? "grijp" : ""}`} maat={{ x, z, b: d, h: d * 0.7, y: 1, hoog: (v.schepen.length > 1 ? 22 : 13) * maat }}
        titel={`${huis(inhoud, v.eigenaar)}: ${v.schepen.map(schipkort).join(", ")}${eigen ? ". Sleep naar een oplichtend vakje, of klik" : ""}`}
        onClick={() => { if (sleep.current?.bezig) sleep.current = null; else klikVloot(v); }}
        onPointerDown={(e) => { sleep.current = eigen && e.button === 0 ? { id: v.id, x: e.clientX, y: e.clientY, bezig: false } : null; if (eigen) e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          const s = sleep.current;
          if (!s || s.id !== v.id || !e.buttons) return;
          if (!s.bezig && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return;
          if (!s.bezig && gekozen !== v.id) klikVloot(v);
          s.bezig = true;
          naar(e);
        }}
        onPointerUp={(e) => {
          if (!sleep.current?.bezig) return;
          const op = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.getAttribute("data-onderdeel") ?? "").find((o) => o.startsWith("vak:") || o === "SCHERM-basis");
          toneel.loslaten();
          if (op === "SCHERM-basis") naarBasis?.();
          else if (op && isDoel(Number(op.slice(4)))) klik(Number(op.slice(4)));
        }}
        onPointerCancel={() => { sleep.current = null; toneel.loslaten(); }}
      >
        {schade > 0 && <i className="schade" title={`${schade} schade`}>{schade}</i>}
      </Vlak>,
    );
  };

  zicht.grid.forEach(({ kaart, gedraaid, bezetter, ingenomen, werk }, vak) => {
    const p = celplek(vak);
    const id = `vak:${vak}`;
    const hemel = kaart ? inhoud.hemellichamen.get(kaart)! : null;
    const l = licht(id);
    const gloed: Gloed | undefined = gekozenVak === vak || zicht.gevecht?.vak === vak ? "gekozen" : isDoel(vak) ? "doel" : kanVak(vak) ? "kan" : l.gloed;
    const url = kaart && hemelbeeld(kaart);
    if (kaart) platen.push({ id: kaart, ...p, b: 90.6, h: 58.6, d: 1.1, om: gedraaid, gloed, dof: l.dof || (kiest && !gloed && !zicht.vloten.some((v) => v.vak === vak && v.id === gekozen)), beeld: url ? P.heel(kaart, url, 90.6, 58.6) : P.naamkaart(kaart, hemel!.naam, undefined, 90.6, 58.6) });
    else if (gloed) platen.push({ id: `leeg:${vak}`, ...p, b: 90.6, h: 58.6, d: 0.3, gloed, beeld: P.leegvak("", 90.6, 58.6, "#a8bdd888") });
    vlakken.push(<Vlak key={id} bord="grid" id={id} wijst={kaart ? id : null} maat={{ ...p, b: 90.6, h: 58.6, y: 1.1 }} titel={hemel?.naam ?? "Nog niet ontdekt"} onClick={() => klik(vak)}><Merk plek={id} /></Vlak>);
    const fiches = [...(bezetter ? [bezetter] : []), ...ingenomen.filter((f) => f !== bezetter)];
    fiches.forEach((wie, i) => stukken.push({ id: `fiche:${vak}:${wie}`, soort: "familiefiche", huis: huisfiche(wie), x: p.x - 36 + i * 9, z: p.z + 20, y: 1.1, maat: i === 0 && bezetter ? 1.05 : 0.6 }));
    if (werk && bezetter) platen.push({ id: `werk:${vak}`, x: p.x + 36, z: p.z + 20, b: 13, h: 13, d: 3, y: 1.1, rand: "goud", beeld: P.schild(HUIS[bezetter]!.kleur, HUIS[bezetter]!.symbool) });
  });
  // Vloten na de vakjes, zodat hun klikvlak erboven ligt.
  zicht.grid.forEach((_, vak) => {
    const hier = zicht.vloten.filter((v) => v.vak === vak && v.schepen.length > 0);
    hier.forEach((v, i) => { const { dx, maat } = vlootplek(i, hier.length); const p = celplek(vak); zetVloot(v, p.x + dx, p.z + 3, maat); });
  });

  // Rechts van het grid: de stapels van laag 2 en 3, en de basis naast de Dokring.
  for (const laag of [2, 3] as const) {
    const vakken = zicht.grid.map((_, v) => v).filter((v) => laagVan(v) === laag);
    const z = vakken.reduce((a, v) => a + celplek(v).z, 0) / vakken.length;
    const id = `deck:${laag}`;
    platen.push({ id, x: ZIJ, z, b: 68, h: 44, d: 1 + zicht.laagdecks[laag] * 0.5, beeld: P.achterkant(`Laag ${laag}`, `${zicht.laagdecks[laag]} kaarten`, 68, 44), ...licht(id) });
    vlakken.push(<Vlak key={id} bord="grid" id={id} wijst={null} maat={{ x: ZIJ, z, b: 68, h: 44, y: 1 + zicht.laagdecks[laag] * 0.5 }} titel={`Stapel van laag ${laag}`} onClick={() => open(id)} />);
  }
  const basis = zicht.vloten.filter((v) => v.vak === null && v.schepen.length > 0);
  const bp = { x: ZIJ, z: 163, b: 76, h: 58.6 };
  if (basis.length > 0 || naarBasis) {
    platen.push({ id: "basis", ...bp, d: 0.4, beeld: P.leegvak(basis.length > 0 ? "" : "Basis", bp.b, bp.h, "#f6cf7a99"), gloed: naarBasis ? "doel" : undefined });
    vlakken.push(<Vlak key="basis" bord="grid" id="SCHERM-basis" wijst={null} maat={bp} titel="De basis" onClick={() => naarBasis?.()} />);
    basis.forEach((v, i) => { const { dx, maat } = vlootplek(i, basis.length); zetVloot(v, bp.x + dx * 0.8, bp.z, maat * 0.85); });
  }
  useLayoutEffect(() => toneel.zet("grid", platen, stukken));
  return <>{vlakken}</>;
}

/* ---------- aanwijzen: één ding groot, naast waar het ligt ---------- */

function Voorbeeld({ id, bij }: { id: string; bij: DOMRect }) {
  const { zicht } = useBlad();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const om = el.parentElement!.getBoundingClientRect();
    const rechts = bij.right + 14 + el.offsetWidth < om.right;
    el.style.left = `${Math.max(8, rechts ? bij.right + 14 - om.left : bij.left - 14 - el.offsetWidth - om.left)}px`;
    el.style.top = `${Math.max(8, Math.min(bij.top + bij.height / 2 - el.offsetHeight / 2 - om.top, om.height - el.offsetHeight - 8))}px`;
    el.style.visibility = "visible";
  });
  const inhoudje = (() => {
    if (kaartbeeld(id)) return <img className="vb-kaart" src={kaartbeeld(id)} alt="" />;
    if (inhoud.tegels.has(id)) return <span className="vb-tegel">{tegelbeeld(id) ? <img src={tegelbeeld(id)} alt="" /> : <b>{inhoud.tegels.get(id)!.naam}</b>}<Gebruikt id={id} groot /></span>;
    if (FACTIE[id]) return <Factiegroot id={id} />;
    const [soort, wat] = id.split(":") as [string, string];
    if (soort === "event" || soort === "wet") {
      const e = inhoud.events.get(wat);
      return <span className="vb-tekst">{beeld(wat) && <img src={beeld(wat)} alt="" />}<b>{tijdlijnnaam(inhoud, wat)}</b><span>{e ? e.effecttekst || "Geen extra effect." : "De tafel stemt over deze wet."}</span>{e && <small>Naar de pot: {kortPotdeel(e.waarde)}</small>}</span>;
    }
    if (soort === "vak") {
      const { kaart, bezetter, gebruikt } = zicht.grid[Number(wat)]!;
      if (!kaart) return null;
      const hemel = inhoud.hemellichamen.get(kaart)!;
      return <span className="vb-tekst breed">{hemelbeeld(kaart) ? <img src={hemelbeeld(kaart)} alt="" /> : <b>{hemel.naam}</b>}{hemel.keuzes.length > 0 && <span>Kies 1 bonus bij aankomst: <Bonussen hemel={hemel} gebruikt={gebruikt} /></span>}{bezetter && <small>Bezet door {huis(inhoud, bezetter)}</small>}</span>;
    }
    if (soort === "vloot") {
      const v = zicht.vloten.find((x) => x.id === wat);
      return v ? <span className="vb-tekst"><b>{huis(inhoud, v.eigenaar)}</b>{v.schepen.map((s) => <span key={s.id}>{schipkort(s)}{s.schade > 0 && `, ${s.schade} schade`}</span>)}</span> : null;
    }
    const gast = inhoud.ontwikkelingskaarten.get(id);
    return gast ? <span className="vb-tekst" style={kleur(SPOORKLEUR[CATEGORIE[gast.categorie]!.tint])}><b>{gast.naam}</b><span>{gast.effecttekst}</span></span> : null;
  })();
  return inhoudje && <div ref={ref} className="voorbeeld">{inhoudje}</div>;
}

/* ---------- de huizen rechts bij het grid ---------- */

/** Of een tekst over vloten, schepen of het grid gaat. */
const OPGRID = /vloot|vloten|schip|schepen|snelheid|reach|gevecht|aanval|hyperlane|hemellichaam|dokring|deep space|drone/i;

/** De gespiegelde huistabjes (besluit 30-12-2026): op het tabje Reach en snelheid, op het blad de upgrades en wat verder op het grid werkt. */
export function Gridhuizen() {
  const { zicht, spel, open } = useBlad();
  const [wie, wijs] = useState<string | null>(null);
  const tafel = new Tafel(spel.staat, inhoud);
  const ik = zicht.beurtvolgorde.indexOf(spel.kijker);
  const volgorde = [...zicht.beurtvolgorde.slice(ik + 1), ...zicht.beurtvolgorde.slice(0, ik + 1)];
  const snelheid = (id: string) => vlootsnelheid(tafel, { eigenaar: id, schepen: [] } as unknown as Vloot);
  return (
    <div className="gridhuizen" onMouseLeave={() => wijs(null)}>
      {volgorde.map((id) => (
        <button key={id} data-onderdeel={`familie:${id}`} className={`gridhuis kader ${id === spel.kijker ? "eigen" : ""} ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(HUIS[id]!.kleur)} aria-label={`${huis(inhoud, id)}: Reach ${reach(tafel, id)}, snelheid ${snelheid(id)}`} onMouseEnter={() => wijs(id)} onFocus={() => wijs(id)} onClick={() => open(`familie:${id}`)}>
          <i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={15} /></i>
          <span title="Reach"><Icoon naam="kompas" maat={13} />{reach(tafel, id)}</span>
          <span title="Snelheid"><Icoon naam="komeet" maat={13} />{snelheid(id)}</span>
        </button>
      ))}
      {wie && <Gridblad id={wie} zicht={zicht} reikt={reach(tafel, wie)} snel={snelheid(wie)} limiet={vlootlimiet(tafel, wie)} />}
    </div>
  );
}

function Gridblad({ id, zicht, reikt, snel, limiet }: { id: string; zicht: Zicht; reikt: number; snel: number; limiet: number }) {
  const f = zicht.families[id]!;
  const upgrades = f.techniek.map((t) => inhoud.techniek.get(t)!.tekst).filter((t) => OPGRID.test(t));
  const kaarten = [...f.kaarten, ...f.bezoek.map((b) => b.kaart)].map((k) => ({ k, tekst: inhoud.ontwikkelingskaarten.get(k)!.effecttekst, op: f.getapt.includes(k) })).filter((x) => OPGRID.test(x.tekst));
  return (
    <div className="gridblad" style={kleur(HUIS[id]!.kleur)}>
      <b>{huis(inhoud, id)}</b>
      <p>Reach {reikt} · snelheid {snel} · vloten {zicht.vloten.filter((v) => v.eigenaar === id).length} van {limiet}</p>
      {upgrades.length > 0 && <><h4>Upgrades</h4>{upgrades.map((t, i) => <p key={i}>{t}</p>)}</>}
      {kaarten.length > 0 && <><h4>Werkt op het grid</h4>{kaarten.map(({ k, tekst, op }) => <p key={k} className={op ? "op" : ""}>{tekst}{op && " (gebruikt)"}</p>)}</>}
      {upgrades.length + kaarten.length === 0 && <p className="zacht">Nog geen upgrades.</p>}
    </div>
  );
}
