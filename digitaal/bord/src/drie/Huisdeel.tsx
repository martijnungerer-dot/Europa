import type { CSSProperties, ReactNode } from "react";
import { incentivebeloning, incentivevoorraad } from "../../../motor/src/incentives.ts";
import { HANDLIMIET } from "../../../motor/src/tafel.ts";
import type { Vloot, Zicht } from "../../../motor/src/index.ts";
import { incentivefiche, pionbeeld } from "../beelden.ts";
import { Ficheteken, Icoon, kleur, Teken, useBlad } from "../Deel.tsx";
import { Familiebord, type Huisdeelnaam } from "../Familiebord.tsx";
import { HUIS, inhoud, rijen } from "../spel.ts";
import { TECHTEKENS, techteken } from "../techtekens.ts";
import { huis, schipkort, techniekdelen, vlootnaam } from "../teksten.ts";
import { scheepsvorm } from "./doelwitten.ts";
import { fichehand, incentivehand, Kaartzicht, pionhand } from "./Kaart.tsx";
import { Stukplaatje } from "./stukbeeld.tsx";

/*
 * Eén deel van een familiebord, of één vloot, groot vastgezet naast de andere kaarten (wens van Martijn, 2-1-2027).
 * `deel:<huis>:<deel>` of `vloot:<id>`.
 */
export const isDeel = (id: string): boolean => /^(deel|vloot):/.test(id);
const KAART = 680 / 1051;
const ruim = (id: string) => { const [, wie, deel] = id.split(":"); return { wie: wie!, deel: deel as Huisdeelnaam }; };
const vlootVan = (id: string, zicht: Zicht): Vloot | undefined => zicht.vloten.find((v) => `vloot:${v.id}` === id);
const handVan = (wie: string, zicht: Zicht) => zicht.families[wie]!.invloedskaarten.filter((k) => k !== null);
const personen = (wie: string, zicht: Zicht) => { const f = zicht.families[wie]!; return [...f.kaarten, ...f.bezoek.map((b) => b.kaart)]; };

/** Hoe breed een deel hooguit is, en hoe hoog bij die breedte. Kaarten liggen naast elkaar, vanaf zes in twee rijen. */
export function deelmaat(id: string, zicht: Zicht): { breed: number; hoog: number } {
  if (id.startsWith("vloot:")) {
    const n = Math.max(1, vlootVan(id, zicht)?.schepen.length ?? 1);
    return { breed: Math.max(330, n * 230 + 28), hoog: 410 };
  }
  const { wie, deel } = ruim(id);
  const rij = (n: number, v: number, b: number) => {
    const naast = n > 5 ? Math.ceil(n / 2) : Math.max(1, n);
    const breed = Math.max(360, naast * b + 28);
    return { breed, hoog: n === 0 ? 130 : 66 + Math.ceil(n / naast) * (b / v) };
  };
  switch (deel) {
    case "hand": return rij(handVan(wie, zicht).length, KAART, 250);
    case "personages": return rij(personen(wie, zicht).length, 1480 / 2072, 270);
    case "techniek": return rij(zicht.families[wie]!.techniek.length, KAART, 210);
    case "fiches": return { breed: 400, hoog: 66 + Math.max(1, zicht.families[wie]!.fiches.length) * 104 };
    case "sporen": return { breed: 660, hoog: 660 * 0.468 };
    case "middelen": return { breed: 400, hoog: 190 };
    case "populatie": return { breed: 360, hoog: 250 };
    case "incentives": return { breed: 440, hoog: 210 };
    case "eenmalig": return { breed: 440, hoog: 190 };
  }
}

/** Alles staat in eenheden van 1 pixel op volle grootte en krimpt mee als er minder plaats is. */
export function Huisdeel({ id, breed }: { id: string; breed: number }) {
  const { zicht } = useBlad();
  const maat = deelmaat(id, zicht);
  const s = breed / maat.breed;
  const vloot = vlootVan(id, zicht);
  const eigenaar = id.startsWith("vloot:") ? vloot?.eigenaar ?? null : ruim(id).wie;
  return (
    <div className="kaartzicht huisdeel" data-onderdeel={id} style={{ width: breed, height: maat.hoog * s, ...kleur(eigenaar ? HUIS[eigenaar]!.kleur : "#3a3f47") }}>
      <div className="hd" style={{ width: maat.breed, height: maat.hoog, transform: `scale(${s})` }}>
        {id.startsWith("vloot:") ? vloot && <Schepen vloot={vloot} /> : <Inhoud {...ruim(id)} breed={maat.breed} />}
      </div>
    </div>
  );
}

