import { Fragment } from "react";
import { koopprijs } from "../../motor/src/biedfase.ts";
import { HUISTEKORT } from "../../motor/src/stappen.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { isWet } from "../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../motor/src/wetten.ts";
import { achter, beeld, huisbeeld, kaartbeeld, tegelbeeld } from "./beelden.ts";
import { BELONINGEN } from "../../motor/src/facties.ts";
import { tegelplekken } from "../../motor/src/aanschaf.ts";
import { CATEGORIE, FACTIE, HUIS, inhoud, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, Merk, kleur, Kop, useBlad, Pionnen, Teken } from "./Deel.tsx";
import { factienaam, huis, kortPotdeel, potverwachting, tijdlijnnaam, voorbijeEvents } from "./teksten.ts";
import { isWerkplaats } from "../../motor/src/inhoud.ts";

export const tijdlijnplek = (kaart: string) => `${isWet(kaart) ? "wet" : "event"}:${kaart}`;
const kort = (wie: string) => huis(inhoud, wie).replace("Huis ", "");

/** Alle andere families, in de beurtvolgorde vanaf jou. */
export function Tegenstanders() {
  const { zicht, open, spel } = useBlad();
  const ik = zicht.beurtvolgorde.indexOf(spel.kijker);
  const anderen = [...zicht.beurtvolgorde.slice(ik + 1), ...zicht.beurtvolgorde.slice(0, ik)];
  return (
    <div className="tegenstanders">
      <span className="kolomkop">Tegenstanders</span>
      {anderen.map((id) => {
        const f = zicht.families[id]!;
        const { kleur: k, symbool } = HUIS[id]!;
        return (
          <button key={id} data-onderdeel={`familie:${id}`} className={`familie kader ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(k)} onClick={() => open(`familie:${id}`)} title={`${huis(inhoud, id)}, plaats ${zicht.beurtvolgorde.indexOf(id) + 1} in de beurtvolgorde`}>
            <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="sluier" />
            <span className="familiekop"><i className="zegel"><Icoon naam={symbool} maat={11} /></i><b>{kort(id)}</b><em>{f.vp} VP</em></span>
            <span className="familievoet">{f.geld !== null && <span className="bezit"><i className="munt">{f.geld}</i><Teken naam="materiaal" maat={18} />{f.materialen}</span>}<Pionnen wie={id} P={f.P} vast={f.vasteP} /></span>
          </button>
        );
      })}
    </div>
  );
}

export function Kolonie() {
  const { spel, zicht, zetten, open } = useBlad();
  const kan = kanHier(zetten);
  const tafel = new Tafel(spel.staat, inhoud);
  const voorbij = voorbijeEvents(inhoud, spel.logboek);
  const tekort = -potverwachting(inhoud, spel.staat).over;
  return (
    <div className="kolonie">

      <div className="tijdlijn lijnkader" data-onderdeel="tijdlijn">
        {kan.has("tijdlijn") && <button className="label roest kan" onClick={() => open("tijdlijn")} title="Plaats een Corporatiekaart">+</button>}
        <div className="events">
          {zicht.tijdlijn.map((k, i) => ({ ...k, i })).reverse().map(({ kaart, plaatser, i }) => {
            const naam = tijdlijnnaam(inhoud, kaart);
            const wet = isWet(kaart);
            return (
              <button key={kaart} data-onderdeel={tijdlijnplek(kaart)} className={`${i === 0 ? "nu" : ""} ${wet ? "wet" : ""}`} onClick={() => open(tijdlijnplek(kaart))} title={i === 0 ? `${naam}: ${wet ? "de tafel stemt" : ""} aan het einde van deze ronde` : naam}>
                <span className="eventart" style={achter(kaart)} />
                <span className="eventtekst">
                  <span className="eventkop"><strong>{naam}</strong>{plaatser && <i className="stip" style={{ background: HUIS[plaatser]!.kleur }} title={`Geplaatst door ${huis(inhoud, plaatser)}`} />}<b title={wet ? "Wet: de tafel stemt" : "Geld naar de pot"}>{wet ? <Icoon naam="raad" maat={12} /> : kortPotdeel(inhoud.events.get(kaart)!.waarde)}</b></span>
                  <span className="eventdoet">{wet ? "De tafel stemt over deze wet." : inhoud.events.get(kaart)!.effecttekst || "Geen extra effect."}</span>
                </span>
              </button>
            );
          })}
        </div>
        <button data-onderdeel={voorbij.length > 0 ? tijdlijnplek(voorbij.at(-1)!) : "tijdlijn"} className={`afleg ${voorbij.length === 0 ? "leeg" : ""}`} disabled={voorbij.length === 0} onClick={() => open(tijdlijnplek(voorbij.at(-1)!))} title={voorbij.length === 0 ? "Hier komen de gebeurtenissen die voorbij zijn" : `Voorbij deze generatie: ${voorbij.map((k) => tijdlijnnaam(inhoud, k)).join(", ")}`}>
          <small>Voorbij{voorbij.length > 0 && ` · ${voorbij.length}`}</small>
          {voorbij.length > 0 && <span>{tijdlijnnaam(inhoud, voorbij.at(-1)!)}</span>}
        </button>
        <button data-onderdeel="pot" className={`pot ${kan.has("pot") ? "kan" : ""}`} onClick={() => open("pot")}><small>Pot</small> <b>{kortPotdeel({ geld: zicht.pot, materialen: zicht.potMaterialen })}</b>{tekort > 0 && <em className={tekort >= HUISTEKORT ? "erg" : ""} title={`Verwacht tekort aan het einde van deze generatie: ${tekort} geld${tekort >= HUISTEKORT ? ". Dan loopt er ook een huis onder" : ""}`}>tekort {tekort}</em>}</button>
      </div>

      <section className="markt" data-onderdeel="SCHERM-ontwikkelingslijn">
        <Kop tint="ijs" rechts={`Nog ${zicht.ontwikkelstapel} in de stapel`}>De markt op het ijs — ontwikkelingskaarten</Kop>
        <div className="lijn lijnkader">
          {zicht.lijn.map((id) => {
            const kaart = inhoud.ontwikkelingskaarten.get(id)!;
            const { tint, icoon } = CATEGORIE[kaart.categorie]!;
            const { prijs } = koopprijs(tafel, spel.kijker, id);
            const heel = kaartbeeld(id);
            const portret = beeld(id);
            const titel = `${kaart.naam}${prijs === kaart.prijs ? "" : `, nu ${prijs} geld`}`;
            if (heel) return (
              <div key={id} className="plek">
                <button data-onderdeel={id} className={`kaart echt ${kan.has(id) ? "kan" : ""}`} style={kleur(SPOORKLEUR[tint])} onClick={() => open(id)} aria-label={titel}>
                  <img src={heel} alt="" />
                  <Merk plek={id} />
                  {prijs !== kaart.prijs && <span className="nuprijs" title={`Nu ${prijs} geld in plaats van ${kaart.prijs}`}><i className="munt">{prijs}</i></span>}
                </button>
                <img className="grootkaart" src={heel} alt="" />
              </div>
            );
            return (
              <div key={id} className="plek">
              <button
                data-onderdeel={id}
                className={`kaart kader kleurkader glans ${kan.has(id) ? "kan" : ""} sfeer-${tint}`}
                style={{ ...kleur(SPOORKLEUR[tint]), ...(portret && { background: `url(${portret}) center 22% / cover` }) }}
                onClick={() => open(id)}
                title={titel}
              >
                <Merk plek={id} />
                <span className="kaartkop">
                  <Icoon naam={icoon} symbool={`categorie:${kaart.categorie}`} uitleg={kaart.categorie} maat={13} />
                  <span className="naam">{kaart.naam}</span>
                  {prijs !== kaart.prijs && <s>{kaart.prijs}</s>}
                  <span className="munt" title="Prijs in geld">{prijs}</span>
                </span>
                <span className="kaartvoet">{voorwaarde(kaart.voorwaarde)}</span>
              </button>
              </div>
            );
          })}
          <div className={`vervalvak ${zicht.aflegstapel.length === 0 ? "leeg" : ""}`} title={zicht.aflegstapel.length === 0 ? "Hier komen de kaarten die van de lijn vallen" : `Vervallen: ${zicht.aflegstapel.map((k) => inhoud.ontwikkelingskaarten.get(k)!.naam).join(", ")}`}>
            <small>Vervallen{zicht.aflegstapel.length > 0 && ` · ${zicht.aflegstapel.length}`}</small>
            {zicht.aflegstapel.length > 0 && (kaartbeeld(zicht.aflegstapel.at(-1)!) ? <img src={kaartbeeld(zicht.aflegstapel.at(-1)!)} alt={inhoud.ontwikkelingskaarten.get(zicht.aflegstapel.at(-1)!)!.naam} /> : <span>{inhoud.ontwikkelingskaarten.get(zicht.aflegstapel.at(-1)!)!.naam}</span>)}
          </div>
        </div>
      </section>

      <div className="onder-de-koepel">
        <svg className="koepel" preserveAspectRatio="none" viewBox="0 0 1000 260" aria-hidden>
          <path d="M 35 88 A 465 82 0 0 1 965 88" fill="rgba(150, 110, 215, .13)" stroke="#c7a9f2" strokeWidth="1.3" strokeOpacity=".6" />
          <path d="M 500 6 L 500 88 M 270 22 L 300 88 M 730 22 L 700 88" stroke="#c7a9f2" strokeWidth=".9" strokeOpacity=".3" strokeDasharray="4 4" />
          <line x1="20" y1="88" x2="980" y2="88" stroke="#c7a9f2" strokeWidth="1.2" strokeOpacity=".5" />
        </svg>
        <section className="facties" data-onderdeel="SCHERM-facties">
          <Kop tint="violet">Facties · onder de grote koepel</Kop>
          <div className="lijnkader tegelkader factiekader" role="button" tabIndex={0} title="Klik op het kader: alle facties groot, met wat je er kunt doen" onClick={() => open("facties")}>
            {inhoud.facties.map(({ id }, n) => {
              const biedingen = Object.values(zicht.families).flatMap((f) => f.biedingen.filter((b) => b.factie === id).map((b) => ({ wie: f.id, munt: b.munt })));
              return (
                <div key={id} className={`plek tplek ${n >= 3 ? "naarlinks" : ""}`}>
                  <button data-onderdeel={id} className={`factie karton ${kan.has(id) ? "kan" : ""}`} style={kleur(FACTIE[id]!.kleur)} onClick={(e) => { e.stopPropagation(); open(id); }}>
                    <span className="art" style={achter(id)} /><span className="sluier" />
                    <span className="factiekop"><Factieteken id={id} maat={20} />{factienaam(inhoud, id).replace(/^(De|Het) /, "")}<Merk plek={id} /></span>
                    <span className="factievoet">
                      <span className="biedvakken" title="Hier komen de biedingen te liggen">
                        {zicht.beurtvolgorde.map((wie) => {
                          const munten = biedingen.filter((b) => b.wie === wie);
                          return munten.length > 0
                            ? munten.map((b, i) => <i key={`${wie}${i}`} className="munt" style={{ borderColor: HUIS[wie]!.kleur }} title={`Bod van ${huis(inhoud, wie)}`}>{b.munt}</i>)
                            : <i key={wie} className="leegrond" style={{ borderColor: HUIS[wie]!.kleur }} title={`Nog geen bod van ${huis(inhoud, wie)}`} />;
                        })}
                      </span>
                    </span>
                  </button>
                  <span className="zweefgroot"><Factiegroot id={id} /></span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="infra" data-onderdeel="SCHERM-infrastructuur">
          <Kop tint="groen" rechts={<LosOpBord />}>Infrastructuur · 4 lagen</Kop>
          <div className="infrakader">
            {[1, 2, 3, 4].map((level) => {
              const rij = bordtegels(zicht, tafel).filter((t) => tafel.tegel(t.id).level === level);
              const spelers = Object.keys(zicht.families).length;
              const over = Math.max(0, tegelplekken(5)[level - 1]! - Math.max(rij.filter((t) => !isWerkplaats(t.id)).length, tegelplekken(spelers)[level - 1]!));
              return (
                <div key={level} className={`lijnkader tegelkader laag laag-${level}`} role="button" tabIndex={0} title={`Klik op het kader: alle tegels van level ${level} groot, met wat je er kunt doen`} onClick={() => open(`infra:${level}`)}>
                  <span className="level" title={`Level ${level}`}>{level}</span>
                  {rij.map(({ id, actief, gebouwd }, n) => {
                    const tegel = inhoud.tegels.get(id)!;
                    const personage = zicht.opBord.find((p) => p.plek === id);
                    const groot = tegelbeeld(id);
                    return (
                      <div key={id} className={`plek tplek ${n > 4 || level === 4 ? "naarlinks" : ""}`}>
                        <button data-onderdeel={id} className={`tegel ${gebouwd ? `karton ${actief ? "aan" : "water"}` : "leegvak"} ${kan.has(id) ? "kan" : ""}`} onClick={(e) => { e.stopPropagation(); open(id); }}>
                          {gebouwd && <><span className="art" style={achter(id)} /><span className="sluier" /></>}
                          <b className="tegelnaam">{tegel.naam}<Merk plek={id} /></b>
                          <span className="tegelvoet">
                            {personage && <i className="ligt">{inhoud.ontwikkelingskaarten.get(personage.kaart)!.naam}</i>}
                            {zicht.werkplaatsen.some((w) => w.soort === "tinkerwerkplaats" && w.tegel === id) && <i className="ligt">Tinkerwerkplaats</i>}
                            {tafel.tegel(id).level !== tegel.level && <i className="ligt">was L{tegel.level}</i>}
                            {zicht.brownout.includes(id) && <i className="ligt">Brownout</i>}
                            {gebouwd && !actief && <i className="ligt">ondergelopen</i>}
                            <Gebruikt id={id} />
                            {!gebouwd && <span className="prijs"><i className="munt">{tegelprijs(tafel, id)}</i>{tegel.aanschafMaterialen > 0 && <>{tegel.aanschafMaterialen}<Teken naam="materiaal" maat={15} /></>}</span>}
                          </span>
                        </button>
                        {groot && <span className="zweefgroot groottegel"><img src={groot} alt="" /><Gebruikt id={id} groot /></span>}
                      </div>
                    );
                  })}
                  {Array.from({ length: over }, (_, n) => (
                    <div key={n} className="plek tplek"><span className="tegel leegvak ongebruikt" title="Deze plek doet alleen mee met meer spelers"><small>bij {5 - over + n + 1} spelers</small></span></div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Personages die op het bord liggen, maar niet op een tegel. */
export function LosOpBord() {
  const { zicht, zetten, open } = useBlad();
  const kan = kanHier(zetten);
  const los = [
    ...zicht.opBord.filter((p) => !inhoud.tegels.has(p.plek)).map((p) => [p.kaart, inhoud.ontwikkelingskaarten.get(p.kaart)!.naam] as const),
  ];
  if (los.length === 0) return null;
  return <>Op het bord: {los.map(([sleutel, naam], i) => <Fragment key={sleutel}>{i > 0 && " · "}<button data-onderdeel={sleutel} className={kan.has(sleutel) ? "kan" : ""} onClick={() => open(sleutel)}>{naam}</button></Fragment>)}</>;
}

export function voorwaarde(eis: Partial<Record<string, number>>): string {
  const delen = Object.entries(eis).map(([wat, n]) => `${wat === "legitimiteit" ? "Legitimiteit" : wat} ≥ ${n}`);
  return delen.join(", ") || "geen voorwaarde";
}

type Zicht = ReturnType<typeof useBlad>["zicht"];
/** Alle tegels die op het bord een plek hebben: de gebouwde, en de plekken waar nog een tegel kan komen. */
export const bordtegels = (zicht: Zicht, _tafel: Tafel) => [...zicht.tegels.map((t) => ({ ...t, gebouwd: true })), ...zicht.aanbod.map((id) => ({ id, actief: false, gebouwd: false }))];

export const SPOORTEKEN: Record<string, string> = { Geld: "G", Technologie: "T", "Deep Space": "D", Invloed: "I", Populatie: "populatie" };
const Factieteken = ({ id, maat }: { id: string; maat: number }) => <Teken naam={SPOORTEKEN[FACTIE[id]!.spoor]!} maat={maat} uitleg={FACTIE[id]!.spoor} />;

/** De factie als grote kartonnen tegel: de art en wat de eerste, tweede en derde plaats opleveren. */
export function Factiegroot({ id }: { id: string }) {
  return (
    <span className="factiegroot karton" style={kleur(FACTIE[id]!.kleur)}>
      <span className="art" style={achter(id)} /><span className="sluier" />
      <span className="factiekop"><Factieteken id={id} maat={26} />{factienaam(inhoud, id)}</span>
      <span className="plaatsen">
        {BELONINGEN[id]!.map(({ vast, keuze }, i) => {
          const delen = vast.map((o) => o.tekst);
          if (keuze) delen.push(`${keuze.aantal} naar keuze: ${Object.values(keuze.uit).map((o) => o.tekst).join("; ")}`);
          return <span key={i}><b>{i + 1}e</b><span>{delen.join(" · ")}</span></span>;
        })}
      </span>
    </span>
  );
}

/** Alle facties groot naast elkaar; een klik op een factie opent wat je er kunt doen. */
export function Factieoverzicht() {
  const { open } = useBlad();
  return <div className="grootrij">{inhoud.facties.map(({ id }) => <button key={id} data-onderdeel={id} onClick={() => open(id)}><Factiegroot id={id} /></button>)}</div>;
}

/** Alle tegels groot, per laag; een klik op een tegel opent wat je er kunt doen. */
/** De onderdelen van een tegel die één keer per biedfase kunnen: de eigen actie, de upgrade en de enginekaart (§9). */
const ONDERDELEN = [["", "gridactie", "Actie"], [":upgrade", "upgrade", "Upgrade"], [":engine", "engine", "Enginekaart"]] as const;

/** Op elk onderdeel dat deze biedfase gebruikt is, ligt het fiche van de familie die het gebruikte (§9, besluit 31-12-2026). */
export function Gebruikt({ id, groot }: { id: string; groot?: boolean }) {
  const { zicht } = useBlad();
  const delen = ONDERDELEN.flatMap(([achter, teken, woord]) => (zicht.bezet[id + achter] ?? []).map((wie) => ({ teken, woord, wie })));
  if (delen.length === 0) return null;
  return (
    <span className={groot ? "gebruikt groot" : "gebruikt"}>
      {delen.map(({ teken, woord, wie }, i) => (
        <span key={i} className="gebruiktdeel" title={`${woord}: deze biedfase gebruikt door ${huis(inhoud, wie)}`}>
          <i className="deelteken"><Icoon naam={teken} maat={groot ? 15 : 11} /></i>
          {groot && <small>{woord}</small>}
          <i className="zegel huisfiche" style={kleur(HUIS[wie]!.kleur)}><Icoon naam={HUIS[wie]!.symbool} maat={groot ? 15 : 12} /></i>
        </span>
      ))}
    </span>
  );
}

export function Infraoverzicht({ alleen }: { alleen?: number }) {
  const { open, zicht, spel } = useBlad();
  const tafel = new Tafel(spel.staat, inhoud);
  return (
    <div className="grootlagen">
      {[1, 2, 3, 4].filter((level) => !alleen || level === alleen).map((level) => (
        <div key={level} className="grootlaag">
          <span className="level">{level}</span>
          <div className="grootrij">
            {bordtegels(zicht, tafel).filter((t) => tafel.tegel(t.id).level === level).map(({ id, gebouwd, actief }) => (
              <button key={id} data-onderdeel={id} className={gebouwd ? (actief ? "ligt-er" : "ligt-er water") : "nog-niet"} onClick={() => open(id)} title={gebouwd ? (actief ? "Gebouwd" : "Gebouwd, ondergelopen") : "Nog niet gebouwd"}>
                {tegelbeeld(id) ? <img src={tegelbeeld(id)} alt={inhoud.tegels.get(id)!.naam} /> : <b>{inhoud.tegels.get(id)!.naam}</b>}
                <Gebruikt id={id} groot />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
