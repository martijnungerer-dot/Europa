import type { Conversie, MogelijkeZet, Zet } from "./staat.ts";
import { Regelfout, type Tafel } from "./tafel.ts";

type Beurtzet = Exclude<Zet, { soort: "antwoord" }>;
type ZetVan<S extends Beurtzet["soort"]> = Extract<Beurtzet, { soort: S }>;

interface Handeling<Z extends Beurtzet> {
  paragraaf: string;
  hoofdactie: boolean;
  /** Alle zetten van deze soort die op het bord aan te wijzen zijn, ook als ze nu niet mogen. */
  kandidaten(tafel: Tafel, speler: string): Z[];
  /** Waarom deze zet niet mag, of null. */
  weiger(tafel: Tafel, zet: Z): string | null;
  voer(tafel: Tafel, zet: Z): void;
}

const genoeg = (heb: number, nodig: number, wat: string) => (heb < nodig ? `Dit kost ${nodig} ${wat}; je hebt er ${heb}` : null);

const plekVan = (tafel: Tafel, kaart: string) => tafel.staat.lijn.indexOf(kaart) + 1;

function weigerPlek(tafel: Tafel, kaart: string): string | null {
  const plek = plekVan(tafel, kaart);
  if (plek === 0) return "Deze kaart ligt niet op de ontwikkelingslijn";
  return plek <= 3 ? "Kaarten op plek 1 t/m 3 mag je alleen bekijken" : null;
}

const koopprijs = (tafel: Tafel, kaart: string) => tafel.kaart(kaart).prijs - (plekVan(tafel, kaart) >= 8 ? 1 : 0);

function haalVanLijn(tafel: Tafel, kaart: string): void {
  const s = tafel.staat;
  s.lijn.splice(s.lijn.indexOf(kaart), 1);
  tafel.vulLijnAan();
}

const missieVan = (tafel: Tafel) => tafel.inhoud.missies.find((m) => m.id === tafel.staat.missie.id)!;

export function vpOpPositie(tafel: Tafel, positie: number): number {
  const { vpPerPositie } = missieVan(tafel);
  return vpPerPositie[Math.min(positie, vpPerPositie.length - 1)]!;
}

/** N − 1 vakjes; de drempel is de som van alle linkerposities (§8). */
export function barometerdrempel(tafel: Tafel): number {
  const vakjes = tafel.staat.beurtvolgorde.length - 1;
  return [...Array(vakjes).keys()].reduce((som, i) => som + vpOpPositie(tafel, i) * missieVan(tafel).prijsPerVp, 0);
}

const volgendeBijdrage = (tafel: Tafel) => vpOpPositie(tafel, tafel.staat.missie.links.length) * missieVan(tafel).prijsPerVp;

function betaalMissie(tafel: Tafel, speler: string, bedrag: number): void {
  tafel.familie(speler).geld -= bedrag;
  tafel.staat.pot += bedrag;
  tafel.staat.missie.barometer += bedrag;
}

/** Ruilkoersen met de pot (§12). De materialen komen uit en gaan naar de bank. */
const KOERSEN: Record<Conversie, { geld: number; materialen: number; invloed: number }> = {
  "materiaal-verkopen": { geld: 2, materialen: -1, invloed: 0 },
  "materiaal-kopen": { geld: -3, materialen: 1, invloed: 0 },
  "invloed-voor-geld": { geld: 2, materialen: 0, invloed: -1 },
  "invloed-voor-materiaal": { geld: 0, materialen: 1, invloed: -1 },
};
const CONVERSIES = Object.keys(KOERSEN) as Conversie[];
const RUILEN = [1, 2, 3].flatMap((aantal) => meervoud(CONVERSIES, aantal));

function meervoud<T>(lijst: T[], aantal: number): T[][] {
  if (aantal === 0) return [[]];
  return lijst.flatMap((x, i) => meervoud(lijst.slice(i), aantal - 1).map((rest) => [x, ...rest]));
}

const som = (getallen: number[]) => getallen.reduce((a, b) => a + b, 0);

