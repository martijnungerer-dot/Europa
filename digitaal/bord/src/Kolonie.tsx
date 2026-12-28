import { PUBLIEKE_WERKEN as W } from "../../motor/src/biedfase.ts";
import { CATEGORIE, FACTIE, HUIS, inhoud, SPOORKLEUR } from "./spel.ts";
import { Icoon, kanHier, Merk, kleur, Kop, useBlad } from "./Deel.tsx";
import { factienaam, huis } from "./teksten.ts";

export function Kolonie() {
  const { zicht, zetten, open } = useBlad();
  const kan = kanHier(zetten);
  const missie = inhoud.missies.find((m) => m.id === zicht.missie.id)!;
  const vakjes = zicht.beurtvolgorde.length - 1; // §8
  return (
    <div className="kolonie">
      <button className={`missie kader ${kan.has("missie") ? "kan" : ""}`} onClick={() => open("missie")}>
        <span className="label">Missie</span>
        <b>{missie.naam}</b>
        <span className="zacht">Barometer {zicht.missie.barometer}</span>
        <Merk plek="missie" />
        <span className="vakjes">
          {Array.from({ length: vakjes }, (_, i) => {
            const wie = zicht.missie.links[i];
            return (
              <i key={i} className={wie ? "vol" : ""} style={wie ? { background: HUIS[wie]!.kleur } : undefined} title={wie ? huis(inhoud, wie) : "Vrije plek"}>
                {wie ? huis(inhoud, wie).replace("Huis ", "")[0] : (missie.vpPerPositie[i] ?? missie.vpPerPositie.at(-1))}
              </i>
            );
          })}
        </span>
      </button>

      <div className="tijdlijn">
        <span className="label">Tijdlijn</span>
        <div className="events">
          {zicht.tijdlijn.map(({ kaart, plaatser }, i) => {
            const event = inhoud.events.get(kaart)!;
            return (
              <button key={kaart} className={i === 0 ? "nu" : ""} onClick={() => open(`event:${kaart}`)} title={i === 0 ? "Aan het einde van deze ronde" : undefined}>
                <span>{event.naam}</span>
                {plaatser && <i className="stip" style={{ background: HUIS[plaatser]!.kleur }} />}
                <b>{event.waarde}</b>
              </button>
            );
          })}
          {zicht.tijdlijn.length === 0 && <span className="leeg">De tijdlijn is leeg</span>}
        </div>
        {kan.has("tijdlijn") && <button className="klein kan" onClick={() => open("tijdlijn")}>Corporatiekaart</button>}
        <button className={`werken ${kan.has("publieke-werken") ? "kan" : ""}`} onClick={() => open("publieke-werken")} title={`Publieke Werken: betaal ${W.P} P en je hoofdactie. Je krijgt ${W.vp} VP en ${W.materialen} materialen, en het onderhoud daalt ${W.onderhoud} geld.`}>
          <b>Publieke Werken</b><span className="prijs">{W.P} P</span><span>{W.vp} VP · {W.materialen} mat. · onderhoud −{W.onderhoud}</span>
        </button>
        <button className={`pot ${kan.has("pot") ? "kan" : ""}`} onClick={() => open("pot")}>Pot <b>{zicht.pot}</b></button>
      </div>

      <section className="markt">
        <Kop rechts={`Nog ${zicht.ontwikkelstapel} in de stapel`}>De markt op het ijs · ontwikkelingskaarten</Kop>
        <div className="lijn">
          {zicht.lijn.map((id, i) => {
            const kaart = inhoud.ontwikkelingskaarten.get(id)!;
            const { tint, icoon } = CATEGORIE[kaart.categorie]!;
            const prijs = kaart.prijs - (i >= 7 ? 1 : 0);
            return (
              <button key={id} className={`kaart kader ${i < 3 ? "kijk" : ""} ${kan.has(id) ? "kan" : ""} sfeer-${tint}`} style={kleur(SPOORKLEUR[tint])} onClick={() => open(id)} title={i < 3 ? `${kaart.naam}: nog alleen bekijken` : kaart.naam}>
                <Merk plek={id} />
                <span className="kaartkop">
                  <Icoon naam={icoon} uitleg={kaart.categorie} />
                  {i >= 3 && <span className="naam">{kaart.naam}</span>}
                  {i >= 3 && <span className="munt" title="Prijs in geld">{prijs}</span>}
                </span>
                <span className="kaartvoet">
                  {i < 3 ? <b>{kaart.naam}</b> : <><span className="effect">{kaart.effecttekst.startsWith("—") ? "" : kaart.effecttekst}</span><em>{voorwaarde(kaart.voorwaarde)}</em></>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="facties">
        <Kop>Facties · onder de grote koepel</Kop>
        <div className="rij">
          {inhoud.facties.map(({ id }) => {
            const { kleur: k, icoon, spoor } = FACTIE[id]!;
            const biedingen = Object.values(zicht.families).flatMap((f) => f.biedingen.filter((b) => b.factie === id).map((b) => ({ wie: f.id, munt: b.munt })));
            return (
              <button key={id} className={`factie kader ${kan.has(id) ? "kan" : ""}`} style={kleur(k)} onClick={() => open(id)}>
                <span className="factiekop"><Icoon naam={icoon} /> {factienaam(inhoud, id).replace(/^(De|Het) /, "")}</span>
                <span className="factievoet">
                  <span>{spoor} <Merk plek={id} /></span>
                  <span className="biedingen">{biedingen.map((b, i) => <i key={i} className="munt" style={{ borderColor: HUIS[b.wie]!.kleur }} title={huis(inhoud, b.wie)}>{b.munt}</i>)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="infra">
        <Kop rechts={kortebiedingen(zicht)}>Infrastructuur · 4 lagen</Kop>
        {[1, 2, 3, 4].map((level) => (
          <div key={level} className={`laag diep-${level}`}>
            <span className="level">L{level}</span>
            <div className="tegels">
              {[...zicht.tegels.map((t) => ({ ...t, gebouwd: true })), ...zicht.aanbod.map((id) => ({ id, actief: false, gebouwd: false }))]
                .filter((t) => inhoud.tegels.get(t.id)!.level === level)
                .map(({ id, actief, gebouwd }) => {
                  const tegel = inhoud.tegels.get(id)!;
                  const personage = zicht.opBord.find((p) => p.plek === id);
                  return (
                    <button key={id} className={`tegel ${gebouwd ? (actief ? "aan" : "water") : "uit"} ${kan.has(id) ? "kan" : ""}`} onClick={() => open(id)}>
                      <b>{tegel.naam}</b>
                      <Merk plek={id} />
                      <span>{gebouwd ? (actief ? "✓" : "ondergelopen") : `${tegel.aanschafGeld}G ${tegel.aanschafMaterialen}M`}</span>
                      {personage && <i className="ligt">{inhoud.ontwikkelingskaarten.get(personage.kaart)!.naam}</i>}
                      {(zicht.bezet[id] ?? []).map((wie, i) => <i key={i} className="stip" style={{ background: HUIS[wie]!.kleur }} title={`Gebruikt door ${huis(inhoud, wie)}`} />)}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function kortebiedingen(zicht: ReturnType<typeof useBlad>["zicht"]): string {
  const los = zicht.opBord.filter((p) => !inhoud.tegels.has(p.plek));
  return los.map((p) => `Op het bord: ${inhoud.ontwikkelingskaarten.get(p.kaart)!.naam}`).join(" · ");
}

export function voorwaarde(eis: Partial<Record<string, number>>): string {
  const delen = Object.entries(eis).map(([wat, n]) => `${wat === "legitimiteit" ? "Legitimiteit" : wat} ≥ ${n}`);
  return delen.join(", ") || "geen voorwaarde";
}
