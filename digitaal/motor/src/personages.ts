import { hemelplekken, trekTwee } from "./hemel.ts";
import { vlotenVan } from "./grid.ts";
import { neemBezoek, voerNonKaart } from "./lijn.ts";
import type { Baat } from "./opbrengst.ts";
import type { Bezoek, Meekomer, Stap } from "./staat.ts";
import { RONDES, type Tafel } from "./tafel.ts";
import { eigenSchepen, som, type Doorlopend } from "./techniek.ts";

/** Iets wat een gevallen personage pas later doet; zolang ligt de kaart met `wacht` bij de familie (§14). */
export type Wacht =
  | "activering-duurder" | "activering-goedkoper" | "techniek-duurder" | "grid-vervalt" | "grid-sneller"
  | "laag-tol" | "ontdek-tol" | "bod-open" | "geen-bescherming" | "aanval" | "schild";

interface Verval {
  wacht?: Wacht;
  /** De kaart ligt pas bij een familie als die hem houdt. */
  zwerft?: true;
  voer?(tafel: Tafel, speler: string, kaart: string): void;
}

interface Koop {
  /** Geldt zolang de gekochte kaart bij de familie ligt: deze generatie. */
  geeft?: Doorlopend;
  baten?: Baat[];
  /** Waarom kopen nu niets oplevert. */
  weiger?(tafel: Tafel, speler: string): string | null;
  voer?(tafel: Tafel, speler: string): void;
}

const VOSS: Meekomer = { waarden: "3-4", fiche: null };
const SOLVEIG: Meekomer = { waarden: "2-2", fiche: "IN-engineering-bay-l1:fiche" };
const PRIJS_VERSTEKELINGEN = 5;
const MAX_VASTE_P = 3;
const TARIEF = 2;

const geefFiches = (level: number, aantal: number): Koop => ({
  weiger: (tafel, speler) => (eigenSchepen(tafel, speler).some((x) => !x.fiche) ? null : "Je hebt geen schip zonder technologiefiche"),
  voer: (tafel, speler) => tafel.eerst({ doe: "gratis-fiche", speler, level, aantal }),
});

export function gratisTechniek(tafel: Tafel, speler: string, soort: "upgrade" | "engine", level: number): string[] {
  const { techniek } = tafel.familie(speler);
  return [...tafel.inhoud.techniek.values()].filter((t) => t.soort === soort && t.level === level && t.werking && !techniek.includes(t.id)).map((t) => t.id);
}

const geefTechniek = (soort: "upgrade" | "engine", level: number): Koop => ({
  weiger: (tafel, speler) => (gratisTechniek(tafel, speler, soort, level).length > 0 ? null : "Je hebt deze allemaal al"),
  voer: (tafel, speler) => tafel.eerst({ doe: "gratis-techniek", speler, soort, level }),
});

const vastePopulatie: Koop = {
  voer(tafel, speler) {
    const familie = tafel.familie(speler);
    familie.vasteP = Math.min(MAX_VASTE_P, familie.vasteP + 1);
    tafel.meld("populatie", `De vaste P-voorraad van ${tafel.huis(speler)} is ${familie.vasteP}`, speler);
  },
};

const isHemellichaam = (tafel: Tafel) => (kaart: string) => tafel.inhoud.hemellichamen.get(kaart)!.soort === "hemellichaam";

/**
 * Koopeffecten, op de letterlijke tekst uit `data/`. Verandert daar een tekst, dan kent de motor
 * haar niet meer en is de kaart niet te koop, tot het effect hier is nagelopen.
 */
