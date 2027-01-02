import { techteken } from "../techtekens.ts";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { tegelplekken } from "../../../motor/src/aanschaf.ts";
import { koopprijs } from "../../../motor/src/biedfase.ts";
import { vlootsnelheid } from "../../../motor/src/deepspace.ts";
import { laagVan, reach, vlootlimiet } from "../../../motor/src/grid.ts";
import type { Vloot, Zicht } from "../../../motor/src/index.ts";
import { HUISTEKORT } from "../../../motor/src/stappen.ts";
import { Tafel } from "../../../motor/src/tafel.ts";
import { isWet } from "../../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../../motor/src/wetten.ts";
import { beeld, eventbeeld, kaartbeeld, tegelbeeld } from "../beelden.ts";
import { Icoon, kanHier, kleur, Merk, useBlad } from "../Deel.tsx";
import { Nogtekoop, fichehand, hemelbeeld, huisfiche, Inhand, isKaart, isOverzicht, muis, Overzicht, Vastgezet, vraaghand, Zweefkaart } from "./Kaart.tsx";
import { zetMaker } from "./stukbeeld.tsx";
import { bordtegels, tijdlijnplek, voorwaarde } from "../Kolonie.tsx";
import { Ruimte, type Gridbeeld } from "../Ruimte.tsx";
import { HUIS, inhoud } from "../spel.ts";
import { doelplek, factienaam, huis, potverwachting, schipkort, tijdlijnnaam, voorbijeEvents, WERKPLAATS } from "../teksten.ts";
import { doelwitten, munten, plekVan, scheepsvorm } from "./doelwitten.ts";
import { klaarstukken } from "./Klaar.tsx";
import { werfhand } from "./Werf.tsx";
import * as P from "./platen.ts";
import { balkplek, bonusplek, BOUWPLEK, factiezones, rondje } from "./zones.ts";
import { factietegel } from "../beelden.ts";
import { bieders, plaatsen } from "../../../motor/src/facties.ts";
import { isWerkplaats } from "../../../motor/src/inhoud.ts";
import schipbestand from "./schip.bin?inline";
import { GRIDBORD, Toneel, VLAK, type Bord, type Gloed, type Plaat, type Stuk } from "./toneel.ts";

const schip = () => Uint8Array.from(atob(schipbestand.split(",")[1]!), (c) => c.charCodeAt(0)).buffer;

interface Ctx {
  toneel: Toneel;
  /** Je zweeft boven een onderdeel: de plaat `til` komt omhoog en `id` verschijnt groot ernaast. */
  wijs(id: string | null, el?: HTMLElement, til?: string | null): void;
  /** Je zweeft boven een kader: sta je even stil, dan zie je alles wat erin ligt. */
  wijsKader(id: string | null, x?: number, y?: number): void;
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
}
/** Hoe lang je stil moet staan voor een heel kader groot wordt, en voor één kaart. */
const KADERTIJD = 450;
const KAARTTIJD = 160;

