import { useEffect, useRef, useState } from "react";

export interface Antwoord {
  keus: "klopt" | "anders" | null;
  tekst: string;
}
interface Database {
  collection(pad: string): { onSnapshot(goed: (s: { docs: { id: string; data(): unknown }[] }) => void, fout?: (e: unknown) => void): () => void };
  doc(pad: string): { set(data: object): Promise<unknown> };
}
declare global {
  interface Window {
    claude?: { use(naam: "db"): Promise<Database | null> };
  }
}

const MAP = "antwoorden";
const LOKAAL = "europa-scenarios-antwoorden";
/** Wat nog niet online staat; na herladen gaat dat alsnog mee. */
const ONVERSTUURD = `${LOKAAL}-onverstuurd`;
const lees = (sleutel: string): Record<string, Antwoord> => {
  try {
    return JSON.parse(localStorage.getItem(sleutel) ?? "{}");
  } catch {
    return {};
  }
};
const schrijf = (sleutel: string, wat: Record<string, Antwoord>): void => {
  try {
    localStorage.setItem(sleutel, JSON.stringify(wat));
  } catch {
    // De browser kan opslag weigeren.
  }
};

export type Stand = "laden" | "online" | "lokaal" | "bewaren" | "mislukt";

/** De antwoorden per stap: online als dat kan, en altijd ook in deze browser. */
export function useAntwoorden() {
  const [antwoorden, zet] = useState(() => lees(LOKAAL));
  const [stand, zetStand] = useState<Stand>("laden");
  const db = useRef<Database | null>(null);
  /** Wat nog verstuurd moet worden; een oudere stand van de server mag dat niet overschrijven. */
  const open = useRef(useState(() => lees(ONVERSTUURD))[0]);
  const bezig = useRef(false);
  const klok = useRef(0);

  const verstuur = async (): Promise<void> => {
    if (bezig.current || !db.current) return;
    bezig.current = true;
    try {
      for (let id; (id = Object.keys(open.current)[0]); ) {
        const data = open.current[id]!;
        await db.current.doc(`${MAP}/${id}`).set({ ...data, bijgewerkt: new Date().toISOString() });
        if (open.current[id] === data) delete open.current[id];
        schrijf(ONVERSTUURD, open.current);
      }
      zetStand("online");
    } catch {
      zetStand("mislukt");
    }
    bezig.current = false;
  };

  useEffect(() => {
    let stop: (() => void) | undefined;
    let weg = false;
    const wacht = window.setTimeout(() => zetStand((s) => (s === "laden" ? "lokaal" : s)), 10_000);
    void (async () => {
      const gevonden = (await window.claude?.use("db").catch(() => null)) ?? null;
      if (weg) return;
      if (!gevonden) return zetStand("lokaal");
      db.current = gevonden;
      stop = gevonden.collection(MAP).onSnapshot(
        ({ docs }) => {
          const online = Object.fromEntries(docs.map((d) => [d.id, d.data() as Antwoord]));
          zet((oud) => ({ ...oud, ...online, ...open.current }));
          zetStand((s) => (s === "bewaren" ? s : "online"));
          if (Object.keys(open.current).length > 0) void verstuur();
        },
        () => zetStand("mislukt"),
      );
    })();
    return () => {
      weg = true;
      window.clearTimeout(wacht);
      stop?.();
    };
  }, []);

  const bewaar = (id: string, deel: Partial<Antwoord>): void => {
    const nieuw = { keus: null, tekst: "", ...antwoorden[id], ...deel };
    const schoon: Antwoord = { keus: nieuw.keus, tekst: nieuw.tekst };
    const alles = { ...antwoorden, [id]: schoon };
    zet(alles);
    open.current[id] = schoon;
    schrijf(LOKAAL, alles);
    schrijf(ONVERSTUURD, open.current);
    if (!db.current) return;
    zetStand("bewaren");
    window.clearTimeout(klok.current);
    klok.current = window.setTimeout(verstuur, 700);
  };
  return { antwoorden, stand, bewaar };
}