const Titel = ({ wie, children, rechts }: { wie: string | null; children: ReactNode; rechts?: ReactNode }) => (
  <header>{wie && <i className="zegel"><Icoon naam={HUIS[wie]!.symbool} maat={18} /></i>}<b>{children}</b>{wie && <small>{huis(inhoud, wie)}</small>}{rechts && <em>{rechts}</em>}</header>
);
const Leeg = ({ children }: { children: string }) => <p className="hd-leeg">{children}</p>;

function Inhoud({ wie, deel, breed }: { wie: string; deel: Huisdeelnaam; breed: number }) {
  const blad = useBlad();
  const { zicht, spel, open } = blad;
  const drie = blad.drie!;
  const f = zicht.families[wie]!;
  const eigen = wie === spel.kijker && !spel.bedekt && !spel.automaat;
  const pak = (hand: ReturnType<typeof pionhand>, nee: string) => (hand ? drie.pak(drie.hand?.titel === hand.titel ? null : hand) : drie.zeg(nee));
  switch (deel) {
    case "populatie": {
      const hand = eigen ? pionhand(blad) : null;
      const plekken = Math.max(3, f.vasteP, f.P);
      return (
        <>
          <Titel wie={wie} rechts={`${f.P} beschikbaar`}>Populatie</Titel>
          <div className="hd-pionnen">
            {Array.from({ length: plekken }, (_, i) => (
              <button key={i} data-hand data-symbool="populatie" className={`${i < f.vasteP ? "" : "extra"} ${hand && i < f.P ? "kan" : ""}`} disabled={!eigen || i >= f.P} aria-label="Pak een populatie" onClick={() => pak(hand, "Je kunt nu nergens populatie gebruiken.")}>
                {i < f.P && <img src={pionbeeld(wie)} alt="" draggable={false} />}
              </button>
            ))}
          </div>
        </>
      );
    }
    case "incentives": {
      const { gewoon, ultiem } = incentivevoorraad(zicht, wie);
      const hand = eigen ? incentivehand(blad) : null;
      const ligt = [gewoon > 0, ultiem > 0, gewoon > 1, gewoon > 2];
      return (
        <>
          <Titel wie={wie} rechts={`${gewoon + ultiem} over`}>Incentives</Titel>
          <div className="hd-incentives">
            {ligt.map((daar, i) => (
              <button key={i} data-hand data-symbool={i === 1 ? "ultieme-incentive" : "incentive"} className={`${hand && daar ? "kan" : ""} ${i === 1 ? "ultiem" : ""}`} disabled={!eigen || !daar} aria-label={i === 1 ? "Ultieme Incentive" : "Incentive"} onClick={() => pak(hand, "Je kunt nu geen Incentive plaatsen.")}>
                {daar && <img src={incentivefiche(wie, i === 1 ? "ultiem" : incentivebeloning(f.sporen.I))} alt="" draggable={false} />}
                <small>vanaf I {[1, 4, 7, 10][i]}</small>
              </button>
            ))}
          </div>
        </>
      );
    }
    case "eenmalig": {
      const op = f.gebruikt.includes("familiebord");
      return (
        <>
          <Titel wie={wie} rechts={op ? "gebruikt" : "nog te gebruiken"}>1× per spel</Titel>
          <div className={`hd-eenmalig ${op ? "op" : ""}`}><p>{rijen.families[wie]!.eenmalig_effect}</p><i className={`fb-token ${op ? "op" : ""}`}>{op ? "✕" : "1×"}</i></div>
        </>
      );
    }
    case "middelen":
      return (
        <>
          <Titel wie={wie}>Middelen</Titel>
          <div className="hd-middelen">
            <span data-symbool="geld"><i className="munt">{f.geld}</i><small>Geld</small></span>
            {([["materiaal", f.materialen, "Materiaal"], ["invloed", f.invloed, "Invloed"], ["legitimiteit", f.legitimiteit, "Legitimiteit"]] as const).map(([wat, n, naam]) => <span key={wat}><b><Teken naam={wat} maat={44} />{n}</b><small>{naam}</small></span>)}
          </div>
        </>
      );
    // De sporen zijn het onderste stuk van het goedgekeurde bord zelf.
    case "sporen":
      return <div className="hd-sporen"><Familiebord id={wie} /></div>;
    case "hand": {
      const hand = handVan(wie, zicht);
      return (
        <>
          <Titel wie={wie} rechts={`${hand.length} van ${HANDLIMIET}`}>Invloedskaarten</Titel>
          {hand.length === 0 ? <Leeg>Geen kaarten in de hand.</Leeg> : <Rij n={hand.length} breed={breed}>{(b) => hand.map((k, i) => <Kaartzicht key={i} id={k} breed={b} actief />)}</Rij>}
        </>
      );
    }
    case "personages": {
      const kaarten = personen(wie, zicht);
      return (
        <>
          <Titel wie={wie}>Personages</Titel>
          {kaarten.length === 0 ? <Leeg>Nog geen personages.</Leeg> : <Rij n={kaarten.length} breed={breed}>{(b) => kaarten.map((k) => <div key={k} className={f.getapt.includes(k) ? "getapt" : ""}><Kaartzicht id={k} breed={b} actief={eigen} /></div>)}</Rij>}
        </>
      );
    }
    case "techniek":
      return (
        <>
          <Titel wie={wie}>Upgrades en engine</Titel>
          {f.techniek.length === 0 ? <Leeg>Nog geen upgrades of enginekaarten.</Leeg> : (
            <Rij n={f.techniek.length} breed={breed} max={210}>{(b) => f.techniek.map((t) => {
              const { tegel, tekst } = inhoud.techniek.get(t)!;
              const [naam, effect] = techniekdelen(tekst);
              const upgrade = t.endsWith(":upgrade");
              return <button key={t} className="hd-techniek" style={{ width: b, height: b / KAART }} onClick={() => open(tegel)}><small>{upgrade ? "Upgrade" : "Enginekaart"}</small><b>{naam}</b><Icoon naam={upgrade ? "upgrade" : "engine"} maat={64} /><span>{effect}</span></button>;
            })}</Rij>
          )}
        </>
      );
    case "fiches":
      return (
        <>
          <Titel wie={wie}>Technologiefiches</Titel>
          {f.fiches.length === 0 && <Leeg>Geen technologiefiches.</Leeg>}
          {f.fiches.map((fiche, i) => {
            const hand = eigen && fiche ? fichehand(blad, fiche) : null;
            const teken = fiche ? TECHTEKENS[techteken(inhoud.techniek.get(fiche)!.tekst) ?? "werk"]! : null;
            return (
              <button key={i} data-hand className={`hd-fiche ${hand ? "kan" : ""}`} disabled={!eigen} onClick={() => pak(hand, "Dit fiche kan nu op geen schip.")}>
                <i><Ficheteken fiche={fiche} /></i>
                <span><b>{teken?.naam ?? "Gesloten fiche"}</b><small>{teken?.uitleg ?? "Alleen de eigenaar weet wat het is."}</small></span>
              </button>
            );
          })}
        </>
      );
  }
}