const KOOP: Record<string, Koop> = {
  "+1 tijdelijke P en 2 materialen (smokkelwaar), direct.": { baten: [{ soort: "P", aantal: 1 }, { soort: "materialen", aantal: 2 }] },
  "+2 tijdelijke P, direct. Geen overbevolkingsstraf.": { baten: [{ soort: "P", aantal: 2 }] },
  "Verhoog je vaste P-voorraad met 1, tot maximaal 3. Geen extra verhoging als de basis al 3 is.": vastePopulatie,
  "Verhoog je vaste P-voorraad met 1, tot maximaal 3.": vastePopulatie,
  "Direct +1 tijdelijke P en +1 invloed (resource). In statusfase stap 9, na de reset, nog eens +1 tijdelijke P voor de volgende biedfase.": {
    baten: [{ soort: "P", aantal: 1 }, { soort: "invloed", aantal: 1 }],
    voer: (tafel, speler) => void (tafel.familie(speler).latereP += 1),
  },
  "Plaats direct 1 L1-technologiefiche gratis op een schip zonder tech — ook als dat schip al op de grid staat": geefFiches(1, 1),
  "Plaats direct 2 L1-technologiefiches gratis op twee verschillende schepen zonder tech": geefFiches(1, 2),
  "Plaats gratis 1 L2-technologiefiche op een schip zonder tech": geefFiches(2, 1),
  "Ontvang direct 1 Level 1-upgrade naar keuze — buiten de voorraad en de first-come blokkering om. Afkopen kost altijd 7 geld, nooit P.":
    geefTechniek("upgrade", 1),
  "Ontvang direct 1 Level 2-upgrade naar keuze, zonder bijbetaling — buiten voorraad en blokkering om": geefTechniek("upgrade", 2),
  "Ontvang direct 1 L1-enginekaart naar keuze, zonder bijbetaling — buiten voorraad en blokkering om": geefTechniek("engine", 1),
  "Deze generatie kosten jouw infrastructuuractivaties 2 geld minder (minimum 0).": { geeft: { activeringskorting: 2 } },
  "Jouw Reach geldt deze generatie als +1 (maximum 3)": { geeft: { reach: 1 } },
  "Trek laag-2-kaarten tot je een hemellichaam hebt; schud de andere getrokken kaarten terug. Leg het in laag 2 over een hemellichaam of op een leeg vakje, waar geen vloot staat. Een leeg vakje mag alleen als het maximum van laag 2 (§11) nog niet is bereikt. Verwijder een bedekt hemellichaam uit het spel. Schip: 3-4. Voss plaatst die 3-4 als vloot op het nieuwe hemellichaam, ook als je al aan je vlootlimiet zit (daarna §11, schepen boven de limiet)": {
    weiger(tafel) {
      if (hemelplekken(tafel, 2, "leeg-of-over").length === 0) return "Er is geen vakje in laag 2 waar een hemellichaam bij kan";
      return tafel.staat.laagdecks[2].some(isHemellichaam(tafel)) ? null : "In het deck van laag 2 ligt geen hemellichaam meer";
    },
    voer(tafel, speler) {
      const deck = tafel.staat.laagdecks[2];
      const plek = deck.findIndex(isHemellichaam(tafel));
      const kaart = deck.splice(plek, 1)[0]!;
      if (plek > 0) tafel.staat.laagdecks[2] = tafel.schud(deck);
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} trekt ${tafel.inhoud.hemellichamen.get(kaart)!.naam}`, speler);
      tafel.eerst({ doe: "plaats-hemel", speler, laag: 2, kaart, wijze: "leeg-of-over", schip: VOSS });
    },
  },
  "Trek 2 laag-3-kaarten, kies er 1 en plaats hem op een leeg vakje naar keuze in laag 3. Schip: 2-2 met RCS Stuwers. Solveig plaatst dit schip als vloot op het nieuwe hemellichaam, ook als je al aan je vlootlimiet zit (daarna §11, schepen boven de limiet).": {
    weiger(tafel) {
      if (hemelplekken(tafel, 3, "leeg").length === 0) return "Er is geen leeg vakje in laag 3 waar een kaart bij kan";
      return tafel.staat.laagdecks[3].some((k) => tafel.inhoud.hemellichamen.get(k)!.soort !== "non-kaart") ? null : "In het deck van laag 3 ligt geen hemellichaam meer";
    },
    voer(tafel, speler) {
      const kaarten = trekTwee(tafel, speler, 3);
      tafel.eerst({ doe: "kies-hemel", speler, laag: 3, kaarten, wijze: "leeg", schip: SOLVEIG });
    },
  },
  "Schip: 4-3. Rhea brengt een 4-3 mee, in een vloot naar keuze in de Dokring": { voer: (tafel, speler) => tafel.eerst({ doe: "schip", speler, waarden: "4-3" }) },
  "Deze generatie passeren al je vloten blokkades zonder te vechten": { geeft: { blokkades: Infinity } },
  "Deze generatie: elk gesneuveld schip (van elke speler) levert jou 1 materiaal. Na de test bekijken: misschien 1 materiaal per 2 schepen": { geeft: { berging: 1 } },
  "Reserveer 1 kaart van plek 4 t/m 9 van de ontwikkelingslijn; alleen jij mag hem later deze generatie kopen, met 2 geld korting": {
    voer: (tafel, speler) => tafel.eerst({ doe: "reserveer", speler }),
  },
  "Deze generatie tel je +3 invloed bij elke gelijke stand die met invloed wordt beslist": { geeft: { gelijkspel: 3 } },
  "Deze generatie een 2e ruilactie met de pot toegestaan.": { geeft: { ruilacties: 1 } },
  "Deze generatie geldt elke koopvoorwaarde voor ontwikkelingskaarten en technologiefiches als 1 lager (minimum 0) — infrastructuur en Reach blijven ongemoeid": {
    geeft: { voorwaardekorting: 1 },
  },
  "3 non-populatietokens naar keuze (max 2 op hetzelfde spoor).": {
    voer: (tafel, speler) => tafel.eerst({ doe: "kies-token", speler, uit: ["G", "T", "D", "I"], aantal: 3, hooguit: 2 }),
  },
  "Deze generatie: +1 aanval voor elk van je vloten": { geeft: { aanval: 1 } },
  "Deze generatie +2 aanval voor elke vloot met 3 schepen.": { geeft: { aanvalBijDrie: 2 } },
  "Deze generatie: als verdediger negeert je vloot 1 schade per gevechtsronde": { geeft: { negeerAlsVerdediger: 1 } },
  "Deze generatie slaan ratten jouw familie over; ze zoeken de volgende familie op dat spoor (§14)": { geeft: { zonderRatten: 1 } },
};

/** Vervaleffecten, ook op de letterlijke tekst. Eenvoudige teksten ("Verlies 2 geld") leest `opbrengst.ts`. */
const VERVAL: Record<string, Verval> = {
  "Je volgende infrastructuuractivatie kost 2 geld extra.": { wacht: "activering-duurder" },
  "Je volgende infrastructuuractivatie kost 2 geld minder.": { wacht: "activering-goedkoper" },
  "Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra.": { wacht: "techniek-duurder" },
  "Je volgende gridactie vervalt.": { wacht: "grid-vervalt", voer: laatGridactieVervallen },
  "In je volgende gridactie heeft je vloot +1 snelheid.": { wacht: "grid-sneller" },
  "De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt, betaal je 2 geld aan de pot.": { wacht: "laag-tol" },
  "Je volgende ontdekking kost 1 materiaal. Heb je dat niet, dan mag je niet ontdekken.": { wacht: "ontdek-tol" },
  "Je volgende factiebod leg je open neer.": { wacht: "bod-open" },
  "In de komende statusfase mag jij geen tegels beschermen tegen onderlopen.": { wacht: "geen-bescherming" },
  "Hij komt bij je liggen. Zet hem één keer in: +1 aanval in één gevechtsronde.": { wacht: "aanval" },
  "Hij komt bij je liggen. Zet hem één keer in: negeer 1 schade.": { wacht: "schild" },
  "Neem ze op voor 5 geld en krijg 1 tijdelijke populatie, of stuur ze door. Elke volgende familie betaalt 1 geld minder (5, 4, 3, 2). Wil niemand ze, dan vertrekken ze.": {
    zwerft: true,
    voer(tafel, speler, kaart) {
      const volgorde = tafel.staat.beurtvolgorde;
      const begin = volgorde.indexOf(speler);
      tafel.eerst({ doe: "opvang", kaart, wachtend: [...volgorde.slice(begin), ...volgorde.slice(0, begin)], prijs: PRIJS_VERSTEKELINGEN });
    },
  },
  "Een lading die niemand wil. Kies: houd hem en betaal 4 geld, of leg 2 geld op de kaart en stuur hem naar een familie die hem nog niet had. Wie hem houdt, krijgt het geld dat erop ligt.": {
    zwerft: true,
    voer: (tafel, speler, kaart) => tafel.eerst({ doe: "lading", kaart, speler, gehad: [speler], geld: 0 }),
  },
  "Haal alle schade van één van je vloten. Heb je geen schade, krijg dan 2 geld.": {
    voer(tafel, speler, kaart) {
      if (vlotenVan(tafel, speler).some((v) => v.schepen.some((x) => x.schade > 0))) tafel.eerst({ doe: "heel-vloot", speler });
      else tafel.geef(speler, [{ soort: "geld", aantal: 2 }], tafel.kaart(kaart).naam);
    },
  },
  "Eén schip naar jouw keuze krijgt 1 schade. Zou het sneuvelen of heb je geen schip, betaal dan 2 geld.": {
    voer(tafel, speler, kaart) {
      if (eigenSchepen(tafel, speler).length > 0) tafel.eerst({ doe: "sabotage", speler, kaart });
      else tafel.neem(speler, [{ soort: "geld", aantal: 2 }], false, tafel.kaart(kaart).naam);
    },
  },
  "Bekijk de bovenste 2 ontwikkelingskaarten en leg ze terug in de volgorde die jij wilt.": {
    voer: (tafel, speler) => tafel.eerst({ doe: "voorspel", speler }),
  },
  "Bekijk de bovenste kaart van het deck van laag 2 of laag 3 en leg hem terug.": { voer: (tafel, speler) => tafel.eerst({ doe: "bekijk-laag", speler }) },
  "Trek de bovenste laag-3-kaart en leg die op een leeg vakje naar keuze in laag 3, zonder schip. Is laag 3 vol, dan gebeurt er niets.": {
    voer(tafel, speler) {
      const deck = tafel.staat.laagdecks[3];
      if (deck.length === 0 || hemelplekken(tafel, 3, "zonder-schip").length === 0) return tafel.meld("ontdekking", "Laag 3 is vol of het deck is leeg; er gebeurt niets");
      const kaart = tafel.inhoud.hemellichamen.get(deck.shift()!)!;
      tafel.onthuld = true;
      tafel.meld("ontdekking", `${tafel.huis(speler)} ontdekt ${kaart.naam}`, speler);
      if (kaart.soort === "non-kaart") voerNonKaart(tafel, speler, kaart);
      else tafel.eerst({ doe: "plaats-hemel", speler, laag: 3, kaart: kaart.id, wijze: "zonder-schip", schip: null });
    },
  },
};

const zoek = <T>(lijst: Record<string, T>, tekst: string): T | null => (Object.hasOwn(lijst, tekst) ? lijst[tekst]! : null);
export const koopeffect = (tafel: Tafel, kaart: string) => zoek(KOOP, tafel.kaart(kaart).effecttekst);
export const vervaleffect = (tafel: Tafel, kaart: string) => zoek(VERVAL, tafel.kaart(kaart).vervaltekst);

/** De kaarten bij deze familie die nog op zo'n moment wachten. */
export const wachtend = (tafel: Tafel, speler: string, wacht: Wacht): Bezoek[] =>
  tafel.familie(speler).bezoek.filter((b) => b.wacht && vervaleffect(tafel, b.kaart)!.wacht === wacht);

/** Het moment is er: alle kaarten die erop wachtten zijn uitgewerkt. Geeft terug hoeveel het er waren. */
export function verbruik(tafel: Tafel, speler: string, wacht: Wacht): number {
  const kaarten = wachtend(tafel, speler, wacht);
  for (const bezoek of kaarten) {
    bezoek.wacht = false;
    tafel.meld("verval", `${tafel.kaart(bezoek.kaart).naam} is uitgewerkt bij ${tafel.huis(speler)}`, speler);
  }
  return kaarten.length;
}

/** De eerstvolgende gridactie van deze familie gaat niet door; dat kan nog in de lopende beurt zijn. */
export function laatGridactieVervallen(tafel: Tafel, speler: string): void {
  const { beurt } = tafel.staat;
  if (beurt?.speler !== speler || beurt.gridacties < 1 || wachtend(tafel, speler, "grid-vervalt").length === 0) return;
  beurt.gridacties = Math.max(0, beurt.gridacties - verbruik(tafel, speler, "grid-vervalt"));
}

/**
 * Wat een infrastructuuractivatie kost. TESTAANNAME: een P-tegel gebruiken en iets kopen op een tegel
 * tellen allebei als activatie; de Scheepswerf niet (README, vraag 26).
 */
export function activeringsprijs(tafel: Tafel, speler: string, prijs: number, techniek: boolean): number {
  const aantal = (wacht: Wacht) => wachtend(tafel, speler, wacht).length;
  const extra = aantal("activering-duurder") - aantal("activering-goedkoper") + (techniek ? aantal("techniek-duurder") : 0);
  return Math.max(0, prijs + TARIEF * extra - som(tafel, speler, "activeringskorting"));
}

export function betaalActivering(tafel: Tafel, speler: string, prijs: number, techniek: boolean): number {
  const kost = activeringsprijs(tafel, speler, prijs, techniek);
  tafel.familie(speler).geld -= kost;
  verbruik(tafel, speler, "activering-duurder");
  verbruik(tafel, speler, "activering-goedkoper");
  if (techniek) verbruik(tafel, speler, "techniek-duurder");
  return kost;
}

/** De Verstekelingen geven nu tijdelijke P, of na de reset als ze in ronde 5 vallen (§14). */
export function neemOp(tafel: Tafel, speler: string, kaart: string, prijs: number): void {
  tafel.neem(speler, [{ soort: "geld", aantal: prijs }], false, tafel.kaart(kaart).naam);
  if (tafel.staat.ronde === RONDES) tafel.familie(speler).latereP += 1;
  else tafel.geef(speler, [{ soort: "P", aantal: 1 }], tafel.kaart(kaart).naam);
  neemBezoek(tafel, speler, kaart);
}

/** Families waar de lading van het Handelsraad-lid nog heen kan. */
export const ladingnaar = (tafel: Tafel, { speler, gehad }: Extract<Stap, { doe: "lading" }>): string[] =>
  tafel.familie(speler).geld < TARIEF ? [] : tafel.staat.beurtvolgorde.filter((id) => !gehad.includes(id) && som(tafel, id, "zonderRatten") === 0);
