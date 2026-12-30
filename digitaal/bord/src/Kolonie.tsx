import { Fragment } from "react";
import { barometerdrempel, koopprijs } from "../../motor/src/biedfase.ts";
import { Tafel } from "../../motor/src/tafel.ts";
import { isWet } from "../../motor/src/wetkaarten.ts";
import { tegelprijs } from "../../motor/src/wetten.ts";
import { achter, beeld, huisbeeld } from "./beelden.ts";
import { CATEGORIE, FACTIE, HUIS, inhoud, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, Merk, kleur, Kop, useBlad } from "./Deel.tsx";
import { factienaam, huis, tijdlijnnaam, voorbijeEvents, WERKPLAATS } from "./teksten.ts";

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
          <button key={id} data-onderdeel={`familie:${id}`} className={`familie kader ${id === spel.actief ? "aan-zet" : ""}`} style={kleur(k)} onClick={() => open(`familie:${id}`)} title={`${huis(inhoud, id)}, plaats ${zicht.beurtvolgorde.indexOf(id) + 1} in de beurtvolgorde`}>
            <span className="art" style={achter(huisbeeld(huis(inhoud, id)))} /><span className="sluier" />
            <span className="familiekop"><i className="zegel"><Icoon naam={symbool} maat={11} /></i><b>{kort(id)}</b><em>{f.vp} VP</em></span>
            <span className="familievoet"><span>{f.geld}G · {f.materialen}M</span><span>{f.P}/{f.vasteP}P</span></span>
          </button>
        );
      })}
    </div>
  );
}

