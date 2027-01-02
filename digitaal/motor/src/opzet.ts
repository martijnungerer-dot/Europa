import { tegelplekken } from "./aanschaf.ts";
import { DOKRING, leegVak, VAKKEN } from "./grid.ts";
import { isWerkplaats, type Hemellichaam, type Inhoud } from "./inhoud.ts";
import type { Familie, Staat, Stap } from "./staat.ts";
import { Regelfout, Tafel } from "./tafel.ts";
import { legWetten } from "./wetten.ts";
import { Toeval } from "./toeval.ts";

export interface Spelopties {
  zaad: string;
  families: string[];
}

const ANKERS = ["IN-engineering-bay-l1", "IN-pompstation-l1", "IN-scheepswerf-l1"];

/** Hoeveel kaarten elke generatie uit Fase I, II en III op de tijdlijn komen (§14). */
const TIJDLIJN = [
  [5, 0, 0],
  [3, 2, 0],
  [1, 3, 1],
  [0, 3, 2],
  [0, 1, 4],
  [0, 1, 4],
];
/** Hetzelfde als er een wet op de tijdlijn ligt: die neemt de plaats van één eventkaart in (§14). Generatie 1 heeft geen wet. */
const TIJDLIJN_MET_WET = [
  TIJDLIJN[0]!,
  [2, 2, 0],
  [0, 3, 1],
  [0, 2, 2],
  [0, 0, 4],
  [0, 0, 4],
];
/** Hieruit kiest elke familie er 2 (§14). */
const STARTKAARTEN = 4;
const FASEN = ["Fase I", "Fase II", "Fase III"];

export function nieuweFamilie(id: string): Familie {
  return {
    id,
    sporen: { G: 0, T: 1, D: 1, I: 0 },
    geld: 18,
    materialen: 2,
    invloed: 0,
    legitimiteit: 0,
    invloedskaarten: [],
    vasteP: 2,
    P: 2,
    vp: 0,
    vpPolitiek: 0,
    biedingen: [],
    kaarten: [],
    getapt: [],
    bezoek: [],
    acties: [],
    abilities: [],
    bijdrage: 0,
    ruilacties: 0,
    latereP: 0,
    werf: [],
    fiches: [],
    verkenning: [],
    gebruikt: [],
    bonussen: [],
    straks: [],
    extraAanschaf: 0,
    versnellers: 0,
    claims: 0,
    publiekeWerken: false,
    arbeid: false,
    veto: false,
    techniek: [],
    subacties: 0,
    reserveringen: [],
    reservekorting: {},
    tegelkorting: 0,
    mandaat: null,
    bodbonus: null,
    afgeluisterd: null,
    ingezien: [],
    onderonsje: false,
    gelijkstand: null,
    hemelvondst: false,
    speculatie: 0,
    ultiem: false,
  };
}

/** Vult de tijdlijn; een leeg fasedeck wordt vervangen door het hogere, anders het lagere deck (§14). Een wet wordt met de eventkaarten geschud. */
export function maakTijdlijn(tafel: Tafel, wet?: Staat["tijdlijn"][number]): void {
  const s = tafel.staat;
  const getrokken: string[] = [];
  (wet ? TIJDLIJN_MET_WET : TIJDLIJN)[s.generatie - 1]!.forEach((aantal, fase) => {
    const volgorde = [fase, ...[...FASEN.keys()].filter((f) => f > fase), ...[...FASEN.keys()].filter((f) => f < fase).reverse()];
    for (let i = 0; i < aantal; i++) {
      const deck = volgorde.map((f) => s.eventdecks[FASEN[f]!]!).find((d) => d.length > 0);
      if (!deck) throw new Error("De eventkaarten zijn op");
      getrokken.push(deck.shift()!);
    }
  });
  s.tijdlijn = tafel.schud([...getrokken.map((kaart) => ({ kaart, plaatser: null })), ...(wet ? [wet] : [])]);
  tafel.onthuld = true;
}

/** Een extra event komt uit het hoogste fasedeck van deze generatie, anders het eerstvolgende lagere (§14). */
export function trekExtraEvent(tafel: Tafel): void {
  const s = tafel.staat;
  const hoogste = TIJDLIJN[s.generatie - 1]!.findLastIndex((aantal) => aantal > 0);
  const deck = FASEN.slice(0, hoogste + 1).reverse().map((fase) => s.eventdecks[fase]!).find((d) => d.length > 0);
  if (!deck) return;
  const kaart = deck.shift()!;
  s.tijdlijn.splice(1, 0, { kaart, plaatser: null });
  tafel.meld("event", `${tafel.inhoud.events.get(kaart)!.naam} komt op de tijdlijn`);
}

export function onthulMissie(tafel: Tafel): void {
  const id = tafel.staat.missiestapel.shift();
  if (!id) throw new Error("De missiekaarten zijn op");
  tafel.staat.missie = { id, links: [], barometer: 0 };
  tafel.meld("missie", `Nieuwe missie: ${tafel.inhoud.missies.find((m) => m.id === id)!.naam}`);
  tafel.onthuld = true;
}

