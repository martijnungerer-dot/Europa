import { useState, type ReactNode } from "react";
import { TEGEL_VP } from "../../motor/src/aanschaf.ts";
import { PUBLIEKE_WERKEN as W, RESERVEERKORTING, ruilkoersen, ruilViaBord, weigerBeurtzet } from "../../motor/src/biedfase.ts";
import { BELONINGEN } from "../../motor/src/facties.ts";
import { reach, vlootlimiet } from "../../motor/src/grid.ts";
import { isBeurteffect } from "../../motor/src/invloedskaarten.ts";
import { som as voordeel } from "../../motor/src/techniek.ts";
import { biedtTerug, handelaars, havenruil, haventol, ruilbaar } from "../../motor/src/havenhandel.ts";
import { incentivebeloning } from "../../motor/src/incentives.ts";
import type { Conversie, Handelswaar, MogelijkeZet, Vloot, Zet } from "../../motor/src/index.ts";
import { werkplaatstegel } from "../../motor/src/inhoud.ts";
import { HUISTEKORT } from "../../motor/src/stappen.ts";
import { KORTING_VANAF, noemPotdeel, Tafel } from "../../motor/src/tafel.ts";
import { wetkaart } from "../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../motor/src/wetten.ts";
import { CATEGORIE, FACTIE, HUIS, inhoud, rijen, SPOORKLEUR } from "./spel.ts";
import { Icoon, Incentivestand, kleur, Nat, Pionnen, Teken, useBlad } from "./Deel.tsx";
import { achter, beeld, huisbeeld } from "./beelden.ts";
import { Eenmalig, enginekaarten, Middelen, Sporen, Stapel } from "./Huisbalk.tsx";
import { Familiebord, Werkenbord } from "./Familiebord.tsx";
import { Schipvenster } from "./Generatieschip.tsx";
import { Factieoverzicht, Infraoverzicht, voorwaarde } from "./Kolonie.tsx";
import { Bonussen } from "./Ruimte.tsx";
import { Werfknoppen } from "./drie/Werf.tsx";
import { actienaam, CONVERSIE, doelplek, factienaam, fichenaam, huis, kaartactie, levering, middeltekst, openIncentive, plaatsnaam, plekken, potverwachting, schipkort, techniekdelen, tegelnaam, vlootnaam, waartekst, WERKPLAATS, zettekst } from "./teksten.ts";

type Kaartzet = Extract<Zet, { soort: "invloedskaart" }>;
type Werfzet = Extract<Zet, { soort: "scheepswerf" }>;

function Zetknop({ mogelijk: { zet, reden }, tekst }: { mogelijk: MogelijkeZet; tekst?: string }) {
  const { spel, zicht, doe } = useBlad();
  return (
    <button className="zet" disabled={reden !== null} onClick={() => doe(zet)}>
      <span>{tekst ?? zettekst(inhoud, zicht, zet)}</span>
      <small>{reden ?? spel.gevolg(zet)}</small>
    </button>
  );
}

/** Bij de Scheepswerf kies je eerst de vloot en dan de schepen; anders wordt de lijst veel te lang. */
function Scheepswerf({ zetten, waar }: { zetten: MogelijkeZet[]; waar: string }) {
  const { zicht, spel } = useBlad();
  const [gekozen, kies] = useState<string | null>(null);
  const [werken, kiesWerken] = useState(0);
  const plek = ({ vloot, vak }: Werfzet) => `${vloot}:${vak}`;
  const mag = zetten.filter((z) => !z.reden);
  // De motor noemt verdedigingswerken alleen los; samen met schepen stelt het bord de zet samen (motor-README).
  const los = zetten.filter((z) => (z.zet as Werfzet).vloot === "geen");
  const metWerk = los.some((z) => !z.reden);
  if (mag.length === 0) return <p className="zacht">Schepen kopen{waar} kan nu niet: {zetten[0]?.reden}</p>;
  const doelen = new Map(mag.map((z) => [plek(z.zet as Werfzet), z.zet as Werfzet]));
  const nu = gekozen && doelen.has(gekozen) ? gekozen : [...doelen.keys()][0]!;
  const alleenWerken = doelen.get(nu)!.vloot === "geen";
  const tafel = new Tafel(spel.staat, inhoud);
  const lijst = mag
    .filter((z) => plek(z.zet as Werfzet) === nu)
    .map((z) => (metWerk && !alleenWerken && werken > 0 ? { ...z, zet: { ...(z.zet as Werfzet), werken } } : z))
    .filter((z) => weigerBeurtzet(tafel, z.zet as Werfzet) === null);
  return (
    <>
      <h4>Schepen kopen{waar} voor</h4>
      <div className="keuzes">
        {[...doelen].map(([sleutel, { vloot, vak }]) => (
          <button key={sleutel} className={`klein ${sleutel === nu ? "gekozen" : ""}`} onClick={() => kies(sleutel)}>
            {vloot === "geen" ? "Alleen verdedigingswerken" : vloot === "nieuw" ? `Nieuwe vloot bij ${plaatsnaam(inhoud, zicht, vak!)}` : vlootnaam(inhoud, zicht, vloot)}
          </button>
        ))}
      </div>
      {metWerk && !alleenWerken && (
        <div className="keuzes">
          Verdedigingswerken erbij:
          {[0, 1, 2, 3].map((n) => <button key={n} className={`klein ${n === werken ? "gekozen" : ""}`} aria-pressed={n === werken} onClick={() => kiesWerken(n)}>{n}</button>)}
        </div>
      )}
      {lijst.map((z, i) => {
        const { koop, werken: erbij } = z.zet as Werfzet;
        return <Zetknop key={i} mogelijk={z} tekst={levering(koop, erbij)} />;
      })}
      {lijst.length === 0 && <p className="zacht">Zoveel verdedigingswerken kun je hier niet bij betalen.</p>}
      {!metWerk && los[0] && <p className="zacht">Verdedigingswerken: {los[0].reden}.</p>}
    </>
  );
}

