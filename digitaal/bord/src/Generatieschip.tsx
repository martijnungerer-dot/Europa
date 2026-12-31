import type { ReactNode } from "react";
import { SCHIP_VANAF, SCHIPDELEN_PER_GENERATIE } from "../../motor/src/generatieschip.ts";
import { useBlad } from "./Deel.tsx";
import { HUIS, inhoud } from "./spel.ts";
import { huis, SPOORNAAM } from "./teksten.ts";

/** De vorm van elk onderdeel, van de staart naar de neus, en waar zijn nummer staat. */
const VORM: Record<string, { vorm: ReactNode; x: number; y: number }> = {
  "GS-motor": { vorm: <path d="M46 44 L24 32 L12 32 L20 50 L10 60 L20 70 L12 88 L24 88 L46 76 Z" />, x: 32, y: 60 },
  "GS-dronebay": { vorm: <path d="M66 74 H122 L114 98 H74 Z" />, x: 94, y: 85 },
  "GS-boerderij": { vorm: <path d="M64 46 C64 10 124 10 124 46 Z" />, x: 94, y: 34 },
  "GS-terraformingkamer": { vorm: <circle cx="160" cy="30" r="21" />, x: 160, y: 30 },
  "GS-laboratorium": { vorm: <path d="M136 74 H184 V90 L174 102 H146 L136 90 Z" />, x: 160, y: 87 },
  "GS-generatieraad": { vorm: <path d="M196 46 V24 L208 14 H232 L244 24 V46 Z" />, x: 220, y: 31 },
  "GS-scheeps-ai": { vorm: <path d="M220 70 L240 84 L220 104 L200 84 Z" />, x: 220, y: 86 },
  "GS-brug": { vorm: <path d="M256 42 H276 C296 44 310 54 314 60 C310 66 296 76 276 78 H256 Z" />, x: 280, y: 60 },
};
const nummers = Object.keys(VORM);

/** Het schip van opzij: een gebouwd onderdeel krijgt de kleur van de familie, de rest is een stippellijn. */
function Schip({ genummerd = false }: { genummerd?: boolean }) {
  const { zicht } = useBlad();
  const gebouwd = zicht.generatieschip;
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
  const { zicht, open } = useBlad();
  return (
    <button className="schipvak" onClick={() => open("generatieschip")} title="Bekijk de onderdelen van het generatieschip">
      <small>Generatieschip</small>
      <Schip />
      <small className="gewoon">{zicht.generatie < SCHIP_VANAF ? `bouwen vanaf generatie ${SCHIP_VANAF}` : `${zicht.generatieschip.length} van ${nummers.length} gebouwd`}</small>
    </button>
  );
}

export function Schipvenster() {
  const { zicht } = useBlad();
  return (
    <>
      <Schip genummerd />
      <p className="zacht">Tweehonderd jaar onderweg, en niemand weet precies waarheen. Bouwen kan in de statusfase, vanaf generatie {SCHIP_VANAF}: hooguit {SCHIPDELEN_PER_GENERATIE} onderdelen per generatie, en één per spoor per familie.</p>
      <ol className="schipdelen">
        {nummers.map((id) => {
          const { naam, spoor, niveau, geld, materialen, vp, sfeertekst } = inhoud.generatieschip.get(id)!;
          const wie = zicht.generatieschip.find((g) => g.deel === id)?.familie;
          return (
            <li key={id}>
              <b>{naam}</b> <em>{vp} VP</em>
              <span>{wie ? <><i className="stip" style={{ background: HUIS[wie]!.kleur }} /> Gebouwd door {huis(inhoud, wie)}</> : `${SPOORNAAM[spoor]} ${niveau} · ${geld} geld · ${materialen} mat.`}</span>
              <q>{sfeertekst}</q>
            </li>
          );
        })}
      </ol>
    </>
  );
}
