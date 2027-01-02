import { MARKTPRIJS, PUBLIEKE_WERKEN as W, SPECULATIEPRIJS } from "../../motor/src/biedfase.ts";
import { BELONINGEN, weggeefbaar } from "../../motor/src/facties.ts";
import { laagVan } from "../../motor/src/grid.ts";
import { GELD_PER_INVLOED, isKlaarlegger } from "../../motor/src/invloedskaarten.ts";
import type { Conversie, Familie, Gebeurtenis, Handelswaar, Incentive, Incentivedoel, Keuze, Schip, Staat, Tegelgebruik, Tussenstop, Vloot, Werkplaats, Zet } from "../../motor/src/index.ts";
import { werkplaatstegel, type Inhoud, type Potdeel } from "../../motor/src/inhoud.ts";
import { onderhoudNu } from "../../motor/src/stappen.ts";
import { isLaatsteGeneratie, POMPSTATION, RACEDOEL, Tafel } from "../../motor/src/tafel.ts";
import { isWet, WETTEN, wetkaart } from "../../motor/src/wetkaarten.ts";

/** Wat het scherm nodig heeft van de staat om namen te maken; ook het zicht van één speler past. */
export type Stand = Pick<Staat, "vloten" | "grid" | "incentives" | "missie" | "beurt" | "vraag"> & { wetten: Pick<Staat["wetten"], "stemming" | "aangenomen"> } & Partial<Pick<Staat, "tegels">> & { families: Record<string, Pick<Familie, "werf">> };

/** Kort voor de tijdlijn en de pot: "3", "2M" of "1 · 1M". */
export const kortPotdeel = ({ geld, materialen }: Potdeel) => (materialen === 0 ? `${geld}` : geld === 0 ? `${materialen}M` : `${geld} · ${materialen}M`);

export const SPOORNAAM = { G: "Geld", T: "Technologie", D: "Deep Space", I: "Invloed" } as const;
const SPOORZIN = { G: "Geldspoor", T: "Technologiespoor", D: "Deep Space-spoor", I: "Invloedspoor" } as const;
export const CONVERSIE: Record<Conversie, string> = {
  "materiaal-verkopen": "materiaal verkopen",
  "materiaal-kopen": "materiaal kopen",
  "invloed-voor-geld": "invloed voor geld",
  "invloed-voor-materiaal": "invloed voor materiaal",
};
export const TECHNIEKSOORT = { upgrade: "Upgrade", fiche: "Technologiefiche", engine: "Enginekaart" } as const;
const VASTE_KEUZES: Record<string, string> = {
  basis: "Terug naar de basis",
  niet: "Niet doen",
  pas: "Passen",
  klaar: "Klaar",
  akkoord: "Akkoord",
  werk: "Ja, voor 1 P",
  familiebord: "Ja, gebruik je familiebord",
  houden: "Houden",
  rechtop: "Rechtop leggen",
  gedraaid: "Een halve slag gedraaid leggen",
  ontdekken: "Ontdekken: draai de bovenste kaart van de stapel om",
};

const hoofdletter = (tekst: string) => tekst[0]!.toUpperCase() + tekst.slice(1);
const opsomming = (delen: string[]) => (delen.length > 1 ? `${delen.slice(0, -1).join(", ")} en ${delen.at(-1)}` : (delen[0] ?? ""));