/** Wat er bijzonder is aan jouw ruil met de pot: je familiebord, Monopolist Vance of een ruil die op is (§4, §12). */
function Ruilhulp() {
  const { zicht, spel, zetten, doe } = useBlad();
  const [aantal, zet] = useState<Partial<Record<Conversie, number>>>({});
  const beurt = zicht.beurt;
  if (!beurt || beurt.speler !== spel.kijker) return null;
  const tafel = new Tafel(spel.staat, inhoud);
  const { speler } = beurt;
  const viaBord = ruilViaBord(tafel, speler);
  const vrij = voordeel(tafel, speler, "margevrij") > 0 && zetten.some((z) => z.zet.soort === "ruil" && !z.reden);
  const koersen = ruilkoersen(tafel, speler);
  const conversies = (Object.keys(koersen) as Conversie[]).flatMap((c) => Array<Conversie>(aantal[c] ?? 0).fill(c));
  const ruil: Zet = { soort: "ruil", speler, conversies };
  return (
    <>
      {viaBord && <p>Je ruilactie is op. Ruil je nog een keer, dan gebruik je daarvoor je familiebord. Dat kan één keer per spel.</p>}
      {vrij && (
        <div className="acties">
          <p>Met Monopolist Vance rekent de pot geen marge en mag je zoveel ruilen als je wilt. Stel hier een grote ruil samen.</p>
          {(Object.keys(koersen) as Conversie[]).map((c) => (
            <div key={c} className="keuzes">
              {hoofdletter(CONVERSIE[c])}:
              <button className="klein" aria-label={`Minder ${CONVERSIE[c]}`} disabled={!aantal[c]} onClick={() => zet({ ...aantal, [c]: aantal[c]! - 1 })}>−</button>
              <b>{aantal[c] ?? 0}</b>
              <button className="klein" aria-label={`Meer ${CONVERSIE[c]}`} onClick={() => zet({ ...aantal, [c]: (aantal[c] ?? 0) + 1 })}>+</button>
            </div>
          ))}
          {conversies.length > 0 && <button className="zet" disabled={weigerBeurtzet(tafel, ruil) !== null} onClick={() => doe(ruil)}><span>{zettekst(inhoud, zicht, ruil)}</span><small>{weigerBeurtzet(tafel, ruil) ?? spel.gevolg(ruil)}</small></button>}
        </div>
      )}
    </>
  );
}

type Handelszet = Extract<Zet, { soort: "handel" }>;
const EENHEDEN = { geld: "Geld", materialen: "Materialen", invloed: "Losse invloed" } as const;

/** Ruilen op een Safe Haven: kies met wie, wat je geeft en wat je krijgt. De ander beslist daarna zelf (§11). */
function Havenhandel({ vak }: { vak: number }) {
  const { zicht, spel, doe } = useBlad();
  const speler = spel.kijker;
  const tafel = new Tafel(spel.staat, inhoud);
  const ruil = havenruil(tafel, vak);
  const anderen = handelaars(tafel, speler, vak);
  const [met, kiesMet] = useState(anderen[0]);
  const [kanten, zetKanten] = useState<{ geef: Handelswaar; krijg: Handelswaar }>({ geef: {}, krijg: {} });
  if (!ruil || !met || !anderen.includes(met) || zicht.beurt?.speler !== speler || spel.staat.vraag) return null;
  const { stuk } = ruil;
  const zet: Handelszet = { soort: "handel", speler, vak, met, ...kanten };
  const leeg = Object.keys(kanten.geef).length === 0;
  const nee = weigerBeurtzet(tafel, zet);
  const kant = (naam: "geef" | "krijg", id: string) => {
    const waar = kanten[naam];
    const zetWaar = (nieuw: Handelswaar) => zetKanten({ ...kanten, [naam]: nieuw });
    // Wat je niet kunt zien, een hand of een familiebord, kun je ook niet vragen: dan biedt de ander zelf iets terug.
    const terug = naam === "krijg" && (stuk === "invloedskaart" || biedtTerug(tafel, kanten.geef) !== null);
    const stukken = stuk && !terug ? ruilbaar(tafel, id, vak, stuk).filter((x) => naam === "geef" || stuk !== "fiche" || !inhoud.techniek.has(x)) : [];
    return (
      <>
        <h4>{naam === "geef" ? "Jij geeft" : `${huis(inhoud, id)} geeft`}</h4>
        {stuk && stukken.length === 0 && <p className="zacht">{terug ? `${stuk === "fiche" ? "Een technologiefiche" : "Een invloedskaart"} naar keuze van de ander. Je ziet dat bod en zegt dan ja of nee.` : "Niets om te ruilen."}</p>}
        {stukken.length > 0 && <div className="keuzes">
          {stukken.map((x) => <button key={x} className={`klein ${waar[stuk!] === x ? "gekozen" : ""}`} aria-pressed={waar[stuk!] === x} onClick={() => (naam === "geef" ? zetKanten({ geef: { ...waar, [stuk!]: x }, krijg: { ...kanten.krijg, ...(stuk === "fiche" && { fiche: inhoud.techniek.has(x) ? undefined : kanten.krijg.fiche }) } }) : zetWaar({ ...waar, [stuk!]: x }))}>{waartekst(inhoud, zicht, { [stuk!]: x })}</button>)}
        </div>}
        {ruil.uit.map((s) => (
          <div key={s} className="keuzes">
            {EENHEDEN[s]}:
            {Array.from({ length: ruil.eenheden + 1 }, (_, n) => <button key={n} className={`klein ${(waar[s] ?? 0) === n ? "gekozen" : ""}`} aria-pressed={(waar[s] ?? 0) === n} onClick={() => zetWaar({ ...waar, [s]: n })}>{n}</button>)}
          </div>
        ))}
      </>
    );
  };
  return (
    <div className="acties">
      <p className="zacht">Eén bod per beurt, ook als het wordt geweigerd. Dat kost geen hoofdactie of gridactie. Lukt de ruil, dan betalen jullie allebei {haventol(vak)} geld aan de pot.</p>
      {anderen.length > 1 && <div className="keuzes">Met:{anderen.map((id) => <button key={id} className={`klein ${id === met ? "gekozen" : ""}`} aria-pressed={id === met} onClick={() => { kiesMet(id); zetKanten({ geef: {}, krijg: {} }); }}>{huis(inhoud, id)}</button>)}</div>}
      {kant("geef", speler)}
      {kant("krijg", met)}
      {!leeg && <button className="zet" disabled={nee !== null} onClick={() => doe(zet)}><span>{zettekst(inhoud, zicht, zet)}</span><small>{nee}</small></button>}
    </div>
  );
}