/** Wie de minste invloed heeft (I-spoor plus inzet) kiest als eerste; bij gelijke stand kiest eerst het hoogste I-spoor later, dan de hoogste positie (§5). */
export function beurtvolgordeStap(staat: Staat, inzet: Record<string, number>): Stap {
  const wachtend = staat.beurtvolgorde
    .map((id, plek) => ({ id, plek, spoor: staat.families[id]!.sporen.I, invloed: staat.families[id]!.sporen.I + (inzet[id] ?? 0) }))
    .sort((a, b) => a.invloed - b.invloed || a.spoor - b.spoor || b.plek - a.plek)
    .map((f) => f.id);
  return { doe: "beurtvolgorde", wachtend, plekken: wachtend.map(() => null) };
}

export function zetOp(inhoud: Inhoud, opties: Spelopties): Tafel {
  const { families, zaad } = opties;
  if (new Set(families).size !== families.length) throw new Regelfout("Kies verschillende families");
  if (families.length < 3 || families.length > 5) throw new Regelfout("Een spel is voor 3 tot en met 5 families");
  for (const id of families) if (!inhoud.families.some((f) => f.id === id)) throw new Regelfout(`Onbekende familie: ${id}`);

  const staat: Staat = {
    zaad,
    toeval: Toeval.begin(zaad),
    generatie: 1,
    ronde: 0,
    fase: "voorbereiding",
    beurtvolgorde: [],
    beurt: null,
    vraag: null,
    stappen: [],
    families: Object.fromEntries(families.map((id) => [id, nieuweFamilie(id)])),
    pot: 0,
    potMaterialen: 0,
    onderhoudsverlaging: 0,
    populatieGratis: false,
    snelheid: 0,
    wetten: { stapel: [], stemming: null, aangenomen: [], herstemmingen: [], herstemd: [] },
    kolonisten: 0,
    zonnevlam: null,
    noodtoestand: false,
    tijdlijn: [],
    eventdecks: {},
    lijn: [],
    ontwikkelstapel: [],
    aflegstapel: [],
    uitSpel: [],
    invloedstapel: [],
    invloedsafleg: [],
    missie: { id: "", links: [], barometer: 0 },
    missiestapel: [],
    tegels: ANKERS.map((id) => ({ id, actief: true })),
    aanbod: [],
    generatieschip: [],
    beschermd: [],
    bezet: {},
    opBord: [],
    werkplaatsen: [],
    brownout: [],
    tol: null,
    exclusief: null,
    markt: null,
    verkocht: {},
    incentives: [],
    biedingenOpen: false,
    rangorde: {},
    gildevolgorde: [],
    uitslag: null,
    grid: Array.from({ length: VAKKEN }, () => leegVak()),
    laagdecks: { "2": [], "3": [] },
    hemelWeg: [],
    vloten: [],
    gevecht: null,
    teller: 1,
  };
  const tafel = new Tafel(staat, inhoud);

  staat.ontwikkelstapel = tafel.schud([...inhoud.ontwikkelingskaarten.keys()]);
  tafel.vulLijnAan();
  for (const deck of [...FASEN, "Corporatie"]) {
    staat.eventdecks[deck] = tafel.schud([...inhoud.events.values()].filter((e) => e.deck === deck).map((e) => e.id));
  }
  maakTijdlijn(tafel);
  staat.missiestapel = tafel.schud(inhoud.missies.map((m) => m.id));
  onthulMissie(tafel);

  const deck = (laag: Hemellichaam["laag"]) =>
    tafel.schud([...inhoud.hemellichamen.values()].filter((h) => h.laag === laag && !h.wet).map((h) => h.id));
  const dokring = deck(1);
  for (const vak of DOKRING) staat.grid[vak] = leegVak(dokring.shift()!);
  // De kaarten Uitgeputte sector liggen apart tot een wet ze in de decks schudt (§19).
  staat.hemelWeg = [...dokring, ...[...inhoud.hemellichamen.values()].filter((h) => h.wet).map((h) => h.id)];
  staat.laagdecks = { "2": deck(2), "3": deck(3) };

  const n = families.length;
  tegelplekken(n).forEach((aantal, i) => {
    const plekken = i === 0 ? aantal - ANKERS.length : aantal;
    const ids = [...inhoud.tegels.values()].filter((t) => t.level === i + 1 && !ANKERS.includes(t.id) && !isWerkplaats(t.id)).map((t) => t.id);
    staat.aanbod.push(...tafel.schud(ids).slice(0, plekken));
  });

  // Een eigen worp, zodat de rest van de opzet niet van het aantal invloedskaarten afhangt.
  staat.invloedstapel = new Toeval(Toeval.begin(`${zaad}-invloed`)).schud([...inhoud.invloedskaarten.values()].flatMap(({ id, aantal }) => Array<string>(aantal).fill(id)));
  const startkaarten = Object.fromEntries(families.map((id) => [id, staat.invloedstapel.splice(0, STARTKAARTEN)]));
  for (const id of families) {
    const bord = inhoud.families.find((f) => f.id === id)!;
    if (bord.startbonus) tafel.geef(id, bord.startbonus, "startbonus");
    else tafel.meldOpen(bord.naam, bord.starttekst, id);
  }
  // In generatie 1 is de vorige volgorde, die gelijke standen beslist, blind getrokken (§5).
  staat.beurtvolgorde = tafel.schud(families);
  legWetten(tafel);
  staat.stappen.push({ doe: "startkaarten", wachtend: staat.beurtvolgorde, kaarten: startkaarten, terug: [] }, { doe: "vuist", wachtend: staat.beurtvolgorde, inzet: {}, metGeld: {} });
  return tafel;
}
