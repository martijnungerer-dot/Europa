import type { Potdeel } from "./inhoud.ts";
import { BORDKORTING, bouw, koopbareTegels, koopTegel, koopTussendoor, MAX_AANSCHAF, plekVrij } from "./aanschaf.ts";
import { barometerdrempel, gebruikTegel, haalVanLijn, tegelzetten, VERSNELLERSTAPPEN, vpOpPositie } from "./biedfase.ts";
import { bordplekken, heeftEenWinst, ruimBordOp } from "./bordpersonages.ts";
import { AFKOOPSTAPPEN } from "./afkoop.ts";
import { beloon, bepaalRangorde, bieders, geefAbility, geefGeschenk, gelijkeStanden, kiesBeloning, plaatsen, schuifMarkerOp, verzilverActies, weggeefbaar } from "./facties.ts";
import { isWet } from "./wetkaarten.ts";
import { betaalLoges, geefDoor, laatVallen, neemBezoek } from "./lijn.ts";
import { herstelSchepen, zet, resetVloten, RUIMTESTAPPEN, sluisdoelen, vlootsnelheid } from "./deepspace.ts";
import { DOKRING, neemSchip, vlotenVan, vlootVan } from "./grid.ts";
import { eventeffect, EVENTSTAPPEN } from "./gebeurtenissen.ts";
import { bouwbareDelen, bouwSchipdeel, SCHIPDELEN_PER_GENERATIE } from "./generatieschip.ts";
import { HEMELSTAPPEN } from "./hemel.ts";
import { HANDELSTAP } from "./havenhandel.ts";
import { CORPORATIE, geldkeuzes, inkoopbaar, INVLOEDSTAPPEN, kaartmoment, koopInvloed } from "./invloedskaarten.ts";
import { kanPlaatsen, vervul } from "./incentives.ts";
import {
  draaiOm, draaiTerug, gratisTechniek, laatGridactieVervallen, legBovenste, neemOp, tapbaar, tinkerplekken, verbruik, wachtend,
} from "./personages.ts";
import type { Boete, Spoor } from "./opbrengst.ts";
import { SPOREN } from "./opbrengst.ts";
import { beurtvolgordeStap, onthulMissie } from "./opzet.ts";
import { andereTegels, gebruikPTegel, isPTegel, voerTegelactie, weigerPTegel } from "./ptegels.ts";
import type { Afhandeling, Keuze, Plekkeuze, Stap, StapVan, Tegelgebruik } from "./staat.ts";
import { beschrijf, BORD, isLaatsteGeneratie, noemPotdeel, RONDES, TOP, type Tafel } from "./tafel.ts";
import { eigenSchepen, legFiche, som, voorraad } from "./techniek.ts";
import { betaalWet, geldt, onderhoudDoorWetten, potkorting, tegelprijs, wetBijInkomen, wetBijMissie, WETSTAPPEN, wetVoorOnderhoud } from "./wetten.ts";

const PAS = "pas";
const KLAAR = "klaar";
const NIET = "niet";
const NEEM_OP = "opnemen";
const GEEF_DOOR = "doorgeven";
const HOUD = "houden";
const noemMaterialen = (aantal: number) => `${aantal} ${aantal === 1 ? "materiaal" : "materialen"}`;
const WERF = "IN-scheepswerf-l1";
const MAX_WEGLEGGEN = 3;
const GETIJDENTEGELS = 2;
const SOLDIJ = 4;
const SABOTAGE = 2;
/** De lading van het Handelsraad-lid: houden, of dit erop leggen en doorgeven. */
const LADING = { houden: 6, doorgeven: 4 };
/** De Open Bouwplaats legt een tegel van hooguit dit level neer (Bijlage B). */
const MISSIETEGEL_LEVEL = 3;
const POTPRIJS_PER_LEVEL: Potdeel = { geld: 2, materialen: 1 };
const KAARTEN_PER_GENERATIE = 2;
const INKOMEN = [0, 1, 2, 4, 6, 9, 12, 14, 16, 18];

/** Elke plek op de beurtvolgorde, met de richting als beide lege plekken even dichtbij zijn (§5). */
function plekopties(plekken: (string | null)[]): Keuze[] {
  return plekken.flatMap((bezet, i): Keuze[] => {
    const plek = i + 1;
    if (bezet === null) return [{ plek }];
    const voren = afstand(plekken, i, -1);
    const achteren = afstand(plekken, i, 1);
    return voren === achteren ? [{ plek, richting: "naar voren" }, { plek, richting: "naar achteren" }] : [{ plek }];
  });
}

function afstand(plekken: (string | null)[], van: number, stap: 1 | -1): number {
  for (let i = van; i >= 0 && i < plekken.length; i += stap) if (plekken[i] === null) return Math.abs(i - van);
  return Infinity;
}

/** Zet een familie op een plek; wie er staat schuift door naar de dichtstbijzijnde lege plek. */
function plaats(plekken: (string | null)[], speler: string, keuze: Plekkeuze): (string | null)[] {
  const i = keuze.plek - 1;
  const uit = [...plekken];
  const stap = keuze.richting
    ? keuze.richting === "naar voren" ? -1 : 1
    : afstand(plekken, i, -1) < afstand(plekken, i, 1) ? -1 : 1;
  for (let leeg = i + stap * afstand(plekken, i, stap); leeg !== i; leeg -= stap) uit[leeg] = uit[leeg - stap]!;
  uit[i] = speler;
  return uit;
}

/** De voorste kaart van de tijdlijn: een event, of een wet waar de tafel dan over stemt (§14, §19.1). */
function handelEventAf(tafel: Tafel): void {
  const s = tafel.staat;
  const { kaart, plaatser } = s.tijdlijn.shift()!;
  if (isWet(kaart)) return tafel.eerst({ doe: "stemming", wet: kaart, door: plaatser!, herstemming: false });
  const event = tafel.inhoud.events.get(kaart)!;
  tafel.meld("event", `${event.naam}: ${tafel.vulPot(event.waarde)} naar de pot`);
  const effect = eventeffect(event.effecttekst);
  if (effect) effect(tafel, event.naam, plaatser);
  else if (event.effecttekst) tafel.meldOpen(event.naam, event.effecttekst);
  if (event.deck === "Corporatie") s.eventdecks.Corporatie!.push(kaart);
}

/** Wie beslist er in het Noodprotocol mee, hooguit één positie per familie (§13). */
function noodposities(tafel: Tafel): string[] {
  const { beurtvolgorde, gildevolgorde } = tafel.staat;
  const hoogste = (waarde: (id: string) => number) => [...beurtvolgorde].sort((a, b) => waarde(b) - waarde(a));
  const criteria = [
    hoogste((id) => tafel.familie(id).bijdrage).filter((id) => tafel.familie(id).bijdrage > 0).slice(0, 1),
    gildevolgorde,
    hoogste((id) => tafel.familie(id).sporen.I),
  ];
  const posities: string[] = [];
  for (const kandidaten of criteria) {
    const volgende = kandidaten.find((id) => !posities.includes(id));
    if (volgende) posities.push(volgende);
  }
  // Crisismanager Dahl gaat voor; de rest schuift op en er blijven er hooguit drie (§13).
  const dahl = beurtvolgorde.find((id) => som(tafel, id, "eerstInNood") > 0);
  return dahl ? [dahl, ...posities.filter((id) => id !== dahl)].slice(0, criteria.length) : posities;
}

// TESTAANNAME: een tegel van Bouwploeg kan dezelfde generatie al onderlopen (README, vraag 46).
function aanwijsbaar(tafel: Tafel, rest: number, aangewezen: string[]): string[] {
  const over = tafel.staat.tegels.filter((t) => t.actief && !aangewezen.includes(t.id) && !tafel.staat.beschermd.includes(t.id)).map((t) => t.id);
  const level = (id: string) => tafel.tegel(id).level;
  const passend = over.filter((id) => level(id) <= rest);
  if (passend.length > 0) return passend;
  const laagste = Math.min(...over.map(level));
  return over.filter((id) => level(id) === laagste);
}

