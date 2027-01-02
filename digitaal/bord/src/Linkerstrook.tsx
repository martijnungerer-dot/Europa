import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { barometerdrempel } from "../../motor/src/biedfase.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { wetkaart } from "../../motor/src/wetkaarten.ts";
import { achter, huisbeeld } from "./beelden.ts";
import { Icoon, Incentivestand, kanHier, kleur, Merk, Nat, Pionnen, Teken, useBlad } from "./Deel.tsx";
import { HUIS, inhoud } from "./spel.ts";
import { huis, versnellerkopers } from "./teksten.ts";
import { Familiebord } from "./Familiebord.tsx";
import { Familiebalk, Inzicht } from "./Venster.tsx";
import { PubliekeWerken, Wetten } from "./Wetten.tsx";
import { Generatieschip } from "./Generatieschip.tsx";


/** De andere families, in de beurtvolgorde vanaf jou. */
const anderen = (volgorde: string[], ik: string) => {
  const i = volgorde.indexOf(ik);
  return [...volgorde.slice(i + 1), ...volgorde.slice(0, i)];
};

/** Vanaf driekwart is de barometer bijna vol: dan verkleurt hij van ijsblauw naar roest. */
const bijnaVol = (stand: number, max: number) => stand >= Math.ceil(max * 0.75);

/** De missiebarometer als meter die volloopt. Met cijfers op de kaart, zonder cijfers als losse meter in de strook. */
export function Barometer({ cijfers = false, kaal = false }: { cijfers?: boolean; kaal?: boolean }) {
  const { zicht, spel } = useBlad();
  const max = barometerdrempel(new Tafel(spel.staat, inhoud));
  const stand = Math.min(zicht.missie.barometer, max);
  const toon = stand >= max ? "vol" : bijnaVol(stand, max) ? "bijna" : "";
  return (
    <span className={`barometer-meter ${cijfers ? "met-cijfers" : ""} ${toon}`} role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={stand} aria-label="Missiebarometer" title={`Missiebarometer: ${stand} van ${max}${toon === "bijna" ? ", bijna vol" : toon === "vol" ? ", vol" : ""}`}>
      {!cijfers && !kaal && <span className="meterkop"><small>Barometer</small><b>{stand}<i> / {max}</i></b></span>}
      <span className="meterbaan" style={{ gridTemplateColumns: `repeat(${max}, 1fr)` }}>
        {Array.from({ length: max }, (_, i) => <i key={i} className={i < stand ? "aan" : ""}>{cijfers && i + 1}{i + 1 === stand && <u />}</i>)}
      </span>
    </span>
  );
}

/** De missiekaart met art, met de stand van het spel in het vak onderaan, in de stijl van de wetkaarten. */
export function Missiekaart({ vakje }: { vakje?(zone: string): { className: string } & Record<string, unknown> }) {
  const { zicht, spel, open } = useBlad();
  const missie = inhoud.missies.find((m) => m.id === zicht.missie.id)!;
  const vakjes = zicht.beurtvolgorde.length - 1; // §8
  const kopers = versnellerkopers(spel.logboek, missie.versnellers);
  const vp = (i: number) => missie.vpPerPositie[i] ?? missie.vpPerPositie.at(-1)!;
  const Om = vakje ? "div" : "button";
  const zone = (naam: string) => vakje?.(naam) ?? { className: "" };
  return (
    <Om data-onderdeel="missie" className="speelkaart missiekaart" style={achter(missie.id)} {...(!vakje && { onClick: () => open("missie"), title: "Openen om bij te dragen of een versneller te kopen" })}>
      {!achter(missie.id) && <span className="kaartnaam">{missie.naam}</span>}
      <span className="missievoet">
        <span {...zone("links")} className={`kaartvak ${zone("links").className}`}>
          <b>Bijdragen</b>
          <span className="bijdragen">
            {Array.from({ length: vakjes }, (_, i) => {
              const wie = zicht.missie.links[i];
              return (
                <span key={i} className={wie ? "vol" : ""} title={wie ? `Bijgedragen door ${huis(inhoud, wie)}` : "Vrij bijdragevakje"}>
                  <strong>{vp(i)} VP</strong>
                  <small>{wie ? <Fiche wie={wie} /> : <i className="munt">{missie.prijsPerPositie[Math.min(i, missie.prijsPerPositie.length - 1)]}</i>}</small>
                </span>
              );
            })}
          </span>
        </span>
        {missie.versnellers.map((v, nr) => (
          <span key={v.naam} {...zone(`rechts${nr}`)} className={`kaartvak ${zone(`rechts${nr}`).className}`}>
            <b>{v.naam}</b>
            <span>{v.effecttekst[0]!.toUpperCase() + v.effecttekst.slice(1)}</span>
            <em><i className="munt">{v.prijs}</i>{kopers[nr]!.map((wie, i) => <Fiche key={i} wie={wie} />)}</em>
          </span>
        ))}
        <Barometer cijfers />
      </span>
    </Om>
  );
}