type Incentivezet = Extract<Zet, { soort: "incentive" }>;

/** Je kiest eerst wie er mee mag doen, minstens 2 andere families, en dan wat je vraagt (§14). */
export function Incentives({ zetten }: { zetten: MogelijkeZet[] }) {
  const { zicht } = useBlad();
  const alles = (zetten[0]!.zet as Incentivezet).deelnemers;
  const [weg, zetWeg] = useState<string[]>([]);
  const mee = alles.filter((id) => !weg.includes(id));
  const wissel = (id: string) => zetWeg(weg.includes(id) ? weg.filter((x) => x !== id) : [...weg, id]);
  const eigen = zicht.families[(zetten[0]!.zet as Incentivezet).speler]!;
  return (
    <>
      <p className="zacht">Wie doet wat je vraagt, krijgt van de bank {incentivebeloning(eigen.sporen.I)} geld. Bij een ultieme Incentive is dat 1 stap op een spoor naar keuze.</p>
      {alles.length > 2 && (
        <div className="keuzes">
          Mee mogen doen:
          {alles.map((id) => (
            <button key={id} className={`klein ${mee.includes(id) ? "gekozen" : ""}`} aria-pressed={mee.includes(id)} disabled={mee.includes(id) && mee.length <= 2} title={mee.includes(id) && mee.length <= 2 ? "Minstens 2 families" : undefined} onClick={() => wissel(id)}>{huis(inhoud, id)}</button>
          ))}
        </div>
      )}
      {zetten.map(({ zet, ...z }, i) => <Zetknop key={i} mogelijk={{ ...z, zet: { ...(zet as Incentivezet), deelnemers: mee } }} />)}
    </>
  );
}

/** Je gebruikt een invloedskaart op één van drie manieren: het middel, het bordeffect of het grideffect (§14). */
function Invloedskaart({ id }: { id: string }) {
  const { zetten, zicht, spel } = useBlad();
  const kaart = inhoud.invloedskaarten.get(id)!;
  const tafel = new Tafel(spel.staat, inhoud);
  const knoppen = (gebruik: Kaartzet["gebruik"]) => (
    <div className="acties">
      {gebruik !== "middel" && !isBeurteffect(tafel, kaart[gebruik]) ? <p className="zacht">Het bord vraagt je erom zodra dit kan.</p> : zetten.flatMap(({ zet, ...z }, i) => (zet.soort === "invloedskaart" && zet.kaart === id && zet.gebruik === gebruik ? [<Zetknop key={i} mogelijk={{ ...z, zet }} tekst={kaartactie(inhoud, zicht, zet)} />] : []))}
    </div>
  );
  return (
    <>
      <p className="zacht">Gebruik de kaart op één van deze drie manieren. Daarna is hij weg.</p>
      <h4>Middel: {middeltekst(inhoud, id)}</h4>
      {knoppen("middel")}
      {(["bord", "grid"] as const).map((plek) => {
        const { naam, spelmoment, voorwaarde: eis, tekst } = inhoud.invloedseffecten.get(kaart[plek])!;
        return (
          <div key={plek}>
            <h4>{plek === "bord" ? "Bord" : "Grid"}: {naam}</h4>
            <p>{tekst}</p>
            <p className="zacht">{spelmoment}.{eis && ` Nodig: ${eis}.`}</p>
            {knoppen(plek)}
          </div>
        );
      })}
    </>
  );
}

/** Alle zetten die bij dit onderdeel horen: wat mag, wat niet mag met de reden, en Incentives apart. */
export function Acties({ zetten }: { zetten: MogelijkeZet[] }) {
  const { drie } = useBlad();
  const werf = zetten.filter((z) => z.zet.soort === "scheepswerf");
  const incentives = zetten.filter((z) => z.zet.soort === "incentive");
  // Vertrekken met een deel van de vloot kies je op het grid; hier zou elke combinatie een eigen regel zijn.
  const gewoon = zetten.filter((z) => !["scheepswerf", "incentive", "handel"].includes(z.zet.soort) && !(z.zet.soort === "beweeg" && z.zet.route));
  const mag = gewoon.filter((z) => !z.reden);
  // Hetzelfde "kan niet" hoeft er niet voor elke variant te staan.
  const nee = gewoon.filter((z, i) => z.reden && gewoon.findIndex((x) => x.reden === z.reden && x.zet.soort === z.zet.soort) === i && !mag.some((x) => x.zet.soort === z.zet.soort));
  const havens = [...new Set(zetten.flatMap(({ zet }) => (zet.soort === "handel" ? [zet.vak] : [])))];
  if (zetten.length === 0) return null;
  return (
    <div className="acties">
      {mag.map((z, i) => <Zetknop key={`m${i}`} mogelijk={z} />)}
      {nee.map((z, i) => <Zetknop key={`n${i}`} mogelijk={z} />)}
      {[...Map.groupBy(werf, (z) => (z.zet as Werfzet).werkplaats ?? "")].map(([waar, lijst]) => drie ? <Werfknoppen key={waar} waar={waar} reden={lijst.every((z) => z.reden) ? lijst[0]!.reden : null} /> : <Scheepswerf key={waar} zetten={lijst} waar={waar && ` in de ${WERKPLAATS[waar].naam}`} />)}
      {havens.map((vak) => <Havenhandel key={vak} vak={vak} />)}
      {incentives.length > 0 && (
        <details>
          <summary>Incentive plaatsen</summary>
          <Incentives zetten={incentives} />
        </details>
      )}
    </div>
  );
}

function Regel({ kop, children }: { kop: string; children: ReactNode }) {
  return children ? <p><strong>{kop}</strong> {children}</p> : null;
}

/**
 * Het bord van een andere familie als lange balk, net zo lang als je eigen familiebord, met alles wat je als
 * tegenstander mag zien: middelen, pionnetjes, sporen, het eenmalige fiche, techniek, kaarten en biedingen.
 */
