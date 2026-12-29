import { laagVan } from "./grid.ts";
import { geldkeuzes, inkoopbaar, kaartmoment, koopInvloed } from "./invloedskaarten.ts";
import type { Afhandeling, StapVan, Stem, Variant } from "./staat.ts";
import { BORD, GENERATIES, type Tafel } from "./tafel.ts";
import { som } from "./techniek.ts";
import { WETTEN, wetkaart, type Variantnaam } from "./wetkaarten.ts";

const RAAD = "FA-kolonistenraad";
const AANTAL = 5;
const NIET = "niet";
const LEGITIMITEIT = 3;
const VP = { voor: 2, grootste: 1, raad: 2 };
const VARIANTEN = [0, 1, 2] as const;

/** Vijf willekeurige wetten, op volgorde; de bovenste komt eerst in stemming (§19.1). */
export function legAgenda(tafel: Tafel): void {
  tafel.staat.wetten = { agenda: tafel.schud(WETTEN.map((w) => w.id)).slice(0, AANTAL), aangenomen: [] };
}

/** Is deze variant aangenomen, en is haar generatie al begonnen? */
export const geldt = (tafel: Tafel, naam: Variantnaam): boolean =>
  tafel.staat.wetten.aangenomen.some(({ wet, variant, vanaf }) => vanaf <= tafel.staat.generatie && wetkaart(wet).varianten[variant].naam === naam);

/** Een betaling uit een wet: wie te weinig heeft, betaalt wat hij heeft (§19.1). `aan` is de pot of een familie. */
export function betaalWet(tafel: Tafel, speler: string, bedrag: number, aan: string, naam: Variantnaam): void {
  const echt = Math.min(tafel.familie(speler).geld, bedrag);
  if (echt === 0) return;
  tafel.familie(speler).geld -= echt;
  if (aan === "pot") tafel.staat.pot += echt;
  else tafel.familie(aan).geld += echt;
  tafel.meld("wet", `${naam}: ${tafel.huis(speler)} betaalt ${echt} geld aan ${aan === "pot" ? "de pot" : tafel.huis(aan)}`, speler);
}

function krijg(tafel: Tafel, speler: string, soort: "geld" | "invloed", aantal: number, naam: Variantnaam): void {
  tafel.geef(speler, [{ soort, aantal }], naam);
}

/** De enige familie met de hoogste (of laagste) stand op een spoor, of null bij een gelijke stand. */
function alleen(tafel: Tafel, spoor: "G" | "T", richting: 1 | -1): string | null {
  const stand = (id: string) => richting * tafel.familie(id).sporen[spoor];
  const [eerste, tweede] = [...tafel.staat.beurtvolgorde].sort((a, b) => stand(b) - stand(a));
  return stand(eerste!) > stand(tweede!) ? eerste! : null;
}

/** Wet 1, bij het inkomen. */
export function wetBijInkomen(tafel: Tafel, inkomen: Record<string, number>): void {
  if (geldt(tafel, "Koloniale reservebijdrage")) {
    for (const id of tafel.staat.beurtvolgorde) betaalWet(tafel, id, Math.min(1, inkomen[id]!), "pot", "Koloniale reservebijdrage");
  }
  if (!geldt(tafel, "Progressieve herverdeling")) return;
  const [rijk, arm] = [alleen(tafel, "G", 1), alleen(tafel, "G", -1)];
  if (rijk && arm) betaalWet(tafel, rijk, 2, arm, "Progressieve herverdeling");
}

/** Wet 5 links: vlak voor het onderhoud, zodat de pot het geld al heeft. */
export function wetVoorOnderhoud(tafel: Tafel): void {
  if (!geldt(tafel, "Universele burgerdienst")) return;
  for (const id of tafel.staat.beurtvolgorde) if (!tafel.familie(id).publiekeWerken) betaalWet(tafel, id, 2, "pot", "Universele burgerdienst");
}

/** Wat wetten bij het onderhoud optellen of eraf halen. */
export const onderhoudDoorWetten = (tafel: Tafel): number =>
  (geldt(tafel, "Deregulering van de bouw") ? 2 : 0) +
  (geldt(tafel, "Gemilitariseerde grens") ? tafel.staat.vloten.filter((v) => v.eigenaar).length : 0) -
  (geldt(tafel, "Immigratiestop") ? 1 : 0);

/** Zelf bouwen (wet 2). */
export const tegelprijs = (tafel: Tafel, id: string): number =>
  Math.max(0, tafel.tegel(id).aanschafGeld - (geldt(tafel, "Deregulering van de bouw") ? 1 : 0));

