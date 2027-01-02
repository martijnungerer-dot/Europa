import plekken from "../../../ontwerp/digitaal-bord/kaartstijl/symbolen.json" with { type: "json" };
import { TECHTEKENS } from "./techtekens.ts";

/**
 * Eén vaste betekenis per symbool, op elke kaart en overal op het scherm. Wens van Martijn (2-1-2027): "bij zweven
 * over symbolen willen zien wat ze betekenen". Verandert een betekenis, dan alleen hier.
 */
const spoor = (naam: string, doet: string): [string, string] => [`Spoor: ${naam}`, `Krijg je dit, dan ga je 1 stap omhoog op je ${naam}-spoor. Staat er een getal bij als eis, dan moet je spoor minstens zo hoog staan. ${doet}`];
const categorie = (naam: string, een: string): [string, string] => [naam, `De soort van dit personage. Als eis op een andere kaart: je hebt ${een} in je huis.`];
const factie = (naam: string): [string, string] => [naam, "Het teken van deze factie. Op een personage: bij deze factie hoort hij. Op de factietegel: de ability die je hier kunt krijgen."];
const SYMBOOL: Record<string, [naam: string, betekenis: string]> = {
  geld: ["Geld", "Het getal op de munt is het bedrag. Je betaalt ermee, of je krijgt het van de bank."],
  materiaal: ["Materiaal", "Bouwstof, vooral voor tegels, schepen en het generatieschip."],
  populatie: ["Populatie", "Een pionnetje. Leg het neer om een sterke actie of een upgrade te gebruiken. Elke generatie krijg je je vaste voorraad terug."],
  invloed: ["Losse invloed", "Een fiche dat je uitgeeft, bijvoorbeeld bij een stemming. Dit is niet je Invloedspoor."],
  legitimiteit: ["Legitimiteit", "Een politiek fiche. Bij een wetstemming telt het voor 3, of je ruilt het om voor een stap op je Invloedspoor."],
  G: spoor("Geld", "Een hoger spoor geeft meer inkomen."),
  T: spoor("Technologie", "Een hoger spoor opent hogere tegels en upgrades, en met Deep Space meer Reach."),
  D: spoor("Deep Space", "Samen met Technologie bepaalt het je Reach, samen met Invloed hoeveel vloten je mag hebben."),
  I: spoor("Invloed", "Een hoger spoor geeft meer stemkracht en sterkere Incentives, en met Deep Space meer vloten."),
  keuze: ["Spoor naar keuze", "Je kiest zelf een spoor en gaat daar 1 stap omhoog. Nooit populatie."],
  upgrade: ["Upgrade", "Een blijvende verbetering voor je eigen familie."],
  fiche: ["Technologiefiche", "Een fiche dat je in de Dokring op een schip legt."],
  engine: ["Enginekaart", "Een kaart die blijvend voor je werkt."],
  schip: ["Schip", "Eén schip. Een nieuw schip ligt meteen in de Dokring. 2-1 betekent: 2 aanval en 1 verdediging."],
  vloot: ["Vloot", "Een groep van hooguit 3 schepen die samen vliegt en vecht."],
  aanval: ["Aanval", "Zoveel schade doet dit per gevechtsronde. Staat er een plus bij, dan komt het er bovenop."],
  verdediging: ["Verdediging", "Zoveel schade kan dit hebben voordat het kapot is."],
  haven: ["Safe Haven", "Een veilige plek op het grid: hier wordt niet gevochten."],
  snelheid: ["Snelheid", "Zoveel vakjes kan een vloot in één gridactie vliegen."],
  reach: ["Reach", "Tot en met deze laag van het grid mag je komen. Hangt af van Technologie en Deep Space."],
  pot: ["De pot", "De gemeenschapspot van de kolonie. Wat hierbij staat, gaat erin of komt eruit."],
  vooraan: ["Wie vooraan staat", "Dit treft de familie die het verst is op het spoor dat erbij staat."],
  achteraan: ["Wie achteraan staat", "Dit treft de familie die het minst ver is op het spoor dat erbij staat."],
  generatie: ["Deze generatie", "Het effect geldt tot het einde van deze generatie."],
  blijvend: ["Blijvend", "Het effect blijft de rest van het spel."],
  omdraaien: ["Draai om", "Draai de kaart om als je het effect gebruikt. Met een zandloper of oneindigteken mag het elke ronde 1 keer, anders is het daarna op."],
  anderen: ["Ook anderen", "Dit effect raakt ook de andere families."],
  invloedskaart: ["Invloedskaart", "Trek een kaart van de stapel invloedskaarten. Je houdt hem geheim."],
  infrastructuur: ["Infrastructuur", "Een tegel van de kolonie. Iedereen kan hem gebruiken."],
  ruil: ["Ruilactie", "Ruilen met de pot."],
  wet: ["Wet", "Hoort bij een wet of een stemming daarover."],
  incentive: ["Incentive", "Je legt hem op een actie. Wie die actie doet, krijgt een beloning."],
  "ultieme-incentive": ["Ultieme Incentive", "Kan 1 keer per generatie. Wie de actie doet, krijgt een stap op een spoor naar keuze."],
  level: ["Level", "Het niveau van deze tegel, van 1 tot en met 4. Je Technologiespoor moet hoog genoeg staan om hem te bouwen."],
  "moment:missie": ["Bij de missie", "Deze kaart speel je bij een bijdrage aan de missie."],
  "moment:beurt": ["Je beurt", "Deze kaart gaat over je eigen beurt of je plaats in de beurtvolgorde."],
  "moment:factie": ["Bij de facties", "Deze kaart gaat over de facties."],
  "moment:personage": ["Bij een personage", "Deze kaart gaat over een personage."],
  "moment:ontdek": ["Bij een hemellichaam", "Deze kaart gaat over de hemellichamen op het grid."],
  "categorie:Magnaten": categorie("Magnaat", "een Magnaat"),
  "categorie:Ingenieurs": categorie("Ingenieur", "een Ingenieur"),
  "categorie:Wetenschappers": categorie("Wetenschapper", "een Wetenschapper"),
  "categorie:Kapiteins & Piraten": categorie("Kapitein of piraat", "een kapitein of piraat"),
  "categorie:Commandanten": categorie("Commandant", "een Commandant"),
  "categorie:Politici": categorie("Politicus", "een Politicus"),
  "categorie:Diplomaten": categorie("Diplomaat", "een Diplomaat"),
  "categorie:Kolonisten": categorie("Kolonist", "een Kolonist"),
  "factie:FA-corporatie": factie("De Corporatie"),
  "factie:FA-denktank": factie("De Denktank"),
  "factie:FA-kolonistenraad": factie("De Kolonistenraad"),
  "factie:FA-prospecteerders": factie("De Prospecteerders"),
  "factie:FA-technisch-gilde": factie("Het Technisch Gilde"),
  weegschaal: ["Huis Orsini", "Het teken van deze familie."],
  passer: ["Huis Halden", "Het teken van deze familie."],
  komeet: ["Huis Marek", "Het teken van deze familie."],
  zuil: ["Huis Lindqvist", "Het teken van deze familie."],
  duif: ["Huis Sarra", "Het teken van deze familie."],
};
const ANDERS: Record<string, string> = { "?": "keuze", vizier: "aanval", schild: "haven", tech: "T", deepspace: "D", raad: "wet", geschenk: "incentive" };
/** De sleutel van een teken of icoon op het scherm, als het een vaste betekenis heeft. */
export const symboolVan = (naam: string): string | undefined => (ANDERS[naam] ?? naam) in SYMBOOL ? ANDERS[naam] ?? naam : undefined;
/** `tech:` ervoor: het symbool van één technologiefiche. */
export const betekenis = (symbool: string): [naam: string, betekenis: string] | undefined => {
  const fiche = symbool.startsWith("tech:") ? TECHTEKENS[symbool.slice(5)] : undefined;
  return fiche ? [fiche.naam, fiche.uitleg] : SYMBOOL[symbool];
};

export type Plek = [symbool: string, x: number, y: number, b: number, h: number];
const PLEKKEN = plekken as unknown as Record<string, Plek[]>;
/** Het symbool op dit punt van een kaartbeeld (x en y van 0 tot 1). `ruim`: zoveel mag je ernaast zitten. Van twee kiest hij de dichtstbijzijnde. */
export function symboolOp(beeld: string, x: number, y: number, ruim = 0.008): Plek | null {
  let best: Plek | null = null, d = Infinity;
  for (const p of PLEKKEN[beeld] ?? []) {
    const dx = Math.abs(x - p[1] - p[3] / 2), dy = Math.abs(y - p[2] - p[4] / 2);
    if (dx > p[3] / 2 + ruim || dy > p[4] / 2 + ruim || dx + dy >= d) continue;
    best = p; d = dx + dy;
  }
  return best;
}
