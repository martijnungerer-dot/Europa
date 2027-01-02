import { useEffect, useRef, useState, type ReactNode } from "react";
import { HANDLIMIET, TOP } from "../../motor/src/tafel.ts";
import type { MogelijkeZet, Zicht } from "../../motor/src/index.ts";
import { EigenFamiliebord } from "./Familiebord.tsx";
import { achter, huisbeeld } from "./beelden.ts";
import { CATEGORIE, HUIS, inhoud, rijen, SPOORKLEUR, TEKENS } from "./spel.ts";
import { Icoon, kanHier, kleur, Nat, Pionnen, Teken, useBlad } from "./Deel.tsx";
import { fichenaam, huis, invloedskaartnaam, middeltekst, SPOORNAAM, techniekdelen } from "./teksten.ts";

const SPOREN = ["G", "T", "D", "I"] as const;
/** De eenmalige actie van elk huis in een paar woorden; de hele tekst staat in data/familieborden.csv. */
export const EENMALIG: Record<string, string> = {
  "FB-01": "ruil zonder ruilactie",
  "FB-02": "−2 geld op infra",
  "FB-03": "+1 snelheid",
  "FB-04": "win een gelijke stand",
  "FB-05": "laat opnieuw stemmen",
};

/**
 * Het eenmalige effect van een huis als kartonnen fiche: groen zolang het nog kan, grijs en vervaagd als het
 * gebruikt is. Bij gebruik (en bij terugnemen) draait het fiche zichtbaar om.
 */
export function Eenmalig({ id, tekst, kan = false, onClick }: { id: string; tekst?: string; kan?: boolean; onClick?(): void }) {
  const op = useBlad().zicht.families[id]!.gebruikt.includes("familiebord");
  const vorige = useRef(op);
  const [draait, zetDraait] = useState(false);
  useEffect(() => {
    if (vorige.current === op) return;
    vorige.current = op;
    zetDraait(true);
    const klok = window.setTimeout(() => zetDraait(false), 620);
    return () => window.clearTimeout(klok);
  }, [op]);
  const klasse = `eenmalig ${kan ? "kan" : ""} ${op && !kan ? "op" : ""} ${draait ? "draait" : ""}`;
  const binnen = <><span>{tekst ?? `Eenmalig: ${EENMALIG[id]}`}</span>{kan && <i>Kan nu</i>}</>;
  const titel = `${rijen.families[id]!.eenmalig_effect}${op ? " (gebruikt)" : ""}`;
  return onClick ? <button className={klasse} title={titel} onClick={onClick}>{binnen}</button> : <span className={klasse} title={titel}>{binnen}</span>;
}

export function Middelen({ id, zonderP = false }: { id: string; zonderP?: boolean }) {
  const { zicht } = useBlad();
  const f = zicht.families[id]!;
  if (f.geld === null) return null; // van een ander geheim (§3); haar pionnetjes en Incentives staan bij haar naam
  return (
    <div className="middelen">
      <span data-symbool="geld"><i className="munt groot">{f.geld}</i><small>Geld</small></span>
      <span><b><Teken naam="materiaal" maat={22} />{f.materialen}</b><small>Mat.</small></span>
      {!zonderP && <span className="pop"><Pionnen wie={id} P={f.P} vast={f.vasteP} /><small>Pop.</small></span>}
      <span><b><Teken naam="invloed" maat={22} />{f.invloed}</b><small>Invl.</small></span>
      <span><b><Teken naam="legitimiteit" maat={22} />{f.legitimiteit}</b><small>Leg.</small></span>
    </div>
  );
}

export function Sporen({ id }: { id: string }) {
  const { zicht } = useBlad();
  const { sporen } = zicht.families[id]!;
  return (
    <div className="sporen">
      {SPOREN.map((spoor) => (
        <div key={spoor} className="spoor" style={kleur(TEKENS.zeshoek[spoor]!.kleur)} title={`${SPOORNAAM[spoor]}: ${sporen[spoor]}. Goud: hier krijg je VP.`}>
          <Teken naam={spoor} maat={22} />
          {Array.from({ length: TOP[spoor] }, (_, i) => i + 1).map((n) => <i key={n} className={`${n <= sporen[spoor] ? "vol" : ""} ${[4, 6, 8, TOP[spoor]].includes(n) ? "vp" : ""}`}>{n}</i>)}
        </div>
      ))}
    </div>
  );
}

