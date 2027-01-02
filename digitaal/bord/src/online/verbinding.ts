import { createClient, FunctionsHttpError, type Session } from "@supabase/supabase-js";
import type { Gebeurtenis, MogelijkeZet } from "../../../motor/src/index.ts";
import { MOTORVERSIE } from "../../../motor/src/partij.ts";
import type { Lijn, Tafelstand } from "./onlineverloop.ts";

// Deze twee mogen openbaar zijn: wat iemand ziet of mag, bepalen de login en de regels in de database.
const ADRES: string = import.meta.env.VITE_SUPABASE_URL ?? "https://goyvsbthyzrtheejaurj.supabase.co";
const SLEUTEL: string = import.meta.env.VITE_SUPABASE_KEY ?? "sb_publishable_yQFxRasuDceVHIml1O_E2Q_DhqkK3xL";
export const WACHTWOORD_MINIMAAL = 12;

const supabase = createClient(ADRES, SLEUTEL, { auth: { storageKey: "europa-login", detectSessionInUrl: false } });

export interface Speler { id: string; naam: string }
export interface Stoel { familie: string; speler: string | null }
export interface Partijrij {
  id: string;
  naam: string;
  code: string;
  status: "open" | "bezig" | "klaar" | "gestopt";
  aantal: number;
  maker: string | null;
  motorversie: number | null;
  aangemaakt: string;
  /** Leeg als de tafel niet mag weten op wie er gewacht wordt. */
  aan_zet: string | null;
  stoelen: Stoel[];
}

const GEEN_VERBINDING = "Geen verbinding met de server. Controleer je internet en probeer het opnieuw.";
/** Maakt van een fout van Supabase een zin voor de speler. Wat de database zelf weigert, is al in gewone taal. */
function uitleg({ message, code, status }: { message: string; code?: string | undefined; status?: number | undefined }): string {
  if (code === "invalid_credentials") return "Dit e-mailadres en wachtwoord horen niet bij elkaar.";
  if (code === "over_request_rate_limit" || status === 429) return "Er is te vaak geprobeerd. Wacht een paar minuten en probeer het dan opnieuw.";
  if (code === "same_password") return "Kies een ander wachtwoord dan je huidige.";
  if (code === "weak_password") return `Dit wachtwoord is te makkelijk. Neem minstens ${WACHTWOORD_MINIMAAL} tekens.`;
  if (code === "reauthentication_needed") return "Log eerst opnieuw in en wijzig dan je wachtwoord.";
  if (code === "P0001" || /uitnodiging/i.test(message)) return message;
  if (code === "user_already_exists" || code === "email_exists") return "Er is al een account met dit e-mailadres. Kies Inloggen.";
  if (code === "email_address_invalid" || code === "validation_failed") return "Dit e-mailadres klopt niet.";
  if (code === "signup_disabled") return "Inschrijven staat op dit moment uit.";
  if (code === "23514") return "Deze gegevens kloppen niet. Kijk de naam en de familie na.";
  if (/fetch|network|load failed/i.test(message)) return GEEN_VERBINDING;
  return `Dat lukte niet (${message}).`;
}
function goed(antwoord: { data: unknown; error: { message: string; code?: string | undefined; status?: number | undefined } | null }): unknown {
  if (antwoord.error) throw new Error(uitleg(antwoord.error));
  return antwoord.data;
}