/** Wet 2 en 10: nadat een familie een tegel activeerde en daar iets voor betaalde. */
export function wetNaActivering(tafel: Tafel, speler: string, tegel: string): void {
  const { level } = tafel.tegel(tegel);
  if (level >= 2 && geldt(tafel, "Publieke exploitatie")) betaalWet(tafel, speler, 1, "pot", "Publieke exploitatie");
  if (level >= 3 && geldt(tafel, "Gebruikersbijdrage")) betaalWet(tafel, speler, 1, "pot", "Gebruikersbijdrage");
  const koper = tafel.staat.tegels.find((t) => t.id === tegel)?.koper;
  if (koper && koper !== speler && geldt(tafel, "Beschermde concessies")) betaalWet(tafel, speler, 1, koper, "Beschermde concessies");
}

/** Wet 3 en 11: na de opbrengst van een claim in de Dokring of een inname. */
export function wetNaClaim(tafel: Tafel, speler: string, vak: number): void {
  const familie = tafel.familie(speler);
  familie.claims += 1;
  if (geldt(tafel, "Volledige robotisering")) krijg(tafel, speler, "geld", 1, "Volledige robotisering");
  if (geldt(tafel, "Gereguleerde automatisering") && familie.claims === 1) {
    krijg(tafel, speler, "geld", 1, "Gereguleerde automatisering");
    tafel.staat.pot += 1;
  }
  if (laagVan(vak) > 1) {
    if (geldt(tafel, "Gemeenschappelijk erfgoed")) betaalWet(tafel, speler, 1, "pot", "Gemeenschappelijk erfgoed");
    if (geldt(tafel, "Eerste claimdoctrine")) {
      tafel.staat.pot -= 1;
      krijg(tafel, speler, "geld", 1, "Eerste claimdoctrine");
    }
  }
  if (familie.claims > 1 && geldt(tafel, "Exploratievergunningen")) betaalWet(tafel, speler, 1, "pot", "Exploratievergunningen");
}

/** Wet 4 links: je T telt 1 hoger voor de voorwaarde. */
export const technischeT = (tafel: Tafel): number => (geldt(tafel, "Open protocollen") ? 1 : 0);

/** Wet 4: de prijs van een upgrade, technologiefiche of enginekaart. */
export function techniekprijs(tafel: Tafel, speler: string, prijs: number, drempel: number): number {
  if (geldt(tafel, "Open protocollen")) return prijs + 1;
  return prijs - (geldt(tafel, "Publieke certificering") && tafel.familie(speler).sporen.T > drempel ? 1 : 0);
}

export function wetNaTechniek(tafel: Tafel, speler: string): void {
  const uitvinder = geldt(tafel, "Patentrechten") ? alleen(tafel, "T", 1) : null;
  if (uitvinder && uitvinder !== speler) betaalWet(tafel, speler, 1, uitvinder, "Patentrechten");
}

/** Wet 5 midden en rechts: één keer per generatie tijdelijke P. */
export function arbeid(tafel: Tafel): { hoofdactie: boolean; geld: number; invloed: number } | null {
  if (geldt(tafel, "Vrijwillige arbeidsreserve")) return { hoofdactie: true, geld: 0, invloed: 1 };
  return geldt(tafel, "Vrije arbeidsmarkt") ? { hoofdactie: false, geld: 4, invloed: 1 } : null;
}

/** Wet 6. TESTAANNAME: een piratenschip is ook een vloot (README, vraag 49). */
export const aanvalDoorWet = (tafel: Tafel, aanvaller: boolean): number =>
  (geldt(tafel, "Gemilitariseerde grens") ? 1 : 0) - (aanvaller && geldt(tafel, "Demilitarisering") ? 1 : 0);

/** Wet 7. */
export const missietoeslag = (tafel: Tafel): number => (geldt(tafel, "Vrijwillig initiatief") ? 1 : 0);
export function wetNaBijdrage(tafel: Tafel, speler: string, kant: "links" | "rechts"): void {
  if (kant === "links" && geldt(tafel, "Gedeelde verantwoordelijkheid")) krijg(tafel, speler, "geld", 1, "Gedeelde verantwoordelijkheid");
  if (kant === "rechts" && geldt(tafel, "Vrijwillig initiatief")) krijg(tafel, speler, "geld", 2, "Vrijwillig initiatief");
}
export function wetBijMissie(tafel: Tafel): void {
  if (!geldt(tafel, "Collectieve plicht")) return;
  for (const id of tafel.staat.beurtvolgorde) {
    if (!tafel.staat.missie.links.includes(id) && tafel.familie(id).versnellers === 0) betaalWet(tafel, id, 2, "pot", "Collectieve plicht");
  }
}