function Rij({ n, breed, max = 270, children }: { n: number; breed: number; max?: number; children(b: number): ReactNode }) {
  const naast = n > 5 ? Math.ceil(n / 2) : n;
  const b = Math.min(max, (breed - 28) / naast) - 8;
  return <div className="hd-rij" style={{ "--naast": naast } as CSSProperties}>{children(b)}</div>;
}

/** Een vloot: elk schip zoals het op tafel staat, met aanval, verdediging, schade en zijn technologiefiche. */
function Schepen({ vloot }: { vloot: Vloot }) {
  const { zicht } = useBlad();
  const k = vloot.eigenaar ? HUIS[vloot.eigenaar]!.kleur : "#23262c";
  return (
    <>
      <Titel wie={vloot.eigenaar}>{vloot.eigenaar ? vlootnaam(inhoud, zicht, vloot.id).replace(/^v(loot \d+).*?( bij .*)?$/, "V$1$2") : "Piraten"}</Titel>
      <div className="hd-schepen">
        {vloot.schepen.map((s) => {
          const teken = s.fiche ? TECHTEKENS[techteken(inhoud.techniek.get(s.fiche)?.tekst) ?? "werk"]! : null;
          return (
            <section key={s.id} aria-label={`Schip ${schipkort(s)}${s.schade > 0 ? `, ${s.schade} schade` : ""}`}>
              <Stukplaatje stuk={{ soort: "vloot", kleur: k, schepen: [{ t: scheepsvorm(s.aanval, s.verdediging) }], hoek: -0.45 }} breed={190} />
              <span className="hd-stand"><Teken naam="aanval" maat={30} />{s.aanval}<Teken naam="verdediging" maat={30} />{s.verdediging}{s.schade > 0 && <em>{s.schade} schade</em>}</span>
              {teken ? <div className="hd-fiche"><i><Ficheteken fiche={s.fiche!} /></i><span><b>{teken.naam}</b><small>{teken.uitleg}</small></span></div> : <small className="hd-zonder">{s.drone ? "Drone: weg aan het einde van de generatie" : "Geen technologiefiche"}</small>}
            </section>
          );
        })}
      </div>
    </>
  );
}
