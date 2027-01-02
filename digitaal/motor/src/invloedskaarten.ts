import { koopbareTegels, koopTussendoor } from "./aanschaf.ts";
import { tegelzetten, voerKoopeffect } from "./biedfase.ts";
import { eindGevecht, inzetten, ruimOp, schipplekken, trekTerug, vechtDoor, verdelingen, vlootAan, werkAan, wieVecht, zetIn, type Kant } from "./deepspace.ts";
import { bieders, plaatsen } from "./facties.ts";
import { hemelplekken } from "./hemel.ts";
import { buren, isVrijplaats, kaartOp, laagVan, noem, pastOp, reach, verbonden, vijandOp, vijandigWerk, vlotenVan } from "./grid.ts";
import { vervul } from "./incentives.ts";
import { bezoek } from "./lijn.ts";
import { koopeffect, tapbaar, wachtend } from "./personages.ts";
import type { Afhandeling, Keuze, Klaar, Moment, Schip, Speelkeuze, StapVan, Zet } from "./staat.ts";
import { HANDLIMIET, type Tafel } from "./tafel.ts";
import { som, VERDEDIGINGSWERK, type Techniek } from "./techniek.ts";
import { herstembaar } from "./wetten.ts";

type Kaartzet = Extract<Zet, { soort: "invloedskaart" }>;
const GEBRUIK = ["middel", "bord", "grid"] as const;
const STARTHAND = 2;
const PAS = "pas";

/** Een Politicus telt voor Extra zitting vanaf deze prijs op de kaart. */
const ZITTINGPRIJS = 6;
const KORTING = 4;
const MINIMUM = 2;
const DOORBRAAK_T = 6;
const DUBBEL_G = 6;
const ACHTERKAMERPRIJS = 2;
const HERSTELPRIJS = 2;
const LUCHTSLUISPRIJS = 3;
const ZITTING_LEGITIMITEIT = 2;
const TOP3_FACTIES = 3;
const HERHAAL_LEVEL = 3;
const RAAD = "FA-kolonistenraad";
const HERSTEMPRIJS = 2;
const NIETIG_I = 6;
const NIETIG_LEGITIMITEIT = 2;
/** "Onder vier ogen" geeft minder korting dan een gewone reservering. */
const VIER_OGEN_KORTING = 1;

/** Een effect dat je in je eigen beurt speelt. */
interface Beurteffect {
  /**
   * De kaart ligt klaar tot de actie waar hij bij hoort. Doe je die niet, dan blijft hij in je hand.
   */
  klaar?: true;
  keuzes?(tafel: Tafel, speler: string): string[];
  weiger?(tafel: Tafel, speler: string, keuze?: string): string | null;
  voer?(tafel: Tafel, speler: string, doel?: string): void;
}

/** Een effect dat je speelt als de motor ernaar vraagt. */
interface Momenteffect {
  moment: Moment;
  /** Waar je het nu op kunt richten; `undefined` is zonder doel. Leeg: nu niet te spelen. */
  doelen(tafel: Tafel, speler: string): (string | undefined)[];
  voer(tafel: Tafel, speler: string, doel?: string): void;
}

type Effect = { tekst: string; voorwaarde?: string } & (Beurteffect | Momenteffect | { bij: "bezoek" | "terugtocht" });

/** Heeft deze familie zo'n personage in huis: deze generatie gekocht, met minstens deze prijs op de kaart (§14)? */
const inHuis = (tafel: Tafel, speler: string, categorie: string, prijs = 0) =>
  tafel.familie(speler).kaarten.some((id) => tafel.kaart(id).categorie === categorie && tafel.kaart(id).prijs >= prijs);

const ander = (kant: Kant): Kant => (kant === "aanvaller" ? "verdediger" : "aanvaller");
/** Aan welke kant deze familie vecht. */
const kantVan = (tafel: Tafel, speler: string): Kant => (wieVecht(tafel, "aanvaller") === speler ? "aanvaller" : "verdediger");
const eigenVlootInGevecht = (tafel: Tafel, speler: string) => vlootAan(tafel, tafel.staat.gevecht!, kantVan(tafel, speler));

/** De hoogste aanval van twee eigen vloten die via een hyperlane aan dit gevecht grenzen. De motor rekent met wat op de schepen staat (README, vraag 58). */
function slagorde(tafel: Tafel, speler: string): number {
  const gevecht = tafel.staat.gevecht!;
  const naast = buren(gevecht.vak).filter(({ vak, richting }) => verbonden(tafel, gevecht.vak, vak, richting)).map((b) => b.vak);
  return vlotenVan(tafel, speler)
    .filter((v) => naast.includes(v.vak))
    .map((v) => v.schepen.reduce((n, x) => n + x.aanval, 0))
    .sort((a, b) => b - a)
    .slice(0, 2)
    .reduce((n, x) => n + x, 0);
}

const plaatsBij = (tafel: Tafel, speler: string, factie: string) => tafel.staat.rangorde[factie]!.indexOf(speler);
const facties = (tafel: Tafel) => tafel.inhoud.facties.map((f) => f.id);

/** Zet deze familie op een hogere plaats. Ook het Noodprotocol gebruikt de nieuwe volgorde van het Technisch Gilde (§7). */
function meldPlaats(tafel: Tafel, speler: string, factie: string, van: number, naar: number): void {
  tafel.meld("factie", `${tafel.huis(speler)} gaat bij ${tafel.factie(factie)} van plaats ${van + 1} naar ${naar + 1}`, speler);
}
function nieuweGildevolgorde(tafel: Tafel, factie: string): void {
  if (factie !== "FA-technisch-gilde") return;
  const s = tafel.staat;
  const top = s.rangorde[factie]!.filter((id) => id !== null);
  s.gildevolgorde = [...top, ...s.gildevolgorde.filter((id) => !top.includes(id))];
}

const platformschepen = (tafel: Tafel, speler: string): Schip[] =>
  vlotenVan(tafel, speler).filter((v) => isVrijplaats(tafel, v.vak)).flatMap((v) => v.schepen.filter((x) => !x.fiche));
const oogstbaar = (tafel: Tafel, speler: string) =>
  [...tafel.staat.grid.keys()].filter((vak) => laagVan(vak) > 1 && tafel.staat.grid[vak]!.bezetter === speler && kaartOp(tafel, vak)!.vp > 0);
const grenslagen = (tafel: Tafel, speler: string) =>
  ([2, 3] as const).filter((laag) => laag <= reach(tafel, speler) && tafel.staat.laagdecks[laag].length > 0 && hemelplekken(tafel, laag, "leeg").length > 0);