/** Alle tegels zijn aangewezen; nu mag iedereen ze nog redden (§13). */
function wijsAan(tafel: Tafel, aangewezen: string[]): void {
  const { beurtvolgorde } = tafel.staat;
  tafel.eerst(kaartmoment("aangewezen", beurtvolgorde), { doe: "beschermen", wachtend: beurtvolgorde, aangewezen });
}

function herstelbaar(tafel: Tafel): string[] {
  const { tegels, pot } = tafel.staat;
  return tegels.filter((t) => !t.actief && tafel.tegel(t.id).level + 2 <= pot).map((t) => t.id);
}

/** De pot betaalt per level hetzelfde als een speler; één familie die aan de koopvoorwaarde voldoet, is genoeg (§9). */
export const potprijs = (tafel: Tafel, level: number): Potdeel => ({
  geld: POTPRIJS_PER_LEVEL.geld * level - potkorting(tafel),
  materialen: POTPRIJS_PER_LEVEL.materialen * level,
});

function bouwbaarMetPot(tafel: Tafel): string[] {
  const { aanbod, pot, potMaterialen, beurtvolgorde } = tafel.staat;
  return aanbod.filter((id) => {
    const { level, voorwaarde } = tafel.tegel(id);
    const prijs = potprijs(tafel, level);
    return pot >= prijs.geld && potMaterialen >= prijs.materialen && plekVrij(tafel, level) && beurtvolgorde.some((speler) => tafel.tekort(speler, voorwaarde) === null);
  });
}

/** Geeft de winnaar van deze factie iets aan de 2e plaats? Bij de Kolonistenraad valt er niets te geven (§19.4). */
function deeltMacht(tafel: Tafel, factie: string): boolean {
  const [eerste, tweede] = tafel.staat.rangorde[factie]!;
  return eerste !== null && tweede !== null && geldt(tafel, "Coalitiebestuur") && Object.keys(weggeefbaar(factie)).length > 0;
}
/** De beloningen van plaats 1 t/m 3. `geeft`: wat de winnaar aan de 2e plaats geeft. */
const beloningen = (tafel: Tafel, factie: string, geeft?: string): Stap[] =>
  tafel.staat.rangorde[factie]!.flatMap((speler, i): Stap[] => (speler ? [
    { doe: "beloon", speler, factie, plaats: i + 1, ...(i === 0 && geeft !== undefined && { zonder: geeft }) },
    ...(i === 1 && geeft !== undefined ? [{ doe: "geschenk", speler, factie, deel: geeft } as const] : []),
  ] : []));

function spoorVp(sporen: Record<Spoor, number>): number {
  return SPOREN.reduce((som, spoor) => {
    const stand = sporen[spoor];
    return som + (stand >= TOP[spoor] ? 4 : stand >= 8 ? 3 : stand >= 6 ? 2 : stand >= 4 ? 1 : 0);
  }, 0);
}

function eindig(tafel: Tafel, verloren: boolean): void {
  const s = tafel.staat;
  s.fase = "einde";
  s.stappen = [];
  if (verloren) {
    s.uitslag = { verloren, stand: [] };
    return tafel.meld("einde", "Tweede Catastrofe: Europa is collectief verloren en niemand wint");
  }
  verzilverActies(tafel);
  const stand = s.beurtvolgorde.map((speler) => {
    const familie = tafel.familie(speler);
    const vpSporen = spoorVp(familie.sporen);
    return { speler, vp: familie.vp + vpSporen, spoorVp: vpSporen, politiek: familie.vpPolitiek };
  });
  // Sorteren is stabiel, dus de beurtvolgorde beslist als laatste (§2).
  stand.sort((a, b) => b.vp - a.vp || b.politiek - a.politiek || b.spoorVp - a.spoorVp);
  s.uitslag = { verloren, stand: stand.map(({ speler, vp, spoorVp }) => ({ speler, vp, spoorVp })) };
  tafel.meld("einde", `${tafel.huis(stand[0]!.speler)} wint met ${stand[0]!.vp} VP`);
}

/** Eén tegel in stap 7a, met de korting van het bord van Huis Halden als zij die gebruikt. */
function koopInStap7(tafel: Tafel, speler: string, id: string, beurt: number, gekocht: Record<string, number>, metBord: boolean): void {
  const { naam, tokens } = tafel.tegel(id);
  if (metBord) tafel.gebruikBord(speler);
  koopTegel(tafel, speler, id, false, metBord ? BORDKORTING : 0);
  if (gekocht[speler] === 1 && geldt(tafel, "Gereguleerde aanbesteding")) betaalWet(tafel, speler, 2, "pot", "Gereguleerde aanbesteding");
  tafel.eerst({ doe: "aanschaf", beurt: beurt + 1, passen: 0, gekocht: { ...gekocht, [speler]: (gekocht[speler] ?? 0) + 1 } });
  if (tokens.length > 0) tafel.geef(speler, tokens, naam);
  vervul(tafel, speler, { soort: "tegel", actie: "kopen", tegel: id });
}

const noemBoete = ({ baat, naarPot }: Boete) => `${beschrijf([baat])}${naarPot ? " aan de pot" : ""}`;

