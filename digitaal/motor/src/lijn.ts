import type { Hemellichaam, Ontwikkelingskaart } from "./inhoud.ts";
import { kanAsiel } from "./invloedskaarten.ts";
import { trekExtraEvent } from "./opzet.ts";
import type { Spoor } from "./opbrengst.ts";
import { vervaleffect } from "./personages.ts";
import type { StapVan } from "./staat.ts";
import type { Tafel } from "./tafel.ts";
import { som } from "./techniek.ts";
import { geldt } from "./wetten.ts";

/** De familie met de hoogste waarde; bij gelijke stand de eerste in de beurtvolgorde (§14). */
function eerste(volgorde: string[], waarde: (id: string) => number): string {
  return volgorde.reduce((beste, id) => (waarde(id) > waarde(beste) ? id : beste));
}

/** Wie van deze families vooraan of achteraan staat op een spoor, of null als dat er niet staat. */
function opSpoor(tafel: Tafel, volgorde: string[], waar: string): string | null {
  const spoor = /^([GTDI]) (vooraan|achteraan)$/.exec(waar);
  if (!spoor) return null;
  const richting = spoor[2] === "vooraan" ? 1 : -1;
  return eerste(volgorde, (id) => richting * tafel.familie(id).sporen[spoor[1] as Spoor]);
}

/** Wie krijgt bezoek van dit personage? null als de kaart een eigen regel heeft. */
export function zoekFamilie(tafel: Tafel, kaart: Ontwikkelingskaart): string | null {
  // Wie Rechter Sebe kocht, krijgt deze generatie geen rood verval.
  const volgorde = tafel.staat.beurtvolgorde.filter((id) => kaart.kleur !== "rood" || som(tafel, id, "zonderRood") === 0);
  if (kaart.zoekt === "minste beschikbare P") return eerste(volgorde, (id) => -tafel.familie(id).P);
  return opSpoor(tafel, volgorde, kaart.zoekt);
}

/**
 * Alle families vanaf deze, naar links aan tafel (§14). De plaatsen aan tafel zijn de volgorde
 * waarin de families bij de opzet zijn opgegeven; zo staan ze ook in de staat.
 */
export function naarLinks(tafel: Tafel, speler: string): string[] {
  const plaatsen = Object.keys(tafel.staat.families);
  const begin = plaatsen.indexOf(speler);
  return [...plaatsen.slice(begin), ...plaatsen.slice(0, begin)];
}

/** De kaart ligt bij deze familie tot het einde van de generatie (§14). */
export function neemBezoek(tafel: Tafel, speler: string, kaart: string): void {
  const { generatie, ronde } = tafel.staat;
  const loge = tafel.kaart(kaart).verval?.soort === "loge";
  tafel.familie(speler).bezoek.push({ kaart, generatie, ronde, loge, wacht: vervaleffect(tafel, kaart)?.wacht !== undefined });
}

/** Een getrokken non-kaart gaat uit het spel en doet wat erop staat (§11). */
export function voerNonKaart(tafel: Tafel, speler: string, { id, laag, naam, effecttekst, wet }: Hemellichaam): void {
  const s = tafel.staat;
  // Is de wet intussen weg, dan gaat een kaart die nog in een hand zat ook uit het deck (§19.4).
  if (wet && geldt(tafel, "Volledige robotisering")) {
    const deck = String(laag) as "2" | "3";
    s.laagdecks[deck] = tafel.schud([...s.laagdecks[deck], id]);
    return tafel.meld("ontdekking", `${naam}: hier is niets te halen; de kaart gaat terug in het deck`, speler);
  }
  s.hemelWeg.push(id);
  if (wet) return tafel.meld("ontdekking", `${naam}: hier is niets te halen; de kaart gaat uit het spel`, speler);
  if (/ontwikkelingskaart/.test(effecttekst)) {
    s.lijn.unshift(tafel.trekKaart());
    tafel.eerst({ doe: "lijn-aanvullen" });
    laatVallen(tafel);
  } else if (/eventkaart/.test(effecttekst)) trekExtraEvent(tafel);
  else if (!/^Blanco/.test(effecttekst)) tafel.meldOpen(naam, effecttekst, speler);
}

