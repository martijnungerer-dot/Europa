import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { achter, huisbeeld } from "../beelden.ts";
import { Icoon, kleur } from "../Deel.tsx";
import { HUIS, inhoud, motor, rijen } from "../spel.ts";
import { Startbord } from "../Startbord.tsx";
import { huis } from "../teksten.ts";
import { OnlineVerloop } from "./onlineverloop.ts";
import { lijn, lobby, login, luister, speeltZelfdeVersie, WACHTWOORD_MINIMAAL, type Partijrij } from "./verbinding.ts";

/** Het adres van het online deel; met een code erachter is het een uitnodiging. */
export const ONLINE = "#online";
const uitnodiging = () => (location.hash.startsWith(`${ONLINE}/`) ? decodeURIComponent(location.hash.slice(ONLINE.length + 1)) : "");

/** Voert iets uit op de server: één tegelijk, met de fout in beeld. */
function useDoen() {
  const [bezig, zetBezig] = useState(false);
  const [fout, zetFout] = useState<string | null>(null);
  const doe = useCallback(async (werk: () => Promise<unknown>) => {
    zetBezig(true);
    zetFout(null);
    try {
      await werk();
    } catch (e) {
      zetFout(e instanceof Error ? e.message : String(e));
    } finally {
      zetBezig(false);
    }
  }, []);
  return { bezig, fout, doe };
}
const Fout = ({ tekst }: { tekst: string | null }) => tekst && <p className="onlinefout" role="alert">{tekst}</p>;

function Formulier({ stuur, children }: { stuur(velden: Record<string, string>): void; children: ReactNode }) {
  const klaar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    stuur(Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)])));
  };
  return <form className="onlineform" onSubmit={klaar}>{children}</form>;
}

function Inloggen({ nieuw }: { nieuw(code: string): void }) {
  const { bezig, fout, doe } = useDoen();
  const code = uitnodiging();
  const [inschrijven, schrijfIn] = useState(code !== "");
  const wissel = <div className="zelfkeus">{[false, true].map((x) => <button key={String(x)} type="button" className={x === inschrijven ? "gekozen" : ""} aria-pressed={x === inschrijven} onClick={() => schrijfIn(x)}>{x ? "Nieuw account" : "Inloggen"}</button>)}</div>;
  if (inschrijven) return (
    <>
      <h2>{code ? "Je bent uitgenodigd" : "Nieuw account"}</h2>
      {wissel}
      <Formulier key="nieuw" stuur={(v) => void doe(() => (nieuw(v.code!.trim().toUpperCase()), login.schrijfIn(v.email!.trim(), v.wachtwoord!, v.naam!.trim(), v.code!.trim())))}>
        <label>Code van je uitnodiging<input name="code" className="code" defaultValue={code} maxLength={12} required autoComplete="off" spellCheck={false} /></label>
        <label>Naam aan tafel<input name="naam" maxLength={40} required pattern=".*\S.*" autoComplete="nickname" autoFocus /></label>
        <label>E-mailadres<input name="email" type="email" autoComplete="username" required /></label>
        <label>Wachtwoord, minstens {WACHTWOORD_MINIMAAL} tekens<input name="wachtwoord" type="password" autoComplete="new-password" minLength={WACHTWOORD_MINIMAAL} required /></label>
        <Fout tekst={fout} />
        <div className="knoppen"><button className="goud" disabled={bezig}>{bezig ? "Even wachten…" : "Account maken"}</button></div>
      </Formulier>
      <p className="zacht">Je medespelers zien alleen je naam, niet je e-mailadres.</p>
    </>
  );
  return (
    <>
      <h2>Inloggen</h2>
      {wissel}
      <Formulier key="in" stuur={({ email, wachtwoord }) => void doe(() => login.in(email!.trim(), wachtwoord!))}>
        <label>E-mailadres<input name="email" type="email" autoComplete="username" required autoFocus /></label>
        <label>Wachtwoord<input name="wachtwoord" type="password" autoComplete="current-password" required /></label>
        <Fout tekst={fout} />
        <div className="knoppen"><button className="goud" disabled={bezig}>{bezig ? "Even wachten…" : "Inloggen"}</button></div>
      </Formulier>
      <p className="zacht">Nog geen account? Dat maak je zelf met de uitnodiging voor een partij. Ben je je wachtwoord kwijt, vraag dan om een nieuw bij wie je uitnodigde.</p>
    </>
  );
}