export const huis = (inhoud: Inhoud, id: string | null) => (id ? (inhoud.families.find((f) => f.id === id)?.naam ?? id) : "Piraten");
export const factienaam = (inhoud: Inhoud, id: string) => inhoud.facties.find((f) => f.id === id)!.naam;
/** Met het level erbij: sommige tegels bestaan op meer levels. Na Herstructurering staat het oude level er ook bij. */
export function tegelnaam(inhoud: Inhoud, id: string, { tegels }: Partial<Pick<Staat, "tegels">> = {}): string {
  const { naam, level } = inhoud.tegels.get(id)!;
  const verschoven = tegels?.find((t) => t.id === id)?.verschoven ?? 0;
  return `${naam} L${level + verschoven}${verschoven ? ` (was L${level})` : ""}`;
}
/** Een invloedskaart heeft geen eigen naam; de twee effecten samen zeggen welke het is. */
export function invloedskaartnaam(inhoud: Inhoud, id: string): string {
  const { bord, grid } = inhoud.invloedskaarten.get(id)!;
  return `${inhoud.invloedseffecten.get(bord)!.naam} / ${inhoud.invloedseffecten.get(grid)!.naam}`;
}
export const middeltekst = (inhoud: Inhoud, id: string) => {
  const { soort, aantal } = inhoud.invloedskaarten.get(id)!.middel;
  return `${aantal} ${soort === "materialen" && aantal === 1 ? "materiaal" : soort}`;
};
/** Het effect, met het andere effect op de kaart erbij: hetzelfde effect staat soms op meer kaarten. */
function effectnaam(inhoud: Inhoud, id: string, effect: string): string {
  const { bord, grid } = inhoud.invloedskaarten.get(id)!;
  return `${inhoud.invloedseffecten.get(effect)!.naam} (de kaart met ${inhoud.invloedseffecten.get(effect === bord ? grid : bord)!.naam})`;
}
/** Waar je een effect op richt, als er iets te kiezen valt. */
function effectdoel(inhoud: Inhoud, stand: Stand, doel: string | undefined): string {
  if (doel === undefined) return "";
  const vast: Record<string, string> = { blokkade: "door een blokkade", verbinding: "langs een verbinding die er niet is" };
  return `, ${vast[doel] ?? inhoud.facties.find((f) => f.id === doel)?.naam ?? (inhoud.tegels.has(doel) ? tegelnaam(inhoud, doel, stand) : doel)}`;
}
/** Wat je met een invloedskaart in je eigen beurt doet, zonder erbij te zeggen welke kaart het is. */
export function kaartactie(inhoud: Inhoud, stand: Stand, { kaart, gebruik, keuze }: Extract<Zet, { soort: "invloedskaart" }>, naam?: string): string {
  if (gebruik === "middel") return `Lever ${naam ? `de kaart ${naam}` : "deze kaart"} in voor ${middeltekst(inhoud, kaart)}`;
  const effect = inhoud.invloedskaarten.get(kaart)![gebruik];
  const wat = naam ?? inhoud.invloedseffecten.get(effect)!.naam;
  if (!isKlaarlegger(effect)) return `Speel ${wat}${effectdoel(inhoud, stand, keuze)}`;
  const ligt = stand.beurt?.klaar.some((k) => k.kaart === kaart && k.gebruik === gebruik && k.keuze === keuze);
  return `${ligt ? "Neem" : "Leg"} ${wat}${effectdoel(inhoud, stand, keuze)} ${ligt ? "terug in je hand" : "klaar voor je volgende actie"}`;
}
export const vaknaam = (vak: number) => `rij ${(vak < 3 ? 0 : vak < 9 ? Math.floor(vak / 3) - 1 : Math.floor(vak / 3) - 3) + 1}, vakje ${(vak % 3) + 1}`;

/** Een vakje heet naar zijn hemellichaam, of naar zijn plaats als er nog niets ligt. */
export function plaatsnaam(inhoud: Inhoud, stand: Stand, vak: number | null): string {
  if (vak === null) return "de basis";
  const kaart = stand.grid[vak]?.kaart;
  return kaart ? inhoud.hemellichamen.get(kaart)!.naam : `leeg vakje in laag ${laagVan(vak)} (${vaknaam(vak)})`;
}

export const schipkort = (schip: Pick<Schip, "aanval" | "verdediging">) => `${schip.aanval}-${schip.verdediging}`;

function schipVan(stand: Stand, id: string): { schip: Schip; vloot: Vloot | null; nummer: number } | null {
  for (const vloot of stand.vloten) {
    const nummer = vloot.schepen.findIndex((s) => s.id === id);
    if (nummer >= 0) return { schip: vloot.schepen[nummer]!, vloot, nummer: nummer + 1 };
  }
  for (const familie of Object.values(stand.families)) {
    const nummer = familie.werf.findIndex((s) => s.id === id);
    if (nummer >= 0) return { schip: familie.werf[nummer]!, vloot: null, nummer: nummer + 1 };
  }
  return null;
}

const vlootnummer = (stand: Stand, vloot: Vloot) => stand.vloten.filter((v) => v.eigenaar === vloot.eigenaar).indexOf(vloot) + 1;

export function vlootnaam(inhoud: Inhoud, stand: Stand, id: string): string {
  const vloot = stand.vloten.find((v) => v.id === id);
  if (!vloot) return "vloot";
  const schepen = vloot.schepen.map(schipkort).join(", ") || "leeg";
  return `vloot ${vlootnummer(stand, vloot)} (${schepen}) bij ${plaatsnaam(inhoud, stand, vloot.vak)}`;
}