const HANDELINGEN: { [S in Beurtzet["soort"]]: Handeling<ZetVan<S>> } = {
  bied: {
    paragraaf: "§6",
    hoofdactie: true,
    kandidaten: (tafel, speler) =>
      tafel.inhoud.facties.flatMap(({ id }) => ([1, 3, 5] as const).map((munt) => ({ soort: "bied", speler, factie: id, munt }))),
    weiger(tafel, { speler, factie, munt }) {
      if (!tafel.inhoud.facties.some((f) => f.id === factie)) return "Onbekende factie";
      if (![1, 3, 5].includes(munt)) return "Bied met een munt van 1, 3 of 5";
      return genoeg(tafel.familie(speler).geld, munt, "geld");
    },
    voer(tafel, { speler, factie, munt }) {
      const familie = tafel.familie(speler);
      familie.geld -= munt;
      familie.biedingen.push({ factie, munt });
      tafel.meld("bod", `${tafel.huis(speler)} biedt ${munt} geld op een geheime factie`, speler);
      tafel.fluister("eigen-bod", `Je biedt ${munt} geld op ${tafel.factie(factie)}`, speler);
    },
  },

  "koop-kaart": {
    paragraaf: "§14",
    hoofdactie: true,
    kandidaten: (tafel, speler) =>
      tafel.staat.lijn.flatMap((kaart) => [
        { soort: "koop-kaart" as const, speler, kaart, betaal: "geld" as const },
        ...(tafel.kaart(kaart).prijsP ? [{ soort: "koop-kaart" as const, speler, kaart, betaal: "P" as const }] : []),
      ]),
    weiger(tafel, { speler, kaart, betaal }) {
      const plek = weigerPlek(tafel, kaart);
      if (plek) return plek;
      const { voorwaarde, opbrengst, prijsP } = tafel.kaart(kaart);
      const familie = tafel.familie(speler);
      if (betaal !== "geld" && betaal !== "P") return "Betaal met geld of P";
      if (betaal === "P" && !prijsP) return "Deze kaart is niet met P te koop";
      return (
        tafel.tekort(speler, voorwaarde) ??
        (betaal === "P" ? genoeg(familie.P, prijsP!, "P") : genoeg(familie.geld, koopprijs(tafel, kaart), "geld")) ??
        (opbrengst ? null : "De motor kan het effect van deze kaart nog niet uitvoeren")
      );
    },
    voer(tafel, { speler, kaart, betaal }) {
      const familie = tafel.familie(speler);
      const { naam, opbrengst, prijsP } = tafel.kaart(kaart);
      if (betaal === "P") familie.P -= prijsP!;
      else familie.geld -= koopprijs(tafel, kaart);
      familie.kaarten.push(kaart);
      tafel.meld("koop", `${tafel.huis(speler)} koopt ${naam}`, speler);
      haalVanLijn(tafel, kaart);
      tafel.geef(speler, opbrengst!, naam);
    },
  },

  "koop-af": {
    paragraaf: "§14",
    hoofdactie: true,
    kandidaten: (tafel, speler) => tafel.staat.lijn.map((kaart) => ({ soort: "koop-af", speler, kaart })),
    weiger: (tafel, { speler, kaart }) =>
      weigerPlek(tafel, kaart) ?? genoeg(tafel.familie(speler).geld, tafel.kaart(kaart).afkoopprijs, "geld"),
    voer(tafel, { speler, kaart }) {
      const { naam, afkoopprijs, afkoopbonus } = tafel.kaart(kaart);
      tafel.familie(speler).geld -= afkoopprijs;
      tafel.staat.pot += afkoopprijs;
      tafel.staat.uitSpel.push(kaart);
      tafel.meld("afkoop", `${tafel.huis(speler)} koopt ${naam} af voor ${afkoopprijs} geld aan de pot`, speler);
      haalVanLijn(tafel, kaart);
      tafel.geef(speler, afkoopbonus, "afkoopbonus");
    },
  },

  "missie-links": {
    paragraaf: "§8",
    hoofdactie: true,
    kandidaten: (_, speler) => [{ soort: "missie-links", speler }],
    weiger(tafel, { speler }) {
      if (tafel.staat.missie.links.length >= tafel.staat.beurtvolgorde.length - 1) return "Alle vakjes aan de linkerkant zijn gevuld";
      return genoeg(tafel.familie(speler).geld, volgendeBijdrage(tafel), "geld");
    },
    voer(tafel, { speler }) {
      const bedrag = volgendeBijdrage(tafel);
      const familie = tafel.familie(speler);
      betaalMissie(tafel, speler, bedrag);
      familie.bijdrage += bedrag;
      familie.legitimiteit += missieVan(tafel).legitimiteit;
      tafel.staat.missie.links.push(speler);
      tafel.meld("missie", `${tafel.huis(speler)} draagt ${bedrag} geld bij aan de missie`, speler);
    },
  },

  "missie-rechts": {
    paragraaf: "§8",
    hoofdactie: true,
    kandidaten: (tafel, speler) => missieVan(tafel).versnellers.map((_, versneller) => ({ soort: "missie-rechts", speler, versneller })),
    weiger(tafel, { speler, versneller }) {
      const keuze = missieVan(tafel).versnellers[versneller];
      if (!keuze) return "Onbekende versneller";
      return (
        genoeg(tafel.familie(speler).geld, keuze.prijs, "geld") ??
        (keuze.opbrengst ? null : "De motor kan het effect van deze versneller nog niet uitvoeren")
      );
    },
    voer(tafel, { speler, versneller }) {
      const { naam, prijs, opbrengst } = missieVan(tafel).versnellers[versneller]!;
      betaalMissie(tafel, speler, prijs);
      tafel.meld("missie", `${tafel.huis(speler)} betaalt ${prijs} geld voor ${naam}`, speler);
      tafel.geef(speler, opbrengst!, naam);
    },
  },

  "publieke-werken": {
    paragraaf: "§9",
    hoofdactie: true,
    kandidaten: (_, speler) => [{ soort: "publieke-werken", speler }],
    weiger: (tafel, { speler }) => genoeg(tafel.familie(speler).P, 1, "P"),
    voer(tafel, { speler }) {
      const familie = tafel.familie(speler);
      familie.P -= 1;
      familie.vp += 1;
      familie.materialen += 3;
      tafel.staat.onderhoudsverlaging += 3;
      tafel.meld("publieke-werken", `${tafel.huis(speler)} doet Publieke Werken: 1 VP, 3 materialen en 3 minder onderhoud`, speler);
    },
  },

  ruil: {
    paragraaf: "§12",
    hoofdactie: true,
    kandidaten: (_, speler) => RUILEN.map((conversies) => ({ soort: "ruil", speler, conversies })),
    weiger(tafel, { speler, conversies }) {
      const familie = tafel.familie(speler);
      if (familie.ruilacties >= 1) return "Ruilen met de pot mag één keer per biedfase";
      if (!Array.isArray(conversies) || conversies.length < 1 || conversies.length > 3) return "Een ruilactie heeft 1 tot en met 3 conversies";
      if (!conversies.every((c) => CONVERSIES.includes(c))) return "Onbekende ruil";
      const koersen = conversies.map((c) => KOERSEN[c]);
      const kosten = (wat: "geld" | "materialen" | "invloed") => som(koersen.map((k) => Math.max(0, -k[wat])));
      const uitPot = som(koersen.map((k) => Math.max(0, k.geld)));
      return (
        genoeg(familie.geld, kosten("geld"), "geld") ??
        genoeg(familie.materialen, kosten("materialen"), "materialen") ??
        genoeg(familie.invloed, kosten("invloed"), "losse invloed") ??
        // TESTAANNAME: §12 zegt niet wat er gebeurt als de pot te weinig heeft (README, vraag 7).
        (tafel.staat.pot < uitPot ? `De pot heeft maar ${tafel.staat.pot} geld` : null)
      );
    },
    voer(tafel, { speler, conversies }) {
      const familie = tafel.familie(speler);
      for (const c of conversies) {
        familie.geld += KOERSEN[c].geld;
        familie.materialen += KOERSEN[c].materialen;
        familie.invloed += KOERSEN[c].invloed;
        tafel.staat.pot -= KOERSEN[c].geld;
      }
      familie.ruilacties += 1;
      tafel.meld("ruil", `${tafel.huis(speler)} ruilt met de pot: ${conversies.join(", ")}`, speler);
    },
  },

  corporatiekaart: {
    paragraaf: "§7",
    hoofdactie: true,
    kandidaten: (tafel, speler) => (tafel.familie(speler).acties.includes("corporatiekaart") ? [{ soort: "corporatiekaart", speler }] : []),
    weiger(tafel, { speler }) {
      if (!tafel.familie(speler).acties.includes("corporatiekaart")) return "Je hebt geen Corporatiekaart gewonnen";
      return tafel.staat.eventdecks.Corporatie!.length === 0 ? "Er zijn geen Corporatiekaarten meer" : null;
    },
    voer(tafel, { speler }) {
      const familie = tafel.familie(speler);
      const kaart = tafel.staat.eventdecks.Corporatie!.shift()!;
      familie.acties.splice(familie.acties.indexOf("corporatiekaart"), 1);
      familie.vp += 1;
      tafel.staat.tijdlijn.splice(1, 0, { kaart, plaatser: speler });
      tafel.onthuld = true;
      tafel.meld("event", `${tafel.huis(speler)} plaatst ${tafel.inhoud.events.get(kaart)!.naam} op de tijdlijn en krijgt 1 VP`, speler);
    },
  },

  "loge-wegsturen": {
    paragraaf: "§14",
    hoofdactie: true,
    kandidaten: (tafel, speler) =>
      tafel.familie(speler).bezoek.filter((b) => b.loge).map(({ kaart }) => ({ soort: "loge-wegsturen", speler, kaart })),
    weiger: (tafel, { speler, kaart }) =>
      tafel.familie(speler).bezoek.some((b) => b.loge && b.kaart === kaart) ? null : "Dit personage logeert niet bij je",
    voer(tafel, { speler, kaart }) {
      const familie = tafel.familie(speler);
      familie.bezoek = familie.bezoek.filter((b) => b.kaart !== kaart);
      tafel.staat.aflegstapel.push(kaart);
      tafel.meld("loge", `${tafel.huis(speler)} stuurt ${tafel.kaart(kaart).naam} weg`, speler);
    },
  },

  herstel: {
    paragraaf: "§13",
    hoofdactie: false,
    kandidaten: (tafel, speler) =>
      tafel.staat.tegels.filter((t) => !t.actief).map(({ id }) => ({ soort: "herstel", speler, tegel: id })),
    weiger(tafel, { speler, tegel }) {
      if (!tafel.staat.tegels.some((t) => t.id === tegel && !t.actief)) return "Deze tegel is niet ondergelopen";
      return genoeg(tafel.familie(speler).geld, tafel.tegel(tegel).level + 2, "geld");
    },
    voer(tafel, { speler, tegel }) {
      const { level, naam } = tafel.tegel(tegel);
      tafel.familie(speler).geld -= level + 2;
      tafel.staat.pot += level + 2;
      tafel.zetTegel(tegel, true);
      tafel.meld("herstel", `${tafel.huis(speler)} herstelt ${naam} voor ${level + 2} geld aan de pot`, speler);
    },
  },

  "legitimiteit-omzetten": {
    paragraaf: "§8",
    hoofdactie: false,
    kandidaten: (_, speler) => [{ soort: "legitimiteit-omzetten", speler }],
    weiger(tafel, { speler }) {
      const { legitimiteit, sporen } = tafel.familie(speler);
      return genoeg(legitimiteit, 1, "legitimiteit") ?? (sporen.I >= 10 ? "Je I-spoor staat al op 10" : null);
    },
    voer(tafel, { speler }) {
      tafel.familie(speler).legitimiteit -= 1;
      tafel.token(speler, "I", 1);
      tafel.meld("legitimiteit", `${tafel.huis(speler)} zet 1 legitimiteit om in 1 stap op het I-spoor`, speler);
    },
  },

  "beeindig-beurt": {
    paragraaf: "§6",
    hoofdactie: false,
    kandidaten: (_, speler) => [{ soort: "beeindig-beurt", speler }],
    weiger: () => null,
    voer(tafel, { speler }) {
      tafel.staat.beurt = null;
      tafel.meld("beurt", `${tafel.huis(speler)} beëindigt de beurt`, speler);
    },
  },
};