const geld = (tafel: Tafel, speler: string, nodig: number) => {
  const heb = tafel.familie(speler).geld;
  return heb < nodig ? `Dit kost ${nodig} geld; je hebt er ${heb}` : null;
};
const zonderVloot = (tafel: Tafel, speler: string) => (vlotenVan(tafel, speler).length > 0 ? null : "Je hebt geen vloot");
const naarPot = (tafel: Tafel, speler: string, bedrag: number) => {
  tafel.familie(speler).geld -= bedrag;
  tafel.staat.pot += bedrag;
};
const nieuweStap = (tafel: Tafel, speler: string, doe: "bouwvergunning" | "noodherstel" | "luchtsluis" | "inzien" | "grenslaag" | "oogst" | "platform" | "kies-herstemming" | "kies-weghalen") => tafel.eerst({ doe, speler });

/**
 * Alle effecten op hun ID, met de tekst waar de motor ze aan herkent. Verandert een tekst in `data/`,
 * dan is het effect niet te spelen tot het hier is nagelopen; het middel op die kaart kan altijd.
 */
const EFFECTEN: Record<string, Effect> = {
  "IE-afluisteren": {
    tekst: "Kies 1 factie. Bekijk alle gesloten biedingen die daar nu liggen.",
    // Per factie weigeren zou verraden waar niets ligt.
    weiger: (tafel, speler) =>
      tafel.staat.beurtvolgorde.some((id) => id !== speler && tafel.familie(id).biedingen.some((b) => !b.open)) ? null : "Er ligt nog geen gesloten bod van een ander",
    voer: (tafel, speler) => nieuweStap(tafel, speler, "inzien"),
  },
  "IE-bouwvergunning": {
    tekst: "Koop direct 1 infrastructuurtegel volgens de normale regels en kosten.",
    weiger(tafel, speler) {
      return koopbareTegels(tafel, speler).length > 0 ? null : "Er is geen tegel die je nu kunt kopen";
    },
    voer: (tafel, speler) => nieuweStap(tafel, speler, "bouwvergunning"),
  },
  "IE-doorbraak": {
    tekst: "Betaal de helft van de prijs, naar boven afgerond.",
    voorwaarde: "T ≥ 6",
    klaar: true,
    weiger: (tafel, speler) => (tafel.familie(speler).sporen.T >= DOORBRAAK_T ? null : `Je hebt T ≥ ${DOORBRAAK_T} nodig`),
  },
  "IE-vriendenprijs": { tekst: "Betaal 4 geld minder, met een minimum van 2 geld.", klaar: true },
  "IE-doorgestreepte-rekening": { tekst: "Betaal 4 geld minder, met een minimum van 2 geld.", klaar: true },
  "IE-dubbele-bijdrage": {
    tekst: "Vul meteen ook het volgende linkervakje. Betaal beide.",
    voorwaarde: "G ≥ 6 of een Magnaat in je huis",
    klaar: true,
    weiger: (tafel, speler) => (tafel.familie(speler).sporen.G >= DUBBEL_G || inHuis(tafel, speler, "Magnaten") ? null : `Je hebt G ≥ ${DUBBEL_G} of een Magnaat in je huis nodig`),
  },
  "IE-publieke-garantie": { tekst: "Schuif de barometer 4 extra vooruit.", klaar: true },
  "IE-extra-zitting": {
    tekst: "Lever 2 legitimiteit in. Doe een extra hoofdactie.",
    voorwaarde: "een Politicus van 6 geld of meer in je huis",
    weiger(tafel, speler) {
      if (!inHuis(tafel, speler, "Politici", ZITTINGPRIJS)) return `Je hebt een Politicus van ${ZITTINGPRIJS} geld of meer in je huis nodig`;
      const { legitimiteit } = tafel.familie(speler);
      return legitimiteit < ZITTING_LEGITIMITEIT ? `Dit kost ${ZITTING_LEGITIMITEIT} legitimiteit; je hebt er ${legitimiteit}` : null;
    },
    voer(tafel, speler) {
      tafel.familie(speler).legitimiteit -= ZITTING_LEGITIMITEIT;
      tafel.staat.beurt!.hoofdacties += 1;
    },
  },
  "IE-geleende-pas": {
    tekst: "Gebruik één keer de basis ability van een factie naar keuze, ook als je daar niet in de top 3 staat. Niet de Kolonistenraad.",
    klaar: true,
    keuzes: (tafel) => facties(tafel).filter((id) => id !== RAAD),
    weiger: (tafel, speler, factie) => (tafel.familie(speler).abilities.includes(factie!) && !tafel.familie(speler).gebruikt.includes(factie!) ? "Je hebt deze ability zelf nog" : null),
  },
  "IE-nog-een-keer": {
    tekst: "Gebruik je tegel van level 1, 2 of 3 meteen opnieuw. Betaal opnieuw.",
    voorwaarde: "een Ingenieur in je huis",
    weiger(tafel, speler) {
      if (!inHuis(tafel, speler, "Ingenieurs")) return "Je hebt een Ingenieur in je huis nodig";
      const tegel = tafel.staat.beurt!.laatsteTegel;
      if (!tegel) return "Dit speel je meteen na je hoofdactie op een tegel";
      if (tafel.tegel(tegel).level > HERHAAL_LEVEL) return `Dit kan alleen met een tegel van level 1 t/m ${HERHAAL_LEVEL}`;
      return tegelzetten(tafel, speler, tegel).length > 0 ? null : `Je kunt ${tafel.tegel(tegel).naam} nu niet nog een keer gebruiken`;
    },
    voer(tafel, speler) {
      tafel.eerst({ doe: "tegelgebruik", speler, tegel: tafel.staat.beurt!.laatsteTegel!, moet: true });
      tafel.staat.beurt!.laatsteTegel = null;
    },
  },
  "IE-noodherstel": {
    tekst: "Betaal 2 geld aan de pot. Herstel 1 ondergelopen tegel, van elk level.",
    weiger: (tafel, speler) => (tafel.staat.tegels.some((t) => !t.actief) ? geld(tafel, speler, HERSTELPRIJS) : "Er is geen ondergelopen tegel"),
    voer(tafel, speler) {
      naarPot(tafel, speler, HERSTELPRIJS);
      nieuweStap(tafel, speler, "noodherstel");
    },
  },
  "IE-onder-vier-ogen": {
    tekst: "Reserveer 1 personage van de lijn. Koop je het deze generatie, dan betaal je 1 geld minder.",
    voer: (tafel, speler) => tafel.eerst({ doe: "reserveer", speler, korting: VIER_OGEN_KORTING }),
  },
  "IE-ongeluk-in-de-luchtsluis": {
    tekst: "Betaal 3 geld aan de pot. Leg 1 personage van de lijn op de aflegstapel, zonder verval.",
    weiger: (tafel, speler) => geld(tafel, speler, LUCHTSLUISPRIJS),
    voer(tafel, speler) {
      naarPot(tafel, speler, LUCHTSLUISPRIJS);
      nieuweStap(tafel, speler, "luchtsluis");
    },
  },
  "IE-herstemming": {
    tekst: "Betaal 2 invloed. Wijs een geldende wet aan: de tafel stemt er aan het einde van deze ronde opnieuw over.",
    weiger(tafel, speler) {
      if (tafel.staat.wetten.aangenomen.length === 0) return "Er geldt nog geen wet";
      if (herstembaar(tafel).length === 0) return "Over elke geldende wet is er deze generatie al een herstemming";
      return weigerInvloed(tafel, speler, HERSTEMPRIJS, 0);
    },
    voer(tafel, speler) {
      nieuweStap(tafel, speler, "kies-herstemming");
      tafel.eerst(...betaalInvloed(tafel, speler, HERSTEMPRIJS));
    },
  },
  "IE-nietig-verklaard": {
    tekst: "Lever 2 legitimiteit in. Haal een geldende wet weg.",
    voorwaarde: "I ≥ 6 en een Politicus in je huis",
    weiger(tafel, speler) {
      const { sporen, legitimiteit } = tafel.familie(speler);
      if (sporen.I < NIETIG_I || !inHuis(tafel, speler, "Politici")) return `Je hebt I ≥ ${NIETIG_I} en een Politicus in je huis nodig`;
      if (legitimiteit < NIETIG_LEGITIMITEIT) return `Dit kost ${NIETIG_LEGITIMITEIT} legitimiteit; je hebt er ${legitimiteit}`;
      return tafel.staat.wetten.aangenomen.length === 0 ? "Er geldt nog geen wet" : null;
    },
    voer(tafel, speler) {
      tafel.familie(speler).legitimiteit -= NIETIG_LEGITIMITEIT;
      nieuweStap(tafel, speler, "kies-weghalen");
    },
  },
  "IE-extra-vlucht": {
    tekst: "Doe direct een extra gridactie om 1 vloot te bewegen.",
    klaar: true,
    weiger: (tafel, speler) => (tafel.staat.zonnevlam === "nu" ? "Door De Grote Zonnevlam doet niemand deze ronde een gridactie" : zonderVloot(tafel, speler)),
  },
  "IE-naverbrander": { tekst: "Die vloot krijgt +1 snelheid voor deze beweging.", klaar: true, weiger: zonderVloot },
  "IE-smokkelroute": {
    tekst: "Kies: passeer 1 blokkade, of gebruik 1 verbinding die er niet is.",
    klaar: true,
    keuzes: () => ["blokkade", "verbinding"],
    weiger: zonderVloot,
  },
  "IE-nieuwe-grens": {
    tekst: "Trek 2 kaarten van een laagdeck binnen je Reach. Leg 1 hemellichaam of Safe Haven daarvan op een leeg vakje in die laag. De rest gaat onder de stapel. Trek je alleen non-kaarten, dan heb je pech.",
    weiger: (tafel, speler) => (grenslagen(tafel, speler).length > 0 ? null : "Er is geen laag binnen je Reach waar een kaart bij kan"),
    voer: (tafel, speler) => nieuweStap(tafel, speler, "grenslaag"),
  },
  "IE-reserveschip": {
    tekst: "Zet gratis een schip 2-1 of 1-2 in een eigen vloot met plaats, in de Dokring of op een Safe Haven. Heb je ruimte voor een nieuwe vloot, dan mag het ook als nieuwe vloot in de Dokring.",
    weiger: (tafel, speler) => (schipplekken(tafel, speler, true).length > 0 ? null : "Je hebt geen vloot met plaats en geen ruimte voor een nieuwe vloot"),
    voer: (tafel, speler) => tafel.eerst({ doe: "schip", speler, overal: true }),
  },
  "IE-tweede-oogst": {
    tekst: "Krijg de VP van één hemellichaam dat je al sinds vorige generatie bezet houdt.",
    voorwaarde: "een eigen vloot in laag 3",
    weiger(tafel, speler) {
      if (!vlotenVan(tafel, speler).some((v) => laagVan(v.vak) === 3)) return "Je hebt een eigen vloot in laag 3 nodig";
      return oogstbaar(tafel, speler).length > 0 ? null : "Je houdt geen hemellichaam bezet dat VP geeft";
    },
    voer: (tafel, speler) => nieuweStap(tafel, speler, "oogst"),
  },
  "IE-verdedigingsplatform": {
    tekst: "Leg gratis een verdedigingswerk (1-3) op een eigen schip zonder tech, in de Dokring of op een Safe Haven.",
    weiger: (tafel, speler) => (platformschepen(tafel, speler).length > 0 ? null : "Je hebt daar geen schip zonder tech"),
    voer: (tafel, speler) => nieuweStap(tafel, speler, "platform"),
  },

  "IE-het-laatste-woord": {
    tekst: "Schuif je marker 1 plaats naar links of naar rechts, als dat kan. Je wisselt met wie daar staat.",
    moment: "beurtvolgorde",
    doelen({ staat: { beurtvolgorde } }, speler) {
      const plek = beurtvolgorde.indexOf(speler);
      return [...(plek > 0 ? ["naar voren"] : []), ...(plek < beurtvolgorde.length - 1 ? ["naar achteren"] : [])];
    },
    voer(tafel, speler, doel) {
      const volgorde = [...tafel.staat.beurtvolgorde];
      const plek = volgorde.indexOf(speler);
      const naar = plek + (doel === "naar voren" ? -1 : 1);
      [volgorde[plek], volgorde[naar]] = [volgorde[naar]!, speler];
      tafel.staat.beurtvolgorde = volgorde;
      tafel.meld("beurtvolgorde", `Beurtvolgorde: ${volgorde.map((id) => tafel.huis(id)).join(", ")}`);
    },
  },
  "IE-stoelendans": {
    tekst: "Wissel de personages op plek 5 en 6. Nu valt het andere.",
    moment: "verval",
    doelen: () => [undefined],
    voer({ staat }) {
      [staat.lijn[4], staat.lijn[5]] = [staat.lijn[5]!, staat.lijn[4]!];
    },
  },
  "IE-onderonsje": {
    tekst: "Je wint deze generatie alle gelijke standen bij de facties.",
    moment: "onthuld",
    doelen: (tafel, speler) => (!tafel.familie(speler).onderonsje && facties(tafel).some((id) => bieders(tafel, id).some((b) => b.speler === speler)) ? [undefined] : []),
    voer: (tafel, speler) => void (tafel.familie(speler).onderonsje = true),
  },
  "IE-achterkamertje": {
    tekst: "Betaal 2 invloed. Kies een factie waar je 2e of 3e staat en ga daar 1 plaats omhoog. Wie daar stond schuift 1 plaats terug.",
    moment: "rangorde",
    doelen: (tafel, speler) => (weigerInvloed(tafel, speler, ACHTERKAMERPRIJS, 0) ? [] : facties(tafel).filter((id) => plaatsBij(tafel, speler, id) > 0)),
    voer(tafel, speler, factie) {
      tafel.eerst(...betaalInvloed(tafel, speler, ACHTERKAMERPRIJS));
      const rangorde = tafel.staat.rangorde[factie!]!;
      const van = plaatsBij(tafel, speler, factie!);
      const naar = van - 1;
      // Een lege plaats en die van Livia staan allebei als null in de rangorde.
      [rangorde[van], rangorde[naar]] = [rangorde[naar]!, speler];
      nieuweGildevolgorde(tafel, factie!);
      meldPlaats(tafel, speler, factie!, van, naar);
    },
  },
  "IE-voldongen-feit": {
    tekst: "Win één factie waar je 2e of 3e staat.",
    voorwaarde: "top 3 bij 3 facties en een Diplomaat in je huis",
    moment: "rangorde",
    doelen(tafel, speler) {
      const top = facties(tafel).filter((id) => plaatsBij(tafel, speler, id) >= 0);
      return top.length >= TOP3_FACTIES && inHuis(tafel, speler, "Diplomaten") ? top.filter((id) => plaatsBij(tafel, speler, id) > 0) : [];
    },
    voer(tafel, speler, factie) {
      const van = plaatsBij(tafel, speler, factie!);
      const rest = tafel.staat.rangorde[factie!]!.filter((_, i) => i !== van);
      tafel.staat.rangorde[factie!] = [speler, ...rest];
      nieuweGildevolgorde(tafel, factie!);
      meldPlaats(tafel, speler, factie!, van, 0);
    },
  },
  "IE-noodpomp": {
    tekst: "Bescherm 1 aangewezen tegel zonder te betalen. Er wordt geen andere tegel voor aangewezen.",
    moment: "aangewezen",
    doelen: (tafel, speler) => (wachtend(tafel, speler, "geen-bescherming").length > 0 ? [] : stapVan(tafel, "beschermen").aangewezen),
    voer(tafel, speler, tegel) {
      const stap = stapVan(tafel, "beschermen");
      stap.aangewezen = stap.aangewezen.filter((id) => id !== tegel);
      tafel.meld("bescherming", `${tafel.huis(speler)} beschermt ${tafel.tegel(tegel!).naam} zonder te betalen`, speler);
    },
  },
  "IE-motie-van-orde": {
    tekst: "De variant waarop jij stemt, krijgt 2 stemkracht extra.",
    moment: "stemmen",
    doelen: () => [undefined],
    // De variant krijgt de stemkracht, niet de familie: voor de grootste steun telt ze niet mee (§19).
    voer(tafel, speler) {
      const { minder, stemmen } = stapVan(tafel, "stemuitslag");
      minder[stemmen[speler]!.variant]! -= 2;
    },
  },
  "IE-koud-geschut": {
    tekst: "Je vloot krijgt deze gevechtsronde +2 aanval.",
    moment: "gevecht",
    doelen: (tafel, speler) => (eigenVlootInGevecht(tafel, speler) ? [undefined] : []),
    voer: (tafel, speler) => void (tafel.staat.gevecht!.extra[kantVan(tafel, speler)] += 2),
  },
  "IE-slagorde": {
    tekst: "Tel de aanval mee van hooguit 2 eigen vloten die via een hyperlane aan dit vak grenzen.",
    moment: "gevecht",
    doelen: (tafel, speler) => (eigenVlootInGevecht(tafel, speler) && slagorde(tafel, speler) > 0 ? [undefined] : []),
    voer(tafel, speler) {
      const erbij = slagorde(tafel, speler);
      tafel.staat.gevecht!.extra[kantVan(tafel, speler)] += erbij;
      tafel.meld("gevecht", `De vloten ernaast geven ${tafel.huis(speler)} deze ronde +${erbij} aanval`, speler);
    },
  },
  "IE-afgesneden-vluchtroute": {
    tekst: "De vijandelijke vloot kan zich aan het einde van deze gevechtsronde niet terugtrekken, ook niet als dat verplicht is.",
    moment: "gevecht",
    doelen: (tafel, speler) => (wieVecht(tafel, ander(kantVan(tafel, speler))) && vlootAan(tafel, tafel.staat.gevecht!, ander(kantVan(tafel, speler))) ? [undefined] : []),
    voer: (tafel, speler) => void tafel.staat.gevecht!.afgesneden.push(ander(kantVan(tafel, speler))),
  },

  "IE-asiel-onder-het-ijs": { tekst: "Koop dat personage voor 1 populatie en sla zijn verval over. De voorwaarde van het personage geldt.", bij: "bezoek" },
  "IE-noodsprong": {
    tekst: "Ga naar een aangrenzend vakje met een kaart, in elke richting binnen je Reach, ook zonder hyperlane. Er mag geen vloot of verdedigingswerk van een ander liggen.",
    bij: "terugtocht",
  },
  "IE-vuur-tijdens-de-terugtocht": { tekst: "Die vloot krijgt eerst 1 schade. De eigenaar verdeelt.", bij: "terugtocht" },
};
export const BEKENDE_EFFECTEN = Object.keys(EFFECTEN);

