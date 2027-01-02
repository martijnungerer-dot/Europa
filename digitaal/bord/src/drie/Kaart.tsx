import { klaarstukken } from "./Klaar.tsx";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { MogelijkeZet, Zet } from "../../../motor/src/index.ts";
import { isWerkplaats } from "../../../motor/src/inhoud.ts";
import { bieders, plaatsen } from "../../../motor/src/facties.ts";
import { Tafel } from "../../../motor/src/tafel.ts";
import { isWet } from "../../../motor/src/wetkaarten.ts";
import { beeld, eventbeeld, factietegel, kaartbeeld, tegelbeeld } from "../beelden.ts";
import { Icoon, useBlad, type Hand, type Tafelblad } from "../Deel.tsx";
import { bordtegels } from "../Kolonie.tsx";
import { Missiekaart } from "../Linkerstrook.tsx";
import { FACTIE, HUIS, inhoud } from "../spel.ts";
import { doelplek, factienaam, huis, kaartactie, invloedskaartnaam, keuzetekst, openIncentive, plekken, zettekst } from "../teksten.ts";
import { Acties, Incentives } from "../Venster.tsx";
import { scheepsvorm } from "./doelwitten.ts";
import { deelmaat, Huisdeel, isDeel } from "./Huisdeel.tsx";
import { Stukplaatje, useStukbeeld } from "./stukbeeld.tsx";
import type { Soort, Toneel } from "./toneel.ts";
import { betekenis, symboolOp, type Plek } from "../symbolen.ts";
import { werfstap } from "./Werf.tsx";
import { techteken } from "../techtekens.ts";
import { balkplek, bonusplek, BOUWPLEK, factiezones, missiezone, rondje, techdelen, zonesVan, type Zone } from "./zones.ts";

const hemelbeelden = import.meta.glob<string>("../../../../ontwerp/digitaal-bord/kaartstijl/hemel/*.jpg", { query: "?inline", import: "default", eager: true });
export const hemelbeeld = (id: string): string | undefined => hemelbeelden[`../../../../ontwerp/digitaal-bord/kaartstijl/hemel/${id}.jpg`];
const invloedbeelden = import.meta.glob<string>("../../../../ontwerp/digitaal-bord/kaartstijl/invloed/IK-*.jpg", { query: "?inline", import: "default", eager: true });
const invloedbeeld = (id: string): string | undefined => invloedbeelden[`../../../../ontwerp/digitaal-bord/kaartstijl/invloed/${id}.jpg`];
export const huisfiche = (id: string): Soort => ({ soort: "familiefiche", huis: { id, kleur: HUIS[id]!.kleur, symbool: HUIS[id]!.symbool } });

/** Alles wat als kaart of tegel bestaat, zet je groot vast. Ook een vloot of een deel van een familiebord. De rest (de pot, een heel familiebord) houdt zijn venster. */
export const isKaart = (id: string): boolean =>
  inhoud.ontwikkelingskaarten.has(id) || inhoud.tegels.has(id) || inhoud.invloedskaarten.has(id) || id in FACTIE || id === "missie" || /^(event|wet|vak):/.test(id) || isDeel(id);
export const isOverzicht = (id: string): boolean => /^(facties|infra|lijn|rij)(:|$)/.test(id);

/** Breedte gedeeld door hoogte. */
const verhouding = (id: string): number =>
  id.startsWith("OK-") ? 1480 / 2072 : inhoud.tegels.has(id) ? 920 / 596 : id in FACTIE ? 88 / 63 : inhoud.invloedskaarten.has(id) ? 680 / 1051 : id.startsWith("vak:") ? 920 / 595 : 940 / 671;