/** Beëindigen en ongedaan maken staan op beide schermen rechtsonder. */
export function Beurtknoppen() {
  const { spel, volgende, terug, drie } = useBlad();
  const ligt = drie?.hand ?? null;
  return (
    <div className="beurt" data-onderdeel="SCHERM-beurtknoppen">
      <button className="goud" disabled={!spel.kanVolgende || ligt?.moet === true} onClick={volgende} title={spel.staat.vraag ? "Volgende" : "Beurt beëindigen"} aria-label={spel.staat.vraag ? "Volgende" : "Beurt beëindigen"}><i className="sym" aria-hidden>▶</i><span className="woord">{spel.staat.vraag ? "Volgende" : "Beurt beëindigen"}</span></button>
      <button className="stil" disabled={!spel.kanTerug && !ligt} onClick={terug} title="Ongedaan maken" aria-label="Ongedaan maken"><i className="sym" aria-hidden>↶</i><span className="woord"> Ongedaan maken</span></button>
    </div>
  );
}

interface Stapelkaart {
  id: string;
  naam: string;
  regel: string;
  tint: string;
  kan: boolean;
  weg?: boolean;
}

/** Van elke kaart blijft de kopregel zichtbaar. Wat je nu kunt gebruiken, ligt vooraan. */
export function Stapel({ titel, kaarten }: { titel: string; kaarten: Stapelkaart[] }) {
  const { open } = useBlad();
  const rij = [...kaarten].sort((a, b) => Number(a.kan) - Number(b.kan));
  // Tabbladen: onder elkaar tot de kolom vol is, dan een kolom ernaast.
  const kolommen = Array.from({ length: Math.ceil(rij.length / PER_KOLOM) }, (_, i) => rij.slice(i * PER_KOLOM, (i + 1) * PER_KOLOM));
  return (
    <div className="stapel" style={{ flexGrow: Math.max(1, kolommen.length) }}>
      <span className="stapelkop"><span>{titel}</span><span>{kaarten.length}</span></span>
      <div className="tabkolommen">
        {kolommen.map((kolom, n) => (
          <div key={n} className="tabkolom">
            {kolom.map((k, i) => (
              <button key={`${k.id}${i}`} data-onderdeel={k.id} className={`${k.kan ? "kan" : ""} ${k.weg ? "getapt" : ""}`} style={{ ...kleur(k.tint), top: i * 21 }} onClick={() => open(k.id)}>
                <b>{k.naam}</b><small>{k.regel}</small>
              </button>
            ))}
          </div>
        ))}
        {rij.length === 0 && <span className="leegvak" />}
      </div>
    </div>
  );
}
const PER_KOLOM = 4;

/** De enginekaarten van een familie: haar techniek, en haar gesloten fiches (van een ander zie je alleen dat ze er liggen). */
export function enginekaarten(_id: string, f: { techniek: string[]; fiches: (string | null)[] }, kan: boolean, plek: string): Stapelkaart[] {
  return f.techniek.map((t): Stapelkaart => {
    const { tegel, tekst } = inhoud.techniek.get(t)!;
    // De tegel zelf is van de hele kolonie; van de familie is alleen de upgrade of enginekaart.
    const [naam, effect] = techniekdelen(tekst);
    return { id: tegel, naam, regel: effect, tint: "#0f7f8c", kan: false };
  }).concat(f.fiches.map((fiche): Stapelkaart => ({ id: plek, naam: "Fiche, gesloten", regel: fiche ? fichenaam(inhoud, fiche) : "", tint: "#5b6f8c", kan })));
}