const stapVan = <D extends "beschermen" | "stemuitslag">(tafel: Tafel, doe: D) => tafel.staat.stappen.find((x) => x.doe === doe) as StapVan<D>;

/** Het effect, of null als de motor de tekst uit `data/` niet kent. */
export function effectVan(tafel: Tafel, id: string): Effect | null {
  const { tekst, voorwaarde } = tafel.inhoud.invloedseffecten.get(id)!;
  const effect = EFFECTEN[id];
  return effect?.tekst === tekst && (effect.voorwaarde ?? "") === voorwaarde ? effect : null;
}

/** Leg je dit effect in je beurt klaar voor de actie waar het bij hoort, in plaats van het meteen te spelen? */
export const isKlaarlegger = (id: string): boolean => {
  const effect = EFFECTEN[id];
  return effect !== undefined && "klaar" in effect;
};

/** Speel je dit effect zelf in je beurt? Anders vraagt de motor ernaar als het zover is. */
export function isBeurteffect(tafel: Tafel, id: string): boolean {
  const effect = effectVan(tafel, id);
  return effect !== null && inBeurt(effect);
}
const inBeurt = (effect: Effect): effect is Effect & Beurteffect => !("moment" in effect || "bij" in effect);

/** Een gespeelde kaart gaat open op de aflegstapel (§14). */
function legAf(tafel: Tafel, speler: string, kaart: string): void {
  const { invloedskaarten } = tafel.familie(speler);
  invloedskaarten.splice(invloedskaarten.indexOf(kaart), 1);
  tafel.staat.invloedsafleg.push(kaart);
}

