import {
  bereik, buren, DOKRING, eigenVlootOp, isSafeHaven, kaartOp, laagVan, leegVak, maakSchip, maakVloot, MAX_SCHEPEN, noem, omgedraaid,
  tegenstanderOp, terugwegen, verwijderVloot, vlotenVan, vlootlimiet, vlootVan, type Plek,
} from "./grid.ts";
import type { Hemellichaam, Laagbonus } from "./inhoud.ts";
import { laatVallen } from "./lijn.ts";
import { trekExtraEvent } from "./opzet.ts";
import type { Afhandeling, Keuze, Schip, Stap, StapVan, Vloot } from "./staat.ts";
import { HANDLIMIET, type Tafel } from "./tafel.ts";

/** De snelheid zonder tijdelijke bonus; upgrades volgen met de technologie (§10). */
export const BASISSNELHEID = 1;
/** Gratis schepen uit de startbonus, de missie en Stormoog Autonoe. */
const BASISSCHEPEN = ["2-1", "1-2"];
const BEZETTING = { 2: 2, 3: 4 } as const;
const NIET = "niet ontdekken";
const BLIND = "ontdekken";
const DOOR = "doorvechten";
const BLIJF = "blijven";
const KLAAR = "klaar";

const wie = (tafel: Tafel, vloot: Vloot) => (vloot.eigenaar ? tafel.huis(vloot.eigenaar) : "Het piratenschip");
const vakVan = (keuze: Keuze) => (keuze as { vak: number }).vak;

function verplaats(tafel: Tafel, vloot: Vloot, plek: Plek): void {
  vloot.vak = plek === "basis" ? null : plek;
  vloot.aankomst = tafel.staat.teller++;
}

/** Verplaatst een vloot met de stappen die ze nog heeft en handelt af wat er op het nieuwe vakje gebeurt. */
export function beweeg(tafel: Tafel, vloot: Vloot, doel: Plek, stappen: number, snelheid: number): void {
  const over = stappen - bereik(tafel, vloot, stappen).get(doel)!;
  verplaats(tafel, vloot, doel);
  tafel.meld("beweging", `Een vloot van ${wie(tafel, vloot)} gaat naar ${noem(doel)}`, vloot.eigenaar!);
  if (doel === "basis") return;
  const vijand = tegenstanderOp(tafel, doel, vloot.eigenaar);
  if (!vijand) return tafel.eerst({ doe: "aankomst", vloot: vloot.id });
  tafel.eerst({ doe: "doorbraak", vloot: vloot.id, vak: doel, over, snelheid });
  begintGevecht(tafel, vloot, vijand, snelheid);
}

function begintGevecht(tafel: Tafel, aanvaller: Vloot, verdediger: Vloot, terug: number): void {
  tafel.staat.gevecht = {
    vak: aanvaller.vak!,
    ronde: 1,
    aanvaller: aanvaller.id,
    verdediger: verdediger.id,
    terug: { aanvaller: terug, verdediger: BASISSNELHEID },
  };
  tafel.meld("gevecht", `${wie(tafel, aanvaller)} valt ${wie(tafel, verdediger).replace(/^Het/, "het")} aan op ${noem(aanvaller.vak!)}`);
  tafel.eerst({ doe: "gevechtsronde" });
}

/** Alle manieren om schade te verdelen zonder overkill; gelijke schepen geven geen dubbele keuzes. */
function verdelingen(schepen: Schip[], schade: number): Record<string, number>[] {
  const ruimte = (lijst: Schip[]) => lijst.reduce((som, x) => som + x.verdediging - x.schade, 0);
  const verdeel = (lijst: Schip[], over: number): Record<string, number>[] => {
    const [schip, ...rest] = lijst;
    if (!schip) return [{}];
    const uit: Record<string, number>[] = [];
    for (let n = Math.min(over, schip.verdediging - schip.schade); n >= Math.max(0, over - ruimte(rest)); n--) {
      for (const vervolg of verdeel(rest, over - n)) uit.push(n > 0 ? { [schip.id]: n, ...vervolg } : vervolg);
    }
    return uit;
  };
  const gezien = new Set<string>();
  return verdeel(schepen, Math.min(schade, ruimte(schepen))).filter((verdeling) => {
    const sleutel = schepen.map((x) => `${x.aanval}-${x.verdediging}-${x.schade}:${verdeling[x.id] ?? 0}`).sort().join();
    return !gezien.has(sleutel) && gezien.add(sleutel);
  });
}