function schipnaam(stand: Stand, id: string): string {
  const gevonden = schipVan(stand, id);
  // Bij het verdelen van schade kan ook het verdedigingswerk op het vakje een keuze zijn.
  if (!gevonden) return stand.grid.some((v) => v.werk?.id === id) ? "het verdedigingswerk" : "schip";
  const { schip, vloot, nummer } = gevonden;
  const schade = schip.schade > 0 ? `, ${schip.schade} schade` : "";
  return `schip ${nummer} (${schipkort(schip)}${schade}) ${vloot ? `van vloot ${vlootnummer(stand, vloot)}` : "op de Scheepswerf"}`;
}

const tel = (delen: string[]) => {
  const aantal = new Map<string, number>();
  for (const deel of delen) aantal.set(deel, (aantal.get(deel) ?? 0) + 1);
  return [...aantal].map(([deel, n]) => `${n}× ${deel}`);
};

export function levering(stand: Stand, koop: string[], terug: string[], werken = 0): string {
  const delen = [...tel(koop).map((x) => `${x} nieuw`), ...terug.map((id) => `${schipnaam(stand, id)} terughalen`), ...(werken > 0 ? [werken === 1 ? "1 verdedigingswerk" : `${werken} verdedigingswerken`] : [])];
  return opsomming(delen);
}

function werfdoel(inhoud: Inhoud, stand: Stand, vloot: string, vak: number | null): string {
  if (vloot !== "nieuw") return vlootnaam(inhoud, stand, vloot);
  return `nieuwe vloot bij ${plaatsnaam(inhoud, stand, vak)}`;
}

function incentivetekst(inhoud: Inhoud, stand: Stand, doel: Incentivedoel): string {
  if (doel.soort === "tegel") return `${tegelnaam(inhoud, doel.tegel, stand)} ${doel.actie}`;
  if (doel.soort === "kaart") return `${inhoud.ontwikkelingskaarten.get(doel.kaart)!.naam} ${doel.actie}`;
  if (doel.soort === "missie") return doel.kant === "links" ? "aan de missie bijdragen" : "een versneller kopen";
  if (doel.soort === "factie") return `open 5 bieden op ${factienaam(inhoud, doel.factie)}`;
  return `een vloot laten aankomen op ${plaatsnaam(inhoud, stand, doel.vak)}`;
}

/** Een Incentive die op het bord ligt. */
export function openIncentive(inhoud: Inhoud, stand: Stand, { id, eigenaar, doel, deelnemers, beloning }: Incentive): string {
  // Liggen er twee van dezelfde familie op hetzelfde doel, dan krijgen ze een nummer.
  const zelfde = stand.incentives.filter((i) => i.eigenaar === eigenaar && JSON.stringify(i.doel) === JSON.stringify(doel)).map((i) => i.id);
  const nummer = zelfde.length > 1 ? `, nummer ${zelfde.indexOf(id) + 1}` : "";
  return `${incentivetekst(inhoud, stand, doel)}${nummer}, levert ${beloning === "stap" ? "een spoorstap naar keuze" : `${beloning} geld`} op voor ${deelnemers.map((d) => huis(inhoud, d)).join(", ")}`;
}

export function techniektekst(inhoud: Inhoud, id: string): string {
  const t = inhoud.techniek.get(id)!;
  return `${TECHNIEKSOORT[t.soort]} L${t.level}: ${t.tekst}`;
}

/** Een technologiefiche of verdedigingswerk, zonder de soort en het level ervoor. */
export const fichenaam = (inhoud: Inhoud, id: string) => inhoud.techniek.get(id)!.tekst;
const fichedoel = (stand: Stand, isFiche: boolean, schip: string | null) => (!isFiche ? "" : schip ? `, op ${schipnaam(stand, schip)}` : ", gesloten op je familiebord");

/** Eén kant van een ruil op een Safe Haven. */
export function waartekst(inhoud: Inhoud, stand: Stand, { fiche, schip, kaart, invloedskaart, geld = 0, materialen = 0, invloed = 0 }: Handelswaar): string {
  return opsomming([
    // Een fiche ligt op een familiebord, of op het schip waarvan het ID er staat.
    ...(fiche ? [inhoud.techniek.has(fiche) ? `${fichenaam(inhoud, fiche)}, van het familiebord` : `${fichenaam(inhoud, schipVan(stand, fiche)!.schip.fiche!)}, van ${schipnaam(stand, fiche)}`] : []),
    ...(schip ? [schipnaam(stand, schip)] : []),
    ...(kaart ? [inhoud.ontwikkelingskaarten.get(kaart)!.naam] : []),
    ...(invloedskaart ? [invloedskaartnaam(inhoud, invloedskaart)] : []),
    ...(geld ? [`${geld} geld`] : []),
    ...(materialen ? [`${materialen} ${materialen === 1 ? "materiaal" : "materialen"}`] : []),
    ...(invloed ? [`${invloed} losse invloed`] : []),
  ]);
}

