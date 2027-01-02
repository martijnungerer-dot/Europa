import { tol, type Bordregel } from "./bordpersonages.ts";
import { hemelplekken, trekTwee } from "./hemel.ts";
import { vlotenVan } from "./grid.ts";
import { gebruikKlaar, techniekkorting } from "./invloedskaarten.ts";
import { naarLinks, neemBezoek, voerNonKaart } from "./lijn.ts";
import { isWerkplaats, werkplaatstegel, type Hemellichaam } from "./inhoud.ts";
import type { Baat } from "./opbrengst.ts";
import type { Bezoek, Meekomer, Werkplaats } from "./staat.ts";
import { RONDES, type Tafel } from "./tafel.ts";
import { eigenSchepen, NOODSCHILD, RICHTLASER, som, type Doorlopend, type Techniek } from "./techniek.ts";
import { herstembaar } from "./wetten.ts";

/** Iets wat een gevallen personage pas later doet; zolang ligt de kaart met `wacht` bij de familie (§14). */
export type Wacht =
  | "activering-duurder" | "activering-goedkoper" | "techniek-duurder" | "grid-vervalt" | "grid-sneller"
  | "laag-tol" | "ontdek-tol" | "bod-open" | "geen-bescherming";

/** Effecten waarvoor je de gekochte kaart omdraait (§14, Tapsymbool). */
export type Tap = "aanval" | "evacuatie" | "berging" | "twee-munten" | "munt-verplaatsen" | "marker-hoger" | "bod-hoger" | "dichte-tegel" | "blokkade" | "aanval-bij-drie" | "basis-ability";

interface Verval {
  wacht?: Wacht;
  /** De kaart ligt pas bij een familie als die hem houdt. */
  zwerft?: true;
  /** De kaart bezoekt niemand, maar gaat op het bord liggen. */
  bord?: Bordregel;
  voer?(tafel: Tafel, speler: string, kaart: string): void;
}

interface Koop {
  /** Geldt zolang de gekochte kaart bij de familie ligt: deze generatie. */
  geeft?: Doorlopend;
  baten?: Baat[];
  tap?: Tap;
  /** De kaart draait aan het einde van elke ronde terug. */
  perRonde?: true;
  /** Waarom kopen nu niets oplevert. */
  weiger?(tafel: Tafel, speler: string): string | null;
  voer?(tafel: Tafel, speler: string): void;
}

const VOSS: Meekomer = { waarden: "3-4", fiche: null };
const SOLVEIG: Meekomer = { waarden: "2-2", fiche: "IN-engineering-bay-l1:fiche" };
const LEGITIMITEIT_WEGHALEN = 2;
const PRIJS_VERSTEKELINGEN = 5;
const MAX_VASTE_P = 3;
/** Zoveel geld scheelt een kaart die op je volgende activatie of aankoop wacht. */
const TARIEF = { "activering-duurder": 4, "activering-goedkoper": 2, "techniek-duurder": 2 } as const;
const WERKPLAATSKORTING = 1;

