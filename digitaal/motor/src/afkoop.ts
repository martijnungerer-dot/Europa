import { extraGridactie } from "./biedfase.ts";
import { vlotenVan, vlootVan } from "./grid.ts";
import type { Afhandeling, StapVan } from "./staat.ts";
import type { Tafel } from "./tafel.ts";

const TEGELKORTING = 4;
const KIJKKAARTEN = 2;

type Afkoop = (tafel: Tafel, speler: string, naam: string) => void;

const heelVloot: Afkoop = (tafel, speler) => {
  if (vlotenVan(tafel, speler).some((v) => v.schepen.some((x) => x.schade > 0))) tafel.eerst({ doe: "heel-vloot", speler });
};

/**
 * Bijzondere opbrengsten van afkopen (§14), op de letterlijke tekst uit `data/`. "niets" en
 * eenvoudige teksten ("1 T-token") leest `inhoud.ts`.
 */
const AFKOOP: Record<string, Afkoop> = {
  "1 gridactie": (tafel, speler, naam) => extraGridactie(tafel, speler, naam, "afkoop"),
  "1 materiaal, en repareer één vloot": (tafel, speler, naam) => {
    heelVloot(tafel, speler, naam);
    tafel.geef(speler, [{ soort: "materialen", aantal: 1 }], naam);
  },
  "je volgende aankoop op een tegel kost 4 geld minder": (tafel, speler) => {
    tafel.familie(speler).tegelkorting += TEGELKORTING;
    tafel.meld("afkoop", `De volgende aankoop van ${tafel.huis(speler)} op een tegel kost ${TEGELKORTING} geld minder`, speler);
  },
  "herstel gratis 1 ondergelopen tegel, of krijg 1 materiaal": (tafel, speler) => tafel.eerst({ doe: "herstel-of-materialen", speler, aantal: 1 }),
  "één van je vloten heeft deze generatie +1 snelheid": (tafel, speler) => tafel.eerst({ doe: "snelle-vloot", speler }),
  "plaats een basisschip naar keuze (2-1 of 1-2) in de Dokring": (tafel, speler) => tafel.eerst({ doe: "schip", speler }),
  "reserveer de bovenste ontwikkelingskaart; je mag hem deze generatie kopen met 2 geld korting": (tafel, speler) => {
    const s = tafel.staat;
    if (s.ontwikkelstapel.length === 0) s.ontwikkelstapel.push(...tafel.schud(s.aflegstapel.splice(0)));
    const kaart = s.ontwikkelstapel.shift();
    if (!kaart) return;
    tafel.onthuld = true;
    tafel.familie(speler).reserveringen.push(kaart);
    tafel.meld("reservering", `${tafel.huis(speler)} reserveert ${tafel.kaart(kaart).naam}`, speler);
  },
  "bekijk de bovenste 2 kaarten van laag 2 of 3 en leg ze terug in een volgorde naar keuze": (tafel, speler) => tafel.eerst({ doe: "kijk-laag", speler }),
  "kies 1 tegel; die kan deze generatie niet onderlopen": (tafel, speler) => tafel.eerst({ doe: "tegel-beschermen", speler }),
};

/** Kent de motor deze tekst? Een test loopt alle kaarten na. */
export const kentAfkoop = (tekst: string): boolean => Object.hasOwn(AFKOOP, tekst);

export function voerAfkoop(tafel: Tafel, speler: string, kaart: string): void {
  const { naam, afkoopbonus, afkooptekst } = tafel.kaart(kaart);
  if (afkoopbonus === null) AFKOOP[afkooptekst]!(tafel, speler, naam);
  else if (afkoopbonus.length > 0) tafel.geef(speler, afkoopbonus, "afkoopbonus");
}

type Afkoopstap = "snelle-vloot" | "tegel-beschermen" | "kijk-laag" | "laagvolgorde";
export const AFKOOPSTAPPEN: { [D in Afkoopstap]: Afhandeling<StapVan<D>> } = {
  "snelle-vloot": {
    voer(tafel, { speler }) {
      const opties = vlotenVan(tafel, speler).map((v) => v.id);
      if (opties.length > 0) return { speler, tekst: "Welke vloot heeft deze generatie +1 snelheid?", opties };
      tafel.meld("afkoop", `${tafel.huis(speler)} heeft geen vloot; er gebeurt niets`, speler);
    },
    antwoord(tafel, { speler }, keuze) {
      const vloot = vlootVan(tafel, keuze as string)!;
      vloot.snel = (vloot.snel ?? 0) + 1;
      tafel.meld("afkoop", `Een vloot van ${tafel.huis(speler)} heeft deze generatie +1 snelheid`, speler);
    },
  },
  "tegel-beschermen": {
    voer(tafel, { speler }) {
      const opties = tafel.staat.tegels.filter((t) => t.actief && !tafel.staat.beschermd.includes(t.id)).map((t) => t.id);
      if (opties.length > 0) return { speler, tekst: "Welke tegel kan deze generatie niet onderlopen?", opties };
    },
    antwoord(tafel, { speler }, keuze) {
      tafel.staat.beschermd.push(keuze as string);
      tafel.meld("bescherming", `${tafel.tegel(keuze as string).naam} kan deze generatie niet onderlopen`, speler);
    },
  },
  "kijk-laag": {
    voer(tafel, { speler }) {
      const opties = ([2, 3] as const).filter((laag) => tafel.staat.laagdecks[laag].length > 0).map((laag) => ({ laag }));
      if (opties.length > 0) return { speler, tekst: "Van welk laagdeck bekijk je de bovenste 2 kaarten?", opties };
    },
    antwoord(tafel, { speler }, keuze) {
      const { laag } = keuze as { laag: 2 | 3 };
      const boven = tafel.staat.laagdecks[laag].slice(0, KIJKKAARTEN);
      tafel.onthuld = true;
      tafel.meld("verkenning", `${tafel.huis(speler)} bekijkt de bovenste ${boven.length} kaarten van laag ${laag}`, speler);
      tafel.fluister("verkenning", `Bovenop liggen, in deze volgorde: ${boven.map((k) => tafel.inhoud.hemellichamen.get(k)!.naam).join(" en ")}`, speler);
      tafel.eerst({ doe: "laagvolgorde", speler, laag });
    },
  },
  laagvolgorde: {
    voer: (tafel, { speler, laag }) => ({ speler, tekst: "Welke kaart komt bovenop?", opties: tafel.staat.laagdecks[laag].slice(0, KIJKKAARTEN), geheim: true }),
    antwoord(tafel, { laag }, keuze) {
      const deck = tafel.staat.laagdecks[laag];
      deck.unshift(...deck.splice(deck.indexOf(keuze as string), 1));
    },
  },
};
