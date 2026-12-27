import type { Ontwikkelingskaart } from "./inhoud.ts";
import type { Spoor } from "./opbrengst.ts";
import type { Tafel } from "./tafel.ts";

/** De familie met de hoogste waarde; bij gelijke stand de eerste in de beurtvolgorde (§14). */
function eerste(tafel: Tafel, waarde: (id: string) => number): string {
  const volgorde = tafel.staat.beurtvolgorde;
  return volgorde.reduce((beste, id) => (waarde(id) > waarde(beste) ? id : beste));
}

/** Wie krijgt bezoek van dit personage? null als de kaart een eigen regel heeft. */
export function zoekFamilie(tafel: Tafel, kaart: Ontwikkelingskaart): string | null {
  const spoor = /^([GTDI]) (vooraan|achteraan)$/.exec(kaart.zoekt);
  if (spoor) {
    const richting = spoor[2] === "vooraan" ? 1 : -1;
    return eerste(tafel, (id) => richting * tafel.familie(id).sporen[spoor[1] as Spoor]);
  }
  if (kaart.zoekt === "minste beschikbare P") return eerste(tafel, (id) => -tafel.familie(id).P);
  return null;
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

  const speler = zoekFamilie(tafel, kaart);
  if (!speler) {
    s.aflegstapel.push(id);
    return tafel.meldOpen(`${kaart.naam} valt`, kaart.vervaltekst);
  }
  const { verval } = kaart;
  tafel.familie(speler).bezoek.push({ kaart: id, generatie: s.generatie, ronde: s.ronde, loge: verval?.soort === "loge" });
  tafel.meld("verval", `${kaart.naam} valt en bezoekt ${tafel.huis(speler)}`, speler);
  if (!verval) tafel.meldOpen(kaart.naam, kaart.vervaltekst, speler);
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