/** Wet 9: wat een Kolonist meer of minder kost; de pot betaalt mee zolang zij kan. */
export function kolonistprijs(tafel: Tafel, prijs: number): { prijs: number; uitPot: number } {
  const uitPot = geldt(tafel, "Open vestigingsbeleid") ? Math.min(2, prijs, tafel.staat.pot) : 0;
  const quotum = geldt(tafel, "Gereguleerde toelating") ? (tafel.staat.kolonisten === 0 ? -2 : 2) : 0;
  return { prijs: Math.max(0, prijs - uitPot + quotum + (geldt(tafel, "Immigratiestop") ? 2 : 0)), uitPot };
}

/** Wet 10 links. */
export const potkorting = (tafel: Tafel): number => (geldt(tafel, "Gemeenschappelijke productie") ? 2 : 0);

/** Aan het begin van een generatie treedt de laatst aangenomen wet in werking. */
export function treedInWerking(tafel: Tafel): void {
  const s = tafel.staat;
  const nieuw = s.wetten.aangenomen.find((w) => w.vanaf === s.generatie);
  if (!nieuw) return;
  const { naam, tekst } = wetkaart(nieuw.wet).varianten[nieuw.variant];
  tafel.meld("wet", `Vanaf nu geldt ${naam}: ${tekst}`);
  if (naam !== "Volledige robotisering") return;
  for (const laag of ["2", "3"] as const) {
    const erbij = s.hemelWeg.filter((id) => tafel.inhoud.hemellichamen.get(id)!.wet && String(tafel.inhoud.hemellichamen.get(id)!.laag) === laag);
    s.laagdecks[laag] = tafel.schud([...s.laagdecks[laag], ...erbij]);
    s.hemelWeg = s.hemelWeg.filter((id) => !erbij.includes(id));
  }
}

const raadwinnaar = (tafel: Tafel): string | null => tafel.staat.rangorde[RAAD]?.[0] ?? null;

/** De stemkracht die een familie op haar eigen variant legt (§19.1). */
function kracht(tafel: Tafel, speler: string, { invloed, metGeld, legitimiteit, bord }: Stem): number {
  const { sporen, stembonus } = tafel.familie(speler);
  return sporen.I + invloed + metGeld + LEGITIMITEIT * legitimiteit + (bord ? 1 : 0) + stembonus + (raadwinnaar(tafel) === speler ? 1 : 0);
}

const reeks = (n: number) => [...Array(n + 1).keys()];

function geefVp(tafel: Tafel, speler: string, vp: number, waarvoor: string): void {
  tafel.familie(speler).vp += vp;
  tafel.familie(speler).vpPolitiek += vp;
  tafel.meld("vp", `${tafel.huis(speler)} krijgt ${vp} VP ${waarvoor}`, speler);
}

type Wetstap = "wet-bovenaan" | "wetten" | "stem" | "stemmen-open" | "vetorecht" | "stemuitslag" | "bestuurswet" | "dividend" | "agendazetter";