export function Familiebalk({ id }: { id: string }) {
  const { zicht, open } = useBlad();
  const f = zicht.families[id]!;
  const rij = rijen.families[id]!;
  return (
    <div data-onderdeel={`familie:${id}`} className="balk gast" style={kleur(HUIS[id]!.kleur)}>
      <button className="balkhuis" onClick={() => open(`familie:${id}`)} title="Open dit familiebord">
        <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="tint" />
        <small>Plaats {zicht.beurtvolgorde.indexOf(id) + 1}</small>
        <b>{huis(inhoud, id)}</b><Nat id={id} />
        <span className="rol"><Icoon naam={HUIS[id]!.symbool} maat={12} /> {rij.richting}</span>
        <Pionnen wie={id} P={f.P} vast={f.vasteP} groot /><Incentivestand wie={id} />
        <span className="fichevak"><Eenmalig id={id} /></span>
        <em>VP {f.vp}</em>
      </button>
      {f.geld !== null && <div className="vak vak-middelen"><Middelen id={id} zonderP /></div>}
      <div className="vak vak-sporen"><Sporen id={id} /></div>
      <div className="vak vak-eigen vak-engine">
        <div className="stapels"><Stapel titel="Engine" kaarten={enginekaarten(id, f, false, `familie:${id}`)} /></div>
      </div>
    </div>
  );
}

/** Publieke Werken: op de 3D-tafel het goedgekeurde bordje, op het gewone bord de losse regels. */
function Werken() {
  const { zicht, drie } = useBlad();
  const verlaagd = zicht.onderhoudsverlaging;
  if (drie) return <><Werkenbord />{verlaagd > 0 && <p>Het onderhoud is deze generatie al {verlaagd} lager.</p>}</>;
  return (
    <>
      <Regel kop="Je betaalt"><span className="tekenrij">{W.P}<Teken naam="populatie" maat={22} uitleg="populatie" /> en je hoofdactie</span></Regel>
      <Regel kop="Je krijgt"><span className="tekenrij"><b className="vpteken">{W.vp} VP</b> en {W.materialen}<Teken naam="materiaal" maat={22} uitleg="materialen" /></span></Regel>
      <Regel kop="Voor de kolonie"><span className="tekenrij">onderhoud −<i className="munt">{W.onderhoud}</i></span>{verlaagd > 0 && ` (deze generatie al ${verlaagd} lager)`}</Regel>
    </>
  );
}

/** Hoe een familie ervoor staat: op de 3D-tafel haar familiebord, op het gewone bord de losse rijen. */
function Stand({ id }: { id: string }) {
  const { drie } = useBlad();
  return <><Middelen id={id} zonderP />{drie ? <Familiebord id={id} /> : <><Sporen id={id} /><Eenmalig id={id} /></>}</>;
}

/** Wat het venster van een onderdeel vertelt, zonder de acties: voor de uitschuifbladen van de linkerstrook. Met een kaart erin komt die in plaats van de tekst. */
function Populatie({ id }: { id: string }) {
  const { zicht, drie } = useBlad();
  const f = zicht.families[id]!;
  if (drie) return null; // die staan daar op het familiebord zelf
  return <div className="populatierij"><span>Populatie</span><Pionnen wie={id} P={f.P} vast={f.vasteP} groot /><Incentivestand wie={id} /></div>;
}

export function Inzicht({ sleutel, children }: { sleutel: string; children?: ReactNode }) {
  const { zicht, spel, open, drie } = useBlad();
  const { titel, tint, inhoud: tekst } = beschrijf(sleutel, zicht, new Tafel(spel.staat, inhoud));
  const plaatje = drie && sleutel === "publieke-werken" ? undefined : beeld(sleutel); // daar staat de art al op het bordje
  return (
    <section className="inzicht" data-onderdeel={sleutel} style={kleur(tint)}>
      <button className="inzichtkop" onClick={() => open(sleutel)} title="Openen om hier iets te doen"><b>{titel}</b><span>openen ›</span></button>
      {plaatje && <div className="vensterbeeld" style={{ backgroundImage: `url(${plaatje})` }} />}
      {children ?? (
      <div className="vensterlijf">
        {sleutel.startsWith("familie:") && <Populatie id={sleutel.slice(8)} />}
        {sleutel.startsWith("familie:") && <Bereik id={sleutel.slice(8)} />}
        {tekst}
      </div>
      )}
    </section>
  );
}

export function Venster({ sleutel, sluit }: { sleutel: string; sluit(): void }) {
  const { zetten, zicht, spel, drie } = useBlad();
  const afgeluisterd = spel.actief ? zicht.families[spel.actief]!.afgeluisterd : null;
  const { titel, tint, inhoud: tekst, eigen } = beschrijf(sleutel, zicht, new Tafel(spel.staat, inhoud));
  const hier = eigen ? zetten.filter(eigen) : zetten.filter((z) => plekken(inhoud, z.zet).includes(sleutel));
  const plaatje = drie && sleutel === "publieke-werken" ? undefined : beeld(sleutel); // daar staat de art al op het bordje
  return (
    <div className="achter" onClick={sluit}>
      <div data-onderdeel={sleutel} className={`venster ${sleutel === "facties" || sleutel.startsWith("infra") ? "wijd" : sleutel.startsWith("familie:") ? "metbord" : sleutel === "generatieschip" ? "metbord metschip" : ""}`} role="dialog" aria-label={titel} style={kleur(tint)} onClick={(e) => e.stopPropagation()}>
        <header><b>{titel}</b><button onClick={sluit} aria-label="Sluiten">✕</button></header>
        {plaatje && <div className={`vensterbeeld ${sleutel.startsWith("OK-") ? "portret" : ""}`} style={{ backgroundImage: `url(${plaatje})` }} />}
        <div className="vensterlijf">
          {sleutel === "bezit" && <Bezit />}
          {sleutel.startsWith("familie:") && <Bereik id={sleutel.slice(8)} />}
          {tekst}
          {zicht.incentives.filter((i) => doelplek(i.doel) === sleutel || sleutel === `familie:${i.eigenaar}`).map((i) => <Regel key={i.id} kop={`Incentive van ${huis(inhoud, i.eigenaar)}:`}>{openIncentive(inhoud, zicht, i)}</Regel>)}
          {afgeluisterd?.factie === sleutel && <Regel kop="Onderschept:">{huis(inhoud, afgeluisterd.familie)} {afgeluisterd.munten.length > 0 ? `had hier gesloten liggen: ${afgeluisterd.munten.join(" + ")}` : "had hier geen gesloten bod"}</Regel>}
          {spel.actief && zicht.families[spel.kijker]!.ingezien.filter((x) => x.factie === sleutel).map((x, i) => <Regel key={i} kop="Afgeluisterd, gesloten:">{gesloten(x.biedingen)}</Regel>)}
          {sleutel.startsWith("incentive:") && <Incentives zetten={hier} />}
          {sleutel === "alles" ? <Alles /> : !sleutel.startsWith("incentive:") && <Acties zetten={hier} />}
        </div>
      </div>
    </div>
  );
}