function schaad(vloot: Vloot, schade: Record<string, number>): void {
  for (const schip of vloot.schepen) schip.schade += schade[schip.id] ?? 0;
}

const aanval = (vloot: Vloot) => vloot.schepen.reduce((som, x) => som + x.aanval, 0);

/** Laat gesneuvelde schepen verdwijnen en geeft terug hoeveel het er waren. */
function ruimOp(tafel: Tafel, vloot: Vloot): number {
  const over = vloot.schepen.filter((x) => x.schade < x.verdediging);
  const gesneuveld = vloot.schepen.length - over.length;
  vloot.schepen = over;
  if (gesneuveld > 0) tafel.meld("gesneuveld", `${wie(tafel, vloot)} verliest ${gesneuveld} schip(pen)`);
  if (over.length === 0) verwijderVloot(tafel, vloot.id);
  return gesneuveld;
}

function naarWerf(tafel: Tafel, speler: string, schepen: Schip[]): void {
  tafel.familie(speler).werf.push(...schepen);
  tafel.meld("scheepswerf", `${schepen.length} schip(pen) van ${tafel.huis(speler)} gaan naar de Scheepswerf`, speler);
}

const maximum = (tafel: Tafel, laag: 2 | 3) => {
  const spelers = tafel.staat.beurtvolgorde.length;
  return laag === 2 ? Math.min(6, spelers + 2) : Math.min(9, spelers + 5);
};

/** Komt een vloot aan op een Safe Haven zonder eigen vloot, dan krijgt de speler een extra hoofdactie (§11). */
function safeHavenActie(tafel: Tafel, vloot: Vloot): void {
  const { vloten, beurt } = tafel.staat;
  if (vloten.some((v) => v.id !== vloot.id && v.eigenaar === vloot.eigenaar && v.vak === vloot.vak)) return;
  beurt!.hoofdacties += 1;
  tafel.meld("safe-haven", `${wie(tafel, vloot)} krijgt een extra hoofdactie van ${kaartOp(tafel, vloot.vak!)!.naam}`, vloot.eigenaar!);
}

function geefBonus(tafel: Tafel, speler: string, bonus: Laagbonus): void {
  const familie = tafel.familie(speler);
  if (bonus === "aanschaf") familie.extraAanschaf += 1;
  else if (bonus === "invloedskaart") familie.invloedskaarten = Math.min(HANDLIMIET, familie.invloedskaarten + 1);
  else familie.straks.push(bonus);
}

function opbrengst(tafel: Tafel, speler: string, kaart: Hemellichaam): void {
  tafel.geef(speler, kaart.links, kaart.naam);
  for (const tekst of kaart.open) tafel.meldOpen(kaart.naam, tekst, speler);
}

function claimDokring(tafel: Tafel, vak: number): void {
  const kaart = kaartOp(tafel, vak)!;
  const [eerste] = tafel.staat.vloten.filter((v) => v.vak === vak).sort((a, b) => a.aankomst - b.aankomst);
  if (!eerste) return;
  tafel.meld("claim", `${wie(tafel, eerste)} claimt ${kaart.naam}`, eerste.eigenaar!);
  opbrengst(tafel, eerste.eigenaar!, kaart);
  verplaats(tafel, eerste, "basis");
}

function claimLaag(tafel: Tafel, plek: number): void {
  const s = tafel.staat;
  const vak = s.grid[plek]!;
  const kaart = kaartOp(tafel, plek)!;
  const speler = s.vloten.find((v) => v.vak === plek)?.eigenaar ?? null;
  const vorige = vak.bezetter;
  vak.bezetter = speler;
  if (!speler) return;
  const familie = tafel.familie(speler);
  if (speler === vorige) {
    const geld = BEZETTING[kaart.laag as 2 | 3];
    familie.geld += geld;
    familie.vp += kaart.vp;
    s.pot += 1;
    return tafel.meld("bezetting", `${tafel.huis(speler)} houdt ${kaart.naam} bezet: ${geld} geld en ${kaart.vp} VP; de pot krijgt 1 geld`, speler);
  }
  const vp = (vak.ingenomen.includes(speler) ? 0 : kaart.vp) + (vak.verkend === speler ? 1 : 0);
  if (!vak.ingenomen.includes(speler)) vak.ingenomen.push(speler);
  if (vak.verkend === speler) vak.verkend = null;
  familie.vp += vp;
  s.pot += kaart.potwaarde;
  tafel.meld("inname", `${tafel.huis(speler)} neemt ${kaart.naam} in: ${vp} VP; de pot krijgt ${kaart.potwaarde} geld`, speler);
  opbrengst(tafel, speler, kaart);
  if (kaart.bonus) geefBonus(tafel, speler, kaart.bonus);
}