export function Tafel3D({ scherm, schuif, vloot, kiesVloot, venster }: Tafelstand) {
  const blad = useBlad();
  const { zicht, zetten, antwoord, spel } = blad;
  const drie = blad.drie!;
  const { vast, hand, zweef } = drie;
  const doek = useRef<HTMLCanvasElement>(null);
  const vak = useRef<HTMLDivElement>(null);
  const [toneel, zetToneel] = useState<Toneel | null>(null);
  const [fout, zetFout] = useState(false);
  const [maat, zetMaat] = useState({ b: 1000, h: 600 });
  const [wijst, zetWijst] = useState<{ id: string; r: DOMRect } | null>(null);
  const [kader, zetKader] = useState<string | null>(null);
  const klok = useRef(0);
  const kaderklok = useRef(0);
  const stil = useRef({ ...muis });

  useEffect(() => {
    let t: Toneel;
    try {
      t = new Toneel(doek.current!, schip());
    } catch {
      zetFout(true);
      return;
    }
    const meet = () => {
      t.maat(vak.current!.clientWidth, vak.current!.clientHeight);
      zetMaat({ b: vak.current!.clientWidth, h: vak.current!.clientHeight });
    };
    meet();
    const kijk = new ResizeObserver(meet);
    kijk.observe(vak.current!);
    zetMaker((stuk) => t.plaatje(stuk));
    zetToneel(t);
    return () => {
      kijk.disconnect();
      zetMaker(null);
      t.weg();
      zetToneel(null);
    };
  }, []);
  useEffect(() => {
    toneel?.toonGrid(scherm === 1);
    zetWijst(null);
    zetKader(null);
  }, [toneel, scherm]);

  /* De muis: links pakt en legt neer, rechts haalt weg, het wiel schuift. Dit geldt voor het hele scherm onder de bovenbalk. */
  const viaHand = useRef(false);
  const nu = useRef({ blad, venster, vloot, scherm, schuif, kiesVloot });
  nu.current = { blad, venster, vloot, scherm, schuif, kiesVloot };
  useEffect(() => {
    if (!toneel) return;
    const main = vak.current!.closest<HTMLElement>("main")!;
    const stop = (e: Event) => { e.stopPropagation(); e.preventDefault(); };
    /** Leg neer wat aan de cursor hangt, als daar iets ligt waar het op mag. */
    const leg = (x: number, y: number, doel?: Element): boolean => {
      const h = nu.current.blad.drie!.hand;
      const hier = doel ? [doel] : document.elementsFromPoint(x, y);
      for (const el of hier) {
        const plek = el.closest<HTMLElement>("[data-onderdeel]")?.dataset.onderdeel;
        const doe = plek && h?.opties.get(plek);
        if (doe) return doe(), true;
      }
      return false;
    };
    let sleep: { el: HTMLElement; x: number; y: number; bezig: boolean } | null = null;
    let slik = false;
    const klik = (e: MouseEvent) => {
      const { blad: b } = nu.current;
      const d = b.drie!;
      const op = e.target as Element;
      if (slik) { slik = false; return stop(e); }
      if (e.detail >= 2 && performance.now() - d.laatste.current < 600 && !op.closest(".beurt, .paneel, .strook, .feedbackrij, .achter")) {
        stop(e);
        // De tweede klik bevestigt alleen wat je net deed; een vervolgvraag blijft staan.
        if (b.spel.concept) b.volgende();
        else d.zetVast([]);
        return;
      }
      if (!d.hand?.vast || op.closest("[data-hand], .beurt, .paneel, .strook, .feedbackrij, .achter, .vraag, .balk")) return;
      stop(e);
      leg(e.clientX, e.clientY, e.detail === 0 ? op : undefined);
    };
    const neer = (e: PointerEvent) => {
      muis.x = e.clientX; muis.y = e.clientY;
      const el = (e.target as Element).closest<HTMLElement>("[data-hand]");
      sleep = el && e.button === 0 ? { el, x: e.clientX, y: e.clientY, bezig: false } : null;
    };
    const beweeg = (e: PointerEvent) => {
      muis.x = e.clientX; muis.y = e.clientY;
      if (!sleep || sleep.bezig || Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y) < 8) return;
      sleep.bezig = true;
      if (!nu.current.blad.drie!.hand?.vast) sleep.el.click();
    };
    const los = (e: PointerEvent) => {
      if (!sleep?.bezig) return void (sleep = null);
      sleep = null;
      slik = true;
      window.setTimeout(() => { slik = false; }, 0);
      leg(e.clientX, e.clientY);
    };
    const rechts = (e: MouseEvent) => {
      const { blad: b, venster: v, vloot: gekozen, scherm: s } = nu.current;
      const d = b.drie!;
      if ((e.target as Element).closest("input, textarea")) return;
      e.preventDefault();
      const kaart = (e.target as Element).closest<HTMLElement>("[data-vast]")?.dataset.vast;
      if (kaart) d.zetVast(d.vast.filter((x) => x !== kaart));
      // Wat op het grid moet, leg je terug op zijn plek; pas daarna ga je terug naar de kolonie.
      else if (d.hand?.vast && d.hand.moet) d.pak({ ...d.hand, vast: false });
      else if (d.hand && !(d.hand.moet && s === 1)) {
        d.pak(null);
        if (viaHand.current && s === 1) nu.current.schuif(0);
        viaHand.current = false;
      }
      else if (d.vast.length > 0) d.zetVast([]);
      else if (v) b.open(null);
      else if (gekozen) nu.current.kiesVloot(null);
      else if (s === 1) nu.current.schuif(0);
      d.zetPaneel(null);
      d.zetZweef(null);
    };
    const wiel = (e: WheelEvent) => {
      if ((e.target as Element).closest(".achter, .paneel, .vraag, .nieuws, .kaartpaneel, .uitschuif, .balk, .kolom.links") || nu.current.scherm === 1) return;
      toneel.rolPunten(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY);
    };
    const toets = (e: KeyboardEvent) => {
      if (nu.current.scherm === 1 || (e.target as Element).closest("input, textarea, select")) return;
      const stap = { ArrowDown: 90, ArrowUp: -90, PageDown: 400, PageUp: -400, Home: -5000, End: 5000 }[e.key];
      if (!stap) return;
      e.preventDefault();
      toneel.rolPunten(stap);
    };
    main.addEventListener("click", klik, true);
    main.addEventListener("contextmenu", rechts);
    main.addEventListener("wheel", wiel, { passive: true });
    window.addEventListener("keydown", toets);
    window.addEventListener("pointerdown", neer, true);
    window.addEventListener("pointermove", beweeg);
    window.addEventListener("pointerup", los);
    return () => {
      main.removeEventListener("click", klik, true);
      main.removeEventListener("contextmenu", rechts);
      main.removeEventListener("wheel", wiel);
      window.removeEventListener("keydown", toets);
      window.removeEventListener("pointerdown", neer, true);
      window.removeEventListener("pointermove", beweeg);
      window.removeEventListener("pointerup", los);
    };
  }, [toneel]);

  // Een fiche dat je net kocht, ligt rechts klaar om op een schip in de Dokring te leggen.
  const fiches = zicht.families[spel.kijker]!.fiches;
  const vorige = useRef({ wie: spel.kijker, n: fiches.length });
  useEffect(() => {
    const was = vorige.current;
    vorige.current = { wie: spel.kijker, n: fiches.length };
    if (was.wie !== spel.kijker || fiches.length <= was.n || spel.automaat || zicht.vraag) return;
    const h = fiches.at(-1) && fichehand(blad, fiches.at(-1)!);
    if (h) drie.pak({ ...h, vast: false });
  }, [spel.kijker, fiches.length]);
  // Legde je eerst iets anders neer, dan ligt het gekochte schip daarna weer klaar.
  useEffect(() => {
    if (!drie.wacht || hand || spel.concept || zicht.vraag) return;
    const h = werfhand(blad, drie.wacht);
    if (h) drie.pak(h);
    else { drie.laatWachten(null); drie.zeg("Je aankoop kan nu niet meer. Koop het schip opnieuw."); }
  });
  // Is er maar één schip om te plaatsen, dan ligt het meteen klaar.
  const vraag = spel.bedekt || spel.automaat ? null : zicht.vraag;
  useEffect(() => {
    const schepen = new Set((vraag?.opties ?? []).map((o) => (typeof o === "object" && "schip" in o && "vloot" in o ? o.schip : "")));
    if (schepen.size !== 1 || schepen.has("")) return;
    const k = window.setTimeout(() => drie.pak(vraaghand(blad, [...schepen][0]!)), 0);
    return () => window.clearTimeout(k);
  }, [vraag?.speler, vraag?.soort, vraag?.tekst]);

  // Ging het grid open om iets neer te leggen, dan gaat het bij de volgende stap ook weer vanzelf dicht.
  useEffect(() => {
    if (viaHand.current && scherm === 1) schuif(0);
    viaHand.current = false;
  }, [spel.kijker, vraag?.soort, vraag?.tekst]);

  // Wat groot staat, komt aan de kant waar het onderdeel zelf niet ligt.
  const eerste = vast[0] ?? venster;
  useLayoutEffect(() => {
    const el = eerste ? vak.current!.querySelector(`.vlak[data-onderdeel="${CSS.escape(eerste)}"]`) : null;
    const r = el?.getBoundingClientRect();
    vak.current!.closest<HTMLElement>(".drie")!.dataset.kant = r && r.left + r.width / 2 > window.innerWidth * 0.5 ? "links" : "rechts";
  }, [eerste]);

  const kan = kanHier(zetten);
  const opties = new Map((vraag?.opties ?? []).flatMap((o) => { const p = plekVan(o); return p ? [[p, o] as const] : []; }));
  // Gaat de vraag over tegels onderaan, dan staat hij bovenaan, zodat je ze kunt zien en aanklikken.
  const tegelvraag = (vraag?.soort === "aanschaf") || [...opties.keys()].some((id) => inhoud.tegels.has(id));
  useLayoutEffect(() => { vak.current!.closest<HTMLElement>(".drie")!.dataset.vraag = tegelvraag ? "boven" : "onder"; }, [tegelvraag]);
  // Hangt er iets aan je cursor of zweef je boven een vakje, dan wordt groen waar het heen kan en de rest donkerder.
  const inhand = hand?.vast ? hand.opties : null;
  const doelen = zweef && new Set(zweef.flatMap(doelwitten));
  const licht: Ctx["licht"] = (id) => {
    if (inhand) return inhand.has(id) ? { gloed: "doel", dof: false } : { dof: true };
    if (vast.includes(id)) return { gloed: "gekozen", dof: false };
    if (doelen?.has(id)) return { gloed: "doel", dof: false };
    if (opties.has(id)) return { gloed: "doel", dof: false };
    return { gloed: kan.has(id) ? "kan" : undefined, dof: false };
  };
  const stilhouden = hand?.vast === true;
  const ctx: Ctx | null = toneel && {
    toneel, licht,
    antwoordop: (id) => (opties.has(id) ? () => antwoord(opties.get(id)!) : null),
    wijs: (id, el, til) => {
      window.clearTimeout(klok.current);
      window.clearTimeout(kaderklok.current);
      if (!el) { toneel.til(null); return zetWijst(null); }
      zetKader(null);
      toneel.til(til ?? null);
      if (!id || stilhouden) return zetWijst(null);
      const r = el.getBoundingClientRect();
      klok.current = window.setTimeout(() => zetWijst({ id, r }), KAARTTIJD);
    },
    wijsKader: (id, x = 0, y = 0) => {
      // Alleen een hand die echt beweegt telt: niet een tafel die onder een stille muis in beeld komt.
      if (id && x === stil.current.x && y === stil.current.y) return;
      if (id) stil.current = { x, y };
      window.clearTimeout(kaderklok.current);
      if (!id) return zetKader(null);
      if (kader !== id && !stilhouden) kaderklok.current = window.setTimeout(() => zetKader(id), KADERTIJD);
    },
  };
  const overzicht = venster && isOverzicht(venster) ? venster : null;
  return (
    <div ref={vak} className={`tafel3d ${scherm === 1 ? "op-grid" : ""}`}>
      <canvas ref={doek} aria-hidden />
      {fout && <p className="geen3d">Deze browser kan geen 3D tonen. Zet hardwareversnelling aan, of gebruik het gewone bord.</p>}
      {ctx && (
        <TafelCtx.Provider value={ctx}>
          <div className="vlakken kolonievlakken" inert={scherm !== 0}><Koloniedeel /></div>
          {scherm === 1 && <button className="terugvlak" onClick={() => schuif(0)} aria-label="Terug naar de kolonie" />}
          <div className="vlakken gridvlakken" inert={scherm !== 1} hidden={scherm !== 1}><Ruimte gekozen={vloot} kiesVloot={kiesVloot} Beeld={Griddeel} /></div>
          {scherm === 0 && <Rolbalk />}
          {overzicht && <Overzicht id={overzicht} breed={maat.b} hoog={maat.h} vast />}
          {!overzicht && kader && vast.length === 0 && !venster && <Overzicht id={kader} breed={maat.b} hoog={maat.h} vast={false} />}
          <Vastgezet breed={maat.b} hoog={maat.h} opGrid={scherm === 1} />
          {wijst && !venster && !vast.includes(wijst.id) && (isKaart(wijst.id) && !wijst.id.startsWith("vloot:")
            ? <Zweefkaart key={wijst.id} id={wijst.id} bij={wijst.r} breed={maat.b} hoog={maat.h} om={vak.current!.getBoundingClientRect()} />
            : <Voorbeeld key={wijst.id} id={wijst.id} bij={wijst.r} />)}
          <Inhand toneel={ctx.toneel} opGrid={scherm === 1} naarGrid={(open) => { viaHand.current = open; schuif(open ? 1 : 0); }} />
        </TafelCtx.Provider>
      )}
    </div>
  );
}