/** Een wetkaart met art. Is de wet aangenomen, dan licht de gekozen variant op. */
export function Wetkaart({ wet, variant, label }: { wet: string; variant?: number; label?: string }) {
  const { open, zetten } = useBlad();
  const kaart = wetkaart(wet);
  const plaat = achter(wet);
  return (
    <button data-onderdeel={`wet:${wet}`} className={`speelkaart wetkaart ${kanHier(zetten).has(`wet:${wet}`) ? "kan" : ""}`} style={plaat} onClick={() => open(`wet:${wet}`)} title={variant === undefined ? kaart.naam : `${kaart.naam}: ${kaart.varianten[variant]!.naam}`}>
      {!plaat && <span className="kaartnaam">{kaart.naam}</span>}
      {label && <span className="kaartlabel">{label}</span>}
      {variant !== undefined && <span className={`wetkeuze plek-${variant}`} />}
    </button>
  );
}

/** Het fiche van een familie: haar kleur en haar symbool. Zo zie je wie een vakje bezet of iets gekocht heeft. */
export const Fiche = ({ wie }: { wie: string }) => <i className="zegel huisfiche" style={kleur(HUIS[wie]!.kleur)} title={huis(inhoud, wie)}><Icoon naam={HUIS[wie]!.symbool} maat={13} /></i>;

function Wetblad({ werken = false }: { werken?: boolean }) {
  return (
    <section data-onderdeel="SCHERM-wetten" className="inzicht wetblad" style={kleur("#6a4a9a")}>
      <div className="inzichtkop"><b>Wetten</b></div>
      <div className="vensterlijf"><Wetten />{werken && <PubliekeWerken />}</div>
    </section>
  );
}

/** Het uitvergrote blad van één tabje. */
const Blad = ({ tab }: { tab: string }) => (tab === "wetten" ? <Wetblad /> : tab === "missie" ? <Missieblad /> : <Inzicht sleutel={tab} />);

function Missieblad() {
  return <Inzicht sleutel="missie"><Missiekaart /></Inzicht>;
}

/**
 * De donkere strook links (wens 30-12-2026): van boven naar beneden de missie, de wetten en de
 * familieborden van de tegenstanders, elk als los tabje. Aanwijzen schuift het tabje uitvergroot
 * over het bord; een klik op de strook zelf toont alles van deze kant tegelijk.
 */
