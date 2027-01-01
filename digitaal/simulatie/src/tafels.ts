/** Wat alle reeksen delen: de motor, het geleerde netwerk en de spelers. */
import { readFileSync } from "node:fs";
import { Motor } from "../../motor/src/motor.ts";
import { laadVanSchijf } from "../../motor/src/schijf.ts";
import type { Staat, Zet } from "../../motor/src/staat.ts";
import { Toeval } from "../../motor/src/toeval.ts";
import { Kenmerken } from "./kenmerken.ts";
import { zetSnelleKloonAan } from "./kloon.ts";
import { Netwerk } from "./netwerk.ts";
import { Denker, geleerd, vuistregel, willekeurig, type Beoordelaar, type Speler } from "./speler.ts";

export const FAMILIES = ["FB-01", "FB-02", "FB-03", "FB-04", "FB-05"];
export const HIER = new URL("..", import.meta.url).pathname;

export const TEMPERATUUR = 0.05;

export interface Opstelling { motor: Motor; kenmerken: Kenmerken; oordeel: Beoordelaar; net: Netwerk }

function leesNet(bestand: string): Netwerk {
  const b = readFileSync(bestand);
  return new Netwerk(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
}

export function opstelling(gewichten = `${HIER}geleerd/gewichten.bin`, namen = `${HIER}geleerd/kenmerken.json`): Opstelling {
  zetSnelleKloonAan();
  const motor = new Motor(laadVanSchijf());
  const kenmerken = new Kenmerken(motor.inhoud);
  kenmerken.vastleggen(JSON.parse(readFileSync(namen, "utf8")));
  const net = leesNet(gewichten);
  if (net.n !== kenmerken.aantal) throw new Error("De gewichten horen niet bij deze kenmerken");
  return { motor, kenmerken, net, oordeel: geleerd(net, kenmerken) };
}

/** Een speler die een onderdeel van het spel niet gebruikt. */
export function zonder(speler: Speler, wat: string, mag: (z: Zet, s: Staat) => boolean): Speler {
  return {
    naam: `zonder ${wat}`,
    kies(s, zetten) {
      const over = zetten.filter((z) => mag(z, s));
      return speler.kies(s, over.length > 0 ? over : zetten);
    },
  };
}

/** Een speler die een onderdeel elke generatie één keer gebruikt zodra het kan; zo zien we of de geleerde speler het ten onrechte laat liggen. */
export function altijd(speler: Speler, wat: string, dit: (z: Zet) => boolean): Speler {
  let gedaan = 0;
  return {
    naam: `altijd ${wat}`,
    kies(s, zetten) {
      const kan = gedaan === s.generatie ? [] : zetten.filter(dit);
      const zet = speler.kies(s, kan.length > 0 ? kan : zetten);
      if (dit(zet)) gedaan = s.generatie;
      return zet;
    },
  };
}

export function maakSpeler(soort: string, o: Opstelling, toeval: Toeval): Speler {
  const slim = () => new Denker("geleerd", o.motor, o.oordeel, toeval, { temperatuur: TEMPERATUUR, dwaal: 0 });
  switch (soort) {
    case "geleerd": return slim();
    case "vuistregel": return new Denker("vuistregel", o.motor, vuistregel(o.motor), toeval, { temperatuur: 0.02, dwaal: 0 });
    case "willekeurig": return willekeurig(toeval);
    case "altijd missie links": return altijd(slim(), "missie links", (z) => z.soort === "missie-links");
    case "altijd personage": return altijd(slim(), "personage", (z) => z.soort === "koop-kaart");
    case "altijd techniek": return altijd(slim(), "techniek", (z) => z.soort === "koop-techniek");
    case "zonder personages": return zonder(slim(), "personages", (z) => !["koop-kaart", "prowess"].includes(z.soort));
    case "zonder afkopen": return zonder(slim(), "afkopen", (z) => z.soort !== "koop-af");
    case "zonder missie links": return zonder(slim(), "missie links", (z) => z.soort !== "missie-links");
    case "zonder versnellers": return zonder(slim(), "versnellers", (z) => z.soort !== "missie-rechts");
    case "zonder bieden": return zonder(slim(), "bieden", (z) => !["bied", "bied-dubbel"].includes(z.soort));
    case "zonder Deep Space": return zonder(slim(), "Deep Space", (z) => !["beweeg", "scheepswerf", "verkenningsmissie"].includes(z.soort) && !(z.soort === "p-tegel" && z.tegel === "IN-diepteboorstation-l1"));
    case "zonder techniek": return zonder(slim(), "techniek", (z) => z.soort !== "koop-techniek");
    case "zonder Publieke Werken": return zonder(slim(), "Publieke Werken", (z) => z.soort !== "publieke-werken");
    case "zonder Incentives": return zonder(slim(), "Incentives", (z) => z.soort !== "incentive");
    case "zonder tegels kopen": return zonder(slim(), "tegels kopen", (z, s) => !(z.soort === "antwoord" && s.vraag?.soort === "aanschaf" && z.keuze !== "pas") && z.soort !== "versnelde-bouw");
    case "zonder ruilen": return zonder(slim(), "ruilen", (z) => z.soort !== "ruil");
  }
  // Een ander netwerk aan dezelfde tafel, om twee oefenrondes te vergelijken.
  if (soort.startsWith("net ")) return new Denker(soort, o.motor, geleerd(leesNet(soort.slice(4)), o.kenmerken), toeval, { temperatuur: TEMPERATUUR, dwaal: 0 });
  if (soort.startsWith("zonder factie ")) {
    const factie = soort.slice(14);
    return zonder(slim(), `factie ${factie}`, (z) => !(z.soort === "bied" && z.factie === factie) && !(z.soort === "bied-dubbel" && z.biedingen.some((b) => b.factie === factie)));
  }
  throw new Error(`Onbekende speler: ${soort}`);
}