const gesloten = (biedingen: { familie: string; munten: number[] }[]) => biedingen.map(({ familie, munten }) => `${huis(inhoud, familie)} ${munten.join(" + ")}`).join(", ") || "geen gesloten biedingen";

/** Alles wat van je huis is, ook wat niet in de twee stapels van de balk past. */
function Bezit() {
  const { zicht, spel, open } = useBlad();
  const f = zicht.families[spel.kijker]!;
  const groepen: [string, [id: string | null, tekst: string][]][] = [
    ["Gewonnen bij de facties", [...f.acties.map((a): [string, string] => [factieVan(a), hoofdletter(actienaam(a))]), ...f.abilities.map((id): [string, string] => [id, `Basis ability van ${factienaam(inhoud, id)}`])]],
    ["Personen", [...f.kaarten, ...f.bezoek.map((b) => b.kaart)].map((k) => [k, `${inhoud.ontwikkelingskaarten.get(k)!.naam}${f.getapt.includes(k) ? " (gebruikt)" : ""}`])],
    ["Engine", f.techniek.map((t) => [inhoud.techniek.get(t)!.tegel, techniekdelen(inhoud.techniek.get(t)!.tekst).join(": ")])],
    ["Gesloten op je familiebord", f.fiches.map((x) => [null, x ? fichenaam(inhoud, x) : "Fiche"])],
    ["Geheime kaarten", f.verkenning.flatMap((v) => (v.kaart ? [[null, `${inhoud.hemellichamen.get(v.kaart)!.naam}, laag ${v.laag}`] as [null, string]] : []))],
    ["Onderschept", f.afgeluisterd ? [[f.afgeluisterd.factie, `${huis(inhoud, f.afgeluisterd.familie)} op ${factienaam(inhoud, f.afgeluisterd.factie)}: ${f.afgeluisterd.munten.join(" + ") || "niets"}`]] : []],
    ["Afgeluisterd", f.ingezien.map(({ factie, biedingen }) => [factie, `${factienaam(inhoud, factie)}: ${gesloten(biedingen)}`])],
    ["Alleen voor jou te koop", f.reserveringen.map((k) => [k, `${inhoud.ontwikkelingskaarten.get(k)!.naam}, met ${f.reservekorting[k] ?? RESERVEERKORTING} geld korting`])],
  ];
  const vol = groepen.filter(([, lijst]) => lijst.length > 0);
  if (vol.length === 0) return <p className="zacht">Je hebt nog geen kaarten.</p>;
  return vol.map(([naam, lijst]) => (
    <div key={naam} className="acties">
      <h4>{naam}</h4>
      {lijst.map(([id, tekst], i) => (id ? <button key={i} className="zet" onClick={() => open(id)}>{tekst}</button> : <p key={i}>{tekst}</p>))}
    </div>
  ));
}

const factieVan = (actie: string) => inhoud.facties.find(({ id }) => BELONINGEN[id]!.some((b) => [...b.vast, ...Object.values(b.keuze?.uit ?? {})].some((o) => o.actie === actie)))!.id;
const hoofdletter = (tekst: string) => tekst[0]!.toUpperCase() + tekst.slice(1);

function Bereik({ id }: { id: string }) {
  const { zicht, spel } = useBlad();
  const tafel = new Tafel(spel.staat, inhoud);
  return <p className="zacht">Reach {reach(tafel, id)} · vloten {zicht.vloten.filter((v) => v.eigenaar === id).length} van {vlootlimiet(tafel, id)} · plaats {zicht.beurtvolgorde.indexOf(id) + 1} in de beurtvolgorde</p>;
}

/** Zo ziet iedereen een tekort aankomen, voordat het water er is (§13). */
function Potverwachting() {
  const { spel } = useBlad();
  const { onderhoud, events, over } = potverwachting(inhoud, spel.staat);
  return (
    <>
      <Regel kop="Aan het einde van deze generatie">{spel.staat.pot} in de pot + {events} uit de gebeurtenissen die nog komen − {onderhoud} onderhoud</Regel>
      <Regel kop={over < 0 ? "Verwacht tekort" : "Verwacht over"}>{Math.abs(over)} geld{over < 0 && `; zoveel levels aan tegels lopen dan onder${-over >= HUISTEKORT ? ", en ook één huis: dat met de minste legitimiteit" : ` (vanaf ${HUISTEKORT} ook één huis)`}`}</Regel>
    </>
  );
}

const GROEPEN: Record<string, string> = {
  bied: "Bieden", "bied-dubbel": "Bieden", "koop-kaart": "Kaarten kopen", "koop-af": "Kaarten afkopen", "missie-links": "Missie", "missie-rechts": "Missie",
  "koop-techniek": "Techniek", handel: "Ruilen op een Safe Haven", prowess: "Factieacties", brownout: "Factieacties", herstructurering: "Factieacties", "gilde-herstel": "Factieacties", "versnelde-bouw": "Factieacties", corporatiekaart: "Factieacties", speculeer: "Ruilen met de pot", markt: "Ruilen met de pot", afluisteren: "Signaalonderschepping", "publieke-werken": "Publieke Werken", leegpompen: "Leegpompen", schipdeel: "Generatieschip", scheepswerf: "Scheepswerf", invloedskaart: "Invloedskaarten", beweeg: "Vloten bewegen", ruil: "Ruilen met de pot",
};

