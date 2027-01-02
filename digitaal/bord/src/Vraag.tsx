import { useState } from "react";
import { TEGEL_VP } from "../../motor/src/aanschaf.ts";
import { potprijs } from "../../motor/src/stappen.ts";
import type { Keuze } from "../../motor/src/index.ts";
import { noemPotdeel, Tafel } from "../../motor/src/tafel.ts";
import { isWet, wetkaart } from "../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../motor/src/wetten.ts";
import { inhoud } from "./spel.ts";
import { useBlad } from "./Deel.tsx";
import { huis, invloedskaartnaam, keuzetekst, middeltekst, plaatsnaam, schipkort, zettekst } from "./teksten.ts";

/** Bij de opzet en bij de handlimiet klik je de invloedskaarten zelf aan, met hun hele tekst. */
function Kaartkeus({ opties, gekozen, antwoord, kaartart }: { kaartart: ((id: string) => string | undefined) | undefined; opties: Keuze[]; gekozen: string | null; antwoord(keuze: Keuze): void }) {
  const [aan, zetAan] = useState<number[]>([]);
  const sets = opties.map((o) => (typeof o === "object" && "kaarten" in o ? o.kaarten : [o as string]));
  const nodig = sets[0]!.length;
  // Heb je een kaart dubbel, dan is er ook een optie met allebei.
  const kaarten = [...new Set(sets.flat())].flatMap((id) => (sets.some((s) => s.filter((x) => x === id).length > 1) ? [id, id] : [id]));
  const kies = (i: number) => {
    const nu = aan.includes(i) ? aan.filter((x) => x !== i) : [...aan, i].slice(-nodig);
    zetAan(nu);
    if (nu.length < nodig) return;
    const wil = nu.map((x) => kaarten[x]!).sort().join();
    antwoord(opties[sets.findIndex((s) => [...s].sort().join() === wil)]!);
  };
  return (
    <div className="kaartkeus">
      {kaarten.map((id, i) => {
        const { bord, grid } = inhoud.invloedskaarten.get(id)!;
        const art = kaartart?.(id);
        return (
          <button key={i} aria-label={art && invloedskaartnaam(inhoud, id)} className={(art ? "metkaart " : "") + (aan.includes(i) && (gekozen !== null || aan.length < nodig) ? "gekozen" : "")} aria-pressed={aan.includes(i)} onClick={() => kies(i)}>
            {art ? <img src={art} alt="" /> : <><b>{middeltekst(inhoud, id)}</b>
            {[bord, grid].map((e) => <span key={e}><strong>{inhoud.invloedseffecten.get(e)!.naam}.</strong> {inhoud.invloedseffecten.get(e)!.tekst}</span>)}</>}
          </button>
        );
      })}
    </div>
  );
}

const kaarttekst = (id: string) => {
  const { bord, grid } = inhoud.invloedskaarten.get(id)!;
  return `${middeltekst(inhoud, id)}. ${[bord, grid].map((e) => inhoud.invloedseffecten.get(e)!.tekst).join(" Of: ")}`;
};