/** Het beeld van een kaart, precies zoals hij is goedgekeurd. */
function beeldVan(id: string, blad: Tafelblad): string | undefined {
  if (id.startsWith("vak:")) { const k = blad.zicht.grid[Number(id.slice(4))]!.kaart; return k ? hemelbeeld(k) : undefined; }
  if (id.startsWith("event:")) return eventbeeld(id.slice(6));
  if (id.startsWith("wet:")) return beeld(id.slice(4));
  return factietegel(id) ?? kaartbeeld(id) ?? tegelbeeld(id) ?? invloedbeeld(id);
}
/** Waar dit beeld staat in kaartstijl/, zoals symbolen.json het noemt. */
export function beeldnaam(id: string, blad: Tafelblad): string | undefined {
  const [soort, wat] = id.split(":") as [string, string];
  if (soort === "vak") return `hemel/${blad.zicht.grid[Number(wat)]!.kaart}`;
  if (soort === "event") return `gebeurtenissen/${wat}`;
  if (soort === "wet") return `wetten/${wat}`;
  const map = id in FACTIE ? "factietegels" : inhoud.tegels.has(id) ? "tegels" : inhoud.invloedskaarten.has(id) ? "invloed" : inhoud.ontwikkelingskaarten.has(id) ? "heel" : null;
  return map ? `${map}/${id}` : undefined;
}
const naamVan = (id: string, blad: Tafelblad): string => {
  const [soort, wat] = id.split(":") as [string, string];
  const hemel = soort === "vak" ? blad.zicht.grid[Number(wat)]!.kaart : null;
  return inhoud.ontwikkelingskaarten.get(id)?.naam ?? inhoud.tegels.get(id)?.naam ?? (inhoud.invloedskaarten.has(id) ? invloedskaartnaam(inhoud, id) : undefined) ?? inhoud.events.get(wat)?.naam ?? (hemel ? inhoud.hemellichamen.get(hemel)!.naam : soort === "vak" ? "Nog niet ontdekt" : inhoud.facties.find((f) => f.id === id)?.naam ?? "Kaart");
};

/** De zetten die bij een kaart horen. */
export const hierbij = (id: string, blad: Tafelblad): MogelijkeZet[] => blad.zetten.filter(({ zet }) => plekken(inhoud, zet).includes(id.endsWith(":eenmalig") && id.split(":")[1] === blad.spel.kijker ? "huis" : id) || (id.startsWith("vloot:") && (zet.soort === "laad-fiche" || zet.soort === "plaats-werk") && blad.zicht.vloten.some((v) => `vloot:${v.id}` === id && v.schepen.some((s) => s.id === zet.schip))) || (id.startsWith("vak:") && zet.soort === "plaats-werk" && blad.zicht.vloten.some((v) => `vak:${v.vak}` === id && v.schepen.some((s) => s.id === zet.schip))));
/** Kun je een fiche meteen op een schip leggen of eerst op je familiebord, dan gaat het eerst naar je familiebord; daarna pak je het op. */
const eenvoudig = (kan: MogelijkeZet[]): MogelijkeZet[] => {
  const opBord = kan.filter(({ zet }) => zet.soort === "koop-techniek" && zet.schip === null);
  return opBord.length > 0 ? opBord : kan;
};

/** Een pion of fiche op een plek van de kaart. */
/** Een huisfiche is overal 8 mm; het plaatje ervan is 10 mm breed. `mm`: hoe breed de kaart in het echt is. */
const FICHE = (mm: number) => 10 / mm;
const Ligt = ({ stuk, x, y, maat }: { stuk: Soort; x: number; y: number; maat: number }) => <span className="ligt-op" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}><Stukplaatje stuk={stuk} breed={maat} /></span>;

/** Hoeveel er van een upgrade, technologiefiche of enginekaart nog ligt: een getal bij het rondje. */
export function Nogtekoop({ id, letter }: { id: string; letter: number }) {
  const { zicht } = useBlad();
  return <>{techdelen(id).map(({ id: deel, y }) => {
    const n = zicht.voorraad?.[deel];
    return n !== undefined && <i key={deel} className={`nogtekoop ${n > 0 ? "" : "op"}`} style={{ top: `${y * 100}%`, fontSize: letter }} title={n > 0 ? `Nog ${n} te koop` : "Uitverkocht"}>{n}</i>;
  })}</>;
}

function Opgebruikt({ id, breed }: { id: string; breed: number }) {
  const { zicht } = useBlad();
  if (inhoud.tegels.has(id)) {
    const koper = zicht.tegels.find((t) => t.id === id)?.koper;
    return (
      <>
        {zicht.tegels.some((t) => t.id === id) && <Nogtekoop id={id} letter={breed * 0.034} />}
        {koper && <Ligt stuk={huisfiche(koper)} {...BOUWPLEK} maat={breed * FICHE(68)} />}
        {(["", ":upgrade", ":engine"] as const).flatMap((deel) => (zicht.bezet[id + deel] ?? []).map((wie, i) => {
          const p = rondje(id, deel);
          const pion = deel === ":upgrade" || (deel === "" && (inhoud.tegels.get(id)!.activering?.P ?? 0) > 0);
          return <Ligt key={deel + i} stuk={pion ? { soort: "pion", kleur: HUIS[wie]!.kleur } : huisfiche(wie)} x={p.x - i * 0.1} y={p.y} maat={breed * (pion ? 0.17 : FICHE(68))} />;
        }))}
      </>
    );
  }
  if (id.startsWith("vak:")) {
    const { kaart, gebruikt, gebruiktDoor, balkDoor } = zicht.grid[Number(id.slice(4))]!;
    const n = kaart ? inhoud.hemellichamen.get(kaart)!.keuzes.length : 0;
    return (
      <>
        {gebruikt.map((i) => gebruiktDoor?.[i] && <Ligt key={i} stuk={huisfiche(gebruiktDoor[i]!)} {...bonusplek(i, n)} maat={breed * FICHE(88)} />)}
        {balkDoor && <Ligt stuk={huisfiche(balkDoor)} {...balkplek(kaart!)} maat={breed * FICHE(88)} />}
      </>
    );
  }
  if (id.startsWith("wet:")) {
    const keus = zicht.wetten.aangenomen.find((w) => w.wet === id.slice(4));
    return keus ? <span className="wetgekozen" style={{ left: `${5 + keus.variant * 30.2}%` }} /> : null;
  }
  return null;
}