/** Kiezen uit de huizen. Wijs er een aan en je ziet eronder wat het kan, ook als een ander het al koos. */
function Familiekeus({ bezet, gekozen, kies }: { bezet: string[]; gekozen: string | null; kies(id: string): void }) {
  const [wijst, wijs] = useState<string | null>(null);
  return (
    <>
      <div className="huizen" onMouseLeave={() => wijs(null)}>
        {inhoud.families.map(({ id, naam }) => {
          const weg = bezet.includes(id);
          return (
            <button key={id} type="button" aria-disabled={weg} className={weg ? "bezet" : gekozen === id ? "gekozen" : ""} aria-pressed={gekozen === id} style={kleur(HUIS[id]!.kleur)} onMouseEnter={() => wijs(id)} onFocus={() => wijs(id)} onClick={() => (wijs(id), weg || kies(id))}>
              <span className="huisart" style={achter(huisbeeld(naam))} />
              <i className="zegel"><Icoon naam={HUIS[id]!.symbool} maat={22} /></i>
              <b>{naam}</b>
              <small>{weg ? "Al gekozen" : rijen.families[id]!.richting}</small>
            </button>
          );
        })}
      </div>
      <Startbord id={wijst ?? gekozen ?? inhoud.families.find((f) => !bezet.includes(f.id))!.id} />
    </>
  );
}