function speel(tafel: Tafel, speler: string, kaart: string, effect: string): void {
  legAf(tafel, speler, kaart);
  const { naam, tekst } = tafel.inhoud.invloedseffecten.get(effect)!;
  tafel.meld("invloedskaart", `${tafel.huis(speler)} speelt ${naam}: ${tekst}`, speler);
}

/** De kaarten in de hand zonder wat in deze beurt klaarligt: die kun je niet ook nog ruilen of op een ander moment spelen. */
export function losseKaarten(tafel: Tafel, speler: string): string[] {
  const hand = [...tafel.familie(speler).invloedskaarten];
  if (tafel.staat.beurt?.speler === speler) for (const { kaart } of tafel.staat.beurt.klaar) hand.splice(hand.indexOf(kaart), 1);
  return hand;
}

/** De losse kaarten waar dit effect op staat, elke kaart één keer. */
const metEffect = (tafel: Tafel, speler: string, effect: string) =>
  effectVan(tafel, effect) === null ? [] : [...new Set(losseKaarten(tafel, speler))].filter((id) => {
    const { bord, grid } = tafel.inhoud.invloedskaarten.get(id)!;
    return bord === effect || grid === effect;
  });

/* Kaarten in je eigen beurt. */

export const kaartzetten = (tafel: Tafel, speler: string): Kaartzet[] =>
  [...new Set(tafel.familie(speler).invloedskaarten)].flatMap((kaart) =>
    GEBRUIK.flatMap((gebruik) => {
      const effect = gebruik === "middel" ? null : effectVan(tafel, tafel.inhoud.invloedskaarten.get(kaart)![gebruik]);
      const zet = { soort: "invloedskaart" as const, speler, kaart, gebruik };
      return effect && "keuzes" in effect ? effect.keuzes!(tafel, speler).map((keuze) => ({ ...zet, keuze })) : [zet];
    }),
  );