/** De dunne koperen balk rechts: waar je bent op de tafel. Hij is er alleen als er iets te schuiven valt. */
function Rolbalk() {
  const { toneel } = useTafel();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const zet = () => {
      const { plek, deel } = toneel.rol;
      const el = ref.current!;
      el.hidden = deel > 0.985;
      const greep = el.firstElementChild as HTMLElement;
      greep.style.height = `${deel * 100}%`;
      greep.style.top = `${plek * (1 - deel) * 100}%`;
    };
    zet();
    return toneel.luister(zet);
  }, [toneel]);
  const naar = (e: React.PointerEvent) => {
    if (!e.buttons) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    const { deel } = toneel.rol;
    toneel.rolNaar(Math.min(1, Math.max(0, ((e.clientY - r.top) / r.height - deel / 2) / (1 - deel))));
  };
  return <div ref={ref} className="rolbalk" aria-hidden onPointerDown={naar} onPointerMove={naar}><i /></div>;
}

/* ---------- het klikvlak over iets op tafel ---------- */

interface Vlakmaat { x: number; z: number; b: number; h: number; y?: number; hoog?: number }
/**
 * Een gewone knop precies over een onderdeel op de 3D-tafel. Zo werken aanwijzen, klikken, het toetsenbord,
 * een schermlezer en de feedbackmodule net als op het platte bord. Schuift de camera, dan schuift de knop mee.
 */