/** Voor wie iets niet op het bord kan vinden: alles wat nu mag, per soort. */
function Alles() {
  const { zetten } = useBlad();
  const groepen = Map.groupBy(zetten.filter((z) => !z.reden && !["beeindig-beurt", "antwoord"].includes(z.zet.soort)), (z) => (z.zet.soort === "incentive" ? "Incentives" : (GROEPEN[z.zet.soort] ?? "Overig")));
  return [...groepen].map(([naam, lijst]) => (
    <details key={naam}>
      <summary>{naam} ({lijst.length})</summary>
      {naam === "Incentives" ? <Incentives zetten={lijst} /> : <Acties zetten={lijst} />}
    </details>
  ));
}

interface Beschrijving {
  titel: string;
  tint: string;
  inhoud: ReactNode;
  /** Als de zetten niet gewoon bij de sleutel horen. */
  eigen?(z: MogelijkeZet): boolean;
}
/** Een zet met een schip uit deze vloten. */
const opSchip = ({ zet }: MogelijkeZet, vloten: Vloot[], soorten: Zet["soort"][]) =>
  soorten.includes(zet.soort) && "schip" in zet && vloten.some((v) => v.schepen.some((s) => s.id === zet.schip));
const NEUTRAAL = "#2a5a6b";

function beschrijf(sleutel: string, zicht: ReturnType<typeof useBlad>["zicht"], tafel: Tafel): Beschrijving {
  const kaart = inhoud.ontwikkelingskaarten.get(sleutel);
  if (kaart) {
    const rij = rijen.kaarten[sleutel]!;
    const plek = zicht.lijn.indexOf(sleutel) + 1;
    const ligt = zicht.opBord.find((p) => p.kaart === sleutel);
    return {
      titel: kaart.naam,
      tint: SPOORKLEUR[CATEGORIE[kaart.categorie]!.tint],
      inhoud: (
        <>
          <p className="zacht">{kaart.categorie}{plek > 0 && ` · plek ${plek} van de lijn${plek >= KORTING_VANAF ? ", 1 geld korting" : ""}`}</p>
          <Regel kop="Kopen">{rij.prijs} geld, {voorwaarde(kaart.voorwaarde)}</Regel>
          <Regel kop="Effect">{[rij.effect, rij.tokens].filter((x) => x && x !== "—").join(". Tokens: ")}</Regel>
          <Regel kop="Afkopen">{rij.afkoop!.replace(" → niets", " geld, zonder opbrengst").replace(" → ", " geld: ")}</Regel>
          <p className={kaart.kleur === "groen" ? "geschenk" : "verval"}><strong>Valt de kaart van de lijn, dan bezoekt {rij.bijnaam || kaart.naam} een familie ({rij.zoekt}).</strong> {kaart.vervaltekst}</p>
          {ligt && <p>Deze kaart ligt op het bord. Blokjes: {ligt.blokjes.map((id) => huis(inhoud, id)).join(", ") || "nog geen"}.</p>}
        </>
      ),
    };
  }
  if (inhoud.invloedskaarten.has(sleutel)) return { titel: "Invloedskaart", tint: SPOORKLEUR.I, inhoud: <Invloedskaart id={sleutel} />, eigen: () => false };
  if (inhoud.tegels.has(sleutel)) {
    const rij = rijen.tegels[sleutel] ?? {};
    const werkplaats = zicht.werkplaatsen.find((w) => werkplaatstegel(w.soort) === sleutel);
    const staat = zicht.tegels.find((t) => t.id === sleutel);
    const tegel = inhoud.tegels.get(sleutel)!;
    const schuif = tafel.prijsschuif(sleutel);
    const tinker = zicht.werkplaatsen.find((w) => w.soort === "tinkerwerkplaats" && w.tegel === sleutel);
    return {
      titel: tegelnaam(inhoud, sleutel, zicht),
      tint: "#1e7a58",
      inhoud: (
        <>
          <p className="zacht">{staat ? (staat.actief ? "Gebouwd en actief" : "Ondergelopen: herstellen kan") : "Nog niet gebouwd. Kopen doe je in de generatiewissel."}</p>
          {((sleutel === "IN-kelpkoepel-l3" && zicht.populatieGratis) || (sleutel === "IN-de-grote-sluis-l4" && zicht.snelheid > 0)) && <p>Gebruikt: het effect voor de hele kolonie geldt tot het einde van deze generatie.</p>}
          {zicht.brownout.includes(sleutel) && <p>Dicht door een Gerichte Brownout: niemand gebruikt deze tegel in deze biedfase.</p>}
          {schuif !== 0 && <Regel kop="Verplaatst">van level {tegel.level} naar level {tafel.tegel(sleutel).level} met Herstructurering. Wat je hier met geld koopt of activeert, kost {Math.abs(schuif)} geld {schuif < 0 ? "minder" : "meer"} dan hieronder staat. De voorwaarden blijven gelijk.</Regel>}
          {tinker && <Regel kop={`Tinkerwerkplaats van ${huis(inhoud, tinker.eigenaar)}:`}>hier kun je hetzelfde doen, voor 1 geld minder. Is de werkplaats van een ander, dan krijgt die familie 1 geld van de bank.</Regel>}
          {werkplaats && <p>{inhoud.ontwikkelingskaarten.get(WERKPLAATS[werkplaats.soort].kaart)!.effecttekst}</p>}
          {staat?.koper && <Regel kop={werkplaats ? "Van" : "Gekocht door"}>{huis(inhoud, staat.koper)}</Regel>}
          {!staat && <Regel kop="Prijs">{tegelprijs(tafel, sleutel)} geld en {tegel.aanschafMaterialen} materialen, {voorwaarde(tegel.voorwaarde)}</Regel>}
          {!staat && TEGEL_VP[tegel.level - 1]! > 0 && <Regel kop="Voor de koper">{TEGEL_VP[tegel.level - 1]} VP; bouwt de pot de tegel, dan krijgt niemand die</Regel>}
          {(["upgrade", "technologiefiche", "enginekaart", "actie", "voorwaarde", "systeembreed_effect", "persoonlijke_winst", "activeringsprijs"] as const).map((veld) => {
            const tekst = rij[veld];
            const kop = { upgrade: "Upgrade", technologiefiche: "Technologiefiche", enginekaart: "Enginekaart", actie: "Actie", voorwaarde: "Voorwaarde", systeembreed_effect: "Voor de kolonie", persoonlijke_winst: "Voor de familie", activeringsprijs: "Gebruiken kost" }[veld];
            return tekst && tekst !== "—" ? <Regel key={veld} kop={kop}>{tekst}</Regel> : null;
          })}
        </>
      ),
    };
  }
  if (FACTIE[sleutel]) {
    const rangorde = zicht.rangorde[sleutel];
    return {
      titel: factienaam(inhoud, sleutel),
      tint: FACTIE[sleutel]!.kleur,
      inhoud: (
        <>
          <p className="zacht">Je bod is geheim tot het einde van de biedfase. Een 2e plaats vraagt een bod van minstens 3.</p>
          {BELONINGEN[sleutel]!.map(({ vast, keuze }, i) => {
            const delen = vast.map((o) => o.tekst);
            if (keuze) delen.push(`${keuze.aantal} naar keuze uit: ${Object.values(keuze.uit).map((o) => o.tekst).join("; ")}`);
            return <Regel key={i} kop={`${i + 1}e plaats${rangorde?.[i] ? ` (vorige keer ${huis(inhoud, rangorde[i]!)})` : ""}:`}>{delen.join(" · ")}</Regel>;
          })}
        </>
      ),
    };
  }
  const [soort, id] = sleutel.split(":");
  switch (soort) {
    case "missie": {
      const missie = inhoud.missies.find((m) => m.id === zicht.missie.id)!;
      return {
        titel: missie.naam,
        tint: "#3c4bb4",
        inhoud: (
          <>
            <Regel kop="Barometer">{zicht.missie.barometer}</Regel>
            <Regel kop="Bijgedragen door">{zicht.missie.links.map((x) => huis(inhoud, x)).join(", ") || "nog niemand"}</Regel>
            <Regel kop="Bijdragen">{zicht.beurtvolgorde.slice(1).map((_, i) => `${i + 1}e: ${missie.vpPerPositie[i] ?? missie.vpPerPositie.at(-1)} VP voor ${missie.prijsPerPositie[i] ?? missie.prijsPerPositie.at(-1)} geld`).join(", ")}</Regel>
            {missie.versnellers.map((v) => <Regel key={v.naam} kop={`${v.naam} (${v.prijs} geld)`}>{v.effecttekst}</Regel>)}
            {missie.resultaattekst && <Regel kop="Bij een volle barometer">{missie.resultaattekst}</Regel>}
            <Regel kop="Naar de pot">{missie.naarPot} geld per bijdrage en per versneller; de rest gaat naar de bank</Regel>
          </>
        ),
      };
    }
    case "event": {
      const event = inhoud.events.get(id!)!;
      return { titel: event.naam, tint: "#8a651a", inhoud: <><Regel kop="Naar de pot">{noemPotdeel(event.waarde)}</Regel><p>{event.effecttekst || "Geen extra effect."}</p></> };
    }
    case "tijdlijn":
      return { titel: "Tijdlijn", tint: "#8a651a", inhoud: null };
    case "pot":
      return { titel: `De pot: ${noemPotdeel({ geld: zicht.pot, materialen: zicht.potMaterialen })}`, tint: "#a87a22", inhoud: <><Potverwachting /><p className="zacht">Het geld betaalt het onderhoud. Een nieuwe tegel kost de pot 2 geld en 1 materiaal per level. Je kunt ook met de pot ruilen.</p><Ruilhulp /></> };
    case "incentive": {
      const plek = sleutel.slice(10);
      return { titel: "Incentive plaatsen", tint: "#b03a7a", inhoud: null, eigen: ({ zet, reden }) => !reden && zet.soort === "incentive" && doelplek(zet.doel) === plek };
    }
    case "facties":
      return { titel: "De vijf facties", tint: "#6d4fa3", inhoud: <Factieoverzicht />, eigen: (z) => plekken(inhoud, z.zet).some((p) => p in FACTIE) };
    case "infra":
      return { titel: id ? `Infrastructuur, level ${id}` : "Infrastructuur", tint: "#2f7d63", inhoud: <Infraoverzicht alleen={id ? Number(id) : undefined} />, eigen: (z) => plekken(inhoud, z.zet).some((p) => inhoud.tegels.has(p) && (!id || inhoud.tegels.get(p)!.level === Number(id))) };
    case "generatieschip":
      return { titel: "Het generatieschip", tint: "#3c4bb4", inhoud: <Schipvenster /> };
    case "publieke-werken":
      return { titel: "Publieke Werken", tint: "#a87a22", inhoud: <Werken /> };
    case "wet": {
      const wet = wetkaart(id!);
      const besluit = zicht.wetten.aangenomen.find((w) => w.wet === id);
      const opnieuw = zicht.wetten.herstemmingen.some((h) => h.wet === id);
      const opTijdlijn = zicht.tijdlijn.find((k) => k.kaart === id);
      return {
        titel: wet.naam,
        tint: "#6a4a9a",
        inhoud: (
          <>
            <p className="zacht">{wet.vraag}</p>
            {wet.varianten.map(({ naam, tekst, stembonus, pot }, i) => (
              <Regel key={naam} kop={`${naam}${besluit?.variant === i ? " (geldt nu)" : ""}:`}>{tekst} Bonus bij de stemming: {stembonus > 0 ? "+" : ""}{stembonus}.{!besluit && ` De pot krijgt eenmalig ${pot} geld.`}</Regel>
            ))}
            <p className="zacht">{besluit
              ? `Deze wet geldt sinds generatie ${besluit.vanaf}.${opnieuw ? " Aan het einde van deze ronde stemt de tafel er opnieuw over." : ""}`
              : `${opTijdlijn?.plaatser ? `${huis(inhoud, opTijdlijn.plaatser)} legde deze wet op de tijdlijn. ` : ""}Iedereen stemt gesloten aan het einde van de ronde waarin zij vooraan ligt. De aangenomen variant geldt direct.`}</p>
          </>
        ),
      };
    }
    case "bezit":
      return { titel: "Eigen kaarten", tint: NEUTRAAL, inhoud: null };
    case "vak": {
      const vak = Number(id);
      const { kaart: hemel, bezetter, ingenomen, werk, gebruikt, balkOp } = zicht.grid[vak]!;
      const aanDeRand = ingenomen.filter((f) => f !== bezetter);
      const rij = hemel ? rijen.hemel[hemel]! : null;
      const kaart = hemel ? inhoud.hemellichamen.get(hemel)! : null;
      const balktekst = rij?.links!.split("; bonus: ")[1];
      return {
        eigen: (z) => plekken(inhoud, z.zet).includes(sleutel) || opSchip(z, zicht.vloten.filter((v) => v.vak === vak), ["plaats-werk"]),
        titel: plaatsnaam(inhoud, zicht, vak)[0]!.toUpperCase() + plaatsnaam(inhoud, zicht, vak).slice(1),
        tint: "#34408a",
        inhoud: (
          <>
            {rij ? <>
              {kaart!.keuzes.length > 0 && <Regel kop="Kies 1 bonus"><Bonussen hemel={kaart!} gebruikt={gebruikt} /></Regel>}
              {kaart!.balk && <Regel kop="Onderste balk">{balkOp ? <s title="Al gebruikt">{balktekst}</s> : balktekst} (één keer, in de generatiewissel, voor de familie met een schip hier)</Regel>}
              {kaart!.soort === "hemellichaam" && kaart!.laag > 1 && <Regel kop="VP">{kaart!.vp} bij je eerste inname, daarna {kaart!.vpBezit} per generatie</Regel>}
              <Regel kop="Voor de pot">{rij.rechts === "—" ? "" : rij.rechts}</Regel></> : <p className="zacht">Hier ligt nog niets.</p>}
            {hemel && inhoud.hemellichamen.get(hemel)!.ruil && <Regel kop="Ruilen">{inhoud.hemellichamen.get(hemel)!.ruil}</Regel>}
            {bezetter && <Regel kop="Bezet door">{huis(inhoud, bezetter)}</Regel>}
            {werk && <Regel kop="Verdedigingswerk">{huis(inhoud, bezetter)}: aanval {werk.aanval}, verdediging {werk.verdediging}{werk.schade > 0 && `, ${werk.schade} schade`}. Wie hier eindigt, moet vechten.</Regel>}
            {aanDeRand.length > 0 && <Regel kop="Fiche aan de rand">{aanDeRand.map((f) => huis(inhoud, f)).join(", ")} (kreeg de VP al)</Regel>}
            {zicht.vloten.filter((v) => v.vak === vak).map((v) => <Regel key={v.id} kop={huis(inhoud, v.eigenaar)}>{v.schepen.map(schipkort).join(", ")}</Regel>)}
          </>
        ),
      };
    }
    case "vloot": {
      const vloot = zicht.vloten.find((v) => v.id === id);
      return {
        eigen: (z) => plekken(inhoud, z.zet).includes(sleutel) || opSchip(z, vloot ? [vloot] : [], ["plaats-werk", "laad-fiche"]),
        titel: vloot ? `${huis(inhoud, vloot.eigenaar)}, ${vlootnaam(inhoud, zicht, id!)}` : "Vloot",
        tint: vloot?.eigenaar ? HUIS[vloot.eigenaar]!.kleur : "#444",
        inhoud: (
          <ul>
            {vloot?.schepen.map((s) => (
              <li key={s.id}>Aanval {s.aanval}, verdediging {s.verdediging}{s.schade > 0 && `, ${s.schade} schade`}{s.fiche && ` · ${inhoud.techniek.get(s.fiche)!.tekst}`}{s.drone && " · drone"}</li>
            ))}
          </ul>
        ),
      };
    }
    case "deck":
      return { titel: `Stapel van laag ${id}`, tint: "#34408a", inhoud: <p className="zacht">Je ontdekt een kaart door een vloot naar een leeg vakje in deze laag te sturen. Bekijken kan met een Verkenningsmissie van De Prospecteerders.</p> };
    case "huis":
      return { titel: "Extra's van je huis", tint: NEUTRAAL, inhoud: null };
    case "familie": {
      const rij = rijen.families[id!]!;
      const f = zicht.families[id!]!;
      return {
        titel: `${huis(inhoud, id!)}, ${rij.richting}`,
        tint: HUIS[id!]!.kleur,
        inhoud: (
          <>
            {f.ondergelopen && <Regel kop="Onder water">Op de kolonie kan dit huis alleen leegpompen; een gridactie mag wel. Een ander huis mag het ook leegpompen. Het kost een hoofdactie.</Regel>}
            <Stand id={id!} />
            <Regel kop="Startbonus">{rij.startbonus}</Regel>
            <Regel kop="Eenmalig">{rij.eenmalig_effect}</Regel>
            <Regel kop="Techniek">{f.techniek.map((t) => techniekdelen(inhoud.techniek.get(t)!.tekst).join(": ")).join(" · ")}</Regel>
            <Regel kop="Gesloten op het familiebord">{f.fiches.length > 0 && `${f.fiches.length} ${f.fiches.length === 1 ? "fiche" : "fiches"}`}</Regel>
            <Regel kop="Kaarten">{[...f.kaarten, ...f.bezoek.map((b) => b.kaart)].map((k) => inhoud.ontwikkelingskaarten.get(k)!.naam).join(", ")}</Regel>
            <Regel kop="Biedingen">{f.biedingen.map((b) => (b.munt === null ? "blind bod" : `${b.munt} op ${factienaam(inhoud, b.factie!)}`)).join(", ")}</Regel>
          </>
        ),
      };
    }
    default:
      return { titel: "Alles wat je nu kunt doen", tint: NEUTRAAL, inhoud: null };
  }
}