/** De Safe Haven gaat weg. Kunnen de vloten er niet samen blijven, dan gaan ze naar de basis (README, vraag 11). */
function ruimSafeHaven(tafel: Tafel, plek: number, piraat: boolean): void {
  const s = tafel.staat;
  s.hemelWeg.push(s.grid[plek]!.kaart!);
  s.grid[plek] = leegVak();
  const vloten = s.vloten.filter((v) => v.vak === plek);
  if (piraat || vloten.length > 1) for (const vloot of vloten) verplaats(tafel, vloot, "basis");
}

function vervalSafeHaven(tafel: Tafel, plek: number): void {
  const s = tafel.staat;
  const { naam, verval, factie } = kaartOp(tafel, plek)!;
  tafel.meld("safe-haven", `${naam} vervalt: ${verval}`);
  const getal = (patroon: RegExp) => Number(patroon.exec(verval)?.[1] ?? 0);
  if (factie) {
    // Heeft niemand een markering op die factie, dan verliest de pot 3 geld (§11).
    if (!s.beurtvolgorde.some((id) => tafel.familie(id).biedingen.some((b) => b.factie === factie))) s.pot = Math.max(0, s.pot - 3);
    else tafel.meldOpen(naam, verval);
    return ruimSafeHaven(tafel, plek, false);
  }
  const materialen = getal(/elke speler verliest (\d+) materiaal/);
  if (materialen) for (const id of s.beurtvolgorde) tafel.neem(id, [{ soort: "materialen", aantal: materialen }], false, naam);
  s.pot = Math.max(0, s.pot - getal(/gemeenschapspot verliest (\d+) geld/));
  const piraat = /piratenschip (\d-\d)/.exec(verval)?.[1];
  if (!piraat) return ruimSafeHaven(tafel, plek, false);
  const verliezers = /elke vloot .* verliest 1 schip/.test(verval) ? s.vloten.filter((v) => v.vak === plek) : [];
  tafel.eerst(...verliezers.map((v): Stap => ({ doe: "verlies-schip", vloot: v.id })), { doe: "piraat", vak: plek, schip: piraat });
}

type Ruimtestap =
  | "aankomst" | "ontdek" | "leg-kaart" | "gevechtsronde" | "schade" | "ronde-einde" | "terugtocht" | "doorbraak" | "schip"
  | "verkenning" | "vloot-weg" | "deep-space" | "safe-havens" | "toezegging" | "verlies-schip" | "piraat" | "terugkeer";