const ligtKlaar = (tafel: Tafel, { kaart, gebruik, keuze }: Kaartzet) =>
  tafel.staat.beurt!.klaar.find((k) => k.kaart === kaart && k.gebruik === gebruik && k.keuze === keuze);

export function weigerKaart(tafel: Tafel, zet: Kaartzet): string | null {
  const { speler, kaart, gebruik, keuze } = zet;
  const aantal = tafel.familie(speler).invloedskaarten.filter((id) => id === kaart).length;
  if (aantal === 0) return "Deze kaart heb je niet in je hand";
  if (!GEBRUIK.includes(gebruik)) return "Kies het middel, het bordeffect of het grideffect";
  if (gebruik !== "middel" && ligtKlaar(tafel, zet)) return null;
  const { klaar } = tafel.staat.beurt!;
  if (klaar.filter((k) => k.kaart === kaart).length >= aantal) return "Deze kaart ligt al klaar; neem hem eerst terug";
  if (gebruik === "middel") return keuze === undefined ? null : "Bij een middel valt niets te kiezen";
  const id = tafel.inhoud.invloedskaarten.get(kaart)![gebruik];
  const effect = effectVan(tafel, id);
  if (!effect) return "De motor kan dit effect nog niet uitvoeren";
  if (!inBeurt(effect)) return `Dit speel je op een ander moment: ${tafel.inhoud.invloedseffecten.get(id)!.spelmoment}`;
  if (effect.keuzes ? !effect.keuzes(tafel, speler).includes(keuze!) : keuze !== undefined) return "Die keuze staat niet op de kaart";
  if (effect.klaar && klaar.some((k) => k.effect === id)) return "Een kaart met deze naam werkt maar één keer op dezelfde actie";
  return effect.weiger?.(tafel, speler, keuze) ?? null;
}

export function speelKaart(tafel: Tafel, zet: Kaartzet): void {
  const { speler, kaart, gebruik, keuze } = zet;
  const inhoud = tafel.inhoud.invloedskaarten.get(kaart)!;
  if (gebruik === "middel") {
    legAf(tafel, speler, kaart);
    return tafel.geef(speler, [inhoud.middel], "invloedskaart");
  }
  const beurt = tafel.staat.beurt!;
  const { naam } = tafel.inhoud.invloedseffecten.get(inhoud[gebruik])!;
  const lag = ligtKlaar(tafel, zet);
  if (lag) {
    beurt.klaar = beurt.klaar.filter((k) => k !== lag);
    return tafel.fluister("invloedskaart", `Je neemt ${naam} terug in je hand`, speler);
  }
  const effect = effectVan(tafel, inhoud[gebruik]) as Beurteffect;
  if (effect.klaar) {
    beurt.klaar.push({ kaart, gebruik, effect: inhoud[gebruik], ...(keuze !== undefined && { keuze }) });
    return tafel.fluister("invloedskaart", `Je legt ${naam} klaar voor je volgende actie`, speler);
  }
  speel(tafel, speler, kaart, inhoud[gebruik]);
  effect.voer!(tafel, speler);
}

/** De kaart met dit effect die deze familie in haar beurt klaarlegde. */
export const klaarliggend = (tafel: Tafel, speler: string, effect: string, keuze?: string): Klaar | undefined =>
  tafel.staat.beurt?.speler === speler ? tafel.staat.beurt.klaar.find((k) => k.effect === effect && (keuze === undefined || k.keuze === keuze)) : undefined;

/** Speelt de kaart die klaarligt; geeft terug of er een lag. */
export function gebruikKlaar(tafel: Tafel, speler: string, effect: string, keuze?: string): boolean {
  const klaar = klaarliggend(tafel, speler, effect, keuze);
  if (!klaar) return false;
  tafel.staat.beurt!.klaar = tafel.staat.beurt!.klaar.filter((k) => k !== klaar);
  speel(tafel, speler, klaar.kaart, effect);
  return true;
}

const vierMinder = (prijs: number) => (prijs <= MINIMUM ? prijs : Math.max(MINIMUM, prijs - KORTING));

/** De prijs van een upgrade, technologiefiche of enginekaart na de kaarten die klaarliggen, in de volgorde waarin ze zijn neergelegd (§14). */
export function techniekkorting(tafel: Tafel, speler: string, soort: Techniek["soort"], prijs: number): { prijs: number; effecten: string[] } {
  const effecten: string[] = [];
  for (const { effect } of tafel.staat.beurt?.speler === speler ? tafel.staat.beurt.klaar : []) {
    const nieuw = effect === "IE-doorbraak" && soort !== "fiche" ? Math.ceil(prijs / 2) : effect === "IE-vriendenprijs" ? vierMinder(prijs) : prijs;
    if (nieuw < prijs) effecten.push(effect);
    prijs = nieuw;
  }
  return { prijs, effecten };
}

export const afkoopkorting = (tafel: Tafel, speler: string, prijs: number) => (klaarliggend(tafel, speler, "IE-doorgestreepte-rekening") ? vierMinder(prijs) : prijs);

/** Heeft deze familie de basis ability van deze factie, zelf of met een Geleende pas (§7, §14)? */
export function heeftAbility(tafel: Tafel, speler: string, factie: string): boolean {
  const { abilities, gebruikt } = tafel.familie(speler);
  return (abilities.includes(factie) && !gebruikt.includes(factie)) || klaarliggend(tafel, speler, "IE-geleende-pas", factie) !== undefined;
}

export function gebruikAbility(tafel: Tafel, speler: string, factie: string): void {
  if (!gebruikKlaar(tafel, speler, "IE-geleende-pas", factie)) tafel.familie(speler).gebruikt.push(factie);
}

export const CORPORATIE = "FA-corporatie";
export const GELD_PER_INVLOED = 3;
/** Wat er met de basis ability van de Corporatie in geld bij moet om zoveel invloed te betalen (§7). */
const aanvulling = (tafel: Tafel, speler: string, nodig: number) => GELD_PER_INVLOED * Math.max(0, nodig - tafel.familie(speler).invloed);

