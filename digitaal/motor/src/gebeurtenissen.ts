import { SCHEEPSPRIJS } from "./biedfase.ts";
import { metReis, reisDoor, reiskeuzes, ruimOp, verdelingen, vlootsnelheid } from "./deepspace.ts";
import { DOKRING, laagVan, maakSchip, maakVloot, MAX_SCHEPEN, noem, vlootlimiet, vlootVan, vlotenVan } from "./grid.ts";
import type { Boete, Spoor } from "./opbrengst.ts";
import { SPOREN } from "./opbrengst.ts";
import type { Afhandeling, Keuze, Scheepstype, Stap, StapVan } from "./staat.ts";
import { isLaatsteGeneratie, RONDES, type Tafel } from "./tafel.ts";
import { eerste, voorrang } from "./techniek.ts";

const PAS = "pas";
const NIET = "niet";
const EXTRA_P = "1 tijdelijke P";
const ARKPRIJS = 5;
const ZIEKTEKOSTEN = 2;
const KRACHPRIJS = 5;
const METEOORSCHADE = 2;
const KONVOOIKORTING = 1;
const SCHIPMATERIAAL = 1;
const KLUISDEEL = 2;
const DIVIDEND = 4;
const EXCLUSIEVE_TEGELS = 2;

/** Wat een familie bij De Lange Verduistering inlevert. */
const VERDUISTERING: Record<string, Boete["baat"]> = {
  "4 geld": { soort: "geld", aantal: 4 },
  "2 materialen": { soort: "materialen", aantal: 2 },
};

type Familiestap = "konvooi" | "verduistering" | "ark" | "jupiter-vloot" | "laagste-spoor";

const volgorde = (doe: Familiestap) => (tafel: Tafel) => tafel.eerst(...tafel.staat.beurtvolgorde.map((speler): Stap => ({ doe, speler })));
const perFamilie = (voer: (tafel: Tafel, speler: string, naam: string) => void) => (tafel: Tafel, naam: string) => {
  for (const speler of tafel.staat.beurtvolgorde) voer(tafel, speler, naam);
};
const betaal = (tafel: Tafel, speler: string, geld: number, naam: string) => {
  if (geld > 0) tafel.neem(speler, [{ soort: "geld", aantal: geld }], false, naam);
};

/** Legt de bovenste kaart van een laagdeck even open; iedereen weet dan wat er ligt. */
const toonBovenste = (laag: 2 | 3) => (tafel: Tafel) => {
  const kaart = tafel.staat.laagdecks[laag][0];
  if (!kaart) return;
  tafel.onthuld = true;
  tafel.meld("signaal", `Bovenop het deck van laag ${laag} ligt ${tafel.inhoud.hemellichamen.get(kaart)!.naam}`);
};

/** Na ronde 5 heeft niemand nog een beurt: wat over beurten gaat, geldt dan vanaf de volgende generatie (§14). Restkaarten vallen ook onder ronde 5. */
const teLaat = (tafel: Tafel) => tafel.staat.ronde === RONDES;
const doel = (tafel: Tafel) => (teLaat(tafel) ? tafel.staat.straks : tafel.staat);
const wanneer = (tafel: Tafel) => (teLaat(tafel) ? "de volgende generatie" : "deze generatie");
const meldLater = (tafel: Tafel, naam: string) => {
  if (teLaat(tafel) && !isLaatsteGeneratie(tafel.staat)) tafel.meld("event", `${naam} geldt vanaf de volgende generatie`);
};

/** De markt is open in de ronde hierna; na ronde 5 is dat ronde 1 van de volgende generatie. */
const openMarkt = (tafel: Tafel, naam: string) => {
  const { ronde, beurtvolgorde } = tafel.staat;
  doel(tafel).markt = { ronde: teLaat(tafel) ? 1 : ronde + 1, open: [...beurtvolgorde] };
  meldLater(tafel, naam);
};