/**
 * Staat de balk van je eigen familie vast onderaan (false), of klapt hij in tot een smalle regel en open je hem
 * via het tabje van je huis in de linkerbalk (true)? Lezing van de wens van 30-12-2026; hier terug te draaien.
 */
export const INKLAPBAAR = true;

/** De smalle regel onderaan als je familiebord dicht is: wie je bent, en de knoppen die altijd in beeld moeten zijn. */
export function Smallebalk({ voorraad }: { voorraad?: ReactNode }) {
  const { spel, zicht, balk, zetBalk, zetten, drie } = useBlad();
  const id = spel.kijker;
  const f = zicht.families[id]!;
  // Kun je iets doen dat op je dichte familiebord ligt, dan licht de regel goud op, net als elke andere plek op het bord.
  const kan = kanHier(zetten);
  if (balk === "weg") return <footer className="balk smal weg"><Beurtknoppen /></footer>;
  const hier = kan.has("huis") || kan.has("bezit") || f.invloedskaarten.some((x) => x !== null && kan.has(x));
  return (
    <footer className="balk smal" style={kleur(HUIS[id]!.kleur)} onClick={() => zetBalk("vast")} title="Klik om je familiebord te openen">
      <button data-onderdeel="SCHERM-huisbalk" className={hier ? "balkopen kan" : "balkopen"} onClick={() => zetBalk("vast")} title={hier ? "Je familiebord openen: daar kun je nu iets doen" : "Je familiebord openen"}>
        <i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={13} /></i><b>{huis(inhoud, id)}</b><Nat id={id} /><span>{f.invloedskaarten.filter((x) => x !== null).length} kaarten in de hand</span><em>familiebord openen ▴</em>
      </button>
      {voorraad && <span className="voorraadwrap" onClick={(e) => e.stopPropagation()}>{voorraad}</span>}
      <span className="knopwrap" onClick={(e) => e.stopPropagation()}><Beurtknoppen /></span>
      {drie && <button className="balkweg" title="Helemaal weg. Via je huisteken links haal je hem terug" aria-label="Je familiebord helemaal wegklikken" onClick={(e) => { e.stopPropagation(); zetBalk("weg"); }}>✕</button>}
    </footer>
  );
}

/** De invloedskaarten in je hand: welke klaarliggen, welke nu een effect hebben, en of je eenmalige effect nu kan. */
export function eigenHand(id: string, f: Zicht["families"][string], zicht: Zicht, zetten: MogelijkeZet[]) {
  const eenmaligKan = zetten.some((z) => !z.reden && (z.zet.soort === "herstemming" || (z.zet.soort === "snelheid" && z.zet.bron === "familiebord")));
  // Als middel kan elke kaart altijd; de gouden rand is voor een effect dat nu kan.
  const speelbaar = new Set(zetten.flatMap(({ zet, reden }) => (zet.soort === "invloedskaart" && zet.gebruik !== "middel" && !reden ? [zet.kaart] : [])));
  const klaar = zicht.beurt?.speler === id ? zicht.beurt.klaar.map((k) => k.kaart) : [];
  const hand = f.invloedskaarten.filter((x) => x !== null).map((kaart) => {
    const plek = klaar.indexOf(kaart);
    if (plek >= 0) klaar.splice(plek, 1);
    return { id: kaart, ligtKlaar: plek >= 0 };
  });
  return { hand, speelbaar, eenmaligKan };
}