/** De werkplaatsen van de personages, met hun eigen kaart (Bijlage C). */
export const WERKPLAATS: Record<Werkplaats["soort"], { naam: string; kaart: string }> = {
  koeriersdienst: { naam: "Koeriersdienst", kaart: "OK-koerier-renn" },
  "vashti-fabriek": { naam: "Vashti Fabriek", kaart: "OK-tycoon-vashti" },
  tinkerwerkplaats: { naam: "Tinkerwerkplaats", kaart: "OK-de-tinkerer" },
};
const werkplek = (zet: Tegelgebruik) => (zet.werkplaats ? [werkplaatstegel(zet.werkplaats)] : []);
const inWerkplaats = (zet: Tegelgebruik, ervoor = " ") => (zet.werkplaats === "tinkerwerkplaats" ? `${ervoor}in de Tinkerwerkplaats` : "");

/** De versnellers van een missie op het bord. */
const versneller = (inhoud: Inhoud, stand: Stand, nummer: number) => inhoud.missies.find((m) => m.id === stand.missie.id)!.versnellers[nummer]!;

/** Waar een vloot heen gaat, en met welke schepen na elke tussenstop. */
function reistekst(inhoud: Inhoud, stand: Stand, vloot: string, { doel, route = [], bij }: { doel: number | "basis"; route?: Tussenstop[]; bij?: string }): string {
  const vertrek = stand.vloten.find((v) => v.id === vloot)?.vak;
  const stops = route.map(({ vak, mee }) => `, ${vak === vertrek ? "alleen" : `vanaf ${plaatsnaam(inhoud, stand, vak)}`} met ${opsomming(mee.map((id) => schipnaam(stand, id)))}`).join("");
  return `${doel === "basis" ? "terug naar de basis" : `naar ${plaatsnaam(inhoud, stand, doel)}`}${stops}${bij ? `, samen met ${vlootnaam(inhoud, stand, bij)}` : ""}`;
}