/** Eventteksten letterlijk uit `data/`; verandert een tekst, dan meldt de motor hem als `open-effect`. */
const EFFECTEN: Record<string, (tafel: Tafel, naam: string, plaatser: string | null) => void> = {
  "Tot het einde van de volgende ronde mag iedere speler één keer 1 materiaal van de pot kopen voor 2 geld in plaats van 3. Dit telt niet als ruilactie.": openMarkt,
  "Iedere speler die deze generatie een hemellichaam in laag 2 of 3 heeft geclaimd of ontdekt, ontvangt 1 materiaal van de bank.": perFamilie((tafel, speler, naam) => {
    if (tafel.familie(speler).hemelvondst) tafel.geef(speler, [{ soort: "materialen", aantal: 1 }], naam);
  }),
  "In beurtvolgorde mag iedere familie 1 schip kopen voor 1 geld minder. Het komt in de Dokring.": volgorde("konvooi"),
  "Iedere familie levert 4 geld of 2 materialen in.": volgorde("verduistering"),
  "Iedere familie krijgt 1 materiaal.": perFamilie((tafel, speler, naam) => tafel.geef(speler, [{ soort: "materialen", aantal: 1 }], naam)),
  "Iedere familie betaalt 2 geld voor elke beschikbare P die zij nog heeft.": perFamilie((tafel, speler, naam) =>
    betaal(tafel, speler, ZIEKTEKOSTEN * tafel.familie(speler).P, naam)),
  "In de volgende ronde doet niemand een gridactie.": (tafel, naam) => {
    tafel.staat.zonnevlam = "komt";
    meldLater(tafel, naam);
  },
  "In beurtvolgorde mag iedere familie 1 tijdelijke P kopen voor 5 geld.": volgorde("ark"),
  "In beurtvolgorde mag iedere familie één vloot gratis bewegen.": volgorde("jupiter-vloot"),
  "Iedere familie betaalt geld gelijk aan haar geldspoor.": perFamilie((tafel, speler, naam) => betaal(tafel, speler, tafel.familie(speler).sporen.G, naam)),
  "Elke vloot in laag 2 en 3 krijgt 2 schade. De eigenaar verdeelt de schade.": (tafel) =>
    tafel.eerst(...tafel.staat.vloten.filter((v) => v.vak !== null && laagVan(v.vak) > 1).map((v): Stap => ({ doe: "meteoor", vloot: v.id }))),
  "Betaal 5 geld voor elke keer dat je deze generatie een versneller kocht. Droeg je links aan de missie bij? Dan betaal je niets.": perFamilie((tafel, speler, naam) => {
    if (!tafel.staat.missie.links.includes(speler)) betaal(tafel, speler, KRACHPRIJS * tafel.familie(speler).versnellers, naam);
  }),
  "Iedere familie krijgt 2 tokens op haar laagste spoor (G, T, D of I).": volgorde("laagste-spoor"),
  "De 2 tegels met het hoogste level lopen onder. Red een tegel door samen evenveel materialen in te leggen als zijn level.": (tafel) =>
    tafel.eerst({ doe: "scheur", aantal: 2, gekozen: [] }),
  "De 3 tegels met het hoogste level lopen onder. Red een tegel door samen evenveel materialen in te leggen als zijn level.": (tafel) =>
    tafel.eerst({ doe: "scheur", aantal: 3, gekozen: [] }),
  "Iedere familie vult haar P aan tot haar vaste voorraad en krijgt 2 invloed.": perFamilie((tafel, speler, naam) => {
    const familie = tafel.familie(speler);
    familie.P = Math.max(familie.P, familie.vasteP);
    tafel.geef(speler, [{ soort: "invloed", aantal: 2 }], naam);
  }),
  "Iedere speler zonder materialen ontvangt 1 materiaal van de bank.": perFamilie((tafel, speler, naam) => {
    if (tafel.familie(speler).materialen === 0) tafel.geef(speler, [{ soort: "materialen", aantal: 1 }], naam);
  }),
  "Iedere speler die deze generatie al aan de missiekaart heeft bijgedragen (links of rechts), ontvangt 1 geld van de bank.": perFamilie((tafel, speler, naam) => {
    if (tafel.staat.missie.links.includes(speler) || tafel.familie(speler).versnellers > 0) tafel.geef(speler, [{ soort: "geld", aantal: 1 }], naam);
  }),
  "Leg de kaarten op plek 5 en 6 van de ontwikkelingslijn op de aflegstapel, zonder verval. De lijn schuift door en wordt aangevuld. Daarna valt aan het einde van de ronde gewoon de kaart op plek 6.": (tafel) => {
    tafel.staat.aflegstapel.push(...tafel.staat.lijn.splice(4, 2));
    tafel.vulLijnAan();
  },
  "Draai de bovenste kaart van het laag-2-deck open en leg hem terug bovenop het deck. Wie daar als eerste ontdekt, weet wat er ligt.": toonBovenste(2),
  "Draai de bovenste kaart van het laag-3-deck open en leg hem terug bovenop het deck. Wie daar als eerste ontdekt, weet wat er ligt.": toonBovenste(3),
  "De speler met het hoogste D-spoor bekijkt de bovenste 2 kaarten van het laag-2-deck en legt ze in zelfgekozen volgorde terug.": (tafel) => {
    const D = (id: string) => tafel.familie(id).sporen.D;
    tafel.eerst({ doe: "komeet", speler: eerste(voorrang(tafel), D) });
  },
  "Herstel kosteloos één ondergelopen infrastructuurtegel met het laagste level (bij keuze: de eerste in beurtvolgorde kiest). Ligt er geen ondergelopen tegel, dan geen effect.": (tafel) =>
    tafel.eerst({ doe: "gratis-herstel", aantal: 1 }),
  "Herstel kosteloos tot twee ondergelopen infrastructuurtegels, laagste level eerst (bij keuze: de eerste in beurtvolgorde kiest).": (tafel) =>
    tafel.eerst({ doe: "gratis-herstel", aantal: 2 }),
  "Alle materialen in de pot verdwijnen. De plaatser van deze kaart krijgt er 2 van.": (tafel, naam, plaatser) => {
    const { potMaterialen } = tafel.staat;
    tafel.staat.potMaterialen = 0;
    tafel.meld("verlies", `De pot verliest ${potMaterialen} ${potMaterialen === 1 ? "materiaal" : "materialen"} (${naam})`);
    const deel = Math.min(KLUISDEEL, potMaterialen);
    if (plaatser && deel > 0) tafel.geef(plaatser, [{ soort: "materialen", aantal: deel }], naam);
  },
  "Deze generatie kost elke grens tussen twee lagen die je vloot oversteekt 2 geld. De plaatser van deze kaart betaalt niets.": (tafel, naam, plaatser) => {
    doel(tafel).tol = { vrij: plaatser };
    meldLater(tafel, naam);
  },
  "De plaatser van deze kaart kiest 2 tegels. Alleen de plaatser mag ze deze generatie nog gebruiken.": (tafel, _, plaatser) => {
    if (plaatser && !(teLaat(tafel) && isLaatsteGeneratie(tafel.staat))) tafel.eerst({ doe: "exclusief", speler: plaatser, gekozen: [] });
  },
  "De plaatser van deze kaart krijgt 4 geld uit de pot.": (tafel, naam, plaatser) => {
    const deel = Math.min(DIVIDEND, tafel.staat.pot);
    if (!plaatser || deel === 0) return;
    tafel.staat.pot -= deel;
    tafel.geef(plaatser, [{ soort: "geld", aantal: deel }], naam);
  },
};

