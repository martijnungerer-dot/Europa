import { kaartOp, laagVan, leegVak, maakSchip, maakVloot, maximum, MAX_VLOTEN, neemSchip, noem, vlotenVan } from "./grid.ts";
import { boorschepen } from "./ptegels.ts";
import type { Afhandeling, Plaatswijze, StapVan, Vloot } from "./staat.ts";
import type { Tafel } from "./tafel.ts";
import { voorraad } from "./techniek.ts";

/** Vakjes waar een kaart buiten de beweging om mag komen (§9, Bijlage C). */
export function hemelplekken(tafel: Tafel, laag: 2 | 3, wijze: Plaatswijze): number[] {
  const { grid, vloten } = tafel.staat;
  const vakjes = [...grid.keys()].filter((vak) => laagVan(vak) === laag);
  // Een kaart komt ook niet over een verdedigingswerk (§11).
  const zonderVloot = vakjes.filter((vak) => !vloten.some((v) => v.vak === vak) && !grid[vak]!.werk);
  const ruimte = vakjes.filter((vak) => grid[vak]!.kaart).length < maximum(tafel, laag);
  const leeg = ruimte ? (wijze === "zonder-schip" ? vakjes : zonderVloot).filter((vak) => !grid[vak]!.kaart) : [];
  if (wijze === "leeg" || wijze === "zonder-schip") return leeg;
  const over = zonderVloot.filter((vak) => kaartOp(tafel, vak)?.soort === "hemellichaam");
  if (wijze === "haven") return ruimte ? leeg : over.filter((vak) => !grid[vak]!.bezetter);
  if (wijze === "leeg-desnoods-over") return leeg.length > 0 ? leeg : over;
  return wijze === "leeg-of-over" ? [...leeg, ...over] : ruimte ? leeg : over;
}

/** De lagen waar het Diepteboorstation nu een kaart kan leggen, los van Reach. */
export const hemellagen = (tafel: Tafel) =>
  ([2, 3] as const).filter((laag) => tafel.staat.laagdecks[laag].length > 0 && hemelplekken(tafel, laag, "leeg-anders-over").length > 0);

const soortVan = (tafel: Tafel, kaart: string) => tafel.inhoud.hemellichamen.get(kaart)!.soort;

/** Trek 2, kies 1; twee non-kaarten gaan onder de stapel en je trekt opnieuw (§9, §11). */
export function trekTwee(tafel: Tafel, speler: string, laag: 2 | 3): string[] {
  const deck = tafel.staat.laagdecks[laag];
  tafel.onthuld = true;
  for (let i = 0; i < deck.length; i++) {
    const kaarten = deck.slice(0, 2);
    tafel.meld("ontdekking", `${tafel.huis(speler)} trekt ${kaarten.map((k) => tafel.inhoud.hemellichamen.get(k)!.naam).join(" en ")}`, speler);
    const bruikbaar = kaarten.filter((k) => soortVan(tafel, k) !== "non-kaart");
    if (bruikbaar.length > 0) return bruikbaar;
    deck.push(...deck.splice(0, 2));
  }
  tafel.meld("ontdekking", `In het deck van laag ${laag} ligt geen hemellichaam meer`);
  return [];
}

function land(tafel: Tafel, speler: string, vak: number, vloot: Vloot): void {
  vloot.extra = true;
  tafel.meld("landing", `${tafel.huis(speler)} zet een schip op ${noem(vak)}`, speler);
}

/** Een piratenschip blokkeert zijn vakje tot het einde van generatie `tot`, of tot het verslagen is (Bijlage C). */
export function plaatsPiraat(tafel: Tafel, vak: number, waarden: string, tot: number | null): void {
  maakVloot(tafel, null, vak, [maakSchip(tafel, waarden)], tot);
  tafel.meld("piraat", `Er ligt een piratenschip ${waarden} op ${noem(vak)}, tot ${tot === null ? "het verslagen is" : "het einde van de volgende generatie"}`);
}

/** Het piratenschip van De Zwarte Kaper. */
const KAPERSCHIP = "4-3";

type Hemelstap = "missie-haven" | "boorlaag" | "kies-hemel" | "plaats-hemel" | "piraat-plek" | "land";

