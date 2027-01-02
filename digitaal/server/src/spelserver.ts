import { type Motor, Regelfout, type Staat, type Zet } from "../../motor/src/index.ts";
import { MOTORVERSIE } from "../../motor/src/partij.ts";

/** Wat het bord aan de spelserver kan vragen. `stand` is de stand die de speler voor zich had. */
export type Verzoek =
  | { doe: "begin"; partij: string }
  | { doe: "zet"; partij: string; stand: number; zet: Zet }
  | { doe: "terug"; partij: string; stand: number };

/** Roept een server_-functie uit schema.sql aan. */
export type Database = (functie: string, waarden: Record<string, unknown>) => Promise<unknown>;

interface Gelezen {
  status: string;
  stand: number;
  motorversie: number | null;
  inhoud: string | null;
  staat: Ingepakt | null;
  terug: Ingepakt[] | null;
  tafel: { familie: string; soort: "mens" | "ai" }[];
  /** De familie van wie het vraagt; null als die niet meespeelt. */
  familie: string | null;
}

/** Een fout die de speler mag lezen. */
export class Weigering extends Error {
  readonly status: number;
  constructor(tekst: string, status = 400) {
    super(tekst);
    this.status = status;
  }
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function leesVerzoek(ruw: unknown): Verzoek {
  const v = ruw as Partial<Record<"doe" | "partij" | "stand" | "zet", unknown>> | null;
  const goed =
    typeof v === "object" && v !== null && typeof v.partij === "string" && UUID.test(v.partij) &&
    (v.doe === "begin" || (Number.isInteger(v.stand) && (v.doe === "terug" || (v.doe === "zet" && typeof v.zet === "object" && v.zet !== null))));
  if (!goed) throw new Weigering("Dit verzoek begrijpt de server niet");
  return v as Verzoek;
}

/**
 * De staat gaat als tekst de database in. Postgres zet de sleutels van jsonb in een eigen volgorde, en de motor
 * loopt de families soms in de volgorde van de staat langs. Dan zou naspelen een ander logboek geven.
 */
interface Ingepakt { json: string }
const pakIn = (staat: Staat): Ingepakt => ({ json: JSON.stringify(staat) });
const pakUit = (staat: Ingepakt): Staat => JSON.parse(staat.json) as Staat;

export const aanZet = (staat: Staat): string | null => staat.vraag?.speler ?? staat.beurt?.speler ?? null;
/** Wat de hele tafel ziet: bij een anonieme vraag niet op wie er gewacht wordt (§14). */
const toonAanZet = (staat: Staat): string | null => (staat.vraag?.anoniem ? null : aanZet(staat));

/** Per familie wat zij mag zien. Wie een ruilvraag krijgt, ziet het hele bod (§11). De mogelijke zetten gaan alleen naar wie aan zet is. */
export function zichten(motor: Motor, staat: Staat, terug: Staat[]): Record<string, unknown> {
  const nu = aanZet(staat);
  return Object.fromEntries(
    Object.keys(staat.families).map((familie) => [
      familie,
      { zicht: { ...motor.zicht(staat, familie), ...(familie === nu && staat.stappen[0]?.doe === "handel" && { bod: staat.stappen[0] }) }, zetten: familie === nu ? motor.zetten(staat) : [], kan_terug: familie === nu && familie === staat.beurt?.speler && terug.length > 0 },
    ]),
  );
}

/** Voert een verzoek uit en geeft de nieuwe stand terug. `door` is het account, gecontroleerd door Supabase. */
export async function verwerk(motor: Motor, database: Database, door: string, verzoek: Verzoek): Promise<{ stand: number }> {
  const p = (await database("server_lees", { p_partij: verzoek.partij, p_door: door })) as Gelezen | null;
  if (!p?.familie) throw new Weigering("Je speelt niet mee in deze partij", 403);
  const vast = { p_partij: verzoek.partij, p_door: door };

  if (verzoek.doe === "begin") {
    if (p.status !== "open") throw new Weigering("Deze partij is al begonnen");
    // Wie het zaad kent, kent alle stapels. Het wordt hier geloot en verlaat de server niet.
    const opties = { zaad: crypto.randomUUID(), families: p.tafel.map((t) => t.familie) };
    const { staat, gebeurtenissen } = regels(() => motor.nieuwSpel(opties));
    return { stand: (await database("server_begin", {
      ...vast, p_motorversie: MOTORVERSIE, p_inhoud: motor.kenmerk, p_opties: opties, p_staat: pakIn(staat),
      p_zichten: zichten(motor, staat, []), p_gebeurtenissen: gebeurtenissen, p_aan_zet: toonAanZet(staat),
    })) as number };
  }

  if (p.status !== "bezig" || !p.staat) throw new Weigering("Deze partij loopt niet");
  if (p.motorversie !== MOTORVERSIE || p.inhoud !== motor.kenmerk) {
    throw new Weigering("Deze partij is begonnen met een oudere versie van de regels en kan niet verder", 409);
  }
  if (p.stand !== verzoek.stand) throw new Weigering("De stand is intussen veranderd", 409);
  const terug = (p.terug ?? []).map(pakUit);

  if (verzoek.doe === "terug") {
    const vorige = terug.at(-1);
    if (!vorige) throw new Weigering("Er is niets dat je ongedaan kunt maken");
    const rest = terug.slice(0, -1);
    return { stand: (await database("server_terug", {
      ...vast, p_stand: p.stand, p_familie: p.familie, p_staat: pakIn(vorige), p_terug: rest.map(pakIn), p_zichten: zichten(motor, vorige, rest), p_aan_zet: toonAanZet(vorige),
    })) as number };
  }

  const { zet } = verzoek;
  if (zet.speler !== p.familie) throw new Weigering("Dit is niet jouw familie", 403);
  const oud = pakUit(p.staat);
  if (aanZet(oud) !== p.familie) throw new Weigering("Je bent niet aan zet");
  const uit = regels(() => motor.doe(oud, zet));
  // Dezelfde regel als Partij.doe in de motor: terugnemen kan binnen de beurt, tot er nieuwe informatie vrijkomt.
  // Doet een ander iets in jouw beurt, dan is dat altijd nieuwe informatie.
  const nieuw = uit.onthuld || oud.beurt?.speler !== zet.speler || zet.soort === "beeindig-beurt" ? [] : [...terug, oud];
  return { stand: (await database("server_zet", {
    ...vast, p_stand: p.stand, p_zet: zet, p_staat: pakIn(uit.staat), p_terug: nieuw.map(pakIn), p_zichten: zichten(motor, uit.staat, nieuw),
    p_gebeurtenissen: uit.gebeurtenissen, p_aan_zet: toonAanZet(uit.staat), p_klaar: uit.staat.fase === "einde",
  })) as number };
}

/** Een regelfout is voor de speler. Loopt de motor ergens anders op vast, dan was de zet onzin of zit er een fout in de motor. */
function regels<T>(voer: () => T): T {
  try {
    return voer();
  } catch (fout) {
    if (fout instanceof Regelfout) throw new Weigering(fout.message);
    console.error(fout);
    throw new Weigering("Deze zet kan de regelmotor niet uitvoeren");
  }
}