/** Kan deze familie dit betalen? `geld` is wat zij er ook nog aan geld voor kwijt is. */
export function weigerInvloed(tafel: Tafel, speler: string, nodig: number, geld: number): string | null {
  const familie = tafel.familie(speler);
  if (familie.invloed >= nodig) return null;
  const kan = heeftAbility(tafel, speler, CORPORATIE) && familie.geld - geld >= aanvulling(tafel, speler, nodig);
  return kan ? null : `Dit kost ${nodig} invloed; je hebt er ${familie.invloed}`;
}

/**
 * Betaalt met losse invloed, en wat je tekortkomt met geld. Geeft de vraag terug of je nog meer met geld wilt betalen;
 * wie dit aanroept, zet die vooraan. Er komt geen vraag als er niets te kiezen valt.
 */
export function betaalInvloed(tafel: Tafel, speler: string, nodig: number): StapVan<"corporatie">[] {
  const familie = tafel.familie(speler);
  const mag = heeftAbility(tafel, speler, CORPORATIE);
  const betaald = Math.min(familie.invloed, nodig);
  familie.invloed -= betaald;
  koopInvloed(tafel, speler, nodig - betaald);
  return mag && betaald > 0 && familie.geld >= GELD_PER_INVLOED ? [{ doe: "corporatie", speler, betaald }] : [];
}

/** Betaalt geld in plaats van zoveel invloed. De ability zelf raakt niet op; een Geleende pas wel. */
export function koopInvloed(tafel: Tafel, speler: string, aantal: number): void {
  if (aantal === 0) return;
  tafel.familie(speler).geld -= GELD_PER_INVLOED * aantal;
  gebruikKlaar(tafel, speler, "IE-geleende-pas", CORPORATIE);
  tafel.meld("factie", `${tafel.huis(speler)} betaalt met de Corporatie ${GELD_PER_INVLOED * aantal} geld in plaats van ${aantal} invloed`, speler);
}

/** Hoeveel invloed deze familie met de Corporatie bij een gesloten inzet kan leggen. */
export const inkoopbaar = (tafel: Tafel, speler: string): number =>
  heeftAbility(tafel, speler, CORPORATIE) ? Math.floor(tafel.familie(speler).geld / GELD_PER_INVLOED) : 0;
export const geldkeuzes = (hooguit: number): Keuze[] => [...Array(hooguit + 1).keys()].map((metGeld) => ({ metGeld }));

/* Kaarten op andere momenten. */

/** Wat deze familie op dit moment kan spelen. */
function speelkeuzes(tafel: Tafel, moment: Moment, speler: string): Speelkeuze[] {
  return Object.entries(EFFECTEN).flatMap(([id, effect]) => {
    if (!("moment" in effect) || effect.moment !== moment) return [];
    if (moment === "gevecht" && tafel.staat.gevecht!.gespeeld.some((x) => x.speler === speler && x.effect === id)) return [];
    const kaarten = metEffect(tafel, speler, id);
    if (kaarten.length === 0) return [];
    return effect.doelen(tafel, speler).flatMap((doel) => kaarten.map((speelt) => ({ speelt, effect: id, ...(doel !== undefined && { doel }) })));
  });
}

const MOMENTVRAAG: Record<Moment, string> = {
  beurtvolgorde: "Speel je een invloedskaart nu iedereen een plek heeft?",
  verval: "Speel je een invloedskaart voordat het personage op plek 6 valt?",
  onthuld: "Speel je een kaart of effect nu de biedingen open liggen?",
  rangorde: "Speel je een kaart of effect voordat iemand een beloning kiest?",
  aangewezen: "Speel je een invloedskaart voordat de aangewezen tegels onderlopen?",
  stemmen: "Speel je een kaart of effect nu de stemmen open liggen?",
  gevecht: "Wat zet je in deze gevechtsronde in?",
};

/** Gekochte effecten die op hetzelfde moment werken als de kaarten: alles gaat één voor één, in beurtvolgorde (§14). */
const OPEN_EFFECTEN: Record<string, { moment: Moment; doe: "munt-verplaatsen" | "bod-hoger" | "marker-hoger" | "vetorecht"; kan(tafel: Tafel, speler: string): boolean }> = {
  Dubbelagent: { moment: "onthuld", doe: "munt-verplaatsen", kan: (tafel, speler) => tapbaar(tafel, speler, "munt-verplaatsen").length > 0 && tafel.familie(speler).biedingen.length > 0 },
  "Livia Castellane": { moment: "onthuld", doe: "bod-hoger", kan: (tafel, speler) => tapbaar(tafel, speler, "bod-hoger").length > 0 && liviafacties(tafel, speler).length > 0 },
  "Gezant Mira": { moment: "rangorde", doe: "marker-hoger", kan: (tafel, speler) => tapbaar(tafel, speler, "marker-hoger").length > 0 && markerfacties(tafel, speler).length > 0 },
  "Juridisch Vetorecht": { moment: "stemmen", doe: "vetorecht", kan: (tafel, speler) => som(tafel, speler, "vetorecht") > 0 && !tafel.familie(speler).veto },
};
/** Waar Livia je bod kan verhogen: een factie waar je 1e, 2e of 3e staat (§7). */
export const liviafacties = (tafel: Tafel, speler: string) => facties(tafel).filter((id) => plaatsen(bieders(tafel, id)).includes(speler));
/** Waar Gezant Mira je marker hoger zet: een factie waar je 2e of 3e staat (§7). */
export const markerfacties = (tafel: Tafel, speler: string) => facties(tafel).filter((id) => tafel.staat.rangorde[id]!.indexOf(speler) > 0);
const openEffecten = (tafel: Tafel, moment: Moment, speler: string) => Object.keys(OPEN_EFFECTEN).filter((naam) => OPEN_EFFECTEN[naam]!.moment === moment && OPEN_EFFECTEN[naam]!.kan(tafel, speler));

/** Vraagt op dit moment om en om wie een kaart of effect gebruikt, tot iedereen past. Wie niets kan, krijgt geen vraag; de tafel ziet de vraag niet (§14). */
export const kaartmoment = (moment: Moment, rij: string[]): StapVan<"kaartmoment"> => ({ doe: "kaartmoment", moment, rij, beurt: 0, passen: 0 });

/** Speelt de familie die bezoek krijgt Asiel onder het ijs, dan koopt zij het personage. Zij moet het echt kunnen kopen. */
export function kanAsiel(tafel: Tafel, speler: string, kaart: string): string[] {
  const { kleur, voorwaarde, opbrengst } = tafel.kaart(kaart);
  const effect = koopeffect(tafel, kaart);
  if (kleur !== "rood" || tafel.familie(speler).P < 1 || (!opbrengst && !effect)) return [];
  if (tafel.tekort(speler, voorwaarde, som(tafel, speler, "voorwaardekorting")) || effect?.weiger?.(tafel, speler)) return [];
  return metEffect(tafel, speler, "IE-asiel-onder-het-ijs");
}