export function zettekst(inhoud: Inhoud, stand: Stand, zet: Zet): string {
  const kaart = (id: string) => inhoud.ontwikkelingskaarten.get(id)!.naam;
  switch (zet.soort) {
    case "bied":
      return `Bied ${zet.munt} op ${factienaam(inhoud, zet.factie)}${zet.gratis ? ", zonder hoofdactie" : ""}${zet.open ? ", open" : ""}`;
    case "bied-dubbel":
      return `Bied ${zet.biedingen.map((b) => `${b.munt} op ${factienaam(inhoud, b.factie)}${b.open ? " (open)" : ""}`).join(" en ")}`;
    case "koop-kaart":
      return `Koop ${kaart(zet.kaart)}${zet.betaal === "P" ? " met populatie" : ""}`;
    case "koop-af":
      return `Koop ${kaart(zet.kaart)} af`;
    case "missie-links":
      return "Draag bij aan de missie";
    case "missie-rechts": {
      const v = versneller(inhoud, stand, zet.versneller);
      return `Koop versneller ${v.naam}: ${v.effecttekst}`;
    }
    case "publieke-werken":
      return `Publieke Werken: ${W.P} P voor ${W.vp} VP, ${W.materialen} materiaal en ${W.onderhoud} geld minder onderhoud`;
    case "leegpompen":
      return zet.huis === zet.speler ? "Pomp je huis leeg" : `Pomp ${huis(inhoud, zet.huis)} leeg`;
    case "schipdeel": {
      const { naam, geld, P, vp } = inhoud.generatieschip.get(zet.deel)!;
      return `Bouw aan het generatieschip: ${naam} voor ${[geld && `${geld} geld`, P && `${P} P`].filter(Boolean).join(" en ")}, ${vp} VP`;
    }
    case "herstemming":
      return `Laat de tafel opnieuw stemmen over ${wetkaart(zet.wet).naam}, met je familiebord`;
    case "arbeid":
      return "Koloniaal arbeidsstatuut: 1 tijdelijke populatie erbij";
    case "afluisteren":
      return `Bekijk wat ${huis(inhoud, zet.familie)} gesloten bood op ${factienaam(inhoud, zet.factie)}`;
    case "ruil":
      return `Ruil met de pot: ${opsomming(tel(zet.conversies.map((c) => CONVERSIE[c])))}`;
    case "corporatiekaart":
      return "Plaats een Corporatiekaart op de tijdlijn";
    case "loge-wegsturen":
      return `Stuur ${kaart(zet.kaart)} weg`;
    case "blokje":
      return `Leg een blokje op ${kaart(zet.kaart)}`;
    case "herstel":
      return `Herstel ${tegelnaam(inhoud, zet.tegel, stand)}`;
    case "legitimiteit-omzetten":
      return "Zet legitimiteit om";
    case "activeer":
      return `Kies nog een bonus op ${plaatsnaam(inhoud, stand, zet.vak)}`;
    case "beweeg": {
      const fiches = (zet.fiches ?? []).map((id) => {
        const gevonden = schipVan(stand, id)!;
        return `${inhoud.techniek.get(gevonden.schip.fiche!)!.tekst.split(" Eenmalig")[0]!.split(" Beweeg")[0]} van schip ${gevonden.nummer}`;
      });
      return `Beweeg ${vlootnaam(inhoud, stand, zet.vloot)} ${reistekst(inhoud, stand, zet.vloot, zet)}${fiches.length > 0 ? `; gebruik ${opsomming(fiches)}` : ""}`;
    }
    case "dronehangar":
      return `Dronehangar: een extra 1-1 bij ${schipnaam(stand, zet.schip)}`;
    case "koop-techniek":
      return `${techniektekst(inhoud, zet.techniek)}${fichedoel(stand, inhoud.techniek.get(zet.techniek)!.soort === "fiche", zet.schip)}${zet.subactie ? " (als extra actie)" : ""}${inWerkplaats(zet, ", ")}`;
    case "p-tegel":
      return `Gebruik ${tegelnaam(inhoud, zet.tegel, stand)}${inWerkplaats(zet)}`;
    case "koeriersdienst":
      return "Koeriersdienst: trek 1 invloedskaart";
    case "speculeer":
      return `Marktspeculant: verkoop ${zet.aantal} ${zet.aantal === 1 ? "materiaal" : "materialen"} aan de pot voor ${zet.aantal * SPECULATIEPRIJS} geld`;
    case "handel":
      return `Stel ${huis(inhoud, zet.met)} op ${plaatsnaam(inhoud, stand, zet.vak)} een ruil voor: ${waartekst(inhoud, stand, zet.geef)} voor ${waartekst(inhoud, stand, zet.krijg) || (zet.geef.fiche ? "een technologiefiche dat de ander kiest" : "een invloedskaart die de ander kiest")}${zet.geef.fiche && inhoud.techniek.has(zet.geef.fiche) && zet.krijg.geld ? " en een technologiefiche dat de ander kiest" : ""}`;
    case "markt":
      return `Koop 1 materiaal van de pot voor ${MARKTPRIJS} geld, omdat het marktdag is`;
    case "gilde-herstel":
      return `${zet.bron === "reparatie" ? "Reparatie" : "Noodreparatie"}: herstel ${tegelnaam(inhoud, zet.tegel, stand)} en gebruik hem meteen`;
    case "versnelde-bouw":
      return `Versnelde Bouw: koop ${tegelnaam(inhoud, zet.tegel, stand)} en gebruik hem meteen`;
    case "brownout":
      return `Gerichte Brownout: niemand gebruikt ${tegelnaam(inhoud, zet.tegel, stand)} in deze biedfase`;
    case "herstructurering":
      return `Herstructurering: verplaats ${tegelnaam(inhoud, zet.tegel, stand)} naar level ${zet.naar}`;
    case "prowess":
      return `Technological Prowess: koop ${kaart(zet.kaart)} voor 0 geld`;
    case "snelheid":
      return `Deze beurt +1 snelheid, van ${zet.bron === "familiebord" ? "je familiebord" : factienaam(inhoud, zet.bron)}`;
    case "laad-fiche":
      return `Leg ${fichenaam(inhoud, zet.fiche)} op ${schipnaam(stand, zet.schip)}`;
    case "plaats-werk": {
      const { vloot } = schipVan(stand, zet.schip)!;
      return `Zet het verdedigingswerk van ${schipnaam(stand, zet.schip)} op ${plaatsnaam(inhoud, stand, vloot!.vak)}`;
    }
    case "scheepswerf":
      return `${zet.werkplaats === "vashti-fabriek" ? "Vashti Fabriek" : `Scheepswerf${inWerkplaats(zet, ", ")}`}: ${levering(stand, zet.koop, zet.terug, zet.werken)}${zet.vloot === "geen" ? ", op je familiebord" : `, naar ${werfdoel(inhoud, stand, zet.vloot, zet.vak)}`}`;
    case "verkenningsmissie":
      return `Verkenningsmissie: bekijk ${zet.missie.endsWith("2") ? "2 kaarten" : "1 kaart"} van laag ${zet.laag}`;
    case "incentive":
      return `${zet.ultiem ? "Ultieme" : "Gewone"} Incentive voor ${zet.deelnemers.map((id) => huis(inhoud, id)).join(", ")}: ${incentivetekst(inhoud, stand, zet.doel)}`;
    case "invloedskaart": {
      const effect = zet.gebruik === "middel" ? null : inhoud.invloedskaarten.get(zet.kaart)![zet.gebruik];
      return kaartactie(inhoud, stand, zet, effect ? effectnaam(inhoud, zet.kaart, effect) : invloedskaartnaam(inhoud, zet.kaart));
    }
    case "beeindig-beurt":
      return "Volgende";
    case "antwoord":
      return keuzetekst(inhoud, stand, zet.keuze);
  }
}

