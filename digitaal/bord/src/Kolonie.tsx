import { Fragment } from "react";
import { koopprijs } from "../../motor/src/biedfase.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { isWet } from "../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../motor/src/wetten.ts";
import { achter, beeld, huisbeeld, kaartbeeld } from "./beelden.ts";
import { CATEGORIE, FACTIE, HUIS, inhoud, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, Merk, kleur, Kop, useBlad, Pionnen, Teken } from "./Deel.tsx";
import { factienaam, huis, kortPotdeel, tijdlijnnaam, voorbijeEvents, WERKPLAATS } from "./teksten.ts";

const tijdlijnplek = (kaart: string) => `${isWet(kaart) ? "wet" : "event"}:${kaart}`;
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
          <button key={id} className={`familie kader ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(k)} onClick={() => open(`familie:${id}`)} title={`${huis(inhoud, id)}, plaats ${zicht.beurtvolgorde.indexOf(id) + 1} in de beurtvolgorde`}>
            <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="sluier" />
            <span className="familiekop"><i className="zegel"><Icoon naam={symbool} maat={11} /></i><b>{kort(id)}</b><em>{f.vp} VP</em></span>
            <span className="familievoet"><span className="bezit"><i className="munt">{f.geld}</i><Teken naam="materiaal" maat={18} />{f.materialen}</span><Pionnen wie={id} P={f.P} vast={f.vasteP} /></span>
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
  return (
    <div className="kolonie">

      <div className="tijdlijn lijnkader">
        {kan.has("tijdlijn") && <button className="label roest kan" onClick={() => open("tijdlijn")} title="Plaats een Corporatiekaart">+</button>}
        <div className="events">
          {zicht.tijdlijn.map(({ kaart, plaatser }, i) => {
            const naam = tijdlijnnaam(inhoud, kaart);
            const wet = isWet(kaart);
            return (
              <button key={kaart} className={`${i === 0 ? "nu" : ""} ${wet ? "wet" : ""}`} onClick={() => open(tijdlijnplek(kaart))} title={i === 0 ? `${naam}: ${wet ? "de tafel stemt" : ""} aan het einde van deze ronde` : naam}>
                <span className="eventart" style={achter(kaart)} />
                <span className="eventtekst">
                  <span className="eventkop"><strong>{naam}</strong>{plaatser && <i className="stip" style={{ background: HUIS[plaatser]!.kleur }} title={`Geplaatst door ${huis(inhoud, plaatser)}`} />}<b title={wet ? "Wet: de tafel stemt" : "Geld naar de pot"}>{wet ? <Icoon naam="zuil" maat={12} /> : kortPotdeel(inhoud.events.get(kaart)!.waarde)}</b></span>
                  <span className="eventdoet">{wet ? "De tafel stemt over deze wet." : inhoud.events.get(kaart)!.effecttekst || "Geen extra effect."}</span>
                </span>
              </button>
            );
          })}
        </div>
        <button className={`afleg ${voorbij.length === 0 ? "leeg" : ""}`} disabled={voorbij.length === 0} onClick={() => open(tijdlijnplek(voorbij.at(-1)!))} title={voorbij.length === 0 ? "Hier komen de gebeurtenissen die voorbij zijn" : `Voorbij deze generatie: ${voorbij.map((k) => tijdlijnnaam(inhoud, k)).join(", ")}`}>
          <small>Voorbij{voorbij.length > 0 && ` · ${voorbij.length}`}</small>
          {voorbij.length > 0 && <span>{tijdlijnnaam(inhoud, voorbij.at(-1)!)}</span>}
        </button>
        <button className={`pot ${kan.has("pot") ? "kan" : ""}`} onClick={() => open("pot")}><small>Pot</small> <b>{kortPotdeel({ geld: zicht.pot, materialen: zicht.potMaterialen })}</b></button>
      </div>

      <section className="markt">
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
                <button className={`kaart echt ${kan.has(id) ? "kan" : ""}`} style={kleur(SPOORKLEUR[tint])} onClick={() => open(id)} aria-label={titel}>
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
                className={`kaart kader kleurkader glans ${kan.has(id) ? "kan" : ""} sfeer-${tint}`}
                style={{ ...kleur(SPOORKLEUR[tint]), ...(portret && { background: `url(${portret}) center 22% / cover` }) }}
                onClick={() => open(id)}
                title={titel}
              >
                <Merk plek={id} />
                <span className="kaartkop">
                  <Icoon naam={icoon} uitleg={kaart.categorie} maat={13} />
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
        <section className="facties">
          <Kop tint="violet">Facties · onder de grote koepel</Kop>
          <div className="rij">
            {inhoud.facties.map(({ id }) => {
              const { kleur: k, spoor } = FACTIE[id]!;
              const biedingen = Object.values(zicht.families).flatMap((f) => f.biedingen.filter((b) => b.factie === id).map((b) => ({ wie: f.id, munt: b.munt })));
              return (
                <button key={id} className={`factie kader kleurkader glans ${kan.has(id) ? "kan" : ""}`} style={kleur(k)} onClick={() => open(id)}>
                  <span className="art" style={achter(id)} /><span className="sluier" />
                  <span className="factiekop">{factienaam(inhoud, id).replace(/^(De|Het) /, "")}</span>
                  <span className="factievoet">
                    <span>{spoor} <Merk plek={id} /></span>
                    <span className="biedingen">
                      {biedingen.map((b, i) => <i key={i} className="munt" style={{ borderColor: HUIS[b.wie]!.kleur }} title={`Bod van ${huis(inhoud, b.wie)}`}>{b.munt}G</i>)}
                      {biedingen.length === 0 && <i className="geen">—</i>}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="infra">
          <Kop tint="groen" rechts={<LosOpBord />}>Infrastructuur · 4 lagen (L1–L4)</Kop>
          <div className="lagen">
            {[1, 2, 3, 4].map((level) => (
              <div key={level} className={`laag diep-${level}`}>
                <span className="level">L{level}</span>
                <div className="tegels">
                  {[...zicht.tegels.map((t) => ({ ...t, gebouwd: true })), ...zicht.aanbod.map((id) => ({ id, actief: false, gebouwd: false }))]
                    .filter((t) => tafel.tegel(t.id).level === level)
                    .map(({ id, actief, gebouwd }) => {
                      const tegel = inhoud.tegels.get(id)!;
                      const personage = zicht.opBord.find((p) => p.plek === id);
                      return (
                        <button key={id} className={`tegel ${gebouwd ? (actief ? "aan" : "water") : "uit"} ${kan.has(id) ? "kan" : ""}`} onClick={() => open(id)}>
                          <span className="art" style={achter(id)} /><span className="sluier" />
                          <span className="tegelnaam">
                            <i className="bouwer" />
                            <b>{tegel.naam}</b>
                            <Merk plek={id} />
                            {personage && <i className="ligt">{inhoud.ontwikkelingskaarten.get(personage.kaart)!.naam}</i>}
                            {zicht.werkplaatsen.some((w) => w.soort === "tinkerwerkplaats" && w.tegel === id) && <i className="ligt">Tinkerwerkplaats</i>}
                            {tafel.tegel(id).level !== tegel.level && <i className="ligt">was L{tegel.level}</i>}
                            {zicht.brownout.includes(id) && <i className="ligt">Brownout</i>}
                            {(zicht.bezet[id] ?? []).map((wie, i) => <i key={i} className="stip" style={{ background: HUIS[wie]!.kleur }} title={`Gebruikt door ${huis(inhoud, wie)}`} />)}
                          </span>
                          <span className="prijs">{gebouwd ? (actief ? "✓" : "ondergelopen") : <><i className="munt">{tegelprijs(tafel, id)}</i>{tegel.aanschafMaterialen > 0 && <><Teken naam="materiaal" maat={18} />{tegel.aanschafMaterialen}</>}</>}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Personages en werkplaatsen die op het bord liggen, maar niet op een tegel. */
function LosOpBord() {
  const { zicht, zetten, open } = useBlad();
  const kan = kanHier(zetten);
  const los = [
    ...zicht.opBord.filter((p) => !inhoud.tegels.has(p.plek)).map((p) => [p.kaart, inhoud.ontwikkelingskaarten.get(p.kaart)!.naam] as const),
    ...zicht.werkplaatsen.filter((w) => w.soort !== "tinkerwerkplaats").map((w) => [`werkplaats:${w.soort}`, WERKPLAATS[w.soort].naam] as const),
  ];
  if (los.length === 0) return null;
  return <>Op het bord: {los.map(([sleutel, naam], i) => <Fragment key={sleutel}>{i > 0 && " · "}<button className={kan.has(sleutel) ? "kan" : ""} onClick={() => open(sleutel)}>{naam}</button></Fragment>)}</>;
}

export function voorwaarde(eis: Partial<Record<string, number>>): string {
  const delen = Object.entries(eis).map(([wat, n]) => `${wat === "legitimiteit" ? "Legitimiteit" : wat} ≥ ${n}`);
  return delen.join(", ") || "geen voorwaarde";
}