/** De vakjes waar de vloot met Noodsprong heen kan, met de kaarten waarmee dat kan. */
export function noodsprongen(tafel: Tafel, kant: Kant, zonder: number[]): Keuze[] {
  const vloot = vlootAan(tafel, tafel.staat.gevecht!, kant);
  if (!vloot?.eigenaar) return [];
  const { eigenaar } = vloot;
  const kaarten = metEffect(tafel, eigenaar, "IE-noodsprong");
  if (kaarten.length === 0) return [];
  return buren(vloot.vak)
    .map((b) => b.vak)
    .filter((vak) => !zonder.includes(vak) && kaartOp(tafel, vak) && laagVan(vak) <= reach(tafel, eigenaar) && pastOp(tafel, vloot, vak))
    .filter((vak) => !vijandOp(tafel, vak, eigenaar) && !vijandigWerk(tafel, vak, eigenaar))
    .sort((a, b) => a - b)
    .flatMap((vak) => kaarten.map((speelt) => ({ speelt, effect: "IE-noodsprong", vak })));
}
export const speelNoodsprong = (tafel: Tafel, speler: string, kaart: string) => speel(tafel, speler, kaart, "IE-noodsprong");

/** Alle tweetallen, zonder dubbele als er twee gelijke kaarten bij zitten. */
function paren(kaarten: string[]): string[][] {
  const alle = kaarten.flatMap((een, i) => kaarten.slice(i + 1).map((twee) => [een, twee].sort()));
  return [...new Map(alle.map((paar) => [paar.join(), paar])).values()];
}

const speelopties = (kaarten: string[], effect: string): Keuze[] => [PAS, ...kaarten.map((speelt) => ({ speelt, effect }))];

type Invloedstap =
  | "corporatie" | "startkaarten" | "handlimiet" | "kaartmoment" | "bezoek" | "vuur" | "vuurschade" | "trek-terug"
  | "bouwvergunning" | "noodherstel" | "luchtsluis" | "inzien" | "grenslaag" | "oogst" | "platform";