export const eventeffect = (tekst: string) => (Object.hasOwn(EFFECTEN, tekst) ? EFFECTEN[tekst]! : null);

type Eventstap = Familiestap | "jupiter-doel" | "meteoor" | "scheur" | "redden" | "komeet" | "gratis-herstel" | "exclusief";

export const EVENTSTAPPEN: { [D in Eventstap]: Afhandeling<StapVan<D>> } = {
  /** Het Eerste Konvooi: geen gridactie, wel de gewone vlootregels, en alleen in de Dokring (§14). */
  konvooi: {
    voer(tafel, { speler }) {
      const { geld, materialen } = tafel.familie(speler);
      const vloten = vlotenVan(tafel, speler);
      const plekken = vloten
        .filter((v) => v.vak !== null && laagVan(v.vak) === 1 && v.schepen.length < MAX_SCHEPEN)
        .map((v) => ({ vloot: v.id, vak: v.vak! }));
      if (vloten.length < vlootlimiet(tafel, speler)) plekken.push(...DOKRING.map((vak) => ({ vloot: "nieuw", vak })));
      const typen = (Object.keys(SCHEEPSPRIJS) as Scheepstype[]).filter((t) => geld >= SCHEEPSPRIJS[t] - KONVOOIKORTING && materialen >= SCHIPMATERIAAL);
      const opties: Keuze[] = typen.flatMap((schip) => plekken.map((p) => ({ schip, ...p })));
      return { speler, tekst: "Koop je een schip? Een 2-1 of 1-2 kost 1 geld + 1 materiaal, een 2-2 kost 3 geld + 1 materiaal", opties: [PAS, ...opties] };
    },
    antwoord(tafel, _, keuze, speler) {
      if (keuze === PAS) return;
      const { schip: waarden, vloot, vak } = keuze as { schip: Scheepstype; vloot: string; vak: number };
      const familie = tafel.familie(speler);
      familie.geld -= SCHEEPSPRIJS[waarden] - KONVOOIKORTING;
      familie.materialen -= SCHIPMATERIAAL;
      const schip = maakSchip(tafel, waarden);
      if (vloot === "nieuw") maakVloot(tafel, speler, vak, [schip]);
      else vlootVan(tafel, vloot)!.schepen.push(schip);
      tafel.meld("schip", `${tafel.huis(speler)} koopt een schip ${waarden} in ${noem(vak)}`, speler);
    },
  },
  verduistering: {
    voer(tafel, { speler }) {
      const familie = tafel.familie(speler);
      const opties = Object.keys(VERDUISTERING);
      const heel = opties.filter((o) => familie[VERDUISTERING[o]!.soort] >= VERDUISTERING[o]!.aantal);
      return { speler, tekst: heel.length > 0 ? "Wat lever je in?" : "Je kunt geen van beide helemaal betalen. Wat lever je zo ver mogelijk in?", opties: heel.length > 0 ? heel : opties };
    },
    antwoord: (tafel, _, keuze, speler) => tafel.neem(speler, [VERDUISTERING[keuze as string]!], false, "De Lange Verduistering"),
  },
  /** De Ark Arriveert. In ronde 5 komt de P pas na de reset, en in de laatste generatie dus nooit (§14). */
  ark: {
    voer(tafel, { speler }) {
      if (teLaat(tafel) && isLaatsteGeneratie(tafel.staat)) return;
      return { speler, tekst: `Koop je 1 tijdelijke P voor ${ARKPRIJS} geld?`, opties: [PAS, ...(tafel.familie(speler).geld >= ARKPRIJS ? [EXTRA_P] : [])] };
    },
    antwoord(tafel, _, keuze, speler) {
      if (keuze === PAS) return;
      const familie = tafel.familie(speler);
      familie.geld -= ARKPRIJS;
      if (teLaat(tafel)) familie.latereP += 1;
      else familie.P += 1;
      tafel.meld("ark", `${tafel.huis(speler)} koopt 1 tijdelijke P voor ${ARKPRIJS} geld`, speler);
    },
  },
  "jupiter-vloot": {
    voer(tafel, { speler }) {
      const opties = vlotenVan(tafel, speler).filter((v) => reiskeuzes(tafel, v, vlootsnelheid(tafel, v)).length > 0).map((v) => v.id);
      return { speler, tekst: "Welke vloot beweeg je gratis?", opties: [NIET, ...opties] };
    },
    antwoord(tafel, { speler }, keuze) {
      if (keuze !== NIET) tafel.eerst({ doe: "jupiter-doel", speler, vloot: keuze as string });
    },
  },
  "jupiter-doel": {
    voer(tafel, { speler, vloot: id }) {
      const vloot = vlootVan(tafel, id)!;
      const snelheid = vlootsnelheid(tafel, vloot);
      return { speler, tekst: "Waar gaat je vloot heen?", opties: reiskeuzes(tafel, vloot, snelheid), ...metReis(tafel, vloot, snelheid) };
    },
    antwoord(tafel, { vloot: id }, keuze) {
      const vloot = vlootVan(tafel, id)!;
      const snelheid = vlootsnelheid(tafel, vloot);
      reisDoor(tafel, vloot, keuze, snelheid, snelheid);
    },
  },
  meteoor: {
    voer(tafel, { vloot: id }) {
      const vloot = vlootVan(tafel, id)!;
      const opties = verdelingen(null, vloot.schepen, METEOORSCHADE);
      if (vloot.eigenaar) return { speler: vloot.eigenaar, tekst: `De Meteorenstorm: verdeel ${METEOORSCHADE} schade over je schepen`, opties: opties.map((schade) => ({ schade })) };
      raak(tafel, id, opties[0]!);
    },
    antwoord: (tafel, { vloot }, keuze) => raak(tafel, vloot, (keuze as { schade: Record<string, number> }).schade),
  },
  "laagste-spoor": {
    voer(tafel, { speler }) {
      const { sporen } = tafel.familie(speler);
      const laagste = Math.min(...SPOREN.map((x) => sporen[x]));
      return { speler, tekst: "Welk spoor krijgt beide tokens?", opties: SPOREN.filter((x) => sporen[x] === laagste) };
    },
    antwoord: (tafel, _, keuze, speler) => tafel.geef(speler, [{ soort: "token", spoor: keuze as Spoor, aantal: 2 }], "Iets Leeft onder het IJs"),
  },
  /** Kiest de tegels met het hoogste level; bij gelijk level kiest de eerste familie in beurtvolgorde (§14). */
  scheur: {
    voer(tafel, { aantal, gekozen }) {
      const { tegels, beschermd, beurtvolgorde } = tafel.staat;
      const over = tegels.filter((t) => t.actief && !beschermd.includes(t.id) && !gekozen.includes(t.id)).map((t) => t.id);
      if (gekozen.length >= aantal || over.length === 0) {
        return tafel.eerst(...gekozen.map((tegel): Stap => ({ doe: "redden", tegel, nodig: tafel.tegel(tegel).level, wachtend: beurtvolgorde })));
      }
      const hoogste = Math.max(...over.map((id) => tafel.tegel(id).level));
      const opties = over.filter((id) => tafel.tegel(id).level === hoogste);
      if (gekozen.length + opties.length <= aantal) return tafel.eerst({ doe: "scheur", aantal, gekozen: [...gekozen, ...opties] });
      return { speler: beurtvolgorde[0]!, tekst: "Welke tegel loopt onder als niemand hem redt?", opties };
    },
    antwoord: (tafel, { aantal, gekozen }, keuze) => tafel.eerst({ doe: "scheur", aantal, gekozen: [...gekozen, keuze as string] }),
  },
  redden: {
    voer(tafel, { tegel, nodig, wachtend }) {
      const { naam } = tafel.tegel(tegel);
      if (nodig <= 0) return tafel.meld("bescherming", `De families redden samen ${naam}`);
      const [speler, ...rest] = wachtend;
      if (!speler) {
        tafel.zetTegel(tegel, false);
        return tafel.meld("onderloop", `${naam} loopt onder`);
      }
      const { materialen } = tafel.familie(speler);
      if (materialen === 0) return tafel.eerst({ doe: "redden", tegel, nodig, wachtend: rest });
      const opties = [...Array(Math.min(materialen, nodig) + 1).keys()].map((n) => ({ materialen: n }));
      return { speler, tekst: `Hoeveel materialen leg je in om ${naam} te redden? ${nodig === 1 ? "Er is er nog 1" : `Er zijn er nog ${nodig}`} nodig`, opties };
    },
    antwoord(tafel, { tegel, nodig, wachtend }, keuze, speler) {
      const { materialen } = keuze as { materialen: number };
      tafel.familie(speler).materialen -= materialen;
      if (materialen > 0) tafel.meld("inleg", `${tafel.huis(speler)} legt ${materialen} ${materialen === 1 ? "materiaal" : "materialen"} in voor ${tafel.tegel(tegel).naam}`, speler);
      tafel.eerst({ doe: "redden", tegel, nodig: nodig - materialen, wachtend: wachtend.slice(1) });
    },
  },
  komeet: {
    voer(tafel, { speler }) {
      const kaarten = tafel.staat.laagdecks[2].slice(0, 2);
      if (kaarten.length > 0) return { speler, tekst: "Welke kaart van laag 2 leg je bovenop?", opties: kaarten, geheim: true };
    },
    antwoord(tafel, _, keuze) {
      const deck = tafel.staat.laagdecks[2];
      deck.unshift(...deck.splice(0, 2).sort((a, b) => Number(b === keuze) - Number(a === keuze)));
    },
  },
  "gratis-herstel": {
    voer(tafel, { aantal }) {
      const dicht = tafel.staat.tegels.filter((t) => !t.actief).map((t) => t.id);
      if (aantal === 0 || dicht.length === 0) return;
      const laagste = Math.min(...dicht.map((id) => tafel.tegel(id).level));
      return { speler: tafel.staat.beurtvolgorde[0]!, tekst: "Welke ondergelopen tegel wordt gratis hersteld?", opties: dicht.filter((id) => tafel.tegel(id).level === laagste) };
    },
    antwoord(tafel, { aantal }, keuze) {
      tafel.zetTegel(keuze as string, true);
      tafel.meld("herstel", `${tafel.tegel(keuze as string).naam} is gratis hersteld`);
      tafel.eerst({ doe: "gratis-herstel", aantal: aantal - 1 });
    },
  },
  /** Exclusieve Rechten: de plaatser kiest een voor een zijn tegels (§14). */
  exclusief: {
    voer(tafel, { speler, gekozen }) {
      const opties = tafel.staat.tegels.filter((t) => t.actief && !gekozen.includes(t.id)).map((t) => t.id);
      if (gekozen.length < EXCLUSIEVE_TEGELS && opties.length > 0) return { speler, tekst: `Welke tegel mag ${wanneer(tafel)} alleen jij gebruiken?`, opties };
      doel(tafel).exclusief = { speler, tegels: gekozen };
    },
    antwoord(tafel, { speler, gekozen }, keuze) {
      tafel.meld("exclusief", `Alleen ${tafel.huis(speler)} mag ${wanneer(tafel)} ${tafel.tegel(keuze as string).naam} gebruiken`, speler);
      tafel.eerst({ doe: "exclusief", speler, gekozen: [...gekozen, keuze as string] });
    },
  },
};

function raak(tafel: Tafel, id: string, schade: Record<string, number>): void {
  const vloot = vlootVan(tafel, id)!;
  for (const schip of vloot.schepen) schip.schade += schade[schip.id] ?? 0;
  ruimOp(tafel, vloot);
}