const AFHANDELING: { [D in Stap["doe"]]: Afhandeling<StapVan<D>> } = {
  vuist: {
    voer(tafel, { wachtend, inzet, metGeld }) {
      const speler = wachtend[0];
      if (speler) {
        const { invloed } = tafel.familie(speler);
        if (inzet[speler] !== undefined || invloed === 0) {
          const n = inkoopbaar(tafel, speler);
          if (n === 0) return tafel.eerst({ doe: "vuist", wachtend: wachtend.slice(1), inzet, metGeld });
          return { speler, tekst: "Hoeveel invloed leg je er met de Corporatie bij, voor 3 geld per stuk?", opties: geldkeuzes(n), geheim: true };
        }
        return {
          speler,
          tekst: "Hoeveel losse invloed zet je gesloten in voor de beurtvolgorde? Je bent die altijd kwijt",
          opties: [...Array(invloed + 1).keys()].map((n) => ({ invloed: n })),
          geheim: true,
        };
      }
      for (const [id, aantal] of Object.entries(inzet)) {
        tafel.familie(id).invloed -= aantal;
        tafel.meld("beurtvolgorde", `${tafel.huis(id)} zet ${aantal} losse invloed in`, id);
      }
      for (const [id, aantal] of Object.entries(metGeld)) koopInvloed(tafel, id, aantal);
      tafel.eerst(beurtvolgordeStap(tafel.staat, Object.fromEntries(tafel.staat.beurtvolgorde.map((id) => [id, (inzet[id] ?? 0) + (metGeld[id] ?? 0)]))));
    },
    antwoord(tafel, { wachtend, inzet, metGeld }, keuze, speler) {
      if (typeof keuze === "object" && "metGeld" in keuze) return tafel.eerst({ doe: "vuist", wachtend: wachtend.slice(1), inzet, metGeld: { ...metGeld, [speler]: keuze.metGeld } });
      // Dezelfde familie blijft vooraan: met de Corporatie volgt nog een vraag.
      tafel.eerst({ doe: "vuist", wachtend, inzet: { ...inzet, [speler]: (keuze as { invloed: number }).invloed }, metGeld });
    },
  },
  beurtvolgorde: {
    voer: (_, { wachtend, plekken }) => ({
      speler: wachtend[0]!,
      tekst: "Kies je plek in de beurtvolgorde",
      opties: plekopties(plekken),
    }),
    antwoord(tafel, { wachtend, plekken }, keuze) {
      const nieuw = plaats(plekken, wachtend[0]!, keuze as Plekkeuze);
      if (wachtend.length > 1) return tafel.eerst({ doe: "beurtvolgorde", wachtend: wachtend.slice(1), plekken: nieuw });
      const s = tafel.staat;
      s.beurtvolgorde = nieuw as string[];
      s.ronde = 0;
      tafel.meld("beurtvolgorde", `Beurtvolgorde: ${s.beurtvolgorde.map((id) => tafel.huis(id)).join(", ")}`);
      // Bij de opzet zijn de invloedskaarten al gekozen (§14).
      tafel.eerst(kaartmoment("beurtvolgorde", s.beurtvolgorde), ...(s.generatie > 1 ? [{ doe: "nieuwe-hand" } as const] : []), { doe: "ronde" });
    },
  },

  /** Het laatste deel van stap 9: pas na de beurtvolgorde krijgt iedereen nieuwe invloedskaarten (§5). */
  "nieuwe-hand": {
    voer(tafel) {
      const { beurtvolgorde } = tafel.staat;
      for (const speler of beurtvolgorde) {
        tafel.trekInvloedskaarten(speler, KAARTEN_PER_GENERATIE);
        tafel.meld("invloedskaart", `${tafel.huis(speler)} trekt ${KAARTEN_PER_GENERATIE} invloedskaarten`, speler);
      }
      tafel.eerst(...beurtvolgorde.map((speler): Stap => ({ doe: "handlimiet", speler })));
    },
  },
  ronde: {
    voer(tafel) {
      const s = tafel.staat;
      s.fase = "biedfase";
      s.ronde += 1;
      s.zonnevlam = s.zonnevlam === "komt" ? "nu" : null;
      draaiTerug(tafel);
      tafel.eerst(
        ...s.beurtvolgorde.map((speler, nummer): Stap => ({ doe: "beurt", nummer, speler })),
        { doe: "tijdlijn" },
        { doe: "herstemmen" },
        { doe: "loges" },
        kaartmoment("verval", s.beurtvolgorde),
        { doe: "verval" },
        { doe: "lijn-aanvullen" },
        { doe: s.ronde < RONDES ? "ronde" : "statusfase" },
      );
    },
  },
  beurt: {
    voer(tafel, { speler }) {
      const { bonussen } = tafel.familie(speler);
      const extra = tafel.staat.ronde === 1 && bonussen.includes("gridactie") ? 1 : 0;
      tafel.staat.beurt = { speler, hoofdacties: 1, gridacties: tafel.staat.zonnevlam === "nu" ? 0 : 1 + extra, snelheid: 0, commando: false, klaar: [], laatsteTegel: null };
      laatGridactieVervallen(tafel, speler);
      herstelSchepen(tafel, speler);
    },
  },
  tijdlijn: {
    voer(tafel) {
      if (tafel.staat.tijdlijn.length > 0) handelEventAf(tafel);
    },
  },
  loges: { voer: betaalLoges },
  verval: { voer: laatVallen },
  "lijn-aanvullen": { voer: (tafel) => tafel.vulLijnAan() },

  statusfase: {
    voer(tafel) {
      const s = tafel.staat;
      s.fase = "statusfase";
      // TESTAANNAME: de Corporatie werkt door tot de volgende beloningen (README, vraag 80).
      // Niet-gebruikte Acties vervallen nu; abilities golden tot en met de biedfase (§6, §7), alleen die van de Corporatie tot de beloningen.
      for (const familie of Object.values(s.families)) Object.assign(familie, { acties: [], abilities: familie.abilities.filter((id) => id === CORPORATIE) });
      tafel.eerst(
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "vloot-weg", speler })),
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "mandaat", speler })),
        { doe: "onthulling" },
        // TESTAANNAME: eerst de munten van de Dubbelagent, dan het hogere bod van Livia (README, vraag 41).
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "munt-verplaatsen", speler })),
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "bod-hoger", speler })),
        kaartmoment("onthuld", s.beurtvolgorde),
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "gelijke-stand", speler })),
        { doe: "facties" },
        { doe: "deep-space" },
        { doe: "inkomen" },
        { doe: "onderhoud" },
        { doe: "dividend" },
        { doe: "aanschaf", beurt: 0, passen: 0, gekocht: {} },
        { doe: "pot-bouwt" },
        { doe: "schipbouw", rij: [], beurt: 0, passen: 0, gebouwd: {} },
        { doe: "missie" },
        { doe: "generatie-einde" },
      );
    },
  },
  onthulling: {
    voer(tafel) {
      const s = tafel.staat;
      s.biedingenOpen = true;
      for (const speler of s.beurtvolgorde) {
        const { biedingen } = tafel.familie(speler);
        const tekst = biedingen.map((b) => `${b.munt} op ${tafel.factie(b.factie)}`).join(", ") || "niets";
        tafel.meld("onthulling", `${tafel.huis(speler)} bood ${tekst}`, speler);
      }
    },
  },
  facties: {
    voer(tafel) {
      const s = tafel.staat;
      // Eerst alle rangordes, dan pas uitbetalen (§7). Samen kiezen gaat op één scherm na elkaar.
      for (const { id } of tafel.inhoud.facties) bepaalRangorde(tafel, id);
      tafel.eerst(
        ...s.beurtvolgorde.map((speler): Stap => ({ doe: "marker-hoger", speler })),
        kaartmoment("rangorde", s.beurtvolgorde),
        { doe: "een-winst", wachtend: heeftEenWinst(tafel) ? s.beurtvolgorde : [], alsTweede: [] },
      );
    },
  },
  /** Noor Haddad: wie meer 1e plaatsen heeft, kiest welke factie zij wint; de andere hebben geen winnaar (§14). */
  "een-winst": {
    voer(tafel, { wachtend: rij, alsTweede }) {
      const speler = rij[0];
      if (!speler) return tafel.eerst({ doe: "uitbetalen", alsTweede });
      const eerstes = tafel.inhoud.facties.map((f) => f.id).filter((id) => tafel.staat.rangorde[id]![0] === speler);
      if (eerstes.length < 2) return tafel.eerst({ doe: "een-winst", wachtend: rij.slice(1), alsTweede });
      return { speler, tekst: "Welke factie win je? Bij de andere krijg je de beloning van de 2e plaats", opties: eerstes };
    },
    antwoord(tafel, { wachtend: rij, alsTweede }, keuze, speler) {
      const { rangorde } = tafel.staat;
      const nu = [...alsTweede];
      for (const { id: factie } of tafel.inhoud.facties) {
        if (rangorde[factie]![0] !== speler || factie === keuze) continue;
        rangorde[factie]![0] = null;
        nu.push({ speler, factie });
      }
      tafel.meld("factie", `${tafel.huis(speler)} wint alleen ${tafel.factie(keuze as string)}`, speler);
      tafel.eerst({ doe: "een-winst", wachtend: rij.slice(1), alsTweede: nu });
    },
  },
  uitbetalen: {
    voer(tafel, { alsTweede }) {
      const { rangorde } = tafel.staat;
      for (const familie of Object.values(tafel.staat.families)) familie.abilities = [];
      tafel.eerst(...tafel.inhoud.facties.flatMap(({ id: factie }) => [
        ...alsTweede.filter((x) => x.factie === factie).map(({ speler }): Stap => ({ doe: "beloon", speler, factie, plaats: 2 })),
        ...(deeltMacht(tafel, factie) ? [{ doe: "coalitie", factie } as const] : beloningen(tafel, factie)),
        { doe: "bestuurswet", factie } as const,
      ]), ...tafel.staat.beurtvolgorde.map((speler): Stap => ({
        doe: "basis-ability",
        speler,
        geplaatst: tafel.inhoud.facties.map((f) => f.id).filter((id) => rangorde[id]!.includes(speler) || alsTweede.some((x) => x.speler === speler && x.factie === id)),
      })));
    },
  },
  /** Consul Baret, ook bij een factie waar je niet op staat (§7). Na de laatste generatie komt er geen biedfase meer. */
  "basis-ability": {
    voer(tafel, { speler, geplaatst }) {
      const opties = tafel.inhoud.facties.map((f) => f.id).filter((id) => !geplaatst.includes(id));
      if (tapbaar(tafel, speler, "basis-ability").length === 0 || opties.length === 0 || isLaatsteGeneratie(tafel.staat)) return;
      return { speler, tekst: "Van welke factie krijg je de basis ability?", opties };
    },
    antwoord(tafel, { speler }, keuze) {
      draaiOm(tafel, speler, tapbaar(tafel, speler, "basis-ability")[0]!);
      geefAbility(tafel, speler, keuze as string);
    },
  },
  tinkerplek: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Naast welke tegel leg je de Tinkerwerkplaats?", opties: tinkerplekken(tafel) }),
    antwoord(tafel, { speler }, keuze) {
      tafel.staat.werkplaatsen.push({ soort: "tinkerwerkplaats", eigenaar: speler, tegel: keuze as string });
      tafel.meld("werkplaats", `${tafel.huis(speler)} legt de Tinkerwerkplaats naast ${tafel.tegel(keuze as string).naam}`, speler);
    },
  },
  /** Livia Castellane: +2 op je totaalbod bij een factie waar je 1e, 2e of 3e staat. */
  "bod-hoger": {
    voer(tafel, { speler }) {
      if (tapbaar(tafel, speler, "bod-hoger").length === 0) return;
      const opties = tafel.inhoud.facties.map((f) => f.id).filter((id) => plaatsen(bieders(tafel, id)).includes(speler));
      return { speler, tekst: "Bij welke factie telt je totaalbod 2 hoger?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze === NIET) return;
      draaiOm(tafel, speler, tapbaar(tafel, speler, "bod-hoger")[0]!);
      tafel.familie(speler).bodbonus = keuze as string;
      tafel.meld("bod", `Het totaalbod van ${tafel.huis(speler)} bij ${tafel.factie(keuze as string)} telt 2 hoger`, speler);
    },
  },
  /** Dubbelagent: na de onthulling gaat één eigen munt naar een andere factie. */
  "munt-verplaatsen": {
    voer(tafel, { speler }) {
      if (tapbaar(tafel, speler, "munt-verplaatsen").length === 0) return;
      const munten = new Map(tafel.familie(speler).biedingen.map(({ factie, munt }) => [`${factie}:${munt}`, { factie, munt }]));
      const opties = [...munten.values()].flatMap(({ factie, munt }) =>
        tafel.inhoud.facties.filter(({ id }) => id !== factie).map(({ id }) => ({ munt, van: factie, naar: id })),
      );
      return { speler, tekst: "Welke munt verplaats je naar een andere factie?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze === NIET) return;
      const { munt, van, naar } = keuze as Extract<Keuze, { munt: unknown }>;
      draaiOm(tafel, speler, tapbaar(tafel, speler, "munt-verplaatsen")[0]!);
      tafel.familie(speler).biedingen.find((b) => b.factie === van && b.munt === munt)!.factie = naar;
      tafel.meld("bod", `${tafel.huis(speler)} verplaatst een munt van ${munt} van ${tafel.factie(van)} naar ${tafel.factie(naar)}`, speler);
    },
  },
  /** Gezant Mira: alleen op een factie waar je zelf 2e of 3e staat (§7). */
  "marker-hoger": {
    voer(tafel, { speler }) {
      if (tapbaar(tafel, speler, "marker-hoger").length === 0) return;
      const opties = tafel.inhoud.facties.map((f) => f.id).filter((id) => tafel.staat.rangorde[id]!.indexOf(speler) > 0);
      return { speler, tekst: "Op welke factie gaat je marker 1 plaats hoger?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze === NIET) return;
      draaiOm(tafel, speler, tapbaar(tafel, speler, "marker-hoger")[0]!);
      schuifMarkerOp(tafel, speler, keuze as string);
    },
  },
  /** Huis Lindqvist: na de kaarteffecten, vóór de invloed (§4, §6). */
  "gelijke-stand": {
    voer(tafel, { speler }) {
      const opties = tafel.bordOver(speler, "gelijke-stand") ? gelijkeStanden(tafel, speler) : [];
      if (opties.length > 0) return { speler, tekst: "Win je met je familiebord een gelijke stand? Dat kan één keer per spel", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze === NIET) return;
      tafel.gebruikBord(speler);
      tafel.familie(speler).gelijkstand = keuze as string;
      tafel.meld("factie", `${tafel.huis(speler)} wint de gelijke stand bij ${tafel.factie(keuze as string)}`, speler);
    },
  },
  beloon: {
    voer(tafel, { speler, factie, plaats, zonder }) {
      tafel.meld("factie", `${tafel.huis(speler)} staat op plaats ${plaats} bij ${tafel.factie(factie)}`, speler);
      beloon(tafel, speler, factie, plaats, zonder);
    },
  },
  /** Wet 8 links: de winnaar kiest eerst wat hij weggeeft en krijgt dat zelf niet; de 2e plaats krijgt het erbij (§19.4). */
  coalitie: {
    voer(tafel, { factie }) {
      return { speler: tafel.staat.rangorde[factie]![0]!, tekst: `Coalitiebestuur: welke beloning van ${tafel.factie(factie)} geef je aan ${tafel.huis(tafel.staat.rangorde[factie]![1]!)}?`, opties: Object.keys(weggeefbaar(factie)), factie };
    },
    antwoord: (tafel, { factie }, keuze) => tafel.eerst(...beloningen(tafel, factie, keuze as string)),
  },
  geschenk: { voer: (tafel, { speler, factie, deel }) => geefGeschenk(tafel, speler, factie, deel) },
  factiekeuze: {
    voer: (tafel, { speler, factie, opties }) => ({ speler, tekst: `Kies je beloning van ${tafel.factie(factie)}`, opties, factie }),
    antwoord: (tafel, { speler, factie, plaats }, keuze) => kiesBeloning(tafel, speler, factie, plaats, keuze as string),
  },
  "kies-token": {
    voer(tafel, { speler, uit }) {
      const opties = uit.filter((spoor) => tafel.familie(speler).sporen[spoor] < TOP[spoor]);
      if (opties.length > 0) return { speler, tekst: "Kies een spoor voor je ontwikkelingstoken", opties };
    },
    antwoord(tafel, stap, keuze) {
      tafel.token(stap.speler, keuze as Spoor, 1);
      tafel.meld("ontwikkeling", `${tafel.huis(stap.speler)} kiest 1 stap op het ${keuze as string}-spoor`, stap.speler);
      const gekozen = [...(stap.gekozen ?? []), keuze as Spoor];
      const hooguit = stap.hooguit ?? Infinity;
      const uit = stap.uit.filter((spoor) => gekozen.filter((x) => x === spoor).length < hooguit);
      if (stap.aantal > 1) tafel.eerst({ ...stap, uit, aantal: stap.aantal - 1, gekozen });
    },
  },
  "kaarten-op": {
    voer(tafel) {
      for (const familie of Object.values(tafel.staat.families)) {
        tafel.staat.aflegstapel.push(...familie.kaarten, ...familie.reserveringen);
        Object.assign(familie, { kaarten: [], getapt: [], reserveringen: [], reservekorting: {}, tegelkorting: 0, speculatie: 0 });
      }
    },
  },

  inkomen: {
    voer(tafel) {
      const inkomen: Record<string, number> = {};
      for (const speler of tafel.staat.beurtvolgorde) {
        const familie = tafel.familie(speler);
        const bedrag = INKOMEN[familie.sporen.G]!;
        familie.geld += bedrag;
        inkomen[speler] = bedrag;
        tafel.meld("inkomen", `${tafel.huis(speler)} ontvangt ${bedrag} inkomen`, speler);
      }
      wetBijInkomen(tafel, inkomen);
      tafel.eerst({ doe: "restkaart" });
    },
  },
  restkaart: {
    voer(tafel) {
      if (tafel.staat.tijdlijn.length === 0) return;
      tafel.eerst({ doe: "restkaart" });
      handelEventAf(tafel);
    },
  },

  onderhoud: {
    voer(tafel) {
      const s = tafel.staat;
      wetVoorOnderhoud(tafel);
      const levels = tafel.actieveLevels();
      const nieuw = s.tegels.filter((t) => t.actief && t.nieuw).reduce((som, t) => som + tafel.tegel(t.id).level, 0);
      const vasteP = Object.values(s.families).reduce((som, f) => som + f.vasteP, 0);
      const verschuldigd = Math.max(0, 5 + (s.populatieGratis ? 0 : vasteP) + levels - nieuw + onderhoudDoorWetten(tafel) - s.onderhoudsverlaging);
      const tekort = verschuldigd - s.pot;
      const posities = noodposities(tafel);
      if (tekort <= 0) {
        s.pot -= verschuldigd;
        s.noodtoestand = false;
        tafel.meld("onderhoud", `De pot betaalt ${verschuldigd} onderhoud en houdt ${s.pot} over`);
        return tafel.eerst({ doe: "pot-herstel", posities, beurt: 0 });
      }
      s.pot = 0;
      const catastrofe = tekort >= levels;
      const niveau = catastrofe ? "Catastrofe" : tekort <= 3 ? "Spanning" : "Crisis";
      tafel.meld("noodprotocol", `Noodprotocol: ${tekort} geld tekort (${niveau})`);
      if (catastrofe) {
        if (s.noodtoestand) return eindig(tafel, true);
        s.noodtoestand = true;
        const alles = s.tegels.filter((t) => t.actief && !s.beschermd.includes(t.id)).map((t) => t.id);
        return wijsAan(tafel, alles);
      }
      tafel.eerst({ doe: "aanwijzen", posities, beurt: 0, rest: tekort, aangewezen: [] });
    },
  },
  "pot-herstel": {
    voer(tafel, { posities, beurt }) {
      const opties = herstelbaar(tafel);
      if (opties.length === 0) return;
      return { speler: posities[beurt % posities.length]!, tekst: "Kies welke ondergelopen tegel de pot herstelt", opties };
    },
    antwoord(tafel, stap, keuze) {
      const { naam, level } = tafel.tegel(keuze as string);
      tafel.staat.pot -= level + 2;
      tafel.zetTegel(keuze as string, true);
      tafel.meld("herstel", `De pot herstelt ${naam} voor ${level + 2} geld`);
      tafel.eerst({ ...stap, beurt: stap.beurt + 1 });
    },
  },
  aanwijzen: {
    voer(tafel, { posities, beurt, rest, aangewezen }) {
      const opties = aanwijsbaar(tafel, rest, aangewezen);
      // Is alles wat over is beschermd door het Pompstation, dan blijft de rest van het tekort liggen (README, vraag 20).
      if (opties.length === 0) return wijsAan(tafel, aangewezen);
      return { speler: posities[beurt % posities.length]!, tekst: `Wijs een tegel aan die onderloopt (nog ${rest} geld tekort)`, opties };
    },
    antwoord(tafel, { posities, beurt, rest, aangewezen }, keuze, speler) {
      const { naam, level } = tafel.tegel(keuze as string);
      const nu = [...aangewezen, keuze as string];
      tafel.meld("aanwijzen", `${tafel.huis(speler)} wijst ${naam} aan`, speler);
      if (rest - level > 0) tafel.eerst({ doe: "aanwijzen", posities, beurt: beurt + 1, rest: rest - level, aangewezen: nu });
      else wijsAan(tafel, nu);
    },
  },
  beschermen: {
    voer(tafel, { wachtend: rij, aangewezen }) {
      const speler = rij[0];
      if (!speler) {
        for (const id of aangewezen) {
          tafel.zetTegel(id, false);
          tafel.meld("onderloop", `${tafel.tegel(id).naam} loopt onder`);
        }
        return;
      }
      if (wachtend(tafel, speler, "geen-bescherming").length > 0) return tafel.eerst({ doe: "beschermen", wachtend: rij.slice(1), aangewezen });
      const betaalbaar = aangewezen.filter((id) => tafel.familie(speler).geld >= tafel.tegel(id).level + 1);
      return { speler, tekst: "Bescherm een aangewezen tegel voor level + 1 geld, of pas", opties: [PAS, ...betaalbaar] };
    },
    antwoord(tafel, { wachtend, aangewezen }, keuze, speler) {
      if (keuze === PAS) return tafel.eerst({ doe: "beschermen", wachtend: wachtend.slice(1), aangewezen });
      const { naam, level } = tafel.tegel(keuze as string);
      const gilde = tafel.staat.rangorde["FA-technisch-gilde"]?.[0];
      // Het level betaalt direct het onderhoud van de tegel en komt dus niet in de pot (§13).
      tafel.familie(speler).geld -= level + 1;
      if (gilde && gilde !== speler) tafel.familie(gilde).geld += 1;
      else tafel.staat.pot += 1;
      tafel.meld("bescherming", `${tafel.huis(speler)} beschermt ${naam} voor ${level + 1} geld`, speler);
      tafel.eerst({ doe: "beschermen", wachtend, aangewezen: aangewezen.filter((id) => id !== keuze) });
    },
  },

  aanschaf: {
    voer(tafel, { beurt, passen, gekocht }) {
      const { beurtvolgorde } = tafel.staat;
      if (passen >= beurtvolgorde.length) return;
      const speler = beurtvolgorde[beurt % beurtvolgorde.length]!;
      const mag = (gekocht[speler] ?? 0) < MAX_AANSCHAF + tafel.familie(speler).extraAanschaf ? koopbareTegels(tafel, speler, 0, tafel.bordOver(speler, "aanschafkorting") ? BORDKORTING : 0) : [];
      return { speler, tekst: "Koop een infrastructuurtegel, of pas", opties: [PAS, ...mag], ...(kanPlaatsen(tafel, speler) ? { incentive: true as const } : {}) };
    },
    antwoord(tafel, { beurt, passen, gekocht }, keuze, speler) {
      if (keuze === PAS) return tafel.eerst({ doe: "aanschaf", beurt: beurt + 1, passen: passen + 1, gekocht });
      const tegel = keuze as string;
      if (!tafel.bordOver(speler, "aanschafkorting") || tegelprijs(tafel, tegel) === 0) return koopInStap7(tafel, speler, tegel, beurt, gekocht, false);
      if (tafel.familie(speler).geld < tegelprijs(tafel, tegel)) return koopInStap7(tafel, speler, tegel, beurt, gekocht, true);
      tafel.eerst({ doe: "bordkorting", speler, tegel, beurt, gekocht });
    },
  },
  bordkorting: {
    voer: (tafel, { speler, tegel }) => ({
      speler,
      tekst: `Gebruik je je familiebord voor ${BORDKORTING} geld korting op ${tafel.tegel(tegel).naam}? Dat kan één keer per spel`,
      opties: [NIET, BORD],
    }),
    antwoord: (tafel, { tegel, beurt, gekocht }, keuze, speler) => koopInStap7(tafel, speler, tegel, beurt, gekocht, keuze === BORD),
  },
  /** Bouwploeg: telt mee voor de tegels per generatie en kost pas vanaf de volgende onderhoud (Bijlage B). */
  bouwploeg: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke tegel koop je met Bouwploeg?", opties: koopbareTegels(tafel, speler) }),
    antwoord(tafel, _, keuze, speler) {
      koopTussendoor(tafel, speler, keuze as string, true);
    },
  },
  /** Achterkamerpolitiek: hetzelfde als Onderonsje (Bijlage B). */
  achterkamer: {
    voer(tafel, { speler }) {
      tafel.familie(speler).onderonsje = true;
      tafel.meld("factie", `${tafel.huis(speler)} wint deze generatie elke gelijke stand bij de facties`, speler);
    },
  },
  /** Stap 7b: de winnaar van het Technisch Gilde kiest wat de pot bouwt; niemand krijgt de tokens (§9). */
  "pot-bouwt": {
    voer(tafel) {
      const winnaar = tafel.staat.rangorde["FA-technisch-gilde"]?.[0];
      const opties = bouwbaarMetPot(tafel);
      if (winnaar && opties.length > 0) return { speler: winnaar, tekst: `Welke tegel bouwt de pot (${noemPotdeel({ geld: tafel.staat.pot, materialen: tafel.staat.potMaterialen })})?`, opties: [PAS, ...opties] };
    },
    antwoord(tafel, _, keuze, speler) {
      if (keuze === PAS) return;
      const { id, naam, level } = tafel.tegel(keuze as string);
      const prijs = potprijs(tafel, level);
      tafel.staat.pot -= prijs.geld;
      tafel.staat.potMaterialen -= prijs.materialen;
      bouw(tafel, id);
      tafel.meld("aanschaf", `De pot bouwt ${naam} voor ${noemPotdeel(prijs)}, gekozen door ${tafel.huis(speler)}`, speler);
      tafel.eerst({ doe: "pot-bouwt" });
    },
  },
  /** Stap 7c: om de beurt een onderdeel van het generatieschip bouwen, wie de minste VP heeft eerst (§9). */
  schipbouw: {
    voer(tafel, stap) {
      const s = tafel.staat;
      // Sorteren is stabiel: bij evenveel VP gaat de beurtvolgorde voor. De volgorde blijft daarna deze stap staan.
      if (stap.rij.length === 0) stap.rij = [...s.beurtvolgorde].sort((a, b) => tafel.familie(a).vp - tafel.familie(b).vp);
      const { rij, beurt, passen, gebouwd } = stap;
      if (passen >= rij.length) return;
      const speler = rij[beurt % rij.length]!;
      const opties = (gebouwd[speler] ?? 0) < SCHIPDELEN_PER_GENERATIE ? bouwbareDelen(tafel, speler) : [];
      return { speler, tekst: "Bouw een onderdeel van het generatieschip, of pas", opties: [PAS, ...opties] };
    },
    antwoord(tafel, { rij, beurt, passen, gebouwd }, keuze, speler) {
      if (keuze === PAS) return tafel.eerst({ doe: "schipbouw", rij, beurt: beurt + 1, passen: passen + 1, gebouwd });
      bouwSchipdeel(tafel, speler, keuze as string);
      tafel.eerst({ doe: "schipbouw", rij, beurt: beurt + 1, passen: 0, gebouwd: { ...gebouwd, [speler]: (gebouwd[speler] ?? 0) + 1 } });
    },
  },
  missie: {
    voer(tafel) {
      const { id, links, barometer } = tafel.staat.missie;
      wetBijMissie(tafel);
      const vol = barometer >= barometerdrempel(tafel);
      const bonus = vol ? 1 : 0;
      links.forEach((speler, i) => {
        const vp = vpOpPositie(tafel, i) + bonus;
        tafel.familie(speler).vp += vp;
        tafel.meld("vp", `${tafel.huis(speler)} krijgt ${vp} VP van de missie`, speler);
      });
      const { naam, resultaat, resultaattekst } = tafel.inhoud.missies.find((m) => m.id === id)!;
      const [eerste] = links;
      if (!vol || !eerste || !resultaattekst) return;
      if (resultaat) tafel.eerst({ doe: resultaat, speler: eerste });
      else tafel.meldOpen(naam, resultaattekst, eerste);
    },
  },
  /** De Open Bouwplaats: een gratis P-tegel, ook uit de doos; niemand krijgt tokens (Bijlage B). */
  "missie-tegel": {
    voer(tafel, { speler }) {
      const { tegels, generatie } = tafel.staat;
      const hoogste = Math.min(MISSIETEGEL_LEVEL, generatie);
      const opties = [...tafel.inhoud.tegels.values()]
        .filter((t) => t.activering?.P === 1 && t.level <= hoogste && plekVrij(tafel, t.level) && !tegels.some((x) => x.id === t.id))
        .map((t) => t.id);
      if (opties.length > 0) return { speler, tekst: "Welke tegel legt de missie gratis op het bord?", opties };
      tafel.meld("missie", "Er is geen tegel die de missie op het bord kan leggen");
    },
    antwoord(tafel, _, keuze, speler) {
      bouw(tafel, keuze as string);
      tafel.meld("missie", `${tafel.huis(speler)} legt ${tafel.tegel(keuze as string).naam} op het bord, betaald door de missie`, speler);
    },
  },

  /** Alleen nu mag een familie haar eigen onvervulde Incentives weghalen, zonder geld terug (§14). */
  "incentive-weg": {
    voer(tafel, { speler }) {
      const eigen = tafel.staat.incentives.filter((x) => x.eigenaar === speler).map((x) => x.id);
      if (eigen.length > 0) return { speler, tekst: "Haal je een Incentive weg? Je krijgt geen geld terug", opties: [KLAAR, ...eigen] };
    },
    antwoord(tafel, stap, keuze) {
      if (keuze === KLAAR) return;
      tafel.staat.incentives = tafel.staat.incentives.filter((x) => x.id !== keuze);
      tafel.meld("incentive", `${tafel.huis(stap.speler)} haalt een Incentive weg`, stap.speler);
      tafel.eerst(stap);
    },
  },
  reset: {
    voer(tafel) {
      const s = tafel.staat;
      resetVloten(tafel);
      ruimBordOp(tafel);
      for (const speler of s.beurtvolgorde) verbruik(tafel, speler, "geen-bescherming");
      for (const familie of Object.values(s.families)) {
        const blijft = familie.bezoek.filter((b) => b.generatie === s.generatie && b.ronde === RONDES);
        s.aflegstapel.push(...familie.bezoek.filter((b) => !blijft.includes(b)).map((b) => b.kaart));
        Object.assign(familie, {
          P: familie.vasteP + familie.latereP,
          latereP: 0,
          bezoek: blijft,
          biedingen: [],
          bijdrage: 0,
          ruilacties: 0,
          extraAanschaf: 0,
          versnellers: 0,
          claims: 0,
          publiekeWerken: false,
          arbeid: false,
          veto: false,
          subacties: 0,
          afgeluisterd: null,
          ingezien: [],
          onderonsje: false,
          gelijkstand: null,
          hemelvondst: false,
          ultiem: false,
          mandaat: null,
          bodbonus: null,
          bonussen: familie.straks,
          straks: [],
          gebruikt: familie.gebruikt.filter((x) => x === BORD),
        });
      }
      s.biedingenOpen = false;
      s.beschermd = [];
      s.tegels = s.tegels.map(({ nieuw: _, ...tegel }) => tegel);
      for (const vak of DOKRING) s.grid[vak]!.gebruikt = [];
      s.bezet = {};
      s.markt = null;
      s.brownout = [];
      s.tol = null;
      s.exclusief = null;
      s.onderhoudsverlaging = 0;
      s.populatieGratis = false;
      s.snelheid = 0;
      s.kolonisten = 0;
      s.generatie += 1;
      s.ronde = 0;
      s.fase = "voorbereiding";
      tafel.meld("generatie", `Generatie ${s.generatie} begint`);
      s.wetten.herstemd = [];
      onthulMissie(tafel);
      const schepen = s.beurtvolgorde.flatMap((speler) =>
        tafel.familie(speler).bonussen.filter((b) => b === "schip").map((): Stap => ({ doe: "schip", speler })),
      );
      tafel.eerst({ doe: "wet-kiezen" }, ...schepen, { doe: "vuist", wachtend: s.beurtvolgorde, inzet: {}, metGeld: {} });
    },
  },
  ...AFKOOPSTAPPEN,
  ...RUIMTESTAPPEN,
  ...VERSNELLERSTAPPEN,
  ...INVLOEDSTAPPEN,
  handel: HANDELSTAP,
  ...HEMELSTAPPEN,
  ...WETSTAPPEN,
  ...EVENTSTAPPEN,

  tegelactie: { voer: (tafel, { speler, tegel }) => voerTegelactie(tafel, speler, tegel) },
  pompstation: {
    voer: (tafel, { speler }) => ({
      speler,
      tekst: "Welke tegel kan deze generatie niet onderlopen?",
      opties: tafel.staat.tegels.filter((t) => t.actief && t.id !== WERF).map((t) => t.id),
    }),
    antwoord(tafel, { speler }, keuze) {
      const tegel = keuze as string;
      tafel.staat.beschermd.push(tegel);
      tafel.meld("bescherming", `${tafel.tegel(tegel).naam} kan deze generatie niet onderlopen`, speler);
      if (isPTegel(tegel) && !weigerPTegel(tafel, speler, tegel, true)) tafel.eerst({ doe: "pompactie", speler, tegel });
    },
  },
  pompactie: {
    voer(tafel, { speler, tegel }) {
      const { naam, activering } = tafel.tegel(tegel);
      const prijs = activering!.P > 0 ? `Dat kost ${activering!.P} P` : "Dat is gratis";
      return { speler, tekst: `Gebruik je ook de actie van ${naam}? ${prijs}`, opties: [NIET, "gebruiken"] };
    },
    antwoord(tafel, { speler, tegel }, keuze) {
      if (keuze !== NIET) gebruikPTegel(tafel, speler, tegel, true);
    },
  },
  wegleggen: {
    voer: (tafel, { speler, gekozen }) => ({
      speler,
      tekst: "Welke kaarten gaan zonder verval naar de aflegstapel?",
      opties: [KLAAR, ...tafel.staat.lijn.filter((k) => !gekozen.includes(k))],
    }),
    antwoord(tafel, { speler, gekozen }, keuze) {
      const nu = keuze === KLAAR ? gekozen : [...gekozen, keuze as string];
      if (keuze !== KLAAR && nu.length < MAX_WEGLEGGEN) return tafel.eerst({ doe: "wegleggen", speler, gekozen: nu });
      const s = tafel.staat;
      s.lijn = s.lijn.filter((k) => !nu.includes(k));
      s.aflegstapel.push(...nu);
      if (nu.length > 0) tafel.meld("wegleggen", `${tafel.huis(speler)} legt ${nu.map((k) => tafel.kaart(k).naam).join(", ")} af`, speler);
      tafel.vulLijnAan();
    },
  },
  reserveer: {
    voer: (tafel, { speler }) => ({ speler, tekst: "Welke kaart reserveer je?", opties: tafel.staat.lijn }),
    antwoord(tafel, { speler, korting }, keuze) {
      const kaart = keuze as string;
      const familie = tafel.familie(speler);
      familie.reserveringen.push(kaart);
      if (korting !== undefined) familie.reservekorting[kaart] = korting;
      haalVanLijn(tafel, kaart);
      tafel.meld("reservering", `${tafel.huis(speler)} reserveert ${tafel.kaart(kaart).naam}`, speler);
    },
  },
  "gratis-fiche": {
    voer(tafel, { speler, level, fiche }) {
      const fiches = [...tafel.inhoud.techniek.values()]
        .filter((t) => t.soort === "fiche" && t.level === level && (!fiche || t.id === fiche) && t.werking && voorraad(tafel, t) > 0);
      const schepen = eigenSchepen(tafel, speler).filter((x) => !x.fiche);
      if (fiches.length === 0) return tafel.meld("fiche", `Er is geen technologiefiche meer voor ${tafel.huis(speler)}`, speler);
      // Zonder schip gaat het fiche gesloten naar het familiebord (§10).
      const plekken = [...schepen.map((x) => x.id), null];
      return { speler, tekst: "Welk technologiefiche neem je, en waar leg je het?", opties: plekken.flatMap((schip) => fiches.map((t) => ({ schip, fiche: t.id }))) };
    },
    antwoord(tafel, stap, keuze, speler) {
      const { schip, fiche } = keuze as { schip: string | null; fiche: string };
      legFiche(tafel, speler, fiche, schip);
      tafel.meld("fiche", `${tafel.huis(speler)} krijgt gratis: ${tafel.inhoud.techniek.get(fiche)!.tekst}`, speler);
      if (stap.aantal > 1) tafel.eerst({ ...stap, aantal: stap.aantal - 1 });
    },
  },
  "gratis-techniek": {
    voer: (tafel, { speler, soort, level }) => ({
      speler,
      tekst: `Welke ${soort === "upgrade" ? "upgrade" : "enginekaart"} van level ${level} krijg je gratis?`,
      opties: gratisTechniek(tafel, speler, soort, level),
    }),
    antwoord(tafel, { speler }, keuze) {
      tafel.familie(speler).techniek.push(keuze as string);
      tafel.meld("techniek", `${tafel.huis(speler)} krijgt gratis: ${tafel.inhoud.techniek.get(keuze as string)!.tekst}`, speler);
    },
  },
  "leg-personage": {
    voer(tafel, { speler, kaart }) {
      const opties = bordplekken(tafel, kaart);
      if (opties.length > 0) return { speler, tekst: `Waar leg je ${tafel.kaart(kaart).naam}?`, opties };
      tafel.staat.aflegstapel.push(kaart);
      tafel.meld("verval", `Voor ${tafel.kaart(kaart).naam} is geen plek op het bord`);
    },
    antwoord(tafel, { kaart }, keuze) {
      const { generatie, ronde, opBord } = tafel.staat;
      const plek = keuze as string;
      opBord.push({ kaart, plek, blokjes: [], generatie, ronde });
      const waar = tafel.inhoud.tegels.get(plek)?.naam ?? tafel.inhoud.facties.find((f) => f.id === plek)?.naam ?? plek;
      tafel.meld("op-bord", `${tafel.kaart(kaart).naam} ligt nu bij ${waar}`);
    },
  },
  /** Wie Amara wegstuurt, mag haar tegel meteen gebruiken, ook als hij deze biedfase al gebruikt is (§14). */
  tegelgebruik: {
    voer(tafel, { speler, tegel, zonderP, moet }) {
      const opties = tegelzetten(tafel, speler, tegel, zonderP);
      if (opties.length > 0) return { speler, tekst: moet ? `Hoe gebruik je ${tafel.tegel(tegel).naam} opnieuw?` : `Gebruik je ${tafel.tegel(tegel).naam} meteen?`, opties: moet ? opties : [NIET, ...opties] };
    },
    antwoord(tafel, { tegel, zonderP }, keuze) {
      if (keuze !== NIET) gebruikTegel(tafel, tegel, keuze as Tegelgebruik, zonderP);
    },
  },
  /** Getijdencentrale: twee verschillende andere tegels na elkaar (Bijlage A). */
  "andere-tegels": {
    voer(tafel, { speler, gebruikt }) {
      const opties = andereTegels(tafel, speler, gebruikt);
      if (opties.length > 0) return { speler, tekst: `Welke tegel gebruik je als ${gebruikt.length === 0 ? "eerste" : "tweede"}?`, opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler, gebruikt }, keuze) {
      if (keuze === NIET) return;
      const nu = [...gebruikt, keuze as string];
      tafel.eerst(
        { doe: "tegelgebruik", speler, tegel: keuze as string, zonderP: true },
        ...(nu.length < GETIJDENTEGELS ? [{ doe: "andere-tegels", speler, gebruikt: nu } as const] : []),
      );
    },
  },
  /** De Grote Sluis: één vloot naar een vakje naar keuze. Het kost geen gridactie, maar is verder een beweging (Bijlage A). */
  sluisvloot: {
    voer(tafel, { speler }) {
      const opties = vlotenVan(tafel, speler).map((v) => v.id);
      if (opties.length > 0) return { speler, tekst: "Welke vloot verplaats je?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze !== NIET) tafel.eerst({ doe: "sluisdoel", speler, vloot: keuze as string });
    },
  },
  sluisdoel: {
    voer: (tafel, { speler, vloot }) => ({
      speler,
      tekst: "Naar welk vakje gaat je vloot?",
      opties: sluisdoelen(tafel, vlootVan(tafel, vloot)!).map((vak) => ({ vak })),
    }),
    antwoord(tafel, { vloot }, keuze) {
      const zij = vlootVan(tafel, vloot)!;
      zet(tafel, zij, (keuze as { vak: number }).vak, 0, vlootsnelheid(tafel, zij), zij.vak);
    },
  },
  "herstel-of-materialen": {
    voer: (tafel, { speler, aantal }) => ({
      speler,
      tekst: `Herstel je gratis een tegel, of krijg je ${noemMaterialen(aantal)}?`,
      opties: [noemMaterialen(aantal), ...tafel.staat.tegels.filter((t) => !t.actief).map((t) => t.id)],
    }),
    antwoord(tafel, { speler, aantal }, keuze) {
      if (keuze === noemMaterialen(aantal)) return tafel.geef(speler, [{ soort: "materialen", aantal }], "in plaats van een herstel");
      tafel.zetTegel(keuze as string, true);
      tafel.meld("herstel", `${tafel.huis(speler)} herstelt gratis ${tafel.tegel(keuze as string).naam}`, speler);
    },
  },
  /** De Verstekelingen gaan naar links langs de families tot iemand ze opneemt. */
  opvang: {
    voer(tafel, { kaart, wachtend: rij, prijs }) {
      const speler = rij[0];
      if (speler) {
        const opties = tafel.familie(speler).geld >= prijs ? [NEEM_OP, GEEF_DOOR] : [GEEF_DOOR];
        return { speler, tekst: `Neem je ${tafel.kaart(kaart).naam} op voor ${prijs} geld en 1 tijdelijke P?`, opties };
      }
      tafel.staat.aflegstapel.push(kaart);
      tafel.meld("verval", `Niemand neemt ${tafel.kaart(kaart).naam} op; ze vertrekken`);
    },
    antwoord(tafel, { kaart, wachtend: rij, prijs }, keuze, speler) {
      if (keuze === NEEM_OP) return neemOp(tafel, speler, kaart, prijs);
      geefDoor(tafel, { doe: "opvang", kaart, wachtend: rij.slice(1), prijs: prijs - 1 });
    },
  },
  /** De lading van het Handelsraad-lid: houden, of met 4 geld erop naar links doorgeven. De laatste familie houdt haar. */
  lading: {
    voer: (tafel, { wachtend: rij, geld }) => ({
      speler: rij[0]!,
      tekst: `Houd je de lading voor ${LADING.houden} geld (er ligt ${geld} geld op), of leg je er ${LADING.doorgeven} geld op en geef je haar door naar links?`,
      opties: rij.length > 1 && tafel.familie(rij[0]!).geld >= LADING.doorgeven ? [HOUD, GEEF_DOOR] : [HOUD],
    }),
    antwoord(tafel, { kaart, wachtend: rij, geld }, keuze, speler) {
      const { naam } = tafel.kaart(kaart);
      if (keuze === HOUD) {
        tafel.neem(speler, [{ soort: "geld", aantal: LADING.houden }], false, naam);
        if (geld > 0) tafel.geef(speler, [{ soort: "geld", aantal: geld }], naam);
        return neemBezoek(tafel, speler, kaart);
      }
      tafel.familie(speler).geld -= LADING.doorgeven;
      tafel.meld("verval", `${tafel.huis(speler)} legt ${LADING.doorgeven} geld op ${naam} en geeft hem door aan ${tafel.huis(rij[1]!)}`, speler);
      geefDoor(tafel, { doe: "lading", kaart, wachtend: rij.slice(1), geld: geld + LADING.doorgeven });
    },
  },
  "heel-vloot": {
    voer: (tafel, { speler }) => ({
      speler,
      tekst: "Van welke vloot gaat alle schade weg?",
      opties: vlotenVan(tafel, speler).filter((v) => v.schepen.some((x) => x.schade > 0)).map((v) => v.id),
    }),
    antwoord(tafel, { speler }, keuze) {
      for (const schip of vlootVan(tafel, keuze as string)!.schepen) schip.schade = 0;
      tafel.meld("herstel", `Alle schade van een vloot van ${tafel.huis(speler)} is weg`, speler);
    },
  },
  sabotage: {
    voer: (tafel, { speler }) => ({ speler, tekst: `Welk schip krijgt ${SABOTAGE} schade?`, opties: eigenSchepen(tafel, speler).map((x) => x.id) }),
    antwoord(tafel, { speler, kaart }, keuze) {
      const schip = eigenSchepen(tafel, speler).find((x) => x.id === keuze)!;
      schip.schade += SABOTAGE;
      const wat = `schip ${schip.aanval}-${schip.verdediging}`;
      if (schip.schade < schip.verdediging) return tafel.meld("schade", `Een ${wat} van ${tafel.huis(speler)} krijgt ${SABOTAGE} schade`, speler);
      neemSchip(tafel, speler, schip.id);
      tafel.meld("gesneuveld", `${tafel.huis(speler)} verliest een ${wat} aan ${tafel.kaart(kaart).naam}`, speler);
    },
  },
  /** Kolonel Reyk: soldij betalen of een schip kwijtraken; wie geen van beide kan, geeft het geld dat hij heeft (§14). */
  soldij: {
    voer(tafel, { speler, kaart }) {
      const schepen = eigenSchepen(tafel, speler).map((x) => x.id);
      const betaalt = tafel.familie(speler).geld >= SOLDIJ;
      if (!betaalt && schepen.length === 0) return tafel.neem(speler, [{ soort: "geld", aantal: SOLDIJ }], false, tafel.kaart(kaart).naam);
      return { speler, tekst: `Betaal je ${SOLDIJ} geld soldij, of welk schip verlies je?`, opties: [...(betaalt ? [`${SOLDIJ} geld`] : []), ...schepen] };
    },
    antwoord(tafel, { speler, kaart }, keuze) {
      if (keuze === `${SOLDIJ} geld`) return tafel.neem(speler, [{ soort: "geld", aantal: SOLDIJ }], false, tafel.kaart(kaart).naam);
      const { aanval, verdediging } = neemSchip(tafel, speler, keuze as string);
      tafel.meld("gesneuveld", `${tafel.huis(speler)} verliest een schip ${aanval}-${verdediging} aan ${tafel.kaart(kaart).naam}`, speler);
    },
  },
  "leg-laag": {
    voer(tafel, { speler }) {
      const opties = ([2, 3] as const).filter((laag) => tafel.staat.laagdecks[laag].length > 0).map((laag) => ({ laag }));
      if (opties.length > 0) return { speler, tekst: "Van welk laagdeck leg je de bovenste kaart neer?", opties };
    },
    antwoord: (tafel, { speler }, keuze) => legBovenste(tafel, speler, (keuze as { laag: 2 | 3 }).laag),
  },
  /** Onderhandelingsmandaat: de factie wordt gekozen aan het einde van de biedfase (README, vraag 21). */
  mandaat: {
    voer(tafel, { speler }) {
      const opties = [...new Set(tafel.familie(speler).biedingen.map((b) => b.factie))];
      if (som(tafel, speler, "mandaat") === 0 || opties.length === 0) return;
      return { speler, tekst: "Bij welke factie tel je +1 invloed bij een gelijke stand?", opties, geheim: true };
    },
    antwoord(tafel, { speler }, keuze) {
      tafel.familie(speler).mandaat = keuze as string;
    },
  },
  boete: {
    voer(tafel, { speler, kaart, opties }) {
      const familie = tafel.familie(speler);
      const mag = opties.filter(({ baat }) => familie[baat.soort] >= baat.aantal);
      if (mag.length > 0) return { speler, tekst: "Wat geef je?", opties: mag.map(noemBoete) };
      // Kan de familie geen van beide betalen, dan geeft zij het geld dat zij heeft (§14).
      const inGeld = opties.find(({ baat }) => baat.soort === "geld")!;
      tafel.neem(speler, [inGeld.baat], inGeld.naarPot, tafel.kaart(kaart).naam);
    },
    antwoord(tafel, { speler, kaart, opties }, keuze) {
      const { baat, naarPot } = opties.find((o) => noemBoete(o) === keuze)!;
      tafel.neem(speler, [baat], naarPot, tafel.kaart(kaart).naam);
    },
  },
  /** Pas na stap 8 staat vast of iemand de grens haalde; dan volgt de eindtelling in plaats van stap 9 (§2, §5). */
  "generatie-einde": {
    voer(tafel) {
      const s = tafel.staat;
      if (isLaatsteGeneratie(s)) return eindig(tafel, false);
      tafel.eerst(...s.beurtvolgorde.flatMap((speler): Stap[] => [{ doe: "terugkeer", speler }, { doe: "incentive-weg", speler }]), { doe: "kaarten-op" }, { doe: "reset" });
    },
  },
};

const vind = (stap: Stap) => AFHANDELING[stap.doe] as Afhandeling<Stap>;

/** Voert stappen uit tot een speler iets moet kiezen, een beurt heeft, of het spel klaar is. */
export function gaVerder(tafel: Tafel): void {
  const s = tafel.staat;
  while (!s.vraag) {
    const stap = s.stappen[0];
    // Tijdens een beurt lopen alleen stappen door die bij een zet in die beurt horen.
    if (!stap || (s.beurt && (stap.doe === "beurt" || stap.doe === "tijdlijn"))) return;
    s.stappen.shift();
    const vraag = vind(stap).voer(tafel, stap);
    if (!vraag) continue;
    if (vraag.opties.length === 1 && !vraag.incentive && !vraag.reis) vind(stap).antwoord!(tafel, stap, vraag.opties[0]!, vraag.speler);
    else {
      s.stappen.unshift(stap);
      s.vraag = { soort: stap.doe, ...vraag };
    }
  }
}

export function beantwoordVraag(tafel: Tafel, keuze: Keuze): void {
  const { speler } = tafel.staat.vraag!;
  const stap = tafel.staat.stappen.shift()!;
  tafel.staat.vraag = null;
  vind(stap).antwoord!(tafel, stap, keuze, speler);
}