/** Een vakje op een kaart dat een knop is. */
function Vakje({ id, zone, hier, stijl, children, klasse = "" }: { id: string; zone: { sleutel: string; werf?: Zone["werf"] }; hier: MogelijkeZet[]; stijl?: CSSProperties; children?: ReactNode; klasse?: string }) {
  const p = vakjeProps(useBlad(), id, zone, hier);
  return p && <button {...p} className={`${p.className} ${klasse}`} style={stijl}>{children}</button>;
}
function vakjeProps(blad: Tafelblad, id: string, zone: { sleutel: string; werf?: Zone["werf"] }, hier: MogelijkeZet[]) {
  const drie = blad.drie!;
  if (hier.length === 0) return null;
  const hand = zone.werf ? werfstap(blad, "", zone.werf) : null;
  const kan = zone.werf ? [] : eenvoudig(hier.filter((z) => !z.reden));
  const gaat = zone.werf ? hand !== null : kan.length > 0;
  const waarvoor: Zet[] = zone.werf ? (hand ? hier.filter((z) => !z.reden).map((z) => z.zet) : []) : kan.map((z) => z.zet);
  return {
    className: `vakje ${gaat ? "gaat" : "nee"} ${drie.paneel?.id === id && drie.paneel.zone === zone.sleutel ? "open" : ""}`,
    "aria-label": gaat ? (kan.length === 1 ? [zettekst(inhoud, blad.zicht, kan[0]!.zet), blad.spel.gevolg(kan[0]!.zet)].filter(Boolean).join(": ") : hand?.titel ?? "Kies") : `Kan nu niet: ${hier.find((z) => z.reden)?.reden ?? "niet genoeg middelen"}`,
    "data-zone": zone.sleutel,
    onMouseEnter: () => gaat && drie.zetZweef(waarvoor),
    onMouseLeave: () => drie.zetZweef(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      if (hand) return drie.pak(hand);
      if (!gaat) return drie.zeg(hier.find((z) => z.reden)?.reden ?? "Daar heb je nu niet genoeg voor.");
      if (kan.length === 1 && kan[0]!.zet.soort !== "handel") return blad.doe(kan[0]!.zet);
      if (!drie.vast.includes(id)) blad.open(id);
      drie.zetPaneel(drie.paneel?.id === id && drie.paneel.zone === zone.sleutel ? null : { id, zone: zone.sleutel });
    },
  };
}