export function Linkerstrook() {
  const { zicht, zetten, open, spel, balk, zetBalk } = useBlad();
  const [tab, wijs] = useState<string | null>(null);
  const [vast, zetVast] = useState(false);
  /** Hoe je familiebord lag voordat je er even naar keek. */
  const rust = useRef<"dicht" | "weg">("dicht");
  const [plek, zetPlek] = useState(0);
  const [breed, zetBreed] = useState(false);
  const strook = useRef<HTMLElement>(null);
  const blad = useRef<HTMLDivElement>(null);
  const kan = kanHier(zetten);
  const missie = inhoud.missies.find((m) => m.id === zicht.missie.id)!;
  const { aangenomen } = zicht.wetten;
  const kanWet = [...kan].some((k) => k.startsWith("wet:"));

  // Het blad ligt boven alles op het bord en blijft binnen beeld, ook bij het onderste tabje.
  useLayoutEffect(() => {
    const el = blad.current;
    const kader = el?.parentElement;
    if (!el || !kader || !strook.current) return;
    const om = kader.getBoundingClientRect();
    el.style.left = `${strook.current.getBoundingClientRect().right - om.left}px`;
    el.style.top = `${Math.max(8, Math.min(plek - om.top, kader.clientHeight - el.offsetHeight - 8))}px`;
  }, [tab, plek, breed]);

  // Een vastgezet blad (aangetikt op een tablet) sluit als je ernaast tikt.
  useEffect(() => {
    if (!vast) return;
    const sluit = (e: PointerEvent) => {
      if (strook.current?.contains(e.target as Node) || blad.current?.contains(e.target as Node)) return;
      zetVast(false);
      wijs(null);
    };
    document.addEventListener("pointerdown", sluit);
    return () => document.removeEventListener("pointerdown", sluit);
  }, [vast]);

  const toon = (naam: string) => ({
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => { zetPlek(e.currentTarget.getBoundingClientRect().top); wijs(naam); zetVast(false); },
    onFocus: (e: React.FocusEvent<HTMLElement>) => { zetPlek(e.currentTarget.getBoundingClientRect().top); wijs(naam); },
  });
  const weg = () => { wijs(null); zetVast(false); };

  // Het informatiebalkje van je eigen huis: aanwijzen laat je familiebord zien, een klik zet het vast of klapt het weer in.
  const eigenbalk = {
    onMouseEnter: () => { if (balk === "dicht" || balk === "weg") { rust.current = balk; zetBalk("kijk"); } },
    onMouseLeave: () => balk === "kijk" && zetBalk(rust.current),
    onClick: () => zetBalk(balk === "vast" ? "dicht" : "vast"),
  };
  const stap = () => { weg(); if (breed) open("links"); else zetBreed(true); };

  // De brede balk past altijd in zijn geheel: is de inhoud hoger dan het scherm, dan wordt hij in zijn geheel iets kleiner getekend.
  useLayoutEffect(() => {
    const pas = () => {
      const el = strook.current;
      if (!el) return;
      el.style.setProperty("--pas", "1");
      if (!breed) return;
      const vast = 22 + 8 * (el.children.length - 1); // rand en tussenruimte krimpen niet mee
      const maat = (el.clientHeight - vast) / (el.scrollHeight - vast);
      if (maat < 1) el.style.setProperty("--pas", String(Math.max(0.6, Math.floor(maat * 100) / 100)));
    };
    pas();
    const later = window.setTimeout(pas, 350); // na het breder schuiven nog een keer meten
    window.addEventListener("resize", pas);
    return () => { window.clearTimeout(later); window.removeEventListener("resize", pas); };
  }, [breed, balk, zicht.wetten.aangenomen.length, Object.keys(zicht.families).length]);

  return (
    <aside
      ref={strook}
      data-onderdeel="SCHERM-linkerstrook"
      className={`kolom links ${breed ? "breed" : ""}`}
      title={breed ? "Klik nog een keer voor alles uitvergroot" : "Klik om de balk breder te maken"}
      onMouseLeave={() => !vast && wijs(null)}
      onClick={(e) => { if (e.target === e.currentTarget) stap(); }}
    >
      <button data-onderdeel="missie" className={`tab tab-missie kader glans ${kan.has("missie") ? "kan" : ""}`} title="" aria-label={`Missie: ${missie.naam}`} {...toon("missie")} onClick={() => { weg(); open("missie"); }}>
        <span className="tabkaart" style={achter(missie.id)} />
        {breed && <span className="etiket">Missie</span>}
        {breed && (
          <span className="vakjes">
            {Array.from({ length: zicht.beurtvolgorde.length - 1 }, (_, i) => {
              const wie = zicht.missie.links[i];
              return wie ? <Fiche key={i} wie={wie} /> : <i key={i} title="Vrij bijdragevakje">{missie.vpPerPositie[i] ?? missie.vpPerPositie.at(-1)}</i>;
            })}
          </span>
        )}
        <Merk plek="missie" />
      </button>
      <Barometer kaal={!breed} />

      <button data-onderdeel="SCHERM-wetten" className={`tab tab-wetten kader ${aangenomen.length === 0 ? "leeg" : ""} ${kanWet ? "kan" : ""}`} title="" aria-label={aangenomen.length === 0 ? "Wetten: nog geen wet aangenomen" : "Geldende wetten"} {...toon("wetten")} onClick={() => { wijs("wetten"); zetVast(true); }}>
        {aangenomen.map(({ wet, variant }) => (
          <span key={wet} data-onderdeel={`wet:${wet}`} className="tabwet">
            <span className="tabkaart" style={achter(wet)} title={wetkaart(wet).varianten[variant]!.naam} />
            {breed && <b>{wetkaart(wet).varianten[variant]!.naam}</b>}
          </span>
        ))}
      </button>

      {breed ? <PubliekeWerken /> : (
        <button data-onderdeel="publieke-werken" className={`tab tab-werken kader ${kan.has("publieke-werken") ? "kan" : ""}`} title="" aria-label="Publieke Werken" {...toon("publieke-werken")} onClick={() => { weg(); open("publieke-werken"); }}>
          <span className="art" style={achter("publieke-werken")} />
          {!achter("publieke-werken") && <Icoon naam="infrastructuur" maat={24} />}
        </button>
      )}

      {breed ? <Generatieschip /> : (
        <button data-onderdeel="generatieschip" className={`tab tab-schip kader ${kan.has("generatieschip") ? "kan" : ""}`} title="" aria-label="Het generatieschip" {...toon("generatieschip")} onClick={() => { weg(); open("generatieschip"); }}>
          <span className="art" style={achter("schip")} />
          <small>{zicht.generatieschip.length}/{inhoud.generatieschip.size}</small>
        </button>
      )}

      {anderen(zicht.beurtvolgorde, spel.kijker).map((id) => (
        <button key={id} data-onderdeel={`familie:${id}`} className={`tab familie kader ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(HUIS[id]!.kleur)} title="" aria-label={huis(inhoud, id)} {...toon(`familie:${id}`)} onClick={() => { weg(); open(`familie:${id}`); }}>
          <Huistab id={id} breed={breed} />
        </button>
      ))}

      {breed ? (
        <button data-onderdeel={`familie:${spel.kijker}`} className={`tab familie eigen kader ${balk === "vast" ? "open" : ""}`} style={kleur(HUIS[spel.kijker]!.kleur)} title="Je eigen huis: aanwijzen toont je familiebord, klikken zet het vast" aria-label={`Je eigen huis, ${huis(inhoud, spel.kijker)}`} {...eigenbalk}>
          <Huistab id={spel.kijker} breed />
        </button>
      ) : (
        <button data-onderdeel={`familie:${spel.kijker}`} className={`tab familie eigen kader ${tab === "eigen" ? "open" : ""}`} style={kleur(HUIS[spel.kijker]!.kleur)} title="Je eigen huis" aria-label={`Je eigen huis, ${huis(inhoud, spel.kijker)}`} onClick={(e) => { zetPlek(e.currentTarget.getBoundingClientRect().top); wijs(tab === "eigen" ? null : "eigen"); zetVast(tab !== "eigen"); }}>
          <Huistab id={spel.kijker} breed={false} />
        </button>
      )}

      {breed ? (
        <span className="strookknoppen">
          <button className="strookalles" title="Terug naar de smalle tabjes" aria-label="Terug naar de smalle tabjes" onClick={() => { weg(); zetBreed(false); }}>‹</button>
          <button className="strookalles" title="Alles uitvergroot naar het midden" onClick={stap}>Groot</button>
        </span>
      ) : <button className="strookalles" aria-label="Balk breder maken" title="Balk breder maken" onClick={stap}>···</button>}

      {tab && createPortal(
        <div ref={blad} className={`uitschuif ${tab === "eigen" ? "smalblad" : ""}`} key={tab}>
          {tab === "eigen" ? (
            <button data-onderdeel={`familie:${spel.kijker}`} className={`tab familie eigen kader breedvorm ${balk === "vast" ? "open" : ""}`} style={kleur(HUIS[spel.kijker]!.kleur)} title="Aanwijzen toont je familiebord, klikken zet het vast" {...eigenbalk}>
              <Huistab id={spel.kijker} breed />
            </button>
          ) : <Blad tab={tab} />}
        </div>, strook.current!.closest("main")!)}
    </aside>
  );
}

/** Wat er op het tabje van een huis staat: smal alleen het symbool, breed de naam, VP, pionnetjes, geld en materialen. */
function Huistab({ id, breed }: { id: string; breed: boolean }) {
  const f = useBlad().zicht.families[id]!;
  return (
    <>
      <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="sluier" />
      {breed ? (
        <>
          <span className="familiekop"><i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={11} /></i><b>{huis(inhoud, id).replace("Huis ", "")}</b><Nat id={id} /></span>
          <span className="familievoet"><em>{f.vp} VP</em><Pionnen wie={id} P={f.P} vast={f.vasteP} /><Incentivestand wie={id} /></span>
          {f.geld !== null && <span className="familievoet"><span className="bezit"><i className="munt">{f.geld}</i><Teken naam="materiaal" maat={18} />{f.materialen}</span></span>}
        </>
      ) : <><i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={22} /></i><Nat id={id} kort /></>}
    </>
  );
}

/**
 * De geldende wetten als stapel: de laatst aangenomen wet ligt bovenop en zie je helemaal, van de oudere
 * zie je alleen de onderste balk met de drie varianten, dus de effecten zonder de art.
 */
function Wetstapel() {
  const { aangenomen, herstemmingen } = useBlad().zicht.wetten;
  if (aangenomen.length === 0) return null;
  const [laatste, ...ouder] = aangenomen.toReversed();
  const label = (wet: string) => (herstemmingen.some((h) => h.wet === wet) ? "Opnieuw in stemming" : undefined);
  return (
    <div className="wetstapel">
      <Wetkaart wet={laatste!.wet} variant={laatste!.variant} label={label(laatste!.wet)} />
      {ouder.map(({ wet, variant }) => <div key={wet} className="wetstrook" title={wetkaart(wet).naam}><Wetkaart wet={wet} variant={variant} label={label(wet)} /></div>)}
    </div>
  );
}

/** Past de inhoud in het vlak: zo groot als kan, zonder dat je hoeft te scrollen. */
function usePassend(sleutel: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const pas = () => {
      const el = ref.current;
      const om = el?.parentElement;
      if (!el || !om) return;
      el.style.zoom = "1";
      const maat = Math.min(om.clientWidth / el.scrollWidth, om.clientHeight / el.scrollHeight, 1.35);
      el.style.zoom = String(Math.floor(maat * 100) / 100);
    };
    pas();
    window.addEventListener("resize", pas);
    return () => window.removeEventListener("resize", pas);
  }, [sleutel]);
  return ref;
}

/** Alles van de linkerkant tegelijk, uitvergroot naar het midden en passend op het scherm. */
export function Linksoverzicht({ sluit }: { sluit(): void }) {
  const { zicht, spel, open, drie } = useBlad();
  const rest = anderen(zicht.beurtvolgorde, spel.kijker);
  const ref = usePassend(`${rest.length}-${zicht.wetten.aangenomen.length}`);
  const families = useRef<HTMLElement>(null);
  // De kolonie is hoog en wordt daardoor klein; de families krijgen de ruimte die naast de kolonie overblijft.
  useLayoutEffect(() => {
    const pas = () => {
      const el = families.current;
      const heel = ref.current;
      const om = heel?.parentElement;
      if (!el || !heel || !om) return;
      el.style.zoom = "1";
      const z = Number(heel.style.zoom) || 1;
      const breedte = om.clientWidth / z - (heel.scrollWidth - el.offsetWidth);
      el.style.zoom = String(Math.max(1, Math.floor(Math.min(breedte / el.offsetWidth, om.clientHeight / z / el.offsetHeight, 1.2 / z) * 100) / 100));
    };
    pas();
    window.addEventListener("resize", pas);
    return () => window.removeEventListener("resize", pas);
  }, [rest.length, zicht.wetten.aangenomen.length]);
  return (
    <div className="achter" onClick={sluit}>
      <div className="linksoverzicht groot" role="dialog" aria-label="De linkerkant van het bord" onClick={(e) => e.stopPropagation()}>
        <header><b>De linkerkant van het bord</b><button onClick={sluit} aria-label="Sluiten">✕</button></header>
        <div className="pasvlak"><div ref={ref} className="tweedelen">
          <section className="deel deel-kolonie">
            <h3>De kolonie</h3>
            <Missieblad />
            <Wetstapel />
            <PubliekeWerken />
            <Generatieschip />
          </section>
          <section ref={families} className="deel deel-families">
            <h3>De andere families</h3>
            {drie ? <div className="fb-rij">{rest.map((id) => <Familiebord key={id} id={id} onClick={() => open(`familie:${id}`)} />)}</div> : rest.map((id) => <Familiebalk key={id} id={id} />)}
          </section>
        </div></div>
      </div>
    </div>
  );
}