export const INVLOEDSTAPPEN: { [D in Invloedstap]: Afhandeling<StapVan<D>> } = {
  /** Met de basis ability van de Corporatie kies je zelf hoeveel je met geld betaalt (§7). */
  corporatie: {
    voer: (tafel, { speler, betaald }) => ({
      speler,
      tekst: `Je betaalt ${betaald} invloed. Hoeveel daarvan betaal je met de Corporatie, voor 3 geld per stuk?`,
      opties: geldkeuzes(Math.min(betaald, Math.floor(tafel.familie(speler).geld / GELD_PER_INVLOED))),
    }),
    antwoord(tafel, { speler }, keuze) {
      const { metGeld } = keuze as { metGeld: number };
      tafel.familie(speler).invloed += metGeld;
      koopInvloed(tafel, speler, metGeld);
    },
  },
  startkaarten: {
    voer(tafel, { wachtend: rij, kaarten, terug }) {
      const speler = rij[0];
      if (speler) return { speler, tekst: `Welke ${STARTHAND} invloedskaarten houd je?`, opties: paren(kaarten[speler]!).map((x) => ({ kaarten: x })), geheim: true };
      tafel.staat.invloedstapel = tafel.schud([...tafel.staat.invloedstapel, ...terug]);
    },
    antwoord(tafel, { wachtend: rij, kaarten, terug }, keuze, speler) {
      const over = [...kaarten[speler]!];
      for (const kaart of (keuze as { kaarten: string[] }).kaarten) {
        over.splice(over.indexOf(kaart), 1);
        tafel.familie(speler).invloedskaarten.push(kaart);
      }
      const { [speler]: _, ...rest } = kaarten;
      tafel.eerst({ doe: "startkaarten", wachtend: rij.slice(1), kaarten: rest, terug: [...terug, ...over] });
    },
  },
  /** Bij de generatievoorbereiding leg je af tot je er 5 hebt (§5, §14). */
  handlimiet: {
    voer(tafel, { speler }) {
      const { invloedskaarten } = tafel.familie(speler);
      if (invloedskaarten.length <= HANDLIMIET) return;
      return { speler, tekst: `Je mag ${HANDLIMIET} invloedskaarten bewaren. Welke leg je af?`, opties: [...new Set(invloedskaarten)], geheim: true };
    },
    antwoord(tafel, stap, keuze, speler) {
      legAf(tafel, speler, keuze as string);
      tafel.meld("invloedskaart", `${tafel.huis(speler)} legt een invloedskaart af`, speler);
      tafel.eerst(stap);
    },
  },

  kaartmoment: {
    voer(tafel, stap) {
      const { moment, rij, beurt, passen } = stap;
      if (passen >= rij.length) return;
      const speler = rij[beurt % rij.length]!;
      const opties = speelkeuzes(tafel, moment, speler);
      // In een gevecht gaan technologiefiches en personages mee in dezelfde ronde van om en om (§11).
      const open = moment === "gevecht" ? inzetten(tafel, kantVan(tafel, speler)) : openEffecten(tafel, moment, speler);
      if (opties.length + open.length === 0) return tafel.eerst({ ...stap, beurt: beurt + 1, passen: passen + 1 });
      return { speler, tekst: MOMENTVRAAG[moment], opties: [PAS, ...open, ...opties], geheim: true, anoniem: true };
    },
    antwoord(tafel, stap, keuze, speler) {
      if (keuze === PAS) return tafel.eerst({ ...stap, beurt: stap.beurt + 1, passen: stap.passen + 1 });
      tafel.eerst({ ...stap, beurt: stap.beurt + 1, passen: 0 });
      if (typeof keuze === "string") return tafel.eerst({ doe: OPEN_EFFECTEN[keuze]!.doe, speler });
      if ("inzet" in (keuze as object)) return zetIn(tafel, speler, kantVan(tafel, speler), keuze as { inzet: string; doel?: string });
      const { speelt, effect, doel } = keuze as Speelkeuze;
      speel(tafel, speler, speelt, effect);
      if (stap.moment === "gevecht") tafel.staat.gevecht!.gespeeld.push({ speler, effect });
      (effectVan(tafel, effect) as Momenteffect).voer(tafel, speler, doel);
    },
  },

  bezoek: {
    voer: (tafel, { speler, kaart }) => ({
      speler,
      tekst: `${tafel.kaart(kaart).naam} komt bij je langs. Speel je een invloedskaart en koop je dit personage voor 1 P?`,
      opties: speelopties(kanAsiel(tafel, speler, kaart), "IE-asiel-onder-het-ijs"),
      geheim: true,
      anoniem: true,
    }),
    antwoord(tafel, { speler, kaart, onderweg }, keuze) {
      if (keuze === PAS) return onderweg ? undefined : bezoek(tafel, speler, kaart);
      // Het personage zwerft niet verder; geld dat erop lag, gaat naar de bank.
      if (onderweg) tafel.staat.stappen.shift();
      speel(tafel, speler, (keuze as Speelkeuze).speelt, "IE-asiel-onder-het-ijs");
      tafel.familie(speler).P -= 1;
      tafel.meld("koop", `${tafel.huis(speler)} koopt ${tafel.kaart(kaart).naam} voor 1 P; het verval gaat niet door`, speler);
      voerKoopeffect(tafel, speler, kaart);
    },
  },

  /** Wie tegen de vluchtende vloot vocht, mag haar nog 1 schade geven. */
  vuur: {
    voer(tafel, { kant }) {
      const speler = wieVecht(tafel, ander(kant));
      const kaarten = speler ? metEffect(tafel, speler, "IE-vuur-tijdens-de-terugtocht") : [];
      if (kaarten.length > 0) return { speler: speler!, tekst: "De vijandelijke vloot trekt terug. Speel je een invloedskaart?", opties: speelopties(kaarten, "IE-vuur-tijdens-de-terugtocht"), geheim: true, anoniem: true };
    },
    antwoord(tafel, { kant }, keuze, speler) {
      if (keuze === PAS) return;
      speel(tafel, speler, (keuze as Speelkeuze).speelt, "IE-vuur-tijdens-de-terugtocht");
      tafel.eerst({ doe: "vuurschade", kant });
    },
  },
  vuurschade: {
    voer(tafel, { kant }) {
      const vloot = vlootAan(tafel, tafel.staat.gevecht!, kant)!;
      // Een schild werkte alleen in de gevechtsronde die net voorbij is.
      const opties = verdelingen({ ...tafel.staat.gevecht!, schild: [] }, vloot.schepen, 1).map((schade) => ({ schade }));
      return { speler: vloot.eigenaar!, tekst: "Welk schip krijgt 1 schade voordat je vloot weg is?", opties };
    },
    antwoord(tafel, { kant }, keuze) {
      const vloot = vlootAan(tafel, tafel.staat.gevecht!, kant)!;
      const { schade } = keuze as { schade: Record<string, number> };
      for (const schip of vloot.schepen) schip.schade += schade[schip.id] ?? 0;
      ruimOp(tafel, vloot);
    },
  },
  "trek-terug": {
    voer(tafel, { kant, doel, over }) {
      const gevecht = tafel.staat.gevecht!;
      if (vlootAan(tafel, gevecht, kant)) return trekTerug(tafel, kant, doel, over);
      // Het laatste schip is onderweg gesneuveld. Een verdedigingswerk vecht dan alleen verder.
      if (kant === "aanvaller" || !werkAan(tafel, gevecht, kant)) return tafel.eerst(...eindGevecht(tafel));
      gevecht.verdediger = null;
      vechtDoor(tafel, "verdediger");
    },
  },

  bouwvergunning: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke tegel koop je met de Bouwvergunning?", opties: koopbareTegels(tafel, speler) }),
    antwoord: (tafel, { speler }, keuze) => koopTussendoor(tafel, speler, keuze as string),
  },
  noodherstel: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke tegel herstel je?", opties: tafel.staat.tegels.filter((t) => !t.actief).map((t) => t.id) }),
    antwoord(tafel, { speler }, keuze) {
      const tegel = keuze as string;
      tafel.zetTegel(tegel, true);
      tafel.meld("herstel", `${tafel.huis(speler)} herstelt ${tafel.tegel(tegel).naam}`, speler);
      vervul(tafel, speler, { soort: "tegel", actie: "herstellen", tegel });
    },
  },
  luchtsluis: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welk personage gaat zonder verval naar de aflegstapel?", opties: tafel.staat.lijn }),
    antwoord(tafel, { speler }, keuze) {
      const s = tafel.staat;
      s.lijn = s.lijn.filter((k) => k !== keuze);
      s.aflegstapel.push(keuze as string);
      tafel.meld("wegleggen", `${tafel.huis(speler)} legt ${tafel.kaart(keuze as string).naam} af`, speler);
      tafel.vulLijnAan();
    },
  },
  inzien: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Van welke factie bekijk je de gesloten biedingen?", opties: facties(tafel) }),
    antwoord(tafel, { speler }, keuze) {
      const factie = keuze as string;
      const biedingen = tafel.staat.beurtvolgorde.filter((id) => id !== speler).flatMap((familie) => {
        const munten = tafel.familie(familie).biedingen.filter((b) => b.factie === factie && !b.open).map((b) => b.munt);
        return munten.length > 0 ? [{ familie, munten }] : [];
      });
      tafel.familie(speler).ingezien.push({ factie, biedingen });
      tafel.onthuld = true;
      tafel.meld("afluisteren", `${tafel.huis(speler)} bekijkt de gesloten biedingen op ${tafel.factie(factie)}`, speler);
      const tekst = biedingen.map(({ familie, munten }) => `${tafel.huis(familie)} ${munten.join(" + ")}`).join(", ");
      tafel.fluister("afluisteren", `Gesloten op ${tafel.factie(factie)}: ${tekst || "niets van een ander"}`, speler);
    },
  },
  grenslaag: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Uit welk laagdeck trek je?", opties: grenslagen(tafel, speler).map((laag) => ({ laag })) }),
    antwoord(tafel, { speler }, keuze) {
      const { laag } = keuze as { laag: 2 | 3 };
      const deck = tafel.staat.laagdecks[laag];
      const getrokken = deck.slice(0, 2).map((k) => tafel.inhoud.hemellichamen.get(k)!);
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} trekt ${getrokken.map((k) => k.naam).join(" en ")}`, speler);
      const kaarten = getrokken.filter((k) => k.soort !== "non-kaart").map((k) => k.id);
      if (kaarten.length > 0) return tafel.eerst({ doe: "kies-hemel", speler, laag, kaarten, wijze: "leeg", schip: null });
      deck.push(...deck.splice(0, 2));
      tafel.meld("ontdekking", "Er zit geen hemellichaam of Safe Haven bij; de kaarten gaan onder de stapel", speler);
    },
  },
  oogst: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Van welk hemellichaam krijg je de VP?", opties: oogstbaar(tafel, speler).map((vak) => ({ vak })) }),
    antwoord(tafel, { speler }, keuze) {
      const { naam, vp } = kaartOp(tafel, (keuze as { vak: number }).vak)!;
      tafel.familie(speler).vp += vp;
      tafel.meld("vp", `${tafel.huis(speler)} krijgt ${vp} VP van ${naam}`, speler);
    },
  },
  platform: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welk schip krijgt het verdedigingswerk?", opties: platformschepen(tafel, speler).map((x) => x.id) }),
    antwoord(tafel, { speler }, keuze) {
      const vloot = vlotenVan(tafel, speler).find((v) => v.schepen.some((x) => x.id === keuze))!;
      vloot.schepen.find((x) => x.id === keuze)!.fiche = VERDEDIGINGSWERK;
      tafel.meld("fiche", `Een schip van ${tafel.huis(speler)} in ${noem(vloot.vak)} krijgt een verdedigingswerk`, speler);
    },
  },
};