const geefFiches = (level: number, aantal: number): Koop => ({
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

const SPECULATIE = 3;
const werkplaats = (tafel: Tafel, soort: Werkplaats["soort"]) => tafel.staat.werkplaatsen.find((w) => w.soort === soort);
const isEigen = (tafel: Tafel, speler: string, soort: Werkplaats["soort"]) => (werkplaats(tafel, soort)?.eigenaar === speler ? "Deze werkplaats is al van jou" : null);
/** Een werkplaats komt als gewone tegel op het bord (§9). */
export function legWerkplaats(tafel: Tafel, nieuw: Werkplaats): void {
  const { soort, eigenaar } = nieuw;
  tafel.staat.werkplaatsen.push(nieuw);
  tafel.staat.tegels.push({ id: werkplaatstegel(soort), actief: true, koper: eigenaar });
}
/** Ligt de werkplaats er al, dan gaat zij naar wie het personage nu koopt (Bijlage C). */
function neemOver(tafel: Tafel, speler: string, soort: Werkplaats["soort"]): boolean {
  const ligt = werkplaats(tafel, soort);
  if (!ligt) return false;
  ligt.eigenaar = speler;
  tafel.staat.tegels.find((t) => t.id === werkplaatstegel(soort))!.koper = speler;
  tafel.meld("werkplaats", `${tafel.huis(speler)} neemt ${WERKPLAATSNAAM[soort]} over`, speler);
  return true;
}
export const tinkerplekken = (tafel: Tafel): string[] => tafel.staat.tegels.map((t) => t.id).filter((id) => tafel.tegel(id).level <= 2 && !isWerkplaats(id));
export const WERKPLAATSNAAM: Record<Werkplaats["soort"], string> = { koeriersdienst: "de Koeriersdienst", "vashti-fabriek": "de Vashti Fabriek", tinkerwerkplaats: "de Tinkerwerkplaats" };
const geefWerkplaats = (soort: "koeriersdienst" | "vashti-fabriek"): Koop => ({
  weiger: (tafel, speler) => isEigen(tafel, speler, soort),
  voer(tafel, speler) {
    if (neemOver(tafel, speler, soort)) return;
    legWerkplaats(tafel, { soort, eigenaar: speler });
    tafel.meld("werkplaats", `${tafel.huis(speler)} legt ${WERKPLAATSNAAM[soort]} neer`, speler);
  },
});

const isHemellichaam = (tafel: Tafel) => (kaart: string) => tafel.inhoud.hemellichamen.get(kaart)!.soort === "hemellichaam";

/**
 * Koopeffecten, op de letterlijke tekst uit `data/`. Verandert daar een tekst, dan kent de motor
 * haar niet meer en is de kaart niet te koop, tot het effect hier is nagelopen.
 */
const KOOP: Record<string, Koop> = {
  "+1 tijdelijke P en 2 materialen (smokkelwaar), direct.": { baten: [{ soort: "P", aantal: 1 }, { soort: "materialen", aantal: 2 }] },
  "+2 tijdelijke P, direct. Geen overbevolkingsstraf.": { baten: [{ soort: "P", aantal: 2 }] },
  "Verhoog je vaste P-voorraad met 1, tot maximaal 3.": vastePopulatie,
  "Direct +1 tijdelijke P en +1 invloed (resource). In statusfase stap 9, na de reset, nog eens +1 tijdelijke P voor de volgende biedfase.": {
    baten: [{ soort: "P", aantal: 1 }, { soort: "invloed", aantal: 1 }],
    voer: (tafel, speler) => void (tafel.familie(speler).latereP += 1),
  },
  "Plaats direct 1 L1-technologiefiche gratis op een schip zonder tech — ook als dat schip al op de grid staat": geefFiches(1, 1),
  "Plaats direct 2 L1-technologiefiches gratis op twee verschillende schepen zonder tech": geefFiches(1, 2),
  "Plaats gratis 1 L2-technologiefiche op een schip zonder tech": geefFiches(2, 1),
  "Ontvang direct 1 Level 1-upgrade naar keuze — buiten de voorraad en de first-come blokkering om. Afkopen gaat altijd met geld, nooit met P.":
    geefTechniek("upgrade", 1),
  "Ontvang direct 1 Level 2-upgrade naar keuze, zonder bijbetaling — buiten voorraad en blokkering om": geefTechniek("upgrade", 2),
  "Ontvang direct 1 L1-enginekaart naar keuze, zonder bijbetaling — buiten voorraad en blokkering om": geefTechniek("engine", 1),
  "Deze generatie kosten jouw infrastructuuractivaties 2 geld minder (minimum 0).": { geeft: { activeringskorting: 2 } },
  "Jouw Reach geldt deze generatie als +1 (maximum 3)": { geeft: { reach: 1 } },
  "Trek laag-2-kaarten tot je een hemellichaam hebt; schud de andere getrokken kaarten terug. Leg het in laag 2 over een hemellichaam of op een leeg vakje, waar geen vloot staat. Een leeg vakje mag alleen als het maximum van laag 2 (§11) nog niet is bereikt. Verwijder een bedekt hemellichaam uit het spel. Schip: 3-4. Dit schip start in de Dokring en vliegt meteen gratis naar het nieuwe hemellichaam (§11, Meekomend schip), ook als je al aan je vlootlimiet zit (daarna §11, schepen boven de limiet)": {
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
  "Trek 2 laag-3-kaarten, kies er 1 en plaats hem op een leeg vakje naar keuze in laag 3. Schip: 2-2 met RCS Stuwers. Dit schip start in de Dokring en vliegt meteen gratis naar het nieuwe hemellichaam (§11, Meekomend schip), ook als je al aan je vlootlimiet zit (daarna §11, schepen boven de limiet).": {
    weiger(tafel) {
      if (hemelplekken(tafel, 3, "leeg-desnoods-over").length === 0) return "Er is in laag 3 geen vakje waar een kaart bij kan";
      return tafel.staat.laagdecks[3].some((k) => tafel.inhoud.hemellichamen.get(k)!.soort !== "non-kaart") ? null : "In het deck van laag 3 ligt geen hemellichaam meer";
    },
    voer(tafel, speler) {
      const kaarten = trekTwee(tafel, speler, 3);
      tafel.eerst({ doe: "kies-hemel", speler, laag: 3, kaarten, wijze: "leeg-desnoods-over", schip: SOLVEIG });
    },
  },
  "Schip: 4-3. Rhea brengt een 4-3 mee, in een vloot naar keuze in de Dokring": { voer: (tafel, speler) => tafel.eerst({ doe: "schip", speler, waarden: "4-3" }) },
  // TESTAANNAME: het effect geldt de hele ronde waarin je tapt en tappen kost niets, dus het geldt altijd (README, vraag 30).
  "Deze generatie, 1× per ronde: één van je vloten passeert één blokkade zonder te vechten.": { tap: "blokkade", perRonde: true },
  "Deze generatie, 1× per ronde, na een gevecht: krijg 1 materiaal per schip dat daarin is gesneuveld (van elke speler).": { tap: "berging", perRonde: true },
  "1×: +2 aanval voor één schip in één gevechtsronde.": { tap: "aanval" },
  "1×, tijdens een gevecht, vóór het verdelen van de schade: verplaats één van je schepen van de grid naar de basis.": { tap: "evacuatie" },
  "1×: plaats in één biedactie twee munten, op twee verschillende facties. Je betaalt beide munten.": { tap: "twee-munten" },
  "1×, na de onthulling en vóór de factieresolutie: verplaats één van je eigen geplaatste munten naar een andere factie.": { tap: "munt-verplaatsen" },
  "Bij de komende factieresolutie: kies één factie waar je 2e of 3e staat en plaats je marker daar 1 plaats hoger (2e telt als 1e, 3e als 2e).": { tap: "marker-hoger" },
  "1×, na de onthulling en vóór de factieresolutie: +2 op je totaalbod bij één factie waar je 1e, 2e of 3e staat (§7).": { tap: "bod-hoger" },
  "1×: gebruik een tegel die deze biedfase al door een ander is gebruikt. Dat is je gewone hoofdactie; kosten, voorwaarden en voorraad blijven gelden.": { tap: "dichte-tegel" },
  "Kies: herstel gratis 1 ondergelopen tegel, of krijg 2 materialen.": { voer: (tafel, speler) => tafel.eerst({ doe: "herstel-of-materialen", speler, aantal: 2 }) },
  "Reserveer 1 kaart van de ontwikkelingslijn; alleen jij mag hem later deze generatie kopen, met 2 geld korting": {
    voer: (tafel, speler) => tafel.eerst({ doe: "reserveer", speler }),
  },
  "Deze generatie tel je +3 invloed bij elke gelijke stand die met invloed wordt beslist": { geeft: { gelijkspel: 3 } },
  "Wijs een geldende wet aan. Aan het einde van deze ronde stemt de tafel er opnieuw over. +2 stemkracht bij elke wetstemming deze generatie.": {
    geeft: { stemkracht: 2 },
    // TESTAANNAME: is er geen wet om opnieuw over te stemmen, dan geeft Corwin alleen de stemkracht (README, vraag 85).
    voer(tafel, speler) {
      if (herstembaar(tafel).length > 0) tafel.eerst({ doe: "kies-herstemming", speler });
    },
  },
  "Lever 2 legitimiteit in en haal 1 geldende wet weg. Die kaart gaat uit het spel.": {
    weiger(tafel, speler) {
      const { legitimiteit } = tafel.familie(speler);
      if (legitimiteit < LEGITIMITEIT_WEGHALEN) return `Dit kost ${LEGITIMITEIT_WEGHALEN} legitimiteit; je hebt er ${legitimiteit}`;
      return tafel.staat.wetten.aangenomen.length === 0 ? "Er geldt nog geen wet" : null;
    },
    voer(tafel, speler) {
      tafel.familie(speler).legitimiteit -= LEGITIMITEIT_WEGHALEN;
      tafel.eerst({ doe: "kies-weghalen", speler });
    },
  },
  "Deze generatie een 2e ruilactie met de pot toegestaan.": { geeft: { ruilacties: 1 } },
  "Deze generatie geldt elke koopvoorwaarde voor ontwikkelingskaarten en technologiefiches als 1 lager (minimum 0) — infrastructuur en Reach blijven ongemoeid": {
    geeft: { voorwaardekorting: 1 },
  },
  "3 non-populatietokens naar keuze (max 2 op hetzelfde spoor).": {
    voer: (tafel, speler) => tafel.eerst({ doe: "kies-token", speler, uit: ["G", "T", "D", "I"], aantal: 3, hooguit: 2 }),
  },
  "Deze generatie: +1 aanval voor elk van je vloten": { geeft: { aanval: 1 } },
  "Deze generatie, 1× per ronde: +2 aanval voor één vloot met 3 schepen, in één gevechtsronde.": { tap: "aanval-bij-drie", perRonde: true },
  "Deze generatie: als verdediger negeert je vloot 1 schade per gevechtsronde": { geeft: { negeerAlsVerdediger: 1 } },
  "Deze generatie slaat rood verval jouw familie over; het zoekt de volgende familie op dat spoor (§14)": { geeft: { zonderRood: 1 } },
  "Deze generatie mag jij als eerste kiezen bij het Noodprotocol, ongeacht bijdragescore.": { geeft: { eerstInNood: 1 } },
  "Deze generatie zijn jouw ruilacties margevrij en onbeperkt in volume: materialen kopen voor 2 (i.p.v. 3), invloed inleveren voor 3 (i.p.v. 2), geen conversielimiet. De actielimiet (1 ruilactie per biedfase) blijft gelden": {
    geeft: { margevrij: 1 },
  },
  "Verkoop deze generatie tot 3 materialen aan de pot voor 3 geld elk (i.p.v. 2); deze verkopen kosten geen ruilactie": {
    voer: (tafel, speler) => void (tafel.familie(speler).speculatie += SPECULATIE),
  },
  "Bij de komende resolutie: ontvang de basis ability van één factie naar keuze waarin je níét in de top 3 eindigde (actief in de volgende biedfase)": { tap: "basis-ability" },
  "Legt de infrastructuur Koeriersdienst neer (Level 1, buiten de plekkenformule, permanent, factietoken). 1× per biedfase, first-come, door elke speler te gebruiken: betaal 2 geld aan de eigenaar → trek 1 invloedskaart (§14). De eigenaar betaalt niets. De handlimiet van 5 geldt pas in statusfase stap 9.":
    geefWerkplaats("koeriersdienst"),
  "Legt de Vashti Fabriek neer, een tweede Scheepswerf met het icoontje van de eigenaar (gemeenschappelijk, buiten de plekkenformule). Iedereen mag er als gridactie tot 3 schepen voor één vloot kopen, met 1 geld korting per aankoop; koopt een andere speler er, dan krijgt de eigenaar 1 geld (permanent, factietoken).":
    geefWerkplaats("vashti-fabriek"),
  "Kies 1 bestaande L1/L2-tegel; leg de Tinkerwerkplaats ernaast (buiten de plekkenformule): zelfde actie, activering 1 goedkoper, voor iedereen — maar elke activering door een ander levert jou 1 geld op (permanent; markeer met factietoken).": {
    weiger: (tafel, speler) => isEigen(tafel, speler, "tinkerwerkplaats") ?? (tinkerplekken(tafel).length > 0 ? null : "Er ligt geen tegel van level 1 of 2"),
    voer(tafel, speler) {
      if (!neemOver(tafel, speler, "tinkerwerkplaats")) tafel.eerst({ doe: "tinkerplek", speler });
    },
  },
};

/** Vervaleffecten, ook op de letterlijke tekst. Eenvoudige teksten ("Verlies 2 geld") leest `opbrengst.ts`. */
const VERVAL: Record<string, Verval> = {
  "Je volgende infrastructuuractivatie kost 4 geld extra.": { wacht: "activering-duurder" },
  "Je volgende infrastructuuractivatie kost 2 geld minder.": { wacht: "activering-goedkoper" },
  "Je volgende upgrade, technologiefiche of enginekaart kost 2 geld extra.": { wacht: "techniek-duurder" },
  "Je volgende gridactie vervalt.": { wacht: "grid-vervalt", voer: laatGridactieVervallen },
  "In je volgende gridactie heeft je vloot +1 snelheid.": { wacht: "grid-sneller" },
  "De volgende keer dat een vloot van jou vanuit een lagere laag in laag 2 of 3 komt, betaal je 4 geld aan de pot.": { wacht: "laag-tol" },
  "Je volgende ontdekking kost 2 materialen. Heb je die niet, dan mag je niet ontdekken.": { wacht: "ontdek-tol" },
  "Bekijk de bovenste kaart van de gesloten wetsstapel. Laat hem liggen of leg hem onderop.": { voer: (tafel, speler) => tafel.eerst({ doe: "wetsstapel", speler }) },
  "Je volgende factiebod leg je open neer.": { wacht: "bod-open" },
  "In de komende statusfase mag jij geen tegels beschermen tegen onderlopen.": { wacht: "geen-bescherming" },
  "Plaats een Richtlaser-fiche op een schip zonder tech.": { voer: (tafel, speler) => tafel.eerst({ doe: "gratis-fiche", speler, level: 0, aantal: 1, fiche: RICHTLASER }) },
  "Plaats een Noodschild-fiche op een schip zonder tech.": { voer: (tafel, speler) => tafel.eerst({ doe: "gratis-fiche", speler, level: 0, aantal: 1, fiche: NOODSCHILD }) },
  "Neem ze op voor 5 geld en krijg 1 tijdelijke populatie, of geef ze door naar links. Elke volgende familie betaalt 1 geld minder (5, 4, 3, 2). Wil niemand ze, dan vertrekken ze.": {
    zwerft: true,
    voer(tafel, speler, kaart) {
      tafel.eerst({ doe: "opvang", kaart, wachtend: naarLinks(tafel, speler), prijs: PRIJS_VERSTEKELINGEN });
    },
  },
  "Een lading die niemand wil. Kies: houd hem en betaal 6 geld, of leg 4 geld op de kaart en geef hem door naar links. Wie hem houdt, krijgt het geld dat erop ligt.": {
    zwerft: true,
    voer(tafel, speler, kaart) {
      const wachtend = naarLinks(tafel, speler).filter((id) => id === speler || som(tafel, id, "zonderRood") === 0);
      tafel.eerst({ doe: "lading", kaart, wachtend, geld: 0 });
    },
  },
  "Haal alle schade van één van je vloten. Heb je geen schade, krijg dan 2 geld.": {
    voer(tafel, speler, kaart) {
      if (vlotenVan(tafel, speler).some((v) => v.schepen.some((x) => x.schade > 0))) tafel.eerst({ doe: "heel-vloot", speler });
      else tafel.geef(speler, [{ soort: "geld", aantal: 2 }], tafel.kaart(kaart).naam);
    },
  },
  "Eén schip naar jouw keuze krijgt 2 schade.": {
    voer(tafel, speler, kaart) {
      if (eigenSchepen(tafel, speler).length > 0) tafel.eerst({ doe: "sabotage", speler, kaart });
      else tafel.meld("verval", `${tafel.huis(speler)} heeft geen schip; er gebeurt niets`, speler);
    },
  },
  "Kies: betaal 4 geld soldij of verlies 1 schip naar jouw keuze.": { voer: (tafel, speler, kaart) => tafel.eerst({ doe: "soldij", speler, kaart }) },
  "Bekijk de bovenste 2 ontwikkelingskaarten en leg ze in dezelfde volgorde terug.": {
    voer(tafel, speler) {
      const s = tafel.staat;
      if (s.ontwikkelstapel.length < 2) {
        s.ontwikkelstapel.push(...tafel.schud(s.aflegstapel));
        s.aflegstapel = [];
      }
      tafel.onthuld = true;
      const namen = s.ontwikkelstapel.slice(0, 2).map((k) => tafel.kaart(k).naam);
      tafel.meld("verkenning", `${tafel.huis(speler)} bekijkt de bovenste 2 ontwikkelingskaarten`, speler);
      tafel.fluister("verkenning", `Bovenop liggen, in deze volgorde: ${namen.join(" en ")}`, speler);
    },
  },
  "Leg de bovenste kaart van het deck van laag 2 of laag 3 op een leeg vakje naar keuze in die laag. Is die laag vol, dan gebeurt er niets.": {
    voer: (tafel, speler) => tafel.eerst({ doe: "leg-laag", speler }),
  },
  "Trek de bovenste laag-3-kaart en leg die op een leeg vakje naar keuze in laag 3, zonder schip. Is laag 3 vol, dan gebeurt er niets.": {
    voer: (tafel, speler) => legBovenste(tafel, speler, 3),
  },
  "Trek de bovenste laag-2-kaart. De speler die vooraan staat op het I-spoor (bij gelijke stand wie het eerst komt in de beurtvolgorde; losse invloed telt niet mee) legt die op een leeg vakje naar keuze in laag 2, mét piratenschip. Is er in laag 2 geen plaats meer voor een kaart, trek dan geen kaart: die speler plaatst het piratenschip op een vakje naar keuze in laag 2 waar geen vloot staat. Piratenschip: 4-3.": {
    voer(tafel, speler) {
      const deck = tafel.staat.laagdecks[2];
      if (deck.length === 0 || hemelplekken(tafel, 2, "leeg").length === 0) return tafel.eerst({ doe: "piraat-plek", speler, leeg: false });
      const kaart = trekBovenste(tafel, speler, 2);
      if (kaart.soort !== "non-kaart") return tafel.eerst({ doe: "plaats-hemel", speler, laag: 2, kaart: kaart.id, wijze: "leeg", schip: "piraat" });
      // TESTAANNAME: na een non-kaart komt het piratenschip op een leeg vakje zonder hemellichaam (README, vraag 32).
      tafel.eerst({ doe: "piraat-plek", speler, leeg: true });
      voerNonKaart(tafel, speler, kaart);
    },
  },
  "Leg Mei op een actieve tegel. Die tegel sluit niet meer na gebruik: iedereen mag hem gebruiken, ook als hij deze biedfase al gebruikt is.": {
    bord: { effect: "open", plek: "tegel", blokjes: 0 },
  },
  "Kies level 1 of level 2. Elke activatie en elke aankoop op een tegel van dat level kost 1 geld extra, aan de pot. Weg na 1 blokje: die familie krijgt 1 materiaal.": {
    bord: { effect: "duurder", plek: "level", blokjes: 1, beloning: [{ soort: "materialen", aantal: 1 }] },
  },
  "Elke familie wint hooguit 1 factie. Een andere 1e plek geeft de beloning van de 2e plek. Weg na 3 blokjes: elke familie met een blokje krijgt 1 legitimiteitstoken.": {
    bord: { effect: "een-winst", plek: "facties", blokjes: 3, beloning: [{ soort: "legitimiteit", aantal: 1 }] },
  },
  "Leg Livia bij een factie. Zij doet daar bij de factieresolutie mee met een bod van 6; de plaats die zij haalt, is bezet. Weg na 2 blokjes: elke familie met een blokje krijgt 1 invloedskaart.": {
    bord: { effect: "meebieden", plek: "factie", blokjes: 2, beloning: [{ soort: "invloedskaarten", aantal: 1 }] },
  },
  "Leg Amara op een actieve tegel. Niemand kan die tegel gebruiken. Weg na 2 blokjes van 2 verschillende families: de laatste gebruikt de tegel meteen, zonder extra hoofdactie; de andere krijgt 1 losse invloed.": {
    bord: { effect: "dicht", plek: "tegel", blokjes: 2, verschillend: true, beloning: [{ soort: "invloed", aantal: 1 }] },
  },
};

function trekBovenste(tafel: Tafel, speler: string, laag: 2 | 3): Hemellichaam {
  const kaart = tafel.inhoud.hemellichamen.get(tafel.staat.laagdecks[laag].shift()!)!;
  tafel.onthuld = true;
  tafel.meld("ontdekking", `${tafel.huis(speler)} ontdekt ${kaart.naam}`, speler);
  return kaart;
}

/** Een kaart van het laagdeck op een leeg vakje naar keuze, zonder schip. */
export function legBovenste(tafel: Tafel, speler: string, laag: 2 | 3): void {
  if (tafel.staat.laagdecks[laag].length === 0 || hemelplekken(tafel, laag, "zonder-schip").length === 0) {
    return tafel.meld("ontdekking", `Laag ${laag} is vol of het deck is leeg; er gebeurt niets`);
  }
  const kaart = trekBovenste(tafel, speler, laag);
  if (kaart.soort === "non-kaart") voerNonKaart(tafel, speler, kaart);
  else tafel.eerst({ doe: "plaats-hemel", speler, laag, kaart: kaart.id, wijze: "zonder-schip", schip: null });
}

const zoek = <T>(lijst: Record<string, T>, tekst: string): T | null => (Object.hasOwn(lijst, tekst) ? lijst[tekst]! : null);
export const koopeffect = (tafel: Tafel, kaart: string) => zoek(KOOP, tafel.kaart(kaart).effecttekst);
export const vervaleffect = (tafel: Tafel, kaart: string) => zoek(VERVAL, tafel.kaart(kaart).vervaltekst);

/** De gekochte kaarten van deze familie met dit effect die nog niet omgedraaid zijn. */
export function tapbaar(tafel: Tafel, speler: string, tap: Tap): string[] {
  const { kaarten, getapt } = tafel.familie(speler);
  return kaarten.filter((id) => koopeffect(tafel, id)?.tap === tap && !getapt.includes(id));
}

export function draaiOm(tafel: Tafel, speler: string, kaart: string): void {
  tafel.familie(speler).getapt.push(kaart);
  tafel.meld("tap", `${tafel.huis(speler)} gebruikt ${tafel.kaart(kaart).naam}`, speler);
}

/** Aan het einde van elke ronde draaien de kaarten terug die 1× per ronde werken (§14). */
export function draaiTerug(tafel: Tafel): void {
  for (const familie of Object.values(tafel.staat.families)) familie.getapt = familie.getapt.filter((id) => !koopeffect(tafel, id)!.perRonde);
}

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
 * Wat een infrastructuuractivatie kost: een tegel gebruiken of er iets kopen, ook op de Scheepswerf (§9).
 * Korting gaat van het hele bedrag af, ook van het geld van Kaan (§14).
 */
export function activeringsprijs(tafel: Tafel, speler: string, tegel: string, prijs: number, techniek: Techniek["soort"] | null): number {
  return prijsMetKaarten(tafel, speler, tegel, prijs, techniek).prijs;
}

const WERF = "IN-scheepswerf-l1";
/** Een aankoop op een tegel: techniek, of schepen en verdedigingswerken op de Scheepswerf. De actie van een tegel is dat niet (§14). */
const isAankoop = (tegel: string, techniek: Techniek["soort"] | null) => techniek !== null || tegel === WERF;

/** De prijs, wat de korting van afgekochte personages scheelt, en welke invloedskaarten die lager maken; hun korting komt als laatste (§14). */
function prijsMetKaarten(tafel: Tafel, speler: string, tegel: string, prijs: number, techniek: Techniek["soort"] | null): { prijs: number; effecten: string[]; bespaard: number } {
  const scheelt = (wacht: keyof typeof TARIEF) => TARIEF[wacht] * wachtend(tafel, speler, wacht).length;
  const extra = scheelt("activering-duurder") - scheelt("activering-goedkoper") + (techniek ? scheelt("techniek-duurder") : 0);
  const zonder = Math.max(0, prijs + tol(tafel, tegel) + extra - som(tafel, speler, "activeringskorting") - (tafel.werkplaats ? WERKPLAATSKORTING : 0));
  const kost = isAankoop(tegel, techniek) ? Math.max(0, zonder - tafel.familie(speler).tegelkorting) : zonder;
  return { bespaard: zonder - kost, ...(techniek ? techniekkorting(tafel, speler, techniek, kost) : { prijs: kost, effecten: [] }) };
}

/** Betaalt een activatie of aankoop; het geld van Kaan gaat naar de pot, de rest naar de bank. */
export function betaalOpTegel(tafel: Tafel, speler: string, tegel: string, kost: number): void {
  tafel.familie(speler).geld -= kost;
  tafel.staat.pot += Math.min(kost, tol(tafel, tegel));
}

export function betaalActivering(tafel: Tafel, speler: string, tegel: string, prijs: number, techniek: Techniek["soort"] | null): number {
  const { prijs: kost, effecten, bespaard } = prijsMetKaarten(tafel, speler, tegel, prijs, techniek);
  // Kost de aankoop geen geld, dan bewaar je de korting.
  if (bespaard > 0) tafel.familie(speler).tegelkorting = 0;
  for (const effect of effecten) gebruikKlaar(tafel, speler, effect);
  betaalOpTegel(tafel, speler, tegel, kost);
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