export const HEMELSTAPPEN: { [D in Hemelstap]: Afhandeling<StapVan<D>> } = {
  boorlaag: {
    voer: (_, { speler, lagen }) => ({ speler, tekst: "Uit welk laagdeck trek je?", opties: lagen.map((laag) => ({ laag })) }),
    antwoord(tafel, { speler }, keuze) {
      const { laag } = keuze as { laag: 2 | 3 };
      const kaarten = trekTwee(tafel, speler, laag);
      if (kaarten.length > 0) tafel.eerst({ doe: "kies-hemel", speler, laag, kaarten, wijze: "leeg-anders-over", schip: "basis" });
    },
  },
  "kies-hemel": {
    voer: (_, { speler, kaarten }) => ({ speler, tekst: "Welke kaart leg je neer?", opties: kaarten }),
    antwoord(tafel, { speler, laag, wijze, schip }, keuze) {
      const deck = tafel.staat.laagdecks[laag];
      const getrokken = deck.splice(0, 2);
      deck.push(...getrokken.filter((k) => k !== keuze));
      tafel.eerst({ doe: "plaats-hemel", speler, laag, kaart: keuze as string, wijze, schip });
    },
  },
  "plaats-hemel": {
    voer: (tafel, { speler, laag, kaart, wijze }) => ({
      speler,
      tekst: `Waar leg je ${tafel.inhoud.hemellichamen.get(kaart)!.naam}?`,
      opties: hemelplekken(tafel, laag, wijze).map((vak) => ({ vak })),
    }),
    antwoord(tafel, { speler, kaart, schip }, keuze) {
      const { vak } = keuze as { vak: number };
      const oud = tafel.staat.grid[vak]!.kaart;
      if (oud) {
        tafel.staat.hemelWeg.push(oud);
        tafel.staat.grid[vak] = leegVak();
      }
      tafel.eerst({ doe: "leg-kaart", speler, vak, vloot: null, kaart, verkend: null });
      if (schip) tafel.staat.stappen.splice(1, 0, { doe: "land", speler, vak, schip });
    },
  },
  /** De Nieuwe Vrijhaven: los van Reach; daarna wordt het deck geschud (Bijlage B). */
  "missie-haven": {
    voer(tafel, { speler }) {
      const opties = tafel.staat.laagdecks[2].filter((k) => soortVan(tafel, k) === "safe haven");
      if (opties.length > 0 && hemelplekken(tafel, 2, "haven").length > 0) return { speler, tekst: "Welke Safe Haven legt de missie neer?", opties: opties.sort() };
      tafel.meld("missie", "Er is geen Safe Haven of geen vakje voor de missie");
    },
    antwoord(tafel, { speler }, keuze) {
      tafel.staat.laagdecks[2] = tafel.schud(tafel.staat.laagdecks[2].filter((k) => k !== keuze));
      tafel.onthuld = true;
      tafel.eerst({ doe: "plaats-hemel", speler, laag: 2, kaart: keuze as string, wijze: "haven", schip: null });
    },
  },
  "piraat-plek": {
    voer(tafel, { speler, leeg }) {
      const { grid, vloten } = tafel.staat;
      const opties = [...grid.keys()]
        .filter((vak) => laagVan(vak) === 2 && !vloten.some((v) => v.vak === vak) && !grid[vak]!.werk && !(leeg && grid[vak]!.kaart))
        .map((vak) => ({ vak }));
      if (opties.length > 0) return { speler, tekst: "Waar komt het piratenschip?", opties };
      tafel.meld("piraat", "In laag 2 is geen plaats voor het piratenschip");
    },
    antwoord: (tafel, { speler }, keuze) => tafel.eerst({ doe: "land", speler, vak: (keuze as { vak: number }).vak, schip: "piraat" }),
  },
  land: {
    voer(tafel, { speler, vak, schip }) {
      if (schip === "piraat") return plaatsPiraat(tafel, vak, KAPERSCHIP, null);
      if (schip === "basis") return { speler, tekst: "Welk schip uit de basis komt hier?", opties: boorschepen(tafel, speler) };
      // TESTAANNAME: is het fiche op, dan komt het schip zonder (README, vraag 28).
      const fiche = schip.fiche && voorraad(tafel, tafel.inhoud.techniek.get(schip.fiche)!) > 0 ? schip.fiche : null;
      const nieuw = { ...maakSchip(tafel, schip.waarden), fiche };
      if (vlotenVan(tafel, speler).length < MAX_VLOTEN) return land(tafel, speler, vak, maakVloot(tafel, speler, vak, [nieuw]));
      tafel.familie(speler).werf.push(nieuw);
      tafel.meld("scheepswerf", `${tafel.huis(speler)} heeft al ${MAX_VLOTEN} vloten; het schip gaat naar de Scheepswerf`, speler);
    },
    antwoord(tafel, { speler, vak }, keuze) {
      const schip = neemSchip(tafel, speler, keuze as string);
      land(tafel, speler, vak, maakVloot(tafel, speler, vak, [schip]));
    },
  },
};