/** De naam van een actie die je bij een factie won. */
export const actienaam = (id: string): string =>
  Object.values(BELONINGEN)
    .flat()
    .flatMap((b) => [...b.vast, ...Object.values(b.keuze?.uit ?? {})])
    .find((o) => o.actie === id)!.tekst;

/** De tekst van een beloning van deze factie, die je kunt kiezen of weggeven. */
const beloning = (factie: string | undefined, sleutel: string): string | undefined =>
  factie && (weggeefbaar(factie)[sleutel] ?? BELONINGEN[factie]!.map((b) => b.keuze?.uit[sleutel]).find((x) => x !== undefined))?.tekst;

export function keuzetekst(inhoud: Inhoud, stand: Stand, keuze: Keuze): string {
  return hoofdletter(keuzezin(inhoud, stand, keuze));
}

function keuzezin(inhoud: Inhoud, stand: Stand, keuze: Keuze): string {
  if (typeof keuze === "string") return woordkeuze(inhoud, stand, keuze);
  if ("soort" in keuze) return zettekst(inhoud, stand, keuze);
  if ("kaarten" in keuze) return opsomming(keuze.kaarten.map((id) => invloedskaartnaam(inhoud, id)));
  if ("speelt" in keuze) return `speel ${effectnaam(inhoud, keuze.speelt, keuze.effect)}${effectdoel(inhoud, stand, keuze.doel)}${keuze.vak === undefined ? "" : `, naar ${plaatsnaam(inhoud, stand, keuze.vak)}`}`;
  if ("plek" in keuze) return `plek ${keuze.plek}${keuze.richting ? `, de rest schuift ${keuze.richting}` : ""}`;
  if ("invloed" in keuze) return keuze.invloed === 0 ? "geen losse invloed" : `${keuze.invloed} losse invloed`;
  if ("metGeld" in keuze) return keuze.metGeld === 0 ? "niets met geld" : `${GELD_PER_INVLOED * keuze.metGeld} geld als ${keuze.metGeld} invloed`;
  if ("legitimiteit" in keuze) return keuze.legitimiteit === 0 ? "geen legitimiteit" : `${keuze.legitimiteit} legitimiteit`;
  if ("variant" in keuze) {
    const { naam, tekst } = wetkaart(stand.wetten.stemming!.wet).varianten[keuze.variant];
    return `${naam}: ${tekst}`;
  }
  if ("materialen" in keuze) return keuze.materialen === 0 ? "niets inleggen" : `${keuze.materialen} ${keuze.materialen === 1 ? "materiaal" : "materialen"} inleggen`;
  if ("laag" in keuze) return `laag ${keuze.laag}`;
  if ("inzet" in keuze) {
    const kaart = inhoud.ontwikkelingskaarten.get(keuze.inzet);
    if (kaart) return `draai ${kaart.naam} om: ${kaart.effecttekst}`;
    const { schip } = schipVan(stand, keuze.inzet)!;
    const tekst = `${techniektekst(inhoud, schip.fiche!)}, van ${schipnaam(stand, keuze.inzet)}`;
    return keuze.doel ? `${tekst}, op ${schipnaam(stand, keuze.doel)}` : tekst;
  }
  if ("fiche" in keuze) return `${techniektekst(inhoud, keuze.fiche)}${fichedoel(stand, true, keuze.schip)}`;
  if ("schade" in keuze) return opsomming(Object.entries(keuze.schade).map(([id, n]) => `${n} schade op ${schipnaam(stand, id)}`)) || "je vloot vangt alles op en negeert het";
  if ("munt" in keuze) return `munt van ${keuze.munt} van ${factienaam(inhoud, keuze.van)} naar ${factienaam(inhoud, keuze.naar)}`;
  if ("schip" in keuze) return `${schipkeuze(stand, keuze.schip)} naar ${werfdoel(inhoud, stand, keuze.vloot, keuze.vak)}`;
  if ("route" in keuze) return reistekst(inhoud, stand, stand.vraag!.reis!.vloot, keuze);
  if ("doel" in keuze) return `${keuze.doel === "basis" ? "terug naar de basis" : `naar ${plaatsnaam(inhoud, stand, keuze.doel)}`}, alleen met ${opsomming(keuze.mee.map((id) => schipnaam(stand, id)))}`;
  return plaatsnaam(inhoud, stand, keuze.vak);
}