/** De vraag die de motor stelt, met alle geldige antwoorden. */
export function Vraag({ inHand, kaartart }: { inHand?(schip: string): void; kaartart?(id: string): string | undefined }) {
  const { spel, zicht, antwoord, open } = useBlad();
  const { vraag, gevecht } = zicht;
  if (!vraag || spel.automaat) return null;
  const { werk, bezetter } = gevecht ? zicht.grid[gevecht.vak]! : { werk: null, bezetter: null };
  const gekozen = spel.concept?.soort === "antwoord" ? JSON.stringify(spel.concept.keuze) : null;
  const opGrid = !gevecht && vraag.opties.every((o) => typeof o === "object" && Object.keys(o).join() === "vak");
  const gekozenRoute = spel.concept?.soort === "antwoord" && typeof spel.concept.keuze === "object" && ("route" in spel.concept.keuze) ? spel.concept.keuze : null;
  // Een reis stel je op het grid samen; hier blijven dan alleen de andere antwoorden over.
  // Op de 3D-tafel kies je alleen het schip; waar het komt, wijs je op het grid aan.
  const schepen = inHand ? [...new Set(vraag.opties.flatMap((o) => (typeof o === "object" && "schip" in o && "vloot" in o ? [o.schip] : [])))] : [];
  const keuzes = vraag.reis || schepen.length > 0 ? vraag.opties.filter((o) => typeof o === "string" && o !== "basis") : vraag.opties;
  const tafel = new Tafel(spel.staat, inhoud);
  // Invloedskaarten ruil je open (§11): wat er geboden is, staat er helemaal bij.
  const stap = spel.staat.stappen[0];
  const bod = stap?.doe === "handel" ? [stap.zet.geef.invloedskaart, stap.zet.krijg.invloedskaart].filter((x) => x !== undefined) : [];
  const prijs = (keuze: Keuze) => {
    if (vraag.soort === "stem" && typeof keuze !== "string" && "variant" in keuze) {
      const { wet, herstemming } = zicht.wetten.stemming!;
      const { stembonus, pot } = wetkaart(wet).varianten[keuze.variant];
      return `bonus op de kaart: ${stembonus > 0 ? "+" : ""}${stembonus}${herstemming ? "" : `; de pot krijgt ${pot} geld`}`;
    }
    if (typeof keuze === "string" && isWet(keuze)) {
      const geldend = zicht.wetten.aangenomen.find((w) => w.wet === keuze);
      return geldend ? `nu geldt ${wetkaart(keuze).varianten[geldend.variant].naam}` : wetkaart(keuze).varianten.map((v) => v.naam).join(", ");
    }
    if (typeof keuze !== "string") return "speelt" in keuze ? inhoud.invloedseffecten.get(keuze.effect)!.tekst : null;
    if (vraag.soort === "handel" && inhoud.invloedskaarten.has(keuze)) return kaarttekst(keuze);
    const tegel = inhoud.tegels.get(keuze);
    if (vraag.soort === "pot-bouwt") return tegel ? `${noemPotdeel(potprijs(tafel, tegel.level))} uit de pot` : null;
    if (vraag.soort !== "aanschaf" && vraag.soort !== "bouwploeg") return null;
    if (!tegel) return null;
    // Huis Halden: kun je de tegel anders niet betalen, dan gaat het familiebord vanzelf mee (§4).
    const viaBord = zicht.families[vraag.speler]!.geld < tegelprijs(tafel, keuze);
    return `${tegelprijs(tafel, keuze)} geld en ${tegel.aanschafMaterialen} mat.${TEGEL_VP[tegel.level - 1] ? `, je krijgt ${TEGEL_VP[tegel.level - 1]} VP` : ""}${viaBord ? ". Gebruikt je familiebord: 2 geld korting" : ""}`;
  };
  return (
    <div className={vraag.reis ? "vraag opgrid reis" : opGrid ? "vraag opgrid" : "vraag"} data-onderdeel="SCHERM-keuzevenster" role="dialog" aria-label="Keuze">
      <div className="vraagkop">
        <small>{huis(inhoud, vraag.speler)}</small>
        <b>{vraag.tekst}</b>
      </div>
      {gevecht && (
        <p className="gevechtregel">
          Gevecht bij {plaatsnaam(inhoud, zicht, gevecht.vak)}, ronde {gevecht.ronde}:{" "}
          {[gevecht.aanvaller, ...(gevecht.verdediger ? [gevecht.verdediger] : [])].map((id) => {
            const vloot = zicht.vloten.find((v) => v.id === id);
            return vloot ? `${huis(inhoud, vloot.eigenaar)} (${vloot.schepen.map((s) => `${schipkort(s)}${s.schade > 0 ? `, ${s.schade} schade` : ""}`).join("; ")})` : "verslagen vloot";
          }).concat(werk ? [`verdedigingswerk van ${huis(inhoud, bezetter)} (${schipkort(werk)}${werk.schade > 0 ? `, ${werk.schade} schade` : ""})`] : []).join(" tegen ")}
        </p>
      )}
      {bod.length > 0 && kaartart ? <div className="kaartkeus">{bod.map((id) => <span key={id} className="metkaart"><img src={kaartart(id)} alt={invloedskaartnaam(inhoud, id)} /></span>)}</div> : bod.map((id) => <p key={id}><b>{invloedskaartnaam(inhoud, id)}.</b> {kaarttekst(id)}</p>)}
      {vraag.soort === "stem" && kaartart && <img className="stemkaart" src={kaartart(zicht.wetten.stemming!.wet)} alt="" />}
      {opGrid ? <p>Klik een oplichtend vakje aan.</p> : vraag.soort === "startkaarten" || vraag.soort === "handlimiet" ? <Kaartkeus kaartart={kaartart} key={vraag.speler + JSON.stringify(vraag.opties)} opties={vraag.opties} gekozen={gekozen} antwoord={antwoord} /> : <div className="antwoorden">
        {schepen.map((id) => <button key={id} onClick={() => inHand!(id)}>{/^\d-\d$/.test(id) ? `Een ${id}` : keuzetekst(inhoud, zicht, id)}</button>)}
        {keuzes.map((keuze) => {
          const sleutel = JSON.stringify(keuze);
          const art = typeof keuze === "string" ? kaartart?.(keuze) : undefined;
          if (art) return <button key={sleutel} className={`metkaart ${sleutel === gekozen ? "gekozen" : ""}`} aria-label={keuzetekst(inhoud, zicht, keuze)} onClick={() => antwoord(keuze)}><img src={art} alt="" /></button>;
          return (
            <button key={sleutel} className={sleutel === gekozen ? "gekozen" : ""} onClick={() => antwoord(keuze)}>
              {keuzetekst(inhoud, zicht, keuze)}
              {prijs(keuze) && <small>{prijs(keuze)}</small>}
            </button>
          );
        })}
      </div>}
      {vraag.incentive && <p>{spel.concept?.soort === "incentive" ? `Gekozen: ${zettekst(inhoud, zicht, spel.concept)}` : "Je mag eerst een Incentive plaatsen: klik iets op het bord aan."} <button className="klein" onClick={() => open("alles")}>Alle mogelijkheden</button></p>}
      {gekozenRoute && <p>Gekozen: {keuzetekst(inhoud, zicht, gekozenRoute)}</p>}
      {vraag.speler !== zicht.beurt?.speler && <p className="zacht">{spel.concept ? "Klopt het? Druk op Volgende." : "Je keuze staat pas vast als je op Volgende drukt."}</p>}
    </div>
  );
}
