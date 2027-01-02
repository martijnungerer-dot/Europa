import type { ReactNode } from "react";
import { beeld, zegel } from "./beelden.ts";
import { Icoon, kanHier, useBlad } from "./Deel.tsx";
import { Schipbord } from "./Familiebord.tsx";
import { HUIS, inhoud } from "./spel.ts";
import { huis, SPOORNAAM } from "./teksten.ts";

/** De vorm van elk onderdeel, van de staart naar de neus, en waar zijn nummer staat. */
const VORM: Record<string, { vorm: ReactNode; x: number; y: number }> = {
  "GS-motor": { vorm: <path d="M46 44 L24 32 L12 32 L20 50 L10 60 L20 70 L12 88 L24 88 L46 76 Z" />, x: 32, y: 60 },
  "GS-roboticsbay": { vorm: <path d="M66 74 H122 L114 98 H74 Z" />, x: 94, y: 85 },
  "GS-boerderij": { vorm: <path d="M64 46 C64 10 124 10 124 46 Z" />, x: 94, y: 34 },
  "GS-terraformingkamer": { vorm: <circle cx="160" cy="30" r="21" />, x: 160, y: 30 },
  "GS-laboratorium": { vorm: <path d="M136 74 H184 V90 L174 102 H146 L136 90 Z" />, x: 160, y: 87 },
  "GS-generatieraad": { vorm: <path d="M196 46 V24 L208 14 H232 L244 24 V46 Z" />, x: 220, y: 31 },
  "GS-scheeps-ai": { vorm: <path d="M220 70 L240 84 L220 104 L200 84 Z" />, x: 220, y: 86 },
  "GS-brug": { vorm: <path d="M256 42 H276 C296 44 310 54 314 60 C310 66 296 76 276 78 H256 Z" />, x: 280, y: 60 },
};
const nummers = Object.keys(VORM);
/** Waar het onderdeel op het beeld van het schip zit, in procenten van links en van boven. */
const PLEK: Record<string, [number, number]> = {
  "GS-motor": [11, 49], "GS-roboticsbay": [27, 84], "GS-boerderij": [28, 15], "GS-terraformingkamer": [49, 13],
  "GS-laboratorium": [49, 86], "GS-generatieraad": [69, 17], "GS-scheeps-ai": [69, 84], "GS-brug": [89, 49],
};

/** Het schip van opzij: een gebouwd onderdeel krijgt de kleur van de familie, de rest is een stippellijn. */
function Schip({ genummerd = false }: { genummerd?: boolean }) {
  const { zicht } = useBlad();
  const gebouwd = zicht.generatieschip;
  const art = beeld("schip");
  if (art) {
    return (
      <div className="schiptekening schipart" style={{ backgroundImage: `url(${art})` }} role="img" aria-label={`Generatieschip, ${gebouwd.length} van de ${nummers.length} onderdelen gebouwd`}>
        {nummers.map((id, i) => {
          const wie = gebouwd.find((g) => g.deel === id)?.familie;
          const [x, y] = PLEK[id]!;
          return <span key={id} className={wie ? "af" : ""} style={{ left: `${x}%`, top: `${y}%` }}>{wie ? <Huisfiche wie={wie} /> : genummerd && i + 1}</span>;
        })}
      </div>
    );
  }
  return (
    <svg className="schiptekening" viewBox="0 0 324 116" role="img" aria-label={`Generatieschip, ${gebouwd.length} van de ${nummers.length} onderdelen gebouwd`}>
      <path className="romp" d="M46 50 H256 V70 H46 Z" />
      {nummers.map((id, i) => {
        const { vorm, x, y } = VORM[id]!;
        const wie = gebouwd.find((g) => g.deel === id)?.familie;
        return (
          <g key={id} className={wie ? "deel gebouwd" : "deel"} style={wie ? { fill: HUIS[wie]!.kleur } : undefined}>
            <title>{`${inhoud.generatieschip.get(id)!.naam}: ${wie ? `gebouwd door ${huis(inhoud, wie)}` : "nog niet gebouwd"}`}</title>
            {vorm}
            {genummerd && <text x={x} y={y}>{i + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
}

/** Onder Publieke Werken: hoe ver het schip is. */
export function Generatieschip() {
  const { zicht, zetten, open } = useBlad();
  return (
    <button data-onderdeel="generatieschip" className={`schipvak ${kanHier(zetten).has("generatieschip") ? "kan" : ""}`} onClick={() => open("generatieschip")} title="Bekijk de onderdelen van het generatieschip">
      <small>Generatieschip</small>
      <Schip />
      <small className="gewoon">{zicht.generatieschip.length} van {nummers.length} gebouwd</small>
    </button>
  );
}

/** Wat een onderdeel vraagt, in de tokens van de kaarten: het spoor met zijn niveau, en geld of populatie. */
export function Schipprijs({ deel }: { deel: string }) {
  const { spoor, niveau, geld, P } = inhoud.generatieschip.get(deel)!;
  const tekst = `${SPOORNAAM[spoor]} ${niveau}, kost ${[geld && `${geld} geld`, P && `${P} populatie`].filter(Boolean).join(" en ")}`;
  return (
    <span className="schipprijs" role="img" aria-label={tekst} title={tekst}>
      <b>{niveau}</b><img src={zegel(spoor)} alt="" />
      <i />
      {geld > 0 && <><b>{geld}</b><img src={zegel("geld")} alt="" /></>}
      {P > 0 && <><b>{P}</b><img src={zegel("populatie")} alt="" /></>}
    </span>
  );
}

/** Het fiche van de familie die iets bouwde: haar kleur en symbool. */
const Huisfiche = ({ wie }: { wie: string }) => <i className="huisfiche" style={{ background: HUIS[wie]!.kleur }}><Icoon naam={HUIS[wie]!.symbool} maat={15} /></i>;

export function Schipvenster() {
  const { zicht, drie } = useBlad();
  if (drie) return <Schipbord />;
  return (
    <>
      <Schip genummerd />
      <p className="zacht">Tweehonderd jaar onderweg, en niemand weet precies waarheen. Bouwen is een hoofdactie. Je bouwt hooguit één onderdeel per spoor.</p>
      <ol className="schipdelen">
        {nummers.map((id, i) => {
          const { naam, vp, sfeertekst } = inhoud.generatieschip.get(id)!;
          const wie = zicht.generatieschip.find((g) => g.deel === id)?.familie;
          return (
            <li key={id} data-onderdeel={id} className={wie ? "af" : ""}>
              <div className="art" style={beeld(id) ? { backgroundImage: `url(${beeld(id)})` } : undefined}><small>{i + 1}</small><span className="tokenplek" title={wie ? `Gebouwd door ${huis(inhoud, wie)}` : "Hier komt het token van de familie die dit bouwt"}>{wie && <Huisfiche wie={wie} />}</span></div>
              <div className="naam"><b>{naam}</b><em>{vp} VP</em></div>
              <Schipprijs deel={id} />
              <q>{sfeertekst}</q>
            </li>
          );
        })}
      </ol>
    </>
  );
}