const schipkeuze = (stand: Stand, waarde: string) => (/^\d-\d$/.test(waarde) ? `een ${waarde}` : schipnaam(stand, waarde));

/** Een laagdeck heeft lege kaarten met dezelfde naam; liggen er twee tegelijk voor je, dan krijgen ze een nummer. */
function hemelnaam(inhoud: Inhoud, stand: Stand, id: string): string | undefined {
  const naam = inhoud.hemellichamen.get(id)?.naam;
  const zelfde = (stand.vraag?.opties ?? []).filter((x) => typeof x === "string" && naam && inhoud.hemellichamen.get(x)?.naam === naam);
  return zelfde.length > 1 && zelfde.includes(id) ? `${naam} (kaart ${zelfde.indexOf(id) + 1})` : naam;
}

function woordkeuze(inhoud: Inhoud, stand: Stand, keuze: string): string {
  const vast = VASTE_KEUZES[keuze];
  if (vast) return vast;
  if (keuze in SPOORZIN) return SPOORZIN[keuze as keyof typeof SPOORZIN];
  if (/^\d-\d$/.test(keuze)) return `een schip ${keuze}`;
  const naam =
    inhoud.ontwikkelingskaarten.get(keuze)?.naam ??
    (inhoud.tegels.has(keuze) ? tegelnaam(inhoud, keuze, stand) : undefined) ??
    hemelnaam(inhoud, stand, keuze) ??
    inhoud.facties.find((f) => f.id === keuze)?.naam ??
    inhoud.families.find((f) => f.id === keuze)?.naam ??
    WETTEN.find((w) => w.id === keuze)?.naam;
  if (naam) return naam;
  if (inhoud.invloedskaarten.has(keuze)) return invloedskaartnaam(inhoud, keuze);
  if (inhoud.techniek.has(keuze)) return techniektekst(inhoud, keuze);
  if (stand.vloten.some((v) => v.id === keuze)) return vlootnaam(inhoud, stand, keuze);
  if (schipVan(stand, keuze)) return schipnaam(stand, keuze);
  const incentive = stand.incentives.find((i) => i.id === keuze);
  if (incentive) return openIncentive(inhoud, stand, incentive);
  // Bij het Technisch Gilde kies je een paar acties tegelijk.
  return opsomming(keuze.split(" + ").map((deel) => beloning(stand.vraag?.factie, deel) ?? deel));
}

export const doelplek = (doel: Incentivedoel): string =>
  doel.soort === "tegel" ? doel.tegel : doel.soort === "kaart" ? doel.kaart : doel.soort === "missie" ? "missie" : doel.soort === "factie" ? doel.factie : `vak:${doel.vak}`;

/** Wat de pot aan het einde van deze generatie overhoudt of tekortkomt, als er verder niets verandert (§13). */
export function potverwachting(inhoud: Inhoud, staat: Staat): { onderhoud: number; events: number; over: number } {
  const onderhoud = onderhoudNu(new Tafel(staat, inhoud));
  const events = staat.tijdlijn.reduce((som, k) => som + (inhoud.events.get(k.kaart)?.waarde.geld ?? 0), 0);
  return { onderhoud, events, over: staat.pot + events - onderhoud };
}