export const login = {
  /** Roept `zie` meteen aan met de login die er nog was, en daarna bij elke verandering. */
  volg(zie: (wie: string | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_, sessie: Session | null) => zie(sessie?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  },
  async in(email: string, password: string): Promise<void> {
    goed(await supabase.auth.signInWithPassword({ email, password }));
  },
  /** Een nieuw account. `uitnodiging` is de code van een partij met een vrije plaats; de database kijkt die na. */
  async schrijfIn(email: string, password: string, naam: string, uitnodiging: string): Promise<void> {
    const { session } = goed(await supabase.auth.signUp({ email, password, options: { data: { naam, uitnodiging } } })) as { session: Session | null };
    if (!session) throw new Error("Je account is gemaakt, maar je bent nog niet ingelogd. Kies Inloggen.");
  },
  async uit(): Promise<void> {
    // Alleen op dit apparaat; lukt het afmelden bij de server niet, dan is de login hier toch weg.
    await supabase.auth.signOut({ scope: "local" });
  },
  async wijzigWachtwoord(password: string): Promise<void> {
    goed(await supabase.auth.updateUser({ password }));
  },
};

const KOLOMMEN = "id, naam, code, status, aantal, maker, motorversie, aangemaakt, aan_zet, stoelen (familie, speler, plaats)";
type Ruwerij = Omit<Partijrij, "stoelen"> & { stoelen: (Stoel & { plaats: number })[] };
const opPlaats = (p: Ruwerij): Partijrij => ({ ...p, stoelen: p.stoelen.toSorted((a, b) => a.plaats - b.plaats) });

export const lobby = {
  async namen(): Promise<Record<string, string>> {
    return Object.fromEntries((goed(await supabase.from("spelers").select("id, naam")) as Speler[]).map((s) => [s.id, s.naam]));
  },
  async wijzigNaam(id: string, naam: string): Promise<void> {
    goed(await supabase.from("spelers").update({ naam }).eq("id", id).select("id").single());
  },
  async partijen(): Promise<Partijrij[]> {
    return (goed(await supabase.from("partijen").select(KOLOMMEN).order("aangemaakt", { ascending: false }).limit(50)) as Ruwerij[]).map(opPlaats);
  },
  async partij(id: string): Promise<Partijrij | null> {
    const rij = goed(await supabase.from("partijen").select(KOLOMMEN).eq("id", id)) as Ruwerij[];
    return rij[0] ? opPlaats(rij[0]) : null;
  },
  async maak(naam: string, aantal: number, familie: string): Promise<string> {
    return (goed(await supabase.rpc("maak_partij", { p_naam: naam, p_aantal: aantal, p_familie: familie })) as { id: string }).id;
  },
  async bekijk(code: string): Promise<{ partij: string; naam: string; aantal: number; bezet: string[] }> {
    const [p] = goed(await supabase.rpc("bekijk_code", { p_code: code })) as { partij: string; naam: string; aantal: number; bezet: string[] }[];
    if (!p) throw new Error("Deze code klopt niet, of de partij is al begonnen.");
    return p;
  },
  async doeMee(code: string, familie: string): Promise<string> {
    return goed(await supabase.rpc("neem_plaats", { p_code: code, p_familie: familie })) as string;
  },
  async verlaat(partij: string): Promise<void> {
    goed(await supabase.rpc("verlaat_partij", { p_partij: partij }));
  },
  async stop(partij: string): Promise<void> {
    goed(await supabase.rpc("stop_partij", { p_partij: partij }));
  },
  begin: (partij: string): Promise<void> => spelserver({ doe: "begin", partij }),
};

async function spelserver(verzoek: object): Promise<void> {
  // Frankfurt, naast de database: elke zet gaat er een paar keer heen en weer. Anders kiest Supabase de plek dicht bij de speler.
  // In het adres, want de optie `region` stuurt een kop mee die de browser niet doorlaat.
  const { error } = await supabase.functions.invoke("spelserver?forceFunctionRegion=eu-central-1", { body: verzoek });
  if (!error) return;
  const antwoord = error instanceof FunctionsHttpError ? ((await (error.context as Response).json().catch(() => null)) as { fout?: string } | null) : null;
  throw new Error(antwoord?.fout ?? (error instanceof FunctionsHttpError ? "De spelserver gaf een fout. Probeer het nog een keer." : GEEN_VERBINDING));
}

/** Zonder seintjes kijkt het bord zelf om de paar seconden; met seintjes alleen voor de zekerheid. */
const KIJK_ZONDER = 4000;
const KIJK_MET = 30_000;

/** Luistert naar de seintjes van een partij. Er zit nooit spelinhoud in, alleen dat er iets veranderde. */
export function luister(partij: string, sein: () => void): () => void {
  let verbonden = false;
  let klok = 0;
  const straks = () => {
    window.clearTimeout(klok);
    klok = window.setTimeout(() => (sein(), straks()), verbonden ? KIJK_MET : KIJK_ZONDER);
  };
  const kanaal = supabase
    .channel(`partij:${partij}`, { config: { private: true } })
    .on("broadcast", { event: "*" }, () => sein())
    .subscribe((status) => {
      const nu = status === "SUBSCRIBED";
      // Wat er gebeurde terwijl de verbinding weg was, haalt het bord meteen op.
      if (nu && !verbonden) sein();
      verbonden = nu;
      straks();
    });
  const terug = () => document.visibilityState === "visible" && sein();
  document.addEventListener("visibilitychange", terug);
  window.addEventListener("online", sein);
  straks();
  return () => {
    window.clearTimeout(klok);
    document.removeEventListener("visibilitychange", terug);
    window.removeEventListener("online", sein);
    void supabase.removeChannel(kanaal);
  };
}

type Regel = { nr: number; soort: string; tekst: string; familie: string | null; alleen_voor: string | null };
/** De database geeft hooguit 1000 regels per keer. */
const BLAD = 1000;
/** Terugnemen haalt regels weg, maar alleen uit de lopende beurt. Zoveel regels haal je daarom steeds opnieuw op. */
const STAART = 200;

export const speeltZelfdeVersie = (p: Partijrij): boolean => p.motorversie === MOTORVERSIE;

export function lijn(partij: string): Lijn {
  let regels: Regel[] = [];
  const haalRegels = async (vanaf: number, tot: number) =>
    goed(await supabase.from("gebeurtenissen").select("nr, soort, tekst, familie, alleen_voor").eq("partij", partij).order("nr", { ascending: false }).range(vanaf, tot)) as Regel[];
  async function logboek(alles: boolean): Promise<Gebeurtenis[]> {
    const nieuw = (await haalRegels(0, STAART - 1)).reverse();
    const aansluitend = nieuw.length < STAART || (regels.length > 0 && nieuw[0]!.nr <= regels.at(-1)!.nr + 1);
    if (!alles && aansluitend) regels = [...regels.filter((r) => nieuw.length > 0 && r.nr < nieuw[0]!.nr), ...nieuw];
    else {
      regels = [];
      for (let blad: Regel[] = [], i = 0; i === 0 || blad.length === BLAD; i += BLAD) regels.unshift(...(blad = await haalRegels(i, i + BLAD - 1)).toReversed());
    }
    return regels.map((r) => ({ soort: r.soort, tekst: r.tekst, ...(r.familie && { speler: r.familie }), ...(r.alleen_voor && { alleenVoor: r.alleen_voor }) }));
  }
  let status = "";
  return {
    async haal(sinds) {
      for (let keer = 0; ; keer++) {
        const p = goed(await supabase.from("partijen").select("stand, status").eq("id", partij).single()) as Pick<Tafelstand, "stand" | "status">;
        if (p.stand === sinds && p.status === status) return null;
        const [z, log] = await Promise.all([
          supabase.from("zichten").select("stand, zicht, zetten, kan_terug").eq("partij", partij).single(),
          // Na afloop wordt ook het geheime deel van het logboek zichtbaar.
          logboek(sinds === null || p.status !== status),
        ]);
        const { stand, zicht, zetten, kan_terug } = goed(z) as { stand: number; zicht: Tafelstand["zicht"]; zetten: MogelijkeZet[]; kan_terug: boolean };
        // Deed iemand precies hiertussen een zet, dan haal je het nog een keer op.
        if (stand !== p.stand && keer < 3) continue;
        status = p.status;
        return { stand, status: p.status, zicht, zetten, kanTerug: kan_terug, logboek: log };
      }
    },
    stuur: (opdracht) => spelserver({ ...opdracht, partij }),
    luister: (sein) => luister(partij, sein),
  };
}