export const WETSTAPPEN: { [D in Wetstap]: Afhandeling<StapVan<D>> } = {
  /** De winnaar van de Kolonistenraad mag één wet bovenaan leggen (§7, §19.1). */
  "wet-bovenaan": {
    voer(tafel) {
      const [speler, { agenda }] = [raadwinnaar(tafel), tafel.staat.wetten];
      if (speler && agenda.length > 1) return { speler, tekst: "Over welke wet stemt iedereen deze generatie?", opties: agenda };
    },
    antwoord(tafel, _, keuze, speler) {
      const { wetten } = tafel.staat;
      if (keuze === wetten.agenda[0]) return;
      wetten.agenda = [keuze as string, ...wetten.agenda.filter((id) => id !== keuze)];
      tafel.meld("wet", `${tafel.huis(speler)} legt ${wetkaart(keuze as string).naam} bovenaan`, speler);
    },
  },
  wetten: {
    voer(tafel) {
      const { wetten, beurtvolgorde, families } = tafel.staat;
      for (const familie of Object.values(families)) familie.acties = familie.acties.filter((a) => a !== "europa-verenigd");
      if (wetten.agenda.length > 0) tafel.eerst({ doe: "stem", wachtend: beurtvolgorde, stemmen: {}, nu: {} });
    },
  },
  /** Iedereen kiest gesloten; op één scherm gaat dat na elkaar. Wat je niet hebt, wordt niet gevraagd. */
  stem: {
    voer(tafel, { wachtend, stemmen, nu }) {
      const speler = wachtend[0];
      if (!speler) return tafel.eerst({ doe: "stemmen-open", stemmen });
      const wet = wetkaart(tafel.staat.wetten.agenda[0]!);
      const { invloed, legitimiteit } = tafel.familie(speler);
      const verder = (deel: Partial<Stem>) => tafel.eerst({ doe: "stem", wachtend, stemmen, nu: { ...nu, ...deel } });
      const geheim = true;
      if (nu.variant === undefined) return { speler, tekst: `${wet.naam}: op welke variant stem je?`, opties: VARIANTEN.map((variant) => ({ variant })), geheim };
      if (nu.invloed === undefined) {
        if (invloed === 0) return verder({ invloed: 0 });
        return { speler, tekst: "Hoeveel losse invloed leg je bij je stem? Je bent die altijd kwijt", opties: reeks(invloed).map((n) => ({ invloed: n })), geheim };
      }
      if (nu.metGeld === undefined) {
        const n = inkoopbaar(tafel, speler);
        if (n === 0) return verder({ metGeld: 0 });
        return { speler, tekst: "Hoeveel invloed leg je er met de Corporatie bij, voor 3 geld per stuk?", opties: geldkeuzes(n), geheim };
      }
      if (nu.legitimiteit === undefined) {
        if (legitimiteit === 0) return verder({ legitimiteit: 0 });
        return { speler, tekst: "Hoeveel legitimiteit leg je erbij? Elk token telt als 3, en je bent ze kwijt", opties: reeks(legitimiteit).map((n) => ({ legitimiteit: n })), geheim };
      }
      if (nu.bord === undefined) {
        const kan = tafel.bordOver(speler, "stemkracht");
        if (!kan) return verder({ bord: false });
        return { speler, tekst: "Gebruik je het effect van je familiebord voor 1 extra stemkracht? Dat kan één keer per spel", opties: [NIET, BORD], geheim };
      }
      tafel.eerst({ doe: "stem", wachtend: wachtend.slice(1), stemmen: { ...stemmen, [speler]: nu as Stem }, nu: {} });
    },
    antwoord(tafel, stap, keuze) {
      const deel = typeof keuze === "string" ? { bord: keuze === BORD } : (keuze as Partial<Stem>);
      tafel.eerst({ ...stap, nu: { ...stap.nu, ...deel } });
    },
  },
  "stemmen-open": {
    voer(tafel, { stemmen }) {
      const wet = wetkaart(tafel.staat.wetten.agenda[0]!);
      const { beurtvolgorde } = tafel.staat;
      for (const speler of beurtvolgorde) {
        const stem = stemmen[speler]!;
        const familie = tafel.familie(speler);
        familie.invloed -= stem.invloed;
        koopInvloed(tafel, speler, stem.metGeld);
        familie.legitimiteit -= stem.legitimiteit;
        if (stem.bord) familie.gebruikt.push(BORD);
        tafel.meld("stem", `${tafel.huis(speler)} stemt met ${kracht(tafel, speler, stem)} stemkracht op ${wet.varianten[stem.variant].naam}`, speler);
      }
      tafel.eerst(kaartmoment("stemmen", beurtvolgorde), { doe: "vetorecht", wachtend: beurtvolgorde, stemmen, minder: [0, 0, 0] });
    },
  },
  /** Juridisch Vetorecht van het Hooggerechtshof werkt na het onthullen (Bijlage A). */
  vetorecht: {
    voer(tafel, { wachtend, stemmen, minder }) {
      const speler = wachtend[0];
      if (!speler) return tafel.eerst({ doe: "stemuitslag", stemmen, minder });
      const sterkte = som(tafel, speler, "vetorecht");
      if (sterkte === 0) return tafel.eerst({ doe: "vetorecht", wachtend: wachtend.slice(1), stemmen, minder });
      return { speler, tekst: `Welke variant telt ${sterkte} stemkracht minder?`, opties: [NIET, ...VARIANTEN.map((variant) => ({ variant }))] };
    },
    antwoord(tafel, { wachtend, stemmen, minder }, keuze, speler) {
      const nu = [...minder];
      if (keuze !== NIET) {
        const { variant } = keuze as { variant: Variant };
        const sterkte = som(tafel, speler, "vetorecht");
        nu[variant]! += sterkte;
        const { naam } = wetkaart(tafel.staat.wetten.agenda[0]!).varianten[variant];
        tafel.meld("wet", `Met Juridisch Vetorecht van ${tafel.huis(speler)} telt ${naam} ${sterkte} stemkracht minder`, speler);
      }
      tafel.eerst({ doe: "vetorecht", wachtend: wachtend.slice(1), stemmen, minder: nu });
    },
  },
  stemuitslag: {
    voer(tafel, { stemmen, minder }) {
      const wet = wetkaart(tafel.staat.wetten.agenda[0]!);
      const { beurtvolgorde } = tafel.staat;
      // TESTAANNAME: een variant zonder stemmen kan door haar stembonus winnen (README, vraag 50).
      const totaal = VARIANTEN.map((variant) =>
        beurtvolgorde.filter((id) => stemmen[id]!.variant === variant).reduce((n, id) => n + kracht(tafel, id, stemmen[id]!), wet.varianten[variant].stembonus - minder[variant]!),
      );
      tafel.meld("wet", `Stemkracht met de bonus op de kaart: ${VARIANTEN.map((v) => `${wet.varianten[v].naam} ${totaal[v]}`).join(", ")}`);
      const opties = VARIANTEN.filter((v) => totaal[v] === Math.max(...totaal)).map((variant) => ({ variant }));
      const hoogsteI = [...beurtvolgorde].sort((a, b) => tafel.familie(b).sporen.I - tafel.familie(a).sporen.I)[0]!;
      return { speler: raadwinnaar(tafel) ?? hoogsteI, tekst: "Gelijke stand. Welke variant wordt aangenomen?", opties };
    },
    antwoord(tafel, { stemmen }, keuze) {
      const s = tafel.staat;
      const { variant } = keuze as { variant: Variant };
      const wet = s.wetten.agenda.shift()!;
      const { naam } = wetkaart(wet).varianten[variant];
      const laatste = s.generatie === GENERATIES;
      tafel.meld("wet", `${naam} is aangenomen${laatste ? "; in de laatste generatie telt dat alleen voor de VP" : " en geldt vanaf de volgende generatie"}`);
      if (!laatste) s.wetten.aangenomen.push({ wet, variant, vanaf: s.generatie + 1 });
      const voor = s.beurtvolgorde.filter((id) => stemmen[id]!.variant === variant);
      for (const id of voor) geefVp(tafel, id, VP.voor, `voor een stem op ${naam}`);
      const hoogste = Math.max(...voor.map((id) => kracht(tafel, id, stemmen[id]!)));
      const grootste = voor.filter((id) => kracht(tafel, id, stemmen[id]!) === hoogste);
      if (grootste.length === 1) geefVp(tafel, grootste[0]!, VP.grootste, "voor de grootste steun");
      const raad = raadwinnaar(tafel);
      if (raad) geefVp(tafel, raad, VP.raad, "als winnaar van de Kolonistenraad");
    },
  },
  /** Wet 8, per factie en na de beloningen. */
  bestuurswet: {
    voer(tafel, { factie }) {
      const [eerste, tweede] = tafel.staat.rangorde[factie]!;
      if (eerste && geldt(tafel, "Mandaat van de winnaar")) krijg(tafel, eerste, "invloed", 1, "Mandaat van de winnaar");
      if (tweede && geldt(tafel, "Consultatierecht")) krijg(tafel, tweede, "invloed", 1, "Consultatierecht");
      if (!eerste || !tweede || !geldt(tafel, "Coalitiebestuur") || tafel.familie(eerste).invloed === 0) return;
      tafel.neem(eerste, [{ soort: "invloed", aantal: 1 }], false, "Coalitiebestuur");
      krijg(tafel, tweede, "invloed", 1, "Coalitiebestuur");
    },
  },
  /** Wet 1 rechts, na het onderhoud en het Noodprotocol. */
  dividend: {
    voer(tafel) {
      const s = tafel.staat;
      if (!geldt(tafel, "Burgerdividend") || s.pot < s.beurtvolgorde.length) return;
      s.pot -= s.beurtvolgorde.length;
      for (const id of s.beurtvolgorde) krijg(tafel, id, "geld", 1, "Burgerdividend");
    },
  },
  /** De Volksraadpleging (Bijlage B). */
  agendazetter: {
    voer(tafel, { speler }) {
      tafel.familie(speler).stembonus += 1;
      tafel.geef(speler, [{ soort: "token", spoor: "I", aantal: 1 }], "Agendazetter");
    },
  },
};