function NieuwePartij({ klaar, terug }: { klaar(id: string): void; terug(): void }) {
  const { bezig, fout, doe } = useDoen();
  const [familie, kies] = useState<string | null>(null);
  return (
    <>
      <h2>Nieuwe partij</h2>
      <Formulier stuur={({ naam, aantal }) => void doe(async () => klaar(await lobby.maak(naam!, Number(aantal), familie!)))}>
        <label>Naam van de partij<input name="naam" maxLength={80} required autoFocus /></label>
        <label>Aantal spelers<select name="aantal" defaultValue="3">{[3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
        <b>Welke familie speel je?</b>
        <Familiekeus bezet={[]} gekozen={familie} kies={kies} />
        <Fout tekst={fout} />
        <div className="knoppen">
          <button className="goud" disabled={bezig || !familie}>{familie ? "Partij maken" : "Kies een familie"}</button>
          <button type="button" className="stil" onClick={terug}>Terug</button>
        </div>
      </Formulier>
    </>
  );
}

function Meedoen({ begincode, klaar, terug }: { begincode: string; klaar(id: string): void; terug(): void }) {
  const { bezig, fout, doe } = useDoen();
  const [code, zetCode] = useState(begincode);
  const [partij, zetPartij] = useState<Awaited<ReturnType<typeof lobby.bekijk>> | null>(null);
  const [familie, kies] = useState<string | null>(null);
  const zoek = (c: string) => doe(async () => (zetPartij(await lobby.bekijk(c)), kies(null)));
  useEffect(() => void (begincode && zoek(begincode)), []);
  const vol = partij !== null && partij.bezet.length >= partij.aantal;
  return (
    <>
      <h2>Meedoen met een partij</h2>
      <Formulier stuur={() => void zoek(code)}>
        <label>Code<input className="code" value={code} onChange={(e) => (zetCode(e.target.value.toUpperCase()), zetPartij(null))} maxLength={12} required autoFocus autoComplete="off" spellCheck={false} /></label>
        {!partij && <div className="knoppen"><button className="goud" disabled={bezig || !code.trim()}>Partij zoeken</button><button type="button" className="stil" onClick={terug}>Terug</button></div>}
      </Formulier>
      {partij && (
        <>
          <p><b>{partij.naam}</b>: {partij.bezet.length} van de {partij.aantal} plaatsen bezet. {vol ? "Deze partij is vol." : "Kies je familie."}</p>
          {!vol && <Familiekeus bezet={partij.bezet} gekozen={familie} kies={kies} />}
          <div className="knoppen">
            {/* Lukt het niet, dan koos een ander misschien net dezelfde familie: haal de tafel opnieuw op. */}
            {!vol && <button className="goud" disabled={bezig || !familie} onClick={() => void doe(async () => klaar(await lobby.doeMee(code, familie!)))}>{familie ? `Meedoen als ${huis(inhoud, familie)}` : "Kies een familie"}</button>}
            <button className="stil" disabled={bezig} onClick={() => void zoek(code)}>Vernieuwen</button>
            <button className="stil" onClick={terug}>Terug</button>
          </div>
        </>
      )}
      <Fout tekst={fout} />
    </>
  );
}

function Account({ ik, naam, klaar, terug }: { ik: string; naam: string; klaar(): void; terug(): void }) {
  const naamwerk = useDoen();
  const wachtwoordwerk = useDoen();
  const [gelukt, meld] = useState<string | null>(null);
  return (
    <>
      <h2>Mijn account</h2>
      <Formulier stuur={(v) => void naamwerk.doe(async () => { meld(null); await lobby.wijzigNaam(ik, v.naam!.trim()); meld("Je naam is gewijzigd."); klaar(); })}>
        <label>Naam aan tafel<input name="naam" defaultValue={naam} maxLength={40} required pattern=".*\S.*" /></label>
        <Fout tekst={naamwerk.fout} />
        <div className="knoppen"><button className="stil" disabled={naamwerk.bezig}>Naam bewaren</button></div>
      </Formulier>
      <Formulier stuur={({ nieuw, nogmaals }) => void wachtwoordwerk.doe(async () => {
        meld(null);
        if (nieuw !== nogmaals) throw new Error("De twee wachtwoorden zijn niet gelijk.");
        await login.wijzigWachtwoord(nieuw!);
        meld("Je wachtwoord is gewijzigd.");
      })}>
        <label>Nieuw wachtwoord, minstens {WACHTWOORD_MINIMAAL} tekens<input name="nieuw" type="password" autoComplete="new-password" minLength={WACHTWOORD_MINIMAAL} required /></label>
        <label>Nog een keer<input name="nogmaals" type="password" autoComplete="new-password" minLength={WACHTWOORD_MINIMAAL} required /></label>
        <Fout tekst={wachtwoordwerk.fout} />
        <div className="knoppen"><button className="stil" disabled={wachtwoordwerk.bezig}>Wachtwoord wijzigen</button></div>
      </Formulier>
      {gelukt && <p role="status">{gelukt}</p>}
      <div className="knoppen"><button className="stil" onClick={terug}>Terug</button></div>
    </>
  );
}

const STATUS = { open: "wacht op spelers", bezig: "bezig", klaar: "afgelopen", gestopt: "gestopt" } as const;
function stand(p: Partijrij, ik: string): string {
  const mijn = p.stoelen.find((s) => s.speler === ik)?.familie;
  if (p.status === "open") return `${p.stoelen.length} van de ${p.aantal} spelers`;
  if (p.status !== "bezig") return STATUS[p.status];
  if (!speeltZelfdeVersie(p)) return "andere versie van het spel";
  return p.aan_zet === null ? "bezig" : p.aan_zet === mijn ? "jij bent aan zet" : `${huis(inhoud, p.aan_zet)} is aan zet`;
}

function Partijen({ ik, naar }: { ik: string; naar(plek: Plek): void }) {
  const { fout, doe } = useDoen();
  const [partijen, zet] = useState<Partijrij[] | null>(null);
  useEffect(() => {
    // Een beheerder ziet ook partijen van anderen; hier staan alleen die van jezelf.
    const haal = () => doe(async () => zet((await lobby.partijen()).filter((p) => p.stoelen.some((s) => s.speler === ik))));
    void haal();
    const klok = window.setInterval(() => document.visibilityState === "visible" && void haal(), 15_000);
    return () => window.clearInterval(klok);
  }, [ik]);
  const lopend = partijen?.filter((p) => p.status === "open" || p.status === "bezig") ?? [];
  const oud = partijen?.filter((p) => p.status === "klaar") ?? [];
  const lijst = (rij: Partijrij[]) => (
    <ul className="partijlijst">
      {rij.map((p) => <li key={p.id}><button onClick={() => naar({ partij: p.id })}><b>{p.naam}</b><small>{stand(p, ik)}</small></button></li>)}
    </ul>
  );
  return (
    <>
      <h2>Mijn partijen</h2>
      {partijen === null ? !fout && <p className="zacht">Even ophalen…</p> : lopend.length > 0 ? lijst(lopend) : <p className="zacht">Je hebt nog geen partij lopen.</p>}
      <Fout tekst={fout} />
      <div className="knoppen">
        <button className="goud" onClick={() => naar("nieuw")}>Nieuwe partij</button>
        <button className="stil" onClick={() => naar("meedoen")}>Meedoen met een code</button>
      </div>
      {oud.length > 0 && <details><summary>Afgelopen partijen ({oud.length})</summary>{lijst(oud)}</details>}
    </>
  );
}

function Wachtkamer({ id, ik, namen, haalNamen, speel, terug }: { id: string; ik: string; namen: Record<string, string>; haalNamen(): void; speel(spel: OnlineVerloop): void; terug(): void }) {
  const { bezig, fout, doe } = useDoen();
  const [partij, zet] = useState<Partijrij | null>(null);
  const [zeker, vraagZeker] = useState(false);
  const [gekopieerd, kopieer] = useState(false);
  const [getoond, toon] = useState<string | null>(null);
  const mijn = partij?.stoelen.find((s) => s.speler === ik)?.familie;
  const [afgebroken, breekAf] = useState<string | null>(null);
  // De naam van een medespeler zie je pas als die aan tafel zit.
  useEffect(haalNamen, [partij?.stoelen.length]);

  useEffect(() => {
    let weg = false;
    let loopt = false;
    const haal = async () => {
      try {
        const p = await lobby.partij(id);
        if (weg) return;
        if (!p) return breekAf("Deze partij is er niet meer.");
        zet(p);
        breekAf(null);
        const familie = p.stoelen.find((s) => s.speler === ik)?.familie;
        if (!familie || loopt || !(p.status === "klaar" || p.status === "bezig")) return;
        if (!speeltZelfdeVersie(p)) return breekAf("Deze partij is begonnen met een andere versie van het spel. Vernieuw de pagina; helpt dat niet, dan kan de partij niet verder.");
        loopt = true;
        try {
          const spel = await OnlineVerloop.open(motor, lijn(id), id, familie);
          if (!weg) speel(spel);
        } finally {
          loopt = false;
        }
      } catch (e) {
        if (!weg) breekAf(e instanceof Error ? e.message : String(e));
      }
    };
    void haal();
    const stop = luister(id, () => void haal());
    return () => ((weg = true), stop());
  }, [id, ik]);

  if (!partij) return <>{afgebroken ? <Fout tekst={afgebroken} /> : <p className="zacht">Even ophalen…</p>}<div className="knoppen"><button className="stil" onClick={terug}>Terug</button></div></>;
  const maker = partij.maker === ik;
  // Wie net wegging, heeft geen bord meer om te tonen.
  const bord = partij.stoelen.find((s) => s.familie === getoond)?.familie ?? mijn;
  const over = partij.aantal - partij.stoelen.length;
  const adres = location.protocol.startsWith("http") ? `${location.href.split("#")[0]}${ONLINE}/${partij.code}` : partij.code;
  return (
    <>
      <h2>{partij.naam}</h2>
      {partij.status === "open" && (
        <p>Code om mee te doen: <b className="code">{partij.code}</b> <button className="klein" onClick={() => void navigator.clipboard.writeText(adres).then(() => kopieer(true), () => undefined)}>{gekopieerd ? "Gekopieerd" : "Uitnodiging kopiëren"}</button></p>
      )}
      <ol className="stoelen">
        {partij.stoelen.map((s) => (
          <li key={s.familie}>
            <button className={s.familie === bord ? "getoond" : ""} aria-pressed={s.familie === bord} style={kleur(HUIS[s.familie]!.kleur)} onMouseEnter={() => toon(s.familie)} onFocus={() => toon(s.familie)} onClick={() => toon(s.familie)}>
              <span className="huisart" style={achter(huisbeeld(huis(inhoud, s.familie)))} />
              <i className="zegel"><Icoon naam={HUIS[s.familie]!.symbool} maat={19} /></i><b>{huis(inhoud, s.familie)}</b><span>{s.speler === ik ? "jij" : (s.speler && namen[s.speler]) ?? "speler"}{s.speler === partij.maker && ", maakte de partij"}</span>
            </button>
          </li>
        ))}
        {Array.from({ length: over }, (_, i) => <li key={i} className="leeg">Nog een vrije plaats</li>)}
      </ol>
      {bord && <Startbord id={bord} />}
      {partij.status === "open" && <p role="status">{over > 0 ? `Nog ${over} ${over === 1 ? "speler" : "spelers"} nodig.` : maker ? "Iedereen is er. Je kunt beginnen." : "Iedereen is er. Wacht tot de partij begint."}</p>}
      {partij.status === "gestopt" && <p>Deze partij is gestopt.</p>}
      <Fout tekst={fout ?? afgebroken} />
      <div className="knoppen">
        {partij.status === "open" && maker && <button className="goud" disabled={bezig || over > 0} onClick={() => void doe(() => lobby.begin(id))}>{bezig ? "Even wachten…" : "Beginnen"}</button>}
        {partij.status === "open" && !maker && mijn && <button className="stil" disabled={bezig} onClick={() => void doe(async () => (await lobby.verlaat(id), terug()))}>Toch niet meedoen</button>}
        {(partij.status === "open" || partij.status === "bezig") && maker && (zeker
          ? <button className="stil gevaar" disabled={bezig} onClick={() => void doe(async () => (await lobby.stop(id), terug()))}>Ja, stop de partij voor iedereen</button>
          : <button className="stil" onClick={() => vraagZeker(true)}>Partij stoppen</button>)}
        <button className="stil" onClick={terug}>Terug naar mijn partijen</button>
      </div>
    </>
  );
}

type Plek = "partijen" | "nieuw" | "meedoen" | "account" | { partij: string };

/** Inloggen, je partijen en de wachtkamer. */
export function Online({ speel, terug }: { speel(spel: OnlineVerloop): void; terug(): void }) {
  // undefined: nog niet bekend of er iemand is ingelogd.
  const [ik, zetIk] = useState<string | null | undefined>(undefined);
  const [plek, naar] = useState<Plek>(uitnodiging() ? "meedoen" : "partijen");
  const [namen, zetNamen] = useState<Record<string, string>>({});
  const haalNamen = useCallback(() => void lobby.namen().then(zetNamen, () => undefined), []);
  useEffect(() => login.volg(zetIk), []);
  useEffect(() => void (ik && haalNamen()), [ik]);
  const lijst = () => {
    if (uitnodiging()) history.replaceState(null, "", ONLINE);
    naar("partijen");
  };
  return (
    <main className="begin">
      <div className={`beginkader online ${ik && (plek === "nieuw" || plek === "meedoen" || typeof plek === "object") ? "breed" : ""}`}>
        <header>
          <h1>Europa online</h1>
          {ik && <span><b>{namen[ik]}</b><button className="klein" onClick={() => naar("account")}>Account</button><button className="klein" onClick={() => void login.uit().then(lijst)}>Uitloggen</button></span>}
        </header>
        {ik === undefined ? <p className="zacht">Even kijken of je bent ingelogd…</p>
          : ik === null ? <Inloggen nieuw={(code) => (history.replaceState(null, "", `${ONLINE}/${code}`), naar("meedoen"))} />
          : plek === "partijen" ? <Partijen ik={ik} naar={naar} />
          : plek === "nieuw" ? <NieuwePartij klaar={(partij) => naar({ partij })} terug={lijst} />
          : plek === "meedoen" ? <Meedoen begincode={uitnodiging()} klaar={(partij) => naar({ partij })} terug={lijst} />
          : plek === "account" ? <Account key={namen[ik]} ik={ik} naam={namen[ik] ?? ""} klaar={haalNamen} terug={lijst} />
          : <Wachtkamer key={plek.partij} id={plek.partij} ik={ik} namen={namen} haalNamen={haalNamen} speel={speel} terug={lijst} />}
        {plek === "partijen" || !ik ? <p><button className="klein" onClick={terug}>Aan één scherm spelen</button></p> : null}
      </div>
    </main>
  );
}