function Vlak({ bord, maat, id, wijst = id, til = null, kader, titel, onClick, children, klasse = "", ...rest }: {
  bord: Bord; maat: Vlakmaat; id: string; wijst?: string | null; til?: string | null; kader?: string; titel: string; onClick(): void; children?: ReactNode; klasse?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "title">) {
  const { toneel, wijs, wijsKader, licht } = useTafel();
  const ref = useRef<HTMLButtonElement>(null);
  const l = licht(id);
  useLayoutEffect(() => {
    const plaats = () => {
      const { x, z, b, h, y = 1, hoog = 0 } = maat;
      const hoeken = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => toneel.scherm(bord, x + (i * b) / 2, j < 0 ? y + hoog : y, z + (j * h) / 2));
      const [xs, ys] = [hoeken.map((p) => p[0]), hoeken.map((p) => p[1])];
      const [links, boven] = [Math.min(...xs), Math.min(...ys)];
      const s = ref.current!.style;
      s.left = `${links}px`;
      s.top = `${boven}px`;
      s.width = `${Math.max(...xs) - links}px`;
      s.height = `${Math.max(...ys) - boven}px`;
      if (hoog === 0) s.clipPath = `polygon(${hoeken.map(([px, py]) => `${(px - links).toFixed(1)}px ${(py - boven).toFixed(1)}px`).join(", ")})`;
    };
    plaats();
    return toneel.luister(plaats);
  }, [toneel, bord, maat.x, maat.z, maat.b, maat.h, maat.y, maat.hoog]);
  return (
    <button
      ref={ref} data-onderdeel={id} data-licht={l.gloed} className={`vlak ${klasse} ${l.dof ? "dof" : ""}`} aria-label={titel}
      onClick={() => {
        wijs(null);
        wijsKader(null);
        if (bord === "kolonie" && !kader) toneel.inBeeld(maat.z, maat.h);
        onClick();
      }}
      onMouseEnter={(e) => !kader && wijs(wijst, e.currentTarget, til)}
      onMouseMove={kader ? (e) => wijsKader(kader, e.clientX, e.clientY) : undefined}
      onMouseLeave={() => (kader ? wijsKader(null) : wijs(null))}
      onFocus={(e) => wijst && !kader && e.currentTarget.matches(":focus-visible") && wijs(wijst, e.currentTarget, til)} onBlur={() => wijs(null)}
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
const EVENT = { b: 88, h: 62.9 };
/** De factietegel is 88 x 63 mm; rechts ernaast liggen de munten van elke familie. */
const FAC = { b: 100.6, h: 72 };
const BOD = { b: 42, h: 72 };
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

/** De bovenste rij van links naar rechts: de stapel, de vijf gebeurtenissen, het vak Voorbij en de pot. */
const GAT = (BREED - RAND * 2 - EVENT.b * 7 - 96) / 7;
const inRij = (i: number) => LINKS + RAND + EVENT.b / 2 + i * (EVENT.b + GAT);

function Koloniedeel() {
  const { spel, zicht, open, zetten } = useBlad();
  const { toneel, licht, antwoordop } = useTafel();
  const tafel = new Tafel(spel.staat, inhoud);
  const platen: Plaat[] = [{ id: "bord", x: 0, z: 0, b: VLAK.b, h: VLAK.h, d: 5, y: -5, rand: "goud", beeld: P.koloniebord(KADERS, beeld("hoofdbord-koepelstad"), VLAK.b, VLAK.h) }];
  const stukken: Stuk[] = [];
  const vlakken: ReactNode[] = [];
  const klik = (id: string) => antwoordop(id) ?? (() => open(id));
  const incentives = Map.groupBy(zicht.incentives, (i) => doelplek(i.doel));
  const leg = (id: string, sleutel: string, beeldje: Plaat["beeld"], maat: { x: number; z: number; b: number; h: number }, titel: string, meer: Partial<Plaat> = {}, binnen?: ReactNode) => {
    platen.push({ id: sleutel, ...maat, beeld: beeldje, ...licht(id), ...meer });
    vlakken.push(<Vlak key={sleutel} bord="kolonie" id={id} til={sleutel} maat={{ ...maat, y: (meer.d ?? 0.9) + (meer.y ?? 0) }} titel={titel} onClick={klik(id)}>{binnen}<Merk plek={id} /></Vlak>);
    incentives.get(id)?.forEach((n, i) => stukken.push({ id: `op:${sleutel}:incentive${n.id}`, ...huisfiche(n.eigenaar), x: maat.x - maat.b / 2 + 6 + i * 9, z: maat.z - maat.h / 2 + 5, y: (meer.d ?? 0.9) + (meer.y ?? 0) }));
  };

  // Kaders: sta je er stil boven, of klik je erop, dan zie je alles wat erin ligt groot.
  const kaderom = (sleutel: string, id: string, naam: string, maat: P.Kader, titel: string) => vlakken.push(<Vlak key={sleutel} bord="kolonie" id={naam} wijst={null} kader={id} maat={maatVan(maat)} titel={titel} onClick={() => open(id)} />);
  kaderom("k-rij", "rij", "SCHERM-tijdlijn", KADERS[0]!, "De hele tijdlijn groot");
  kaderom("k-lijn", "lijn", "SCHERM-ontwikkelingslijn", KADERS[1]!, "Alle ontwikkelingskaarten groot");
  kaderom("k-facties", "facties", "SCHERM-facties", KADERS[2]!, "Alle facties groot");
  LEVELKADER.forEach((k) => kaderom(`k-${k.nummer}`, `infra:${k.nummer}`, "SCHERM-infrastructuur", k, `Alle tegels van level ${k.nummer} groot`));

  // Tijdlijn: links de stapel, daarnaast vijf gebeurtenissen die naar rechts schuiven, naar het vak Voorbij.
  const over = zicht.eventdecks.Gebeurtenissen ?? 0;
  platen.push({ id: "eventstapel", ...EVENT, x: inRij(0), z: R1.midden, d: 1 + Math.min(12, over * 0.35), beeld: P.achterkant("EUROPA", String(over), EVENT.b, EVENT.h) });
  const n = Math.max(5, zicht.tijdlijn.length);
  zicht.tijdlijn.forEach(({ kaart, plaatser }, i) => {
    const naam = tijdlijnnaam(inhoud, kaart);
    const url = isWet(kaart) ? beeld(kaart) : eventbeeld(kaart);
    const maat = { ...EVENT, x: opRij(n - 1 - i, n, EVENT.b, EVENT.b * 5 + GAT * 4, inRij(1) - EVENT.b / 2), z: R1.midden };
    leg(tijdlijnplek(kaart), kaart, url ? P.heel(kaart, url, EVENT.b, EVENT.h) : P.naamkaart(kaart, naam, beeld(kaart), EVENT.b, EVENT.h), maat, naam, { y: i * 0.05, rand: i === 0 ? "goud" : "donker" });
    if (plaatser) stukken.push({ id: `op:${kaart}:plaatser`, ...huisfiche(plaatser), x: maat.x + EVENT.b / 2 - 8, z: maat.z - EVENT.h / 2 + 8, y: 1 + i * 0.05 });
  });
  const voorbij = voorbijeEvents(inhoud, spel.logboek);
  const laatste = voorbij.at(-1);
  const voorbijplek = { ...EVENT, x: inRij(6), z: R1.midden };
  const laatstebeeld = laatste && (isWet(laatste) ? beeld(laatste) : eventbeeld(laatste));
  if (laatste && laatstebeeld) leg(tijdlijnplek(laatste), `voorbij:${laatste}`, P.heel(laatste, laatstebeeld, EVENT.b, EVENT.h), voorbijplek, `Voorbij: ${voorbij.map((k) => tijdlijnnaam(inhoud, k)).join(", ")}`, { dof: true });
  else platen.push({ id: "voorbij-leeg", ...voorbijplek, d: 0.15, beeld: P.leegvak("", EVENT.b, EVENT.h, "#c9805988") });
  if (kanHier(zetten).has("tijdlijn")) vlakken.push(<Vlak key="corp" bord="kolonie" id="tijdlijn" wijst={null} klasse="plus" maat={{ x: inRij(1) - EVENT.b / 2 - 1, z: R1.midden, b: 24, h: 20, y: 4 }} titel="Plaats een Corporatiekaart" onClick={() => open("tijdlijn")}>+</Vlak>);

  // De pot: munten en blokjes liggen er echt.
  const pot = { b: 96, h: EVENT.h, x: LINKS + BREED - RAND - 48, z: R1.midden };
  const tekort = Math.max(0, -potverwachting(inhoud, spel.staat).over);
  leg("pot", "pot", P.potvlak(zicht.pot, zicht.potMaterialen, tekort, tekort >= HUISTEKORT, pot.b, pot.h), pot, `Pot: ${zicht.pot} geld en ${zicht.potMaterialen} materialen${tekort > 0 ? `, verwacht tekort ${tekort}` : ""}`, { d: 1.4 });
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
  platen.push({ id: "stapel", ...KAART, x: opRij(0, 8, KAART.b), z: R2.midden, d: 1 + Math.min(14, zicht.ontwikkelstapel * 0.3), beeld: P.achterkant("EUROPA", String(zicht.ontwikkelstapel), KAART.b, KAART.h) });
  const weg = zicht.aflegstapel.at(-1);
  const wegplek = { ...KAART, x: opRij(7, 8, KAART.b), z: R2.midden };
  if (weg) leg(weg, `weg:${weg}`, kaartbeeld(weg) ? P.heel(weg, kaartbeeld(weg)!, KAART.b, KAART.h) : P.naamkaart(weg, inhoud.ontwikkelingskaarten.get(weg)!.naam, beeld(weg), KAART.b, KAART.h), wegplek, `Vervallen: ${zicht.aflegstapel.map((k) => inhoud.ontwikkelingskaarten.get(k)!.naam).join(", ")}`, { dof: true });
  else platen.push({ id: "weg-leeg", ...wegplek, d: 0.15, beeld: P.leegvak("", KAART.b, KAART.h, "#a9def588") });

  // Facties met de biedingen.
  const volgorde = zicht.beurtvolgorde;
  inhoud.facties.forEach(({ id }, i) => {
    const samen = FAC.b + 2 + BOD.b;
    const links = opRij(i, 5, samen) - samen / 2;
    const maat = { ...FAC, x: links + FAC.b / 2, z: R3.midden };
    const bodvak = { ...BOD, x: links + samen - BOD.b / 2, z: R3.midden };
    leg(id, id, P.heel(id, factietegel(id)!, FAC.b, FAC.h), maat, factienaam(inhoud, id), { d: 2.2, rand: "karton" });
    platen.push({ id: `bod:${id}`, ...bodvak, d: 0.4, ...licht(id), beeld: P.bodvak(volgorde.map((w) => HUIS[w]!), BOD.b, BOD.h) });
    vlakken.push(<Vlak key={`bod:${id}`} bord="kolonie" id={id} til={id} maat={{ ...bodvak, y: 0.4 }} titel={`${factienaam(inhoud, id)}: de munten die open liggen`} onClick={klik(id)} />);
    volgorde.forEach((wie, j) => {
      const [bx, bz] = P.biedplek(j, volgorde.length, BOD.b, BOD.h);
      zicht.families[wie]!.biedingen.filter((b) => b.factie === id).forEach((b, k) => stukken.push({ id: `bod:${id}:${wie}:${k}`, soort: "munt", waarde: b.munt ?? "?", x: bodvak.x - BOD.b / 2 + bx, z: bodvak.z - BOD.h / 2 + bz - k * 1.5, y: 0.4 + k * 1.9, maat: 0.92 }));
    });
    // Liggen de biedingen open, dan staat op de tegel wie er 1e, 2e en 3e is (§7).
    if (zicht.biedingenOpen) plaatsen(bieders(tafel, id)).forEach((wie, j) => {
      const plek = factiezones(id)[`plek:${j + 1}`];
      if (wie && plek && HUIS[wie]) stukken.push({ id: `op:${id}:plek${j}`, ...huisfiche(wie), x: maat.x + (plek.x + plek.b / 2 - 0.5) * FAC.b, z: maat.z + (plek.y + plek.h / 2 - 0.5) * FAC.h, y: 2.2 });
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
      const url = tegelbeeld(id);
      // Dicht door een Brownout of nog niet gebouwd: dezelfde tegel, maar donker.
      const donker = !gebouwd || zicht.brownout.includes(id);
      const prijs = gebouwd ? 0 : tegelprijs(tafel, id);
      leg(id, id, url ? P.heel(id, url, TEGEL.b, TEGEL.h, donker) : P.naamkaart(id, t.naam, undefined, TEGEL.b, TEGEL.h), { ...TEGEL, ...p }, `${t.naam}${gebouwd ? (actief ? "" : ", ondergelopen") : ", nog niet gebouwd"}${zicht.brownout.includes(id) ? ", dicht door een Brownout" : ""}`,
        gebouwd ? { d: 2.2, rand: "karton", onderwater: !actief } : { d: 0.3 },
        gebouwd ? <Nogtekoop id={id} letter={9.5} /> : prijs !== t.aanschafGeld && <span className="nuprijs tegelprijs"><i className="munt">{prijs}</i></span>);
      const hoog = gebouwd ? 2.2 : 0.3;
      // Wie er op bezoek is en welke werkplaats er ligt, als kleine kaart op de tegel.
      const gasten = [...zicht.opBord.filter((q) => q.plek === id).map((q) => q.kaart), ...zicht.werkplaatsen.filter((w) => w.soort === "tinkerwerkplaats" && w.tegel === id).map((w) => WERKPLAATS[w.soort].kaart)];
      gasten.forEach((kaart, k) => {
        const plek = { b: 22, h: 30.8, x: p.x + 2 + k * 15, z: p.z - 7 };
        const af = kaartbeeld(kaart);
        platen.push({ id: `op:${id}:${kaart}`, ...plek, d: 0.8, y: hoog + k * 0.9, ...licht(kaart), beeld: af ? P.heel(kaart, af, plek.b, plek.h) : P.naamkaart(kaart, inhoud.ontwikkelingskaarten.get(kaart)!.naam, beeld(kaart), plek.b, plek.h) });
        vlakken.push(<Vlak key={`g-${id}-${kaart}`} bord="kolonie" id={kaart} til={id} maat={{ ...plek, y: hoog + 1 }} titel={inhoud.ontwikkelingskaarten.get(kaart)!.naam} onClick={klik(kaart)} />);
      });
      // Het fiche van wie de tegel bouwde, en op elk gebruikt onderdeel een pion of fiche.
      const koper = zicht.tegels.find((q) => q.id === id)?.koper;
      if (koper) stukken.push({ id: `op:${id}:koper`, ...huisfiche(koper), x: p.x + (BOUWPLEK.x - 0.5) * TEGEL.b, z: p.z + (BOUWPLEK.y - 0.5) * TEGEL.h, y: hoog });
      for (const deel of ["", ":upgrade", ":engine"] as const) (zicht.bezet[id + deel] ?? []).forEach((wie, k) => {
        const q = rondje(id, deel);
        const plek = { id: `op:${id}:${deel}${k}`, x: p.x + (q.x - 0.5 - k * 0.14) * TEGEL.b, z: p.z + (q.y - 0.5) * TEGEL.h, y: hoog };
        const pion = deel === ":upgrade" || (deel === "" && (t.activering?.P ?? 0) > 0);
        stukken.push(pion ? { ...plek, soort: "pion", kleur: HUIS[wie]!.kleur, maat: 0.95 } : { ...plek, ...huisfiche(wie) });
      });
    });
    const spelers = volgorde.length;
    const over = Math.max(0, tegelplekken(5)[level - 1]! - Math.max(hier.length, tegelplekken(spelers)[level - 1]!));
    for (let i = 0; i < over; i++) platen.push({ id: `over:${level}:${i}`, ...TEGEL, ...tegelplek(level, tegelplekken(5)[level - 1]! - over + i), d: 0.15, beeld: P.leegvak("", TEGEL.b, TEGEL.h, "#7fc4a833") });
  }

  // Personages die op het bord liggen zonder eigen tegel: als kaart in de vrije ruimte naast laag 2.
  zicht.opBord.filter((q) => !inhoud.tegels.has(q.plek)).forEach(({ kaart }, i) => {
    const plek = { b: 31, h: 43.4, x: LINKS + BREED - RAND - 16 - i * 34, z: tegelplek(2, 0).z };
    const url = kaartbeeld(kaart);
    leg(kaart, `los:${kaart}`, url ? P.heel(kaart, url, plek.b, plek.h) : P.naamkaart(kaart, inhoud.ontwikkelingskaarten.get(kaart)!.naam, beeld(kaart), plek.b, plek.h), plek, inhoud.ontwikkelingskaarten.get(kaart)!.naam);
  });

  useLayoutEffect(() => toneel.zet("kolonie", platen, stukken));
  return <>{vlakken}</>;
}

/* ---------- Deep Space ---------- */

const celplek = (vak: number) => ({ x: -144 + (vak % 3) * 97, z: 137 - Math.floor(vak / 3) * 65 });
const ZIJ = 150;
/** De vaste plek onder de Dokring voor alles wat nog op het grid moet komen. */
const KLAARPLEK = { x: -47, z: 200, b: 284.6, h: 46 };

/** Waar de vloten op een vakje staan: naast elkaar, en kleiner als het er veel zijn. */
const vlootplek = (i: number, n: number) => ({ dx: (i - (n - 1) / 2) * Math.min(38, 78 / n) + (n === 1 ? 4 : 0), maat: n > 2 ? 0.7 : n === 2 ? 0.98 : 1.3 });

function Griddeel({ klik, isDoel, kanHier: kanVak, gekozenVak, gekozen, kanVliegen, klikVloot }: Gridbeeld) {
  const blad = useBlad();
  const { zicht, open, spel } = blad;
  const { toneel, licht } = useTafel();
  // Het schip dat je net neerlegde, staat er meteen; Volgende maakt het definitief.
  const neer = spel.concept?.soort === "antwoord" && typeof spel.concept.keuze === "object" && "schip" in spel.concept.keuze && "vloot" in spel.concept.keuze ? spel.concept.keuze : null;
  const nieuw = neer && (zicht.vloten.flatMap((v) => v.schepen).find((s) => s.id === neer.schip) ?? { aanval: Number(neer.schip.split("-")[0]), verdediging: Number(neer.schip.split("-")[1]) });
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
      schepen: v.schepen.slice(0, 3).map((s) => ({ t: scheepsvorm(s.aanval, s.verdediging), ...(s.fiche && { tech: techteken(inhoud.techniek.get(s.fiche)?.tekst) ?? "werk" }) })).concat(neer?.vloot === v.id && nieuw ? [{ t: scheepsvorm(nieuw.aanval, nieuw.verdediging) }] : []),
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
          const op = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.getAttribute("data-onderdeel") ?? "").find((o) => o.startsWith("vak:"));
          toneel.loslaten();
          if (op && isDoel(Number(op.slice(4)))) klik(Number(op.slice(4)));
        }}
        onPointerCancel={() => { sleep.current = null; toneel.loslaten(); }}
      >
        {schade > 0 && <i className="schade" title={`${schade} schade`}>{schade}</i>}
      </Vlak>,
    );
  };

  zicht.grid.forEach(({ kaart, gedraaid, bezetter, ingenomen, werk, gebruikt, gebruiktDoor, balkDoor }, vak) => {
    const p = celplek(vak);
    const id = `vak:${vak}`;
    const hemel = kaart ? inhoud.hemellichamen.get(kaart)! : null;
    const l = licht(id);
    const gloed: Gloed | undefined = gekozenVak === vak || zicht.gevecht?.vak === vak ? "gekozen" : isDoel(vak) ? "doel" : kanVak(vak) ? "kan" : l.gloed;
    const url = kaart && hemelbeeld(kaart);
    if (kaart) platen.push({ id: kaart, ...p, b: 90.6, h: 58.6, d: 1.1, om: gedraaid, gloed, dof: l.dof || (kiest && !gloed && !zicht.vloten.some((v) => v.vak === vak && v.id === gekozen)), beeld: url ? P.heel(kaart, url, 90.6, 58.6) : P.naamkaart(kaart, hemel!.naam, undefined, 90.6, 58.6) });
    else if (gloed) platen.push({ id: `leeg:${vak}`, ...p, b: 90.6, h: 58.6, d: 0.3, gloed, beeld: P.leegvak("", 90.6, 58.6, "#a8bdd888") });
    vlakken.push(<Vlak key={id} bord="grid" id={id} wijst={kaart ? id : null} til={kaart} maat={{ ...p, b: 90.6, h: 58.6, y: 1.1 }} titel={hemel?.naam ?? "Nog niet ontdekt"} onClick={() => klik(vak)}><Merk plek={id} /></Vlak>);
    const fiches = [...(bezetter ? [bezetter] : []), ...ingenomen.filter((f) => f !== bezetter)];
    // Bij een onderste balk of drie bonussen is de hoek linksonder daarvoor nodig; dan ligt dit fiche bovenin.
    fiches.forEach((wie, i) => stukken.push({ id: `fiche:${vak}:${wie}`, ...huisfiche(wie), ...(hemel?.balk || (hemel?.keuzes.length ?? 0) > 2 ? { x: p.x + (i === 0 ? -38 : 47 - i * 9), z: p.z - 23 } : { x: p.x - 36 + i * 9, z: p.z + 20 }), y: 1.1, dof: wie !== bezetter }));
    // Op elke gekozen bonus ligt het huisfiche van wie hem koos.
    const opKaart = (wie: string, naam: string, plek: { x: number; y: number }) => {
      const om = gedraaid ? -1 : 1;
      stukken.push({ id: `fiche:${vak}:${naam}`, ...huisfiche(wie), x: p.x + om * (plek.x - 0.5) * 90.6, z: p.z + om * (plek.y - 0.5) * 58.6, y: 1.1 });
    };
    gebruikt.forEach((i) => gebruiktDoor?.[i] && opKaart(gebruiktDoor[i], `bonus${i}`, bonusplek(i, hemel!.keuzes.length)));
    if (balkDoor) opKaart(balkDoor, "balk", balkplek(kaart!));
    if (werk && bezetter) platen.push({ id: `werk:${vak}`, x: p.x + 36, z: p.z + 20, b: 13, h: 13, d: 3, y: 1.1, rand: "goud", beeld: P.schild(HUIS[bezetter]!.kleur, HUIS[bezetter]!.symbool) });
  });
  // Vloten na de vakjes, zodat hun klikvlak erboven ligt.
  zicht.grid.forEach((_, vak) => {
    const hier = zicht.vloten.filter((v) => v.vak === vak && v.schepen.length > 0);
    const los = neer && nieuw && neer.vloot === "nieuw" && neer.vak === vak;
    const hoeveel = hier.length + (los ? 1 : 0);
    const p = celplek(vak);
    hier.forEach((v, i) => { const { dx, maat } = vlootplek(i, hoeveel); zetVloot(v, p.x + dx, p.z + 3, maat); });
    if (los) { const { dx, maat } = vlootplek(hier.length, hoeveel); stukken.push({ id: "vloot:concept", soort: "vloot", kleur: HUIS[spel.kijker]!.kleur, x: p.x + dx, z: p.z + 3, y: 1.1, maat, gloed: "gekozen", schepen: [{ t: scheepsvorm(nieuw.aanval, nieuw.verdediging) }] }); }
  });

  // Rechts van het grid: de stapels van laag 2 en 3.
  for (const laag of [2, 3] as const) {
    const vakken = zicht.grid.map((_, v) => v).filter((v) => laagVan(v) === laag);
    const z = vakken.reduce((a, v) => a + celplek(v).z, 0) / vakken.length;
    const id = `deck:${laag}`;
    platen.push({ id, x: ZIJ, z, b: 68, h: 44, d: 1 + zicht.laagdecks[laag] * 0.5, beeld: P.achterkant(`Laag ${laag}`, `${zicht.laagdecks[laag]} kaarten`, 68, 44), ...licht(id) });
    vlakken.push(<Vlak key={id} bord="grid" id={id} wijst={null} maat={{ x: ZIJ, z, b: 68, h: 44, y: 1 + zicht.laagdecks[laag] * 0.5 }} titel={`Stapel van laag ${laag}`} onClick={() => open(id)} />);
  }
  // Onder de Dokring: alles wat je nog moet neerleggen.
  const klaar = klaarstukken(blad);
  const kp = KLAARPLEK;
  platen.push({ id: "klaarplek", ...kp, d: 0.4, beeld: P.leegvak("", kp.b, kp.h, "#f6cf7a66") });
  vlakken.push(<Vlak key="klaarplek" bord="grid" id="SCHERM-klaarplek" wijst={null} maat={kp} titel="Hier ligt wat nog op het grid moet" onClick={() => {}} />);
  const ruimte = Math.min(56, (kp.b - 12) / Math.max(1, klaar.length));
  const klaarplek = (i: number) => kp.x - kp.b / 2 + 6 + ruimte * (i + 0.5);
  const klein = Math.min(1, ruimte / 40);
  klaar.forEach(({ sleutel, vorm, titel, hand, weg }, i) => {
    const x = klaarplek(i);
    const maat = (vorm.soort === "techfiche" ? 1.9 : vorm.soort === "vloot" && vorm.schepen.length > 1 ? 1 : 1.35) * klein;
    if (!weg) stukken.push({ id: `klaar:${sleutel}`, ...vorm, x, z: kp.z, y: 1.1, maat, gloed: hand ? "kan" : undefined });
    const d = Math.min(ruimte, 40);
    vlakken.push(
      <Vlak key={`klaar:${sleutel}`} bord="grid" id={`klaar:${sleutel}`} wijst={null} klasse={`klaarstuk ${hand && !weg ? "ligt" : ""}`} maat={{ x, z: kp.z, b: d, h: d, y: 1, hoog: 4 }} data-hand
        titel={weg ? `${titel}. Leg terug` : hand ? `${titel}. Pak het op om het neer te leggen` : `${titel}. Kan nu nergens heen`}
        onClick={() => {
          if (weg) blad.drie!.pak(hand?.moet ? { ...hand, vast: false } : null);
          else if (!hand) blad.drie!.zeg("Dit kan nu nergens heen.");
          else if (hand.klaar) hand.klaar();
          else blad.drie!.pak({ ...hand, vast: true });
        }}
      />,
    );
  });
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
  const v = zicht.vloten.find((x) => `vloot:${x.id}` === id);
  const inhoudje = v && <span className="vb-tekst"><b>{huis(inhoud, v.eigenaar)}</b>{v.schepen.map((s) => <span key={s.id}>{schipkort(s)}{s.schade > 0 && `, ${s.schade} schade`}</span>)}</span>;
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
          <span data-symbool="reach"><Icoon naam="reach" maat={13} />{reach(tafel, id)}</span>
          <span data-symbool="snelheid"><Icoon naam="snelheid" maat={13} />{snelheid(id)}</span>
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