export function Kolonie() {
  const { spel, zicht, zetten, open } = useBlad();
  const kan = kanHier(zetten);
  const missie = inhoud.missies.find((m) => m.id === zicht.missie.id)!;
  const tafel = new Tafel(spel.staat, inhoud);
  const vakjes = zicht.beurtvolgorde.length - 1; // §8
  const voorbij = voorbijeEvents(inhoud, spel.logboek);
  return (
    <div className="kolonie">
      <button data-onderdeel="missie" className={`missie kader glans ${kan.has("missie") ? "kan" : ""}`} onClick={() => open("missie")}>
        <span className="etiket">Missie</span>
        <b>{missie.naam}</b>
        <span className="barometer">Barometer {zicht.missie.barometer} / {barometerdrempel(tafel)}</span>
        <Merk plek="missie" />
        <span className="vakjes">
          {Array.from({ length: vakjes }, (_, i) => {
            const wie = zicht.missie.links[i];
            return <i key={i} className={wie ? "vol" : ""} title={wie ? `Bijgedragen door ${huis(inhoud, wie)}` : "Vrij bijdragevakje"}>{wie ? "✓" : (missie.vpPerPositie[i] ?? missie.vpPerPositie.at(-1))}</i>;
          })}
          <span className="poort" />
        </span>
      </button>

      <div className="tijdlijn" data-onderdeel="tijdlijn">
        {kan.has("tijdlijn") ? <button className="label roest kan" onClick={() => open("tijdlijn")} title="Plaats een Corporatiekaart">Tijdlijn +</button> : <span className="label roest">Tijdlijn</span>}
        <div className="events">
          {voorbij.map((kaart, i) => <button key={`v${i}`} data-onderdeel={tijdlijnplek(kaart)} className="oud" onClick={() => open(tijdlijnplek(kaart))}><span>{tijdlijnnaam(inhoud, kaart)}</span><b>✓</b></button>)}
          {zicht.tijdlijn.map(({ kaart, plaatser }, i) => {
            const naam = tijdlijnnaam(inhoud, kaart);
            const wet = isWet(kaart);
            return (
              <button key={kaart} data-onderdeel={tijdlijnplek(kaart)} className={`${i === 0 ? "nu" : ""} ${wet ? "wet" : ""}`} onClick={() => open(tijdlijnplek(kaart))} title={i === 0 ? `${naam}: ${wet ? "de tafel stemt" : ""} aan het einde van deze ronde` : naam}>
                <span>{naam}</span>
                {plaatser && <i className="stip" style={{ background: HUIS[plaatser]!.kleur }} title={`Geplaatst door ${huis(inhoud, plaatser)}`} />}
                <b>{wet ? <Icoon naam="zuil" maat={12} /> : inhoud.events.get(kaart)!.waarde}</b>
              </button>
            );
          })}
        </div>
        <button data-onderdeel="pot" className={`pot ${kan.has("pot") ? "kan" : ""}`} onClick={() => open("pot")}><small>Pot</small> <b>{zicht.pot}</b></button>
      </div>

      <section className="markt" data-onderdeel="SCHERM-ontwikkelingslijn">
        <Kop tint="ijs" rechts={`Nog ${zicht.ontwikkelstapel} in de stapel`}>De markt op het ijs — ontwikkelingskaarten</Kop>
        <div className="lijn">
          {zicht.lijn.map((id, i) => {
            const kaart = inhoud.ontwikkelingskaarten.get(id)!;
            const { tint, icoon } = CATEGORIE[kaart.categorie]!;
            const { prijs } = koopprijs(tafel, spel.kijker, id);
            const portret = beeld(id);
            return (
              <button
                key={id}
                data-onderdeel={id}
                className={`kaart kader kleurkader ${i < 3 ? "kijk" : "glans"} ${kan.has(id) ? "kan" : ""} sfeer-${tint}`}
                style={{ ...kleur(SPOORKLEUR[tint]), ...(portret && { background: `url(${portret}) center 22% / cover` }) }}
                onClick={() => open(id)}
                title={i < 3 ? `${kaart.naam}: nog alleen bekijken` : `${kaart.naam}${prijs === kaart.prijs ? "" : `, nu ${prijs} geld`}`}
              >
                <Merk plek={id} />
                <span className="kaartkop">
                  <Icoon naam={icoon} uitleg={kaart.categorie} maat={i < 3 ? 11 : 13} />
                  {i >= 3 && <span className="naam">{kaart.naam}</span>}
                  {i >= 3 && prijs !== kaart.prijs && <s>{kaart.prijs}</s>}
                  {i >= 3 && <span className="munt" title="Prijs in geld">{prijs}</span>}
                </span>
                <span className="kaartvoet">{i < 3 ? <b>{kaart.naam}</b> : voorwaarde(kaart.voorwaarde)}</span>
              </button>
            );
          })}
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
          <div className="rij">
            {inhoud.facties.map(({ id }) => {
              const { kleur: k, spoor } = FACTIE[id]!;
              const biedingen = Object.values(zicht.families).flatMap((f) => f.biedingen.filter((b) => b.factie === id).map((b) => ({ wie: f.id, munt: b.munt })));
              return (
                <button key={id} data-onderdeel={id} className={`factie kader kleurkader glans ${kan.has(id) ? "kan" : ""}`} style={kleur(k)} onClick={() => open(id)}>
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

        <section className="infra" data-onderdeel="SCHERM-infrastructuur">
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
                        <button key={id} data-onderdeel={id} className={`tegel ${gebouwd ? (actief ? "aan" : "water") : "uit"} ${kan.has(id) ? "kan" : ""}`} onClick={() => open(id)}>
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
                          <span className="prijs">{gebouwd ? (actief ? "✓" : "ondergelopen") : `${tegelprijs(tafel, id)}G ${tegel.aanschafMaterialen}M`}</span>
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
  return <>Op het bord: {los.map(([sleutel, naam], i) => <Fragment key={sleutel}>{i > 0 && " · "}<button data-onderdeel={sleutel} className={kan.has(sleutel) ? "kan" : ""} onClick={() => open(sleutel)}>{naam}</button></Fragment>)}</>;
}

export function voorwaarde(eis: Partial<Record<string, number>>): string {
  const delen = Object.entries(eis).map(([wat, n]) => `${wat === "legitimiteit" ? "Legitimiteit" : wat} ≥ ${n}`);
  return delen.join(", ") || "geen voorwaarde";
}