export function Huisbalk() {
  const { spel, zicht, zetten, open, balk, zetBalk, drie } = useBlad();
  const id = spel.kijker;
  const f = zicht.families[id]!;
  const kan = kanHier(zetten);
  const { kleur: k, symbool } = HUIS[id]!;
  // Op de 3D-tafel ligt het goedgekeurde familiebord; het gewone bord houdt zijn eigen balk.
  if (drie) return (
    <footer data-onderdeel="SCHERM-huisbalk" className={`balk bord ${balk === "kijk" ? "zweeft" : ""}`} style={kleur(k)}>
      <EigenFamiliebord id={id} knoppen={balk === "vast" && <button className="balkdicht" title="Je familiebord inklappen" aria-label="Je familiebord wegklikken" onClick={() => zetBalk("dicht")}>✕</button>} />
    </footer>
  );
  const personen = [...f.kaarten, ...f.bezoek.map((b) => b.kaart)].map((kaart): Stapelkaart => {
    const { naam, categorie, effecttekst } = inhoud.ontwikkelingskaarten.get(kaart)!;
    return { id: kaart, naam, regel: effecttekst, tint: SPOORKLEUR[CATEGORIE[categorie]!.tint], kan: kan.has(kaart), weg: f.getapt.includes(kaart) };
  });
  const engine = enginekaarten(id, f, kan.has("bezit"), "bezit");
  const extra = kan.has("huis");
  const { hand, speelbaar, eenmaligKan } = eigenHand(id, f, zicht, zetten);
  return (
    <footer data-onderdeel="SCHERM-huisbalk" className={`balk ${balk === "kijk" ? "zweeft" : ""}`} style={kleur(k)}>
      {INKLAPBAAR && balk === "vast" && <button className="balkdicht" title="Je familiebord inklappen" aria-label="Je familiebord inklappen" onClick={() => zetBalk("dicht")}>▾</button>}
      <div data-onderdeel={`familie:${id}`} className="balkhuis" role="button" tabIndex={0} onClick={() => open(`familie:${id}`)} onKeyDown={(e) => e.key === "Enter" && open(`familie:${id}`)} title="Open je familiebord">
        <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="tint" />
        <small>Eigen homestead</small>
        <b>{huis(inhoud, id)}</b><Nat id={id} />
        <span className="rol"><Icoon naam={symbool} maat={12} /> {rijen.families[id]!.richting}</span>
        <Pionnen wie={id} P={f.P} vast={f.vasteP} groot />
        <span className="fichevak" onClick={(e) => e.stopPropagation()}><Eenmalig id={id} kan={extra} tekst={extra && !eenmaligKan ? "Extra's van je huis" : undefined} onClick={() => open(extra ? "huis" : `familie:${id}`)} /></span>
        <em>VP {f.vp}</em>
      </div>
      <div className="vak vak-middelen" data-onderdeel="SCHERM-middelen"><Middelen id={id} zonderP /></div>
      <div className="vak vak-sporen" data-onderdeel="SCHERM-sporen"><Sporen id={id} /></div>
      <div className="vak vak-eigen" data-onderdeel="SCHERM-eigen-kaarten">
        <span className="vakkop"><span className="kolomkop">Eigen kaarten</span><button onClick={() => open("bezit")}>alles bekijken ›</button></span>
        <div className="stapels"><Stapel titel="Engine" kaarten={engine} /><Stapel titel="Personen" kaarten={personen} /></div>
      </div>
      <div className="vak vak-hand" data-onderdeel="SCHERM-hand">
        <span className="vakkop"><span className="kolomkop">Hand · invloedskaarten</span><small>{hand.length} van {HANDLIMIET}</small></span>
        <div className="hand">
          {hand.map(({ id: kaart, ligtKlaar }, i) => {
            const { bord, grid } = inhoud.invloedskaarten.get(kaart)!;
            return (
              <button key={i} data-onderdeel={kaart} className={`${speelbaar.has(kaart) ? "kan" : ""} ${ligtKlaar ? "ligtklaar" : ""}`} style={{ left: `min(${i * 122}px, calc((100% - 116px) * ${i / Math.max(1, hand.length - 1)}))`, zIndex: i }} onClick={() => open(kaart)} title={`Invloedskaart: ${invloedskaartnaam(inhoud, kaart)}${ligtKlaar ? ", ligt klaar" : ""}`}>
                <b><Icoon naam="invloed" maat={11} /> {ligtKlaar ? "Ligt klaar" : middeltekst(inhoud, kaart)}</b><span /><small>{inhoud.invloedseffecten.get(bord)!.naam}</small><small>{inhoud.invloedseffecten.get(grid)!.naam}</small>
              </button>
            );
          })}
        </div>
      </div>
      <Beurtknoppen />
    </footer>
  );
}