function vind(soort: string): Handeling<Beurtzet> {
  if (!Object.hasOwn(HANDELINGEN, soort)) throw new Regelfout(`Onbekende zet: ${soort}`);
  return HANDELINGEN[soort as Beurtzet["soort"]] as unknown as Handeling<Beurtzet>;
}

function reden(tafel: Tafel, handeling: Handeling<Beurtzet>, zet: Beurtzet): string | null {
  if (handeling.hoofdactie && tafel.staat.beurt!.hoofdacties < 1) return "Je hoofdactie van deze beurt is al gebruikt";
  return handeling.weiger(tafel, zet);
}

/** Alle zetten van de familie die aan de beurt is, met de reden als iets niet mag. */
export function beurtzetten(tafel: Tafel): MogelijkeZet[] {
  const { speler } = tafel.staat.beurt!;
  return Object.keys(HANDELINGEN).flatMap((soort) => {
    const handeling = vind(soort);
    return handeling
      .kandidaten(tafel, speler)
      .map((zet) => ({ zet, reden: reden(tafel, handeling, zet), paragraaf: handeling.paragraaf }));
  });
}

export function voerBeurtzetUit(tafel: Tafel, zet: Beurtzet): void {
  const handeling = vind(zet.soort);
  const { beurt } = tafel.staat;
  if (!beurt || beurt.speler !== zet.speler) throw new Regelfout("Je bent niet aan de beurt");
  const nee = reden(tafel, handeling, zet);
  if (nee) throw new Regelfout(`${nee} (${handeling.paragraaf})`);
  if (handeling.hoofdactie) beurt.hoofdacties -= 1;
  handeling.voer(tafel, zet);
}