/** Eén kaart groot. `actief`: met de vakjes als knoppen. */
export function Kaartzicht({ id, breed, actief }: { id: string; breed: number; actief: boolean }) {
  const blad = useBlad();
  if (isDeel(id)) return <Huisdeel id={id} breed={breed} />;
  const url = beeldVan(id, blad);
  const hier = actief ? hierbij(id, blad).filter((z) => z.zet.soort !== "incentive") : [];
  const maat = { width: breed, height: breed / verhouding(id), ...(inhoud.tegels.has(id) && { borderRadius: "3.8% / 5.9%" }) };
  const { antwoord, zicht, spel } = blad;
  // Is deze kaart zelf een antwoord op de vraag, dan is de hele kaart de knop.
  const optie = actief && !spel.bedekt && !spel.automaat ? zicht.vraag?.opties.find((o) => o === id || (id.startsWith("wet:") && o === id.slice(4))) : undefined;
  const tegel = inhoud.tegels.has(id);
  const gebouwd = !tegel || isWerkplaats(id) || zicht.tegels.some((t) => t.id === id);
  let lijf: ReactNode;
  if (id === "missie") lijf = <Missiekaart {...(actief && { vakje: (zone: string) => ({ className: "", ...vakjeProps(blad, id, { sleutel: zone }, hier.filter(missiezone(zone))) }) })} />;
  else if (id in FACTIE) lijf = <Factiekaart id={id} hier={hier} url={url!} breed={breed} />;
  else {
    lijf = (
      <>
        {url ? <img src={url} alt={naamVan(id, blad)} draggable={false} /> : <span className="naamkaart"><b>{naamVan(id, blad)}</b></span>}
        <Opgebruikt id={id} breed={breed} />
        {actief && zonesVan(id).map((z) => <Vakje key={z.sleutel} id={id} zone={z} hier={hier.filter(z.hoort)} stijl={{ left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.b * 100}%`, height: `${z.h * 100}%` }} />)}
      </>
    );
  }
  return (
    <div className={`kaartzicht ${gebouwd ? "" : "nog-niet"}`} style={maat} data-onderdeel={id} data-beeld={beeldnaam(id, blad)}>
      {lijf}
      {optie !== undefined && <button className="vakje gaat heel" aria-label={`Kies ${naamVan(id, blad)}`} onClick={(e) => { e.stopPropagation(); antwoord(optie); }} />}
    </div>
  );
}

/** De factietegel: de munten die je nog hebt liggen op het beeld en zijn de knoppen om te bieden; een beloning kies je op de tegel zelf. */
function Factiekaart({ id, hier, url, breed }: { id: string; hier: MogelijkeZet[]; url: string; breed: number }) {
  const { zicht, spel, antwoord } = useBlad();
  const biedt = Map.groupBy(hier.filter((z) => z.zet.soort === "bied"), (z) => (z.zet as Extract<Zet, { soort: "bied" }>).munt);
  const zones = factiezones(id);
  const plek = (sleutel: string): CSSProperties => { const z = zones[sleutel]!; return { left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.b * 100}%`, height: `${z.h * 100}%` }; };
  const winnaars = zicht.biedingenOpen ? plaatsen(bieders(new Tafel(spel.staat, inhoud), id)) : [];
  const stap = spel.staat.stappen[0];
  const mag = zicht.vraag?.factie === id && zicht.vraag.soort === "factiekeuze" && stap?.doe === "factiekeuze" && !spel.automaat && !spel.bedekt ? zicht.vraag.opties.filter((o): o is string => typeof o === "string" && `${stap.plaats}:${o}` in zones) : [];
  return (
    <>
      <img src={url} alt={factienaam(inhoud, id)} draggable={false} />
      {winnaars.map((wie, i) => wie && wie in HUIS && <Ligt key={i} stuk={huisfiche(wie)} x={zones[`plek:${i + 1}`]!.x + zones[`plek:${i + 1}`]!.b / 2} y={zones[`plek:${i + 1}`]!.y + zones[`plek:${i + 1}`]!.h / 2} maat={breed * FICHE(88)} />)}
      {mag.map((o) => <button key={o} className="vakje gaat" style={plek(`${(stap as { plaats: number }).plaats}:${o}`)} aria-label={keuzetekst(inhoud, zicht, o)} onClick={(e) => { e.stopPropagation(); antwoord(o); }} />)}
      <span className="biedmunten">{[...biedt].sort((a, b) => a[0] - b[0]).map(([munt, lijst]) => <Vakje key={munt} id={id} zone={{ sleutel: `bied${munt}` }} hier={lijst} klasse="rondvak"><i className="munt">{munt}</i></Vakje>)}</span>
    </>
  );
}

/* ---------- groot vastgezet ---------- */

const PANEEL = 300;
/** Ligt het grid open, dan staan alleen de kaarten van het grid groot; de andere wachten tot je terug bent. */
export function Vastgezet({ breed, hoog: heel, opGrid }: { breed: number; hoog: number; opGrid: boolean }) {
  const blad = useBlad();
  const { vast: alle, zetVast, paneel } = blad.drie!;
  // Ligt je familiebord open, dan blijven de kaarten erboven, zodat elk vakje te klikken is.
  const onder = blad.balk === "dicht" || blad.balk === "weg" ? 0 : (Math.min(breed + 104, 1720) * 98) / 574 + 20;
  const hoog = heel - onder;
  const vast = alle.filter((x) => isDeel(x) || x.startsWith("vak:") === opGrid);
  if (vast.length === 0) return null;
  const ruimte = (breed * 0.86 - (paneel ? PANEEL : 0) - 16 * vast.length) / vast.length;
  return (
    <div className="vastgezet" style={{ bottom: onder }}>
      {vast.map((id) => {
        const deel = isDeel(id) ? deelmaat(id, blad.zicht) : null;
        const v = deel ? deel.breed / deel.hoog : verhouding(id);
        return <Vastekaart key={id} id={id} breed={Math.min(ruimte, deel?.breed ?? (v < 1 ? 440 : 620), hoog * 0.9 * v)} weg={() => zetVast(alle.filter((x) => x !== id))} />;
      })}
    </div>
  );
}

function Vastekaart({ id, breed, weg }: { id: string; breed: number; weg(): void }) {
  const blad = useBlad();
  const { zicht, drie } = blad;
  const { paneel, zetPaneel } = drie!;
  const hier = hierbij(id, blad);
  const gewoon = hier.filter((z) => z.zet.soort !== "incentive");
  const incentives = hier.filter((z) => z.zet.soort === "incentive" && !z.reden);
  const ligt = zicht.incentives.filter((i) => doelplek(i.doel) === id);
  const zones = zonesVan(id);
  const inVak = (z: MogelijkeZet) => z.zet.soort === "bied" || /^missie-/.test(z.zet.soort) || zones.some((q) => q.hoort(z));
  const rest = gewoon.filter((z) => !z.reden && !inVak(z));
  const open = paneel?.id === id ? paneel.zone : null;
  const lijst = open === "rest" ? rest : open === "incentive" ? incentives : gewoon.filter((z) => (open?.startsWith("bied") ? z.zet.soort === "bied" && `bied${z.zet.munt}` === open : id === "missie" ? missiezone(open ?? "")(z) : zones.some((q) => q.sleutel === open && q.hoort(z))));
  const wissel = (zone: string) => zetPaneel(open === zone ? null : { id, zone });
  return (
    <div className="vastekaart" data-vast={id}>
      <div className="vastlijf">
        <Kaartzicht id={id} breed={breed} actief />
        <span className="naastkaart">
          <button className="rondknop" aria-label="Weghalen" onClick={weg}>✕</button>
          {(incentives.length > 0 || ligt.length > 0) && <button className={`rondknop incentive ${open === "incentive" ? "aan" : ""}`} aria-label={ligt.length > 0 ? "Hier ligt een Incentive" : "Incentive plaatsen"} title="Incentive" onClick={() => wissel("incentive")}>{ligt.length > 0 ? ligt.map((i) => (i.beloning === "stap" ? "+" : i.beloning)).join(" ") : <Icoon naam="geschenk" maat={20} />}</button>}
          {rest.length > 0 && <button className={`rondknop ${open === "rest" ? "aan" : ""}`} aria-label="Wat je hier nog meer kunt doen" onClick={() => wissel("rest")}>···</button>}
        </span>
      </div>
      {open && (open === "incentive" || lijst.length > 0) && (
        <div className="kaartpaneel" style={{ width: PANEEL }}>
          {open === "incentive" ? <>{ligt.map((i) => <p key={i.id}><b>{huis(inhoud, i.eigenaar)}:</b> {openIncentive(inhoud, zicht, i)}</p>)}{incentives.length > 0 && <div className="acties"><Incentives zetten={incentives} /></div>}</> : inhoud.invloedskaarten.has(id) ? (
            <div className="acties">{lijst.filter((z) => !z.reden).map((z, i) => <button key={i} className="zet" onClick={() => blad.doe(z.zet)}>{kaartactie(inhoud, zicht, z.zet as Extract<Zet, { soort: "invloedskaart" }>)}</button>)}</div>
          ) : <Acties zetten={lijst.filter((z) => !z.reden || z.zet.soort === "handel")} />}
        </div>
      )}
    </div>
  );
}

/* ---------- een heel kader groot ---------- */

/** Zo groot als kan: `n` kaarten naast en onder elkaar in het vlak. */
function pasIn(n: number, v: number, b: number, h: number, gat: number): number {
  let beste = 0;
  for (let k = 1; k <= n; k++) {
    const r = Math.ceil(n / k);
    beste = Math.max(beste, Math.min((b - gat * (k - 1)) / k, ((h - gat * (r - 1)) / r) * v));
  }
  return beste;
}
export function Overzicht({ id, breed, hoog, vast }: { id: string; breed: number; hoog: number; vast: boolean }) {
  const blad = useBlad();
  const { zicht, spel, open } = blad;
  const [soort, level] = id.split(":");
  const tafel = new Tafel(spel.staat, inhoud);
  const ids = soort === "facties" ? inhoud.facties.map((f) => f.id)
    : soort === "lijn" ? zicht.lijn
    : soort === "rij" ? zicht.tijdlijn.map((k) => `${inhoud.events.has(k.kaart) ? "event" : "wet"}:${k.kaart}`).reverse()
    : bordtegels(zicht, tafel).map((t) => t.id).filter((t) => !level || tafel.tegel(t).level === Number(level));
  if (ids.length === 0) return null;
  const v = Math.min(...ids.map(verhouding));
  const maat = Math.min(v < 1 ? 440 : 620, pasIn(ids.length, v, breed * 0.95, hoog * 0.95, 14));
  return (
    <div className={`overzicht ${vast ? "vast" : ""}`} data-onderdeel={`SCHERM-${soort}`}>
      <div className="overzichtrij" style={{ maxWidth: breed * 0.96 }}>
        {ids.map((k) => <div key={k} className="overzichtkaart" onClick={() => open(k)}><Kaartzicht id={k} breed={maat} actief={vast} /></div>)}
      </div>
    </div>
  );
}

/* ---------- aanwijzen: één kaart groeit vanaf zijn plek ---------- */

export function Zweefkaart({ id, bij, breed, hoog, om }: { id: string; bij: DOMRect; breed: number; hoog: number; om: DOMRect }) {
  const v = verhouding(id);
  const b = Math.min(v < 1 ? 400 : 560, hoog * 0.9 * v);
  const h = b / v;
  const rechts = bij.right + 14 + b < om.left + breed;
  const x = Math.max(8, Math.min(breed - b - 8, rechts ? bij.right + 14 - om.left : bij.left - 14 - b - om.left));
  const y = Math.max(8, Math.min(hoog - h - 8, bij.top + bij.height / 2 - h / 2 - om.top));
  const stijl = { left: x, top: y, "--vx": `${bij.left + bij.width / 2 - om.left - x - b / 2}px`, "--vy": `${bij.top + bij.height / 2 - om.top - y - h / 2}px`, "--vs": bij.width / b } as CSSProperties;
  // Je muis ligt op de kleine kaart op tafel; het symbool daaronder licht op de grote kaart op, met wat het betekent.
  const naam = beeldnaam(id, useBlad());
  const [plek, zetPlek] = useState<Plek | null>(null);
  useEffect(() => {
    const kijk = (e: PointerEvent) => zetPlek(naam ? symboolOp(naam, (e.clientX - bij.left) / bij.width, (e.clientY - bij.top) / bij.height, 0.014) : null);
    document.addEventListener("pointermove", kijk, { passive: true });
    return () => document.removeEventListener("pointermove", kijk);
  }, [naam, bij.left, bij.top, bij.width, bij.height]);
  const tekst = plek && betekenis(plek[0]);
  return (
    <div className="zweefkaart" style={stijl}>
      <Kaartzicht id={id} breed={b} actief={false} />
      {tekst && <><i className="symboolring" style={{ left: `${plek[1] * 100}%`, top: `${plek[2] * 100}%`, width: `${plek[3] * 100}%`, height: `${plek[4] * 100}%` }} /><div className="symbooluitleg opkaart" style={plek[2] * h > 130 ? { bottom: h - plek[2] * h + 10 } : { top: (plek[2] + plek[4]) * h + 10 }}><b>{tekst[0]}</b><span>{tekst[1]}</span></div></>}
    </div>
  );
}

/* ---------- wat je in je hand hebt ---------- */

export function Inhand({ toneel, naarGrid, opGrid }: { toneel: Toneel; naarGrid(open: boolean): void; opGrid: boolean }) {
  const blad = useBlad();
  const { drie, zetten } = blad;
  const { hand, pak } = drie!;
  const ref = useRef<HTMLDivElement>(null);
  const b = useStukbeeld(hand?.vorm ?? { soort: "blok" });
  // Een schip dat al aan de cursor hangt, hoort op het grid; een gekocht schip wacht rechts tot je het pakt.
  useEffect(() => {
    if (!hand?.vast) return;
    if (hand.opGrid && !opGrid) naarGrid(true);
  }, [hand?.vast]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !hand?.vast) return;
    el.style.transform = `translate(${muis.x}px, ${muis.y}px)`;
    const volg = (e: PointerEvent) => { el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
    window.addEventListener("pointermove", volg);
    return () => window.removeEventListener("pointermove", volg);
  }, [hand?.vast, b?.url]);
  // Wat je nu kunt pakken, mag ook groen worden buiten de tafel: de tabjes links.
  useEffect(() => {
    const groen = [...document.querySelectorAll<HTMLElement>(".drie .kolom.links [data-onderdeel]")].filter((el) => hand?.vast && hand.opties.has(el.dataset.onderdeel!));
    for (const el of groen) el.classList.add("doelwit");
    return () => { for (const el of groen) el.classList.remove("doelwit"); };
  }, [hand, zetten]);
  if (hand?.vast) {
    if (!b) return null;
    const px = b.mm * (opGrid ? toneel.gridppmm * 1.3 : toneel.ppmm * 1.25);
    return <div ref={ref} className="aancursor"><img src={b.url} alt="" style={{ width: px, height: px, margin: `${-px / 2}px` }} /></div>;
  }
  // Op het grid liggen ze onder de Dokring.
  if (opGrid) return null;
  const klaar = klaarstukken(blad).flatMap((k) => (k.hand && !k.voorraad ? [k.hand] : []));
  if (hand && !hand.moet) klaar.unshift(hand);
  if (klaar.length === 0) return null;
  return (
    <div className="klaarrij" style={{ "--maat": `${klaar.length > 2 ? 120 : klaar.length > 1 ? 150 : 190}px` } as CSSProperties}>
      {klaar.map((h) => (
        <button key={h.titel} className="klaarliggend" aria-label={`${h.titel}. Pak het op om het neer te leggen`} onClick={() => (h.klaar ? h.klaar() : pak({ ...h, vast: true }))} data-hand>
          <Stukplaatje stuk={h.vorm} breed={190} />
        </button>
      ))}
    </div>
  );
}
export const muis = { x: 0, y: 0 };

/** Je pionnen, technologiefiches en Incentives onderaan: pak er een, en het bord laat zien waar hij heen kan. */
export function Voorraad() {
  const blad = useBlad();
  const { zicht, spel, zetten, drie } = blad;
  const id = spel.kijker;
  const f = zicht.families[id]!;
  const P = f.P;
  const { hand, pak } = drie!;
  const neem = (nieuw: Hand) => pak(hand?.titel === nieuw.titel ? null : nieuw);
  const pion = pionhand(blad);
  const incentive = incentivehand(blad);
  const nietIncentive = zetten.find((z) => z.zet.soort === "incentive" && z.reden)?.reden ?? "Een Incentive plaats je in je eigen beurt, vanaf I 1.";
  const plekken = Math.max(3, f.vasteP, P);
  return (
    <span className="voorraad">
      <span className="pionrij" aria-label={`Populatie: ${P} beschikbaar`}>
        {Array.from({ length: plekken }, (_, i) => (
          <button key={i} data-hand className={`pionplek ${i < P ? "staat" : i < f.vasteP ? "leeg" : "extra"} ${pion && i < P ? "pak" : ""}`} disabled={i >= P} aria-label="Pak een populatie" onClick={() => (pion ? neem(pion) : drie!.zeg("Je kunt nu nergens populatie gebruiken."))}>
            {i < P && !(hand?.vast && hand.vorm.soort === "pion" && i === P - 1) && <Stukplaatje stuk={{ soort: "pion", kleur: HUIS[id]!.kleur }} breed={54} />}
          </button>
        ))}
      </span>
      {f.fiches.map((fiche, i) => {
        if (!fiche) return null;
        const h = fichehand(blad, fiche);
        return <button key={`${fiche}${i}`} data-hand className={`fichepak ${h ? "pak" : ""}`} aria-label={`Technologiefiche: ${inhoud.techniek.get(fiche)!.tekst}`} title={inhoud.techniek.get(fiche)!.tekst} onClick={() => (h ? neem(h) : drie!.zeg("Dit fiche kan nu op geen schip."))}><Stukplaatje stuk={{ soort: "techfiche", teken: techteken(inhoud.techniek.get(fiche)!.tekst) ?? "werk" }} breed={54} /></button>;
      })}
      <button data-hand className={`incentivepak ${incentive ? "pak" : ""}`} title={incentive ? "Incentive plaatsen" : `Incentive: ${nietIncentive}`} aria-label={incentive ? "Pak een Incentive" : `Incentive plaatsen kan nu niet: ${nietIncentive}`} onClick={() => (incentive ? neem(incentive) : drie!.zeg(nietIncentive))}><Icoon naam="geschenk" maat={20} /><span>Incentive</span></button>
    </span>
  );
}

/** Alles waar je nu een pion voor kunt gebruiken. */
export function pionhand(blad: Tafelblad): Hand | null {
  const { zetten, doe, open, spel, drie } = blad;
  const metP = ({ zet }: MogelijkeZet) =>
    zet.soort === "publieke-werken" || (zet.soort === "p-tegel" && (inhoud.tegels.get(zet.tegel)!.activering?.P ?? 0) > 0) || (zet.soort === "koop-techniek" && inhoud.techniek.get(zet.techniek)!.P > 0) ||
    (zet.soort === "koop-kaart" && zet.betaal === "P") || (zet.soort === "schipdeel" && inhoud.generatieschip.get(zet.deel)!.P > 0);
  const groepen = Map.groupBy(zetten.filter((z) => !z.reden && metP(z)), (z) => plekken(inhoud, z.zet).at(-1)!);
  if (groepen.size === 0) return null;
  const opties = new Map<string, () => void>([...groepen].map(([plek, lijst]) => [plek, () => {
    if (lijst.length === 1) return doe(lijst[0]!.zet);
    drie!.pak(null);
    open(plek);
  }]));
  return { vorm: { soort: "pion", kleur: HUIS[spel.kijker]!.kleur }, titel: "populatie", opties, vast: true, moet: false, opGrid: false };
}

/** Een fiche van je familiebord, met de schepen waar het op mag. */
export function fichehand({ zetten, zicht, doe, open, drie }: Tafelblad, fiche: string): Hand | null {
  const opties = new Map<string, () => void>();
  for (const v of zicht.vloten) {
    const kan = zetten.filter(({ zet, reden }) => !reden && zet.soort === "laad-fiche" && zet.fiche === fiche && v.schepen.some((s) => s.id === zet.schip));
    if (kan.length === 0) continue;
    const gelijk = new Set(v.schepen.filter((s) => kan.some((z) => z.zet.soort === "laad-fiche" && z.zet.schip === s.id)).map((s) => `${s.aanval}-${s.verdediging}-${s.schade}`)).size === 1;
    opties.set(`vloot:${v.id}`, () => {
      if (gelijk) return doe(kan[0]!.zet);
      drie!.pak(null);
      open(`vloot:${v.id}`);
      drie!.zetPaneel({ id: `vloot:${v.id}`, zone: "rest" });
    });
  }
  return opties.size === 0 ? null : { vorm: { soort: "techfiche", teken: techteken(inhoud.techniek.get(fiche)!.tekst) ?? "werk" }, titel: `fiche ${fiche}`, opties, vast: true, moet: false, opGrid: true };
}

/** Een Incentive: waar hij kan, en daarna kies je wie er mee mag doen. */
export function incentivehand({ zetten, spel, open, drie }: Tafelblad): Hand | null {
  const plaatsen = new Set(zetten.flatMap(({ zet, reden }) => (zet.soort === "incentive" && !reden ? [doelplek(zet.doel)] : [])));
  if (plaatsen.size === 0) return null;
  const opties = new Map([...plaatsen].map((plek) => [plek, () => {
    drie!.pak(null);
    open(plek);
    drie!.zetPaneel({ id: plek, zone: "incentive" });
  }]));
  return { vorm: huisfiche(spel.kijker), titel: "Incentive", opties, vast: true, moet: false, opGrid: false };
}

/** Een schip dat je van een vraag krijgt: eerst kies je het schip, dan leg je het op het grid. */
export function vraaghand({ zicht, antwoord, spel }: Tafelblad, schip: string): Hand {
  const opties = new Map<string, () => void>();
  for (const o of zicht.vraag!.opties) if (typeof o === "object" && "schip" in o && "vloot" in o && o.schip === schip) opties.set(o.vloot === "nieuw" ? `vak:${o.vak}` : `vloot:${o.vloot}`, () => antwoord(o));
  const gevonden = zicht.vloten.flatMap((v) => v.schepen).find((s) => s.id === schip);
  const [a, v] = gevonden ? [gevonden.aanval, gevonden.verdediging] : schip.split("-").map(Number);
  return { vorm: { soort: "vloot", kleur: HUIS[spel.kijker]!.kleur, schepen: [{ t: scheepsvorm(a!, v!) }] }, titel: `schip ${schip}`, opties, vast: false, moet: true, opGrid: true };
}

/** Ligt een kaart waar je uit kiest niet op tafel, dan zie je hem in de vraag zelf. */
export function kaartart({ zicht }: Tafelblad, id: string): string | undefined {
  if (zicht.lijn.includes(id) || zicht.tijdlijn.some((k) => k.kaart === id)) return undefined;
  return inhoud.invloedskaarten.has(id) ? invloedbeeld(id) : inhoud.hemellichamen.has(id) ? hemelbeeld(id) : inhoud.events.has(id) ? eventbeeld(id) : inhoud.ontwikkelingskaarten.has(id) ? kaartbeeld(id) : isWet(id) ? beeld(id) : undefined;
}