/** De kaart op plek 9 valt en doet zijn verval; aanvullen is een aparte stap (§5, §14). */
export function laatVallen(tafel: Tafel): void {
  const s = tafel.staat;
  const id = s.lijn.pop()!;
  const kaart = tafel.kaart(id);

  if (kaart.zoekt === "laatste Politicus of Magnaat op de lijn") {
    s.aflegstapel.push(id);
    const doelwit = s.lijn.findLastIndex((k) => ["Politici", "Magnaten"].includes(tafel.kaart(k).categorie));
    if (doelwit < 0) return tafel.meld("verval", `${kaart.naam} valt en mist`);
    const geraakt = s.lijn.splice(doelwit, 1)[0]!;
    s.aflegstapel.push(geraakt);
    return tafel.meld("verval", `${kaart.naam} valt en haalt ${tafel.kaart(geraakt).naam} van de lijn`);
  }

  // Rechter Sebe verandert niets aan wie een plek kiest, en losse invloed telt niet mee (§14, Bijlage C).
  const kiest = /^([GTDI] (?:vooraan|achteraan)) kiest$/.exec(kaart.zoekt)?.[1];
  const kiezer = opSpoor(tafel, s.beurtvolgorde, kiest ?? "");
  const effect = vervaleffect(tafel, id);
  if (effect?.bord) {
    tafel.meld("verval", `${kaart.naam} valt en gaat op het bord liggen${kiezer ? `; ${tafel.huis(kiezer)} kiest waar` : ""}`, kiezer ?? undefined);
    return tafel.eerst({ doe: "leg-personage", speler: kiezer ?? s.beurtvolgorde[0]!, kaart: id });
  }
  if (kiezer) {
    // De Zwarte Kaper bezoekt niemand.
    s.aflegstapel.push(id);
    tafel.meld("verval", `${kaart.naam} valt; ${tafel.huis(kiezer)} kiest waar het piratenschip komt`, kiezer);
    return effect ? effect.voer!(tafel, kiezer, id) : tafel.meldOpen(`${kaart.naam} valt`, kaart.vervaltekst);
  }

  const speler = zoekFamilie(tafel, kaart);
  if (!speler) {
    s.aflegstapel.push(id);
    return tafel.meldOpen(`${kaart.naam} valt`, kaart.vervaltekst);
  }
  if (kanAsiel(tafel, speler, id).length > 0) return tafel.eerst({ doe: "bezoek", speler, kaart: id });
  bezoek(tafel, speler, id);
}

/** Geeft een zwervend personage door. Ook de volgende familie mag er Asiel onder het ijs voor spelen (§14). */
export function geefDoor(tafel: Tafel, stap: StapVan<"opvang" | "lading">): void {
  const speler = stap.wachtend[0];
  const vraag = speler !== undefined && kanAsiel(tafel, speler, stap.kaart).length > 0;
  tafel.eerst(...(vraag ? [{ doe: "bezoek", speler, kaart: stap.kaart, onderweg: true } as const] : []), stap);
}

/** Het gevallen personage bezoekt deze familie en doet zijn verval (§14). */
export function bezoek(tafel: Tafel, speler: string, id: string): void {
  const kaart = tafel.kaart(id);
  const effect = vervaleffect(tafel, id);
  const { verval } = kaart;
  if (!effect?.zwerft) neemBezoek(tafel, speler, id);
  tafel.meld("verval", `${kaart.naam} valt en bezoekt ${tafel.huis(speler)}`, speler);
  if (effect) effect.voer?.(tafel, speler, id);
  else if (!verval) tafel.meldOpen(kaart.naam, kaart.vervaltekst, speler);
  else if (verval.soort === "krijg") tafel.geef(speler, verval.baten, kaart.naam);
  else if (verval.soort === "verlies") tafel.neem(speler, verval.baten, verval.naarPot, kaart.naam);
  else if (verval.soort === "keuze") tafel.eerst({ doe: "boete", speler, kaart: id, opties: verval.opties });
}

/** Personages die zijn ingetrokken kosten 1 geld per ronde, vanaf de ronde na hun komst (§14). */
export function betaalLoges(tafel: Tafel): void {
  for (const speler of tafel.staat.beurtvolgorde) {
    for (const { kaart, loge } of tafel.familie(speler).bezoek) {
      if (loge) tafel.neem(speler, [{ soort: "geld", aantal: 1 }], false, `${tafel.kaart(kaart).naam} is ingetrokken`);
    }
  }
}