export const RUIMTESTAPPEN: { [D in Ruimtestap]: Afhandeling<StapVan<D>> } = {
  aankomst: {
    voer(tafel, { vloot: id }) {
      const vloot = vlootVan(tafel, id)!;
      const vak = vloot.vak!;
      if (isSafeHaven(tafel, vak)) return safeHavenActie(tafel, vloot);
      const laag = laagVan(vak);
      if (laag === 1 || kaartOp(tafel, vak)) return;
      const { grid, laagdecks } = tafel.staat;
      if (grid.filter((v, i) => v.kaart && laagVan(i) === laag).length >= maximum(tafel, laag)) return;
      const hand = tafel.familie(vloot.eigenaar!).verkenning.filter((k) => k.laag === laag).map((k) => k.kaart);
      const opties = [NIET, ...(laagdecks[laag].length > 0 ? [BLIND] : []), ...hand];
      if (opties.length > 1) tafel.eerst({ doe: "ontdek", vloot: id, opties });
    },
  },
  ontdek: {
    voer: (tafel, { vloot, opties }) => ({
      speler: vlootVan(tafel, vloot)!.eigenaar!,
      tekst: "Wil je hier een kaart ontdekken?",
      opties,
      geheim: opties.length > 2 || !opties.includes(BLIND),
    }),
    antwoord(tafel, { vloot: id }, keuze, speler) {
      if (keuze === NIET) return;
      const s = tafel.staat;
      const { vak } = vlootVan(tafel, id)!;
      const familie = tafel.familie(speler);
      const uitHand = familie.verkenning.find((k) => k.kaart === keuze);
      familie.verkenning = familie.verkenning.filter((k) => k !== uitHand);
      const kaart = tafel.inhoud.hemellichamen.get(uitHand?.kaart ?? s.laagdecks[laagVan(vak!) as 2 | 3].shift()!)!;
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} ontdekt ${kaart.naam}`, speler);
      if (kaart.soort !== "non-kaart") {
        return tafel.eerst({ doe: "leg-kaart", vloot: id, kaart: kaart.id, verkend: uitHand?.vp ? speler : null });
      }
      s.hemelWeg.push(kaart.id);
      if (/ontwikkelingskaart/.test(kaart.effecttekst)) {
        s.lijn.unshift(tafel.trekKaart());
        laatVallen(tafel);
        tafel.vulLijnAan();
      } else if (/eventkaart/.test(kaart.effecttekst)) trekExtraEvent(tafel);
      else if (!/^Blanco/.test(kaart.effecttekst)) tafel.meldOpen(kaart.naam, kaart.effecttekst, speler);
    },
  },
  "leg-kaart": {
    voer(tafel, { vloot, kaart }) {
      const { lanes, naam } = tafel.inhoud.hemellichamen.get(kaart)!;
      const symmetrisch = lanes.every((r) => lanes.includes(omgedraaid(r)));
      return { speler: vlootVan(tafel, vloot)!.eigenaar!, tekst: `Hoe leg je ${naam}?`, opties: symmetrisch ? ["rechtop"] : ["rechtop", "gedraaid"] };
    },
    antwoord(tafel, { vloot: id, kaart, verkend }, keuze) {
      const vloot = vlootVan(tafel, id)!;
      tafel.staat.grid[vloot.vak!] = { ...leegVak(kaart), gedraaid: keuze === "gedraaid", verkend };
      if (isSafeHaven(tafel, vloot.vak!)) safeHavenActie(tafel, vloot);
    },
  },

  gevechtsronde: {
    voer(tafel) {
      const { aanvaller, verdediger } = tafel.staat.gevecht!;
      const [a, v] = [vlootVan(tafel, aanvaller)!, vlootVan(tafel, verdediger)!];
      // Beide kanten doen tegelijk schade: de hoogte staat vast voordat iemand verdeelt.
      tafel.eerst(
        { doe: "schade", vloot: v.id, aantal: aanval(a) },
        { doe: "schade", vloot: a.id, aantal: aanval(v) },
        { doe: "ronde-einde" },
      );
    },
  },
  schade: {
    voer(tafel, { vloot: id, aantal }) {
      const vloot = vlootVan(tafel, id)!;
      const opties = verdelingen(vloot.schepen, aantal);
      if (!vloot.eigenaar) return schaad(vloot, opties[0]!);
      return { speler: vloot.eigenaar, tekst: `Verdeel ${aantal} schade over je schepen`, opties: opties.map((schade) => ({ schade })) };
    },
    antwoord: (tafel, { vloot }, keuze) => schaad(vlootVan(tafel, vloot)!, (keuze as { schade: Record<string, number> }).schade),
  },
  "ronde-einde": {
    voer(tafel) {
      const s = tafel.staat;
      const gevecht = s.gevecht!;
      const [a, v] = [vlootVan(tafel, gevecht.aanvaller)!, vlootVan(tafel, gevecht.verdediger)!];
      const gedood = ruimOp(tafel, v);
      ruimOp(tafel, a);
      if (a.schepen.length === 0 || v.schepen.length === 0) {
        s.gevecht = null;
        return;
      }
      gevecht.ronde += 1;
      tafel.eerst({ doe: "terugtocht", kant: "aanvaller", verplicht: gedood === 0 });
    },
  },
  terugtocht: {
    voer(tafel, { kant, verplicht }) {
      const gevecht = tafel.staat.gevecht!;
      const vloot = vlootVan(tafel, gevecht[kant])!;
      const wegen = vloot.eigenaar ? [...terugwegen(tafel, vloot, gevecht.terug[kant]).keys()].map((vak) => ({ vak })) : [];
      if (wegen.length === 0) return tafel.eerst(naDoorvechten(kant));
      return { speler: vloot.eigenaar!, tekst: "Waarheen trek je terug?", opties: verplicht ? wegen : [DOOR, ...wegen] };
    },
    antwoord(tafel, { kant }, keuze) {
      if (keuze === DOOR) return tafel.eerst(naDoorvechten(kant));
      const gevecht = tafel.staat.gevecht!;
      const vloot = vlootVan(tafel, gevecht[kant])!;
      const doel = vakVan(keuze);
      const over = gevecht.terug[kant] - terugwegen(tafel, vloot, gevecht.terug[kant]).get(doel)!;
      tafel.staat.gevecht = null;
      verplaats(tafel, vloot, doel);
      tafel.meld("terugtocht", `${wie(tafel, vloot)} trekt terug naar ${noem(doel)}`, vloot.eigenaar!);
      const vijand = tegenstanderOp(tafel, doel, vloot.eigenaar);
      if (vijand) begintGevecht(tafel, vloot, vijand, over);
    },
  },
  doorbraak: {
    voer(tafel, { vloot: id, vak, over }) {
      const vloot = vlootVan(tafel, id);
      if (!vloot || vloot.vak !== vak) return;
      const doelen = [...bereik(tafel, vloot, over).keys()].filter((p) => p === "basis" || !eigenVlootOp(tafel, vloot, p));
      return { speler: vloot.eigenaar!, tekst: "Je wint. Blijf je, of reis je door?", opties: [BLIJF, ...doelen.map((p) => (p === "basis" ? p : { vak: p }))] };
    },
    antwoord(tafel, { vloot, over, snelheid }, keuze) {
      if (keuze === BLIJF) return tafel.eerst({ doe: "aankomst", vloot });
      beweeg(tafel, vlootVan(tafel, vloot)!, keuze === "basis" ? keuze : vakVan(keuze), over, snelheid);
    },
  },

  schip: {
    voer(tafel, { speler }) {
      const plekken = vlotenVan(tafel, speler)
        .filter((v) => v.vak !== null && laagVan(v.vak) === 1 && v.schepen.length < MAX_SCHEPEN)
        .map((v) => ({ vloot: v.id, vak: v.vak! }));
      if (vlotenVan(tafel, speler).length < vlootlimiet(tafel, speler)) plekken.push(...DOKRING.map((vak) => ({ vloot: "nieuw", vak })));
      const doelen = plekken.length > 0 ? plekken : [{ vloot: "scheepswerf", vak: null }];
      return { speler, tekst: "Kies je gratis schip en waar het komt", opties: BASISSCHEPEN.flatMap((schip) => doelen.map((d) => ({ schip, ...d }))) };
    },
    antwoord(tafel, _, keuze, speler) {
      const { schip: waarden, vloot, vak } = keuze as { schip: string; vloot: string; vak: number | null };
      const schip = maakSchip(tafel, waarden);
      if (vloot === "scheepswerf") return naarWerf(tafel, speler, [schip]);
      if (vloot === "nieuw") maakVloot(tafel, speler, vak!, [schip]);
      else vlootVan(tafel, vloot)!.schepen.push(schip);
      tafel.meld("schip", `${tafel.huis(speler)} krijgt een schip ${waarden} in ${noem(vak!)}`, speler);
    },
  },
  verkenning: {
    voer: (_, { speler, kaarten }) => ({ speler, tekst: "Welke kaart houd je in je hand?", opties: kaarten, geheim: true }),
    antwoord(tafel, { speler, laag, vp }, keuze) {
      const s = tafel.staat;
      s.laagdecks[laag] = s.laagdecks[laag].filter((k) => k !== keuze);
      tafel.familie(speler).verkenning.push({ kaart: keuze as string, laag, vp });
      tafel.fluister("verkenning", `Je houdt ${tafel.inhoud.hemellichamen.get(keuze as string)!.naam} in je hand`, speler);
    },
  },

  /** Vervalt een extra vloot, dan passen haar schepen niet meer en gaan ze naar de Scheepswerf (§11). */
  "vloot-weg": {
    voer(tafel, { speler }) {
      const vloten = vlotenVan(tafel, speler);
      if (vloten.length > vlootlimiet(tafel, speler)) {
        return { speler, tekst: "Welke vloot gaat naar de Scheepswerf?", opties: vloten.map((v) => v.id) };
      }
    },
    antwoord(tafel, stap, keuze, speler) {
      naarWerf(tafel, speler, vlootVan(tafel, keuze as string)!.schepen);
      verwijderVloot(tafel, keuze as string);
      tafel.eerst(stap);
    },
  },
  "deep-space": {
    voer(tafel) {
      tafel.staat.grid.forEach((_, vak) => {
        if (kaartOp(tafel, vak)?.soort !== "hemellichaam") return;
        if (laagVan(vak) === 1) claimDokring(tafel, vak);
        else claimLaag(tafel, vak);
      });
    },
  },
  "safe-havens": {
    voer(tafel) {
      const { grid, beurtvolgorde } = tafel.staat;
      const havens = [...grid.keys()].filter((vak) => laagVan(vak) > 1 && isSafeHaven(tafel, vak));
      tafel.eerst(...havens.map((vak): Stap => ({ doe: "toezegging", vak, wachtend: beurtvolgorde, toegezegd: {} })));
    },
  },
  toezegging: {
    voer(tafel, { vak, wachtend, toegezegd }) {
      const { naam, afkoop, verval } = kaartOp(tafel, vak)!;
      const rest = afkoop - Object.values(toegezegd).reduce((som, n) => som + n, 0);
      if (rest === 0) {
        for (const [speler, geld] of Object.entries(toegezegd)) tafel.familie(speler).geld -= geld;
        tafel.staat.pot += afkoop;
        tafel.meld("safe-haven", `De tafel koopt ${naam} af voor ${afkoop} geld aan de pot`);
        return ruimSafeHaven(tafel, vak, false);
      }
      const speler = wachtend[0];
      if (!speler) return vervalSafeHaven(tafel, vak);
      const hoogste = Math.min(rest, tafel.familie(speler).geld);
      return {
        speler,
        tekst: `${naam} vervalt (${verval}). Nog ${rest} geld nodig om dat af te kopen; hoeveel zeg je toe?`,
        opties: [...Array(hoogste + 1).keys()].map((geld) => ({ geld })),
      };
    },
    antwoord(tafel, stap, keuze, speler) {
      const { geld } = keuze as { geld: number };
      tafel.eerst({ ...stap, wachtend: stap.wachtend.slice(1), toegezegd: { ...stap.toegezegd, [speler]: geld } });
    },
  },
  "verlies-schip": {
    voer(tafel, { vloot }) {
      const { eigenaar, schepen } = vlootVan(tafel, vloot)!;
      return { speler: eigenaar!, tekst: "Welk schip verlies je?", opties: schepen.map((x) => x.id) };
    },
    antwoord(tafel, { vloot: id }, keuze) {
      const vloot = vlootVan(tafel, id)!;
      vloot.schepen.find((x) => x.id === keuze)!.schade = Infinity;
      ruimOp(tafel, vloot);
    },
  },
  piraat: {
    voer(tafel, { vak, schip }) {
      ruimSafeHaven(tafel, vak, true);
      maakVloot(tafel, null, vak, [maakSchip(tafel, schip)], tafel.staat.generatie + 1);
      tafel.meld("piraat", `Er ligt een piratenschip ${schip} op ${noem(vak)}, tot het einde van de volgende generatie`);
    },
  },
  terugkeer: {
    voer: (tafel, { speler }) => ({
      speler,
      tekst: "Welke vloot haal je gratis terug naar de basis?",
      opties: [KLAAR, ...vlotenVan(tafel, speler).filter((v) => v.vak !== null).map((v) => v.id)],
    }),
    antwoord(tafel, stap, keuze) {
      if (keuze === KLAAR) return;
      verplaats(tafel, vlootVan(tafel, keuze as string)!, "basis");
      tafel.eerst(stap);
    },
  },
};

/** Na de keuze van de aanvaller mag de verdediger; blijven beide, dan volgt een nieuwe ronde (§11). */
const naDoorvechten = (kant: "aanvaller" | "verdediger"): Stap =>
  kant === "aanvaller" ? { doe: "terugtocht", kant: "verdediger", verplicht: false } : { doe: "gevechtsronde" };

/** Aan het begin van je beurt herstelt elke vloot in de basis één schip; op de Scheepswerf herstelt alles (§11). */
export function herstelSchepen(tafel: Tafel, speler: string): void {
  for (const vloot of vlotenVan(tafel, speler)) {
    if (vloot.vak !== null) continue;
    const ergste = vloot.schepen.reduce((a, b) => (b.schade > a.schade ? b : a));
    ergste.schade = 0;
  }
  for (const schip of tafel.familie(speler).werf) schip.schade = 0;
}

/** Statusfase stap 9: alle schade verdwijnt en een piratenschip waarvan de tijd om is vertrekt. */
export function resetVloten(tafel: Tafel): void {
  const s = tafel.staat;
  s.vloten = s.vloten.filter((v) => v.tot === null || v.tot > s.generatie);
  for (const schip of [...s.vloten.flatMap((v) => v.schepen), ...Object.values(s.families).flatMap((f) => f.werf)]) schip.schade = 0;
}

export const aangrenzend = (a: number, b: number) => buren(a).some((x) => x.vak === b);