/** Hoe ver de race naar het einde is (§2). */
export const racetekst = (staat: Pick<Staat, "generatie" | "families">): string =>
  isLaatsteGeneratie(staat) ? "Laatste generatie" : `Race ${Math.max(...Object.values(staat.families).map((f) => f.vp))}/${RACEDOEL} VP`;

/** Op welke onderdelen van het bord deze zet te vinden is. */
export function plekken(inhoud: Inhoud, zet: Zet): string[] {
  switch (zet.soort) {
    case "bied":
      return [zet.factie];
    case "bied-dubbel":
      return ["OK-protocolchef"];
    case "koop-kaart":
    case "koop-af":
    case "loge-wegsturen":
    case "blokje":
      return [zet.kaart];
    case "invloedskaart":
      return [zet.kaart];
    case "missie-links":
    case "missie-rechts":
      return ["missie"];
    case "publieke-werken":
      return ["publieke-werken"];
    case "leegpompen":
      return [POMPSTATION, zet.huis === zet.speler ? "huis" : `familie:${zet.huis}`];
    case "schipdeel":
      return ["generatieschip"];
    case "herstemming":
      return [`wet:${zet.wet}`, "huis"];
    case "arbeid":
      return ["wet:WK-05"];
    case "afluisteren":
      return [zet.factie, "huis"];
    case "ruil":
    case "speculeer":
    case "markt":
      return ["pot"];
    case "handel":
    case "activeer":
      return [`vak:${zet.vak}`];
    case "koeriersdienst":
      return [werkplaatstegel("koeriersdienst")];
    case "prowess":
      return [zet.kaart];
    case "corporatiekaart":
      return ["tijdlijn"];
    case "p-tegel":
      return [zet.tegel, ...werkplek(zet)];
    case "herstel":
    case "gilde-herstel":
    case "versnelde-bouw":
    case "brownout":
    case "herstructurering":
      return [zet.tegel];
    case "koop-techniek":
      return [inhoud.techniek.get(zet.techniek)!.tegel, ...werkplek(zet)];
    case "laad-fiche":
      return ["bezit"];
    case "plaats-werk":
      return [`werk:${zet.schip}`];
    case "scheepswerf":
      return zet.werkplaats === "vashti-fabriek" ? werkplek(zet) : ["IN-scheepswerf-l1", ...werkplek(zet)];
    case "beweeg":
      return [`vloot:${zet.vloot}`];
    case "verkenningsmissie":
      return [`deck:${zet.laag}`];
    case "incentive":
      return [doelplek(zet.doel)];
    case "dronehangar":
    case "legitimiteit-omzetten":
    case "snelheid":
      return ["huis"];
    case "beeindig-beurt":
    case "antwoord":
      return ["beurt"];
  }
}

/** De naam van een event of een wet op de tijdlijn. */
export const tijdlijnnaam = (inhoud: Inhoud, kaart: string): string => (isWet(kaart) ? wetkaart(kaart).naam : inhoud.events.get(kaart)!.naam);

/** De events en de wet van deze generatie die al van de tijdlijn af zijn, in volgorde. Die blijven afgevinkt op het bord staan. */
export function voorbijeEvents(inhoud: Inhoud, logboek: readonly Gebeurtenis[]): string[] {
  return logboek.slice(logboek.findLastIndex((g) => g.soort === "generatie") + 1).flatMap((g) => {
    const wet = g.soort === "wet" && WETTEN.find((w) => g.tekst === `De tafel stemt over ${w.naam}`);
    if (wet) return [wet.id];
    const event = g.soort === "event" && [...inhoud.events.values()].find((e) => g.tekst.startsWith(`${e.naam}: `));
    return event ? [event.id] : [];
  });
}

/** Per versneller van de huidige missie: welke families hem kochten, in volgorde. Een versneller mag vaker, dus een familie kan er meer dan eens in staan. */
export function versnellerkopers(logboek: readonly Gebeurtenis[], versnellers: readonly { naam: string }[]): string[][] {
  const sinds = logboek.slice(logboek.findLastIndex((g) => g.soort === "missie" && g.tekst.startsWith("Nieuwe missie: ")) + 1);
  return versnellers.map(({ naam }) => sinds.flatMap((g) => (g.soort === "missie" && g.speler && g.tekst.endsWith(` geld voor ${naam}`) ? [g.speler] : [])));
}
