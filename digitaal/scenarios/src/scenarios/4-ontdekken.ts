import { bovenop, HALDEN, leg, LINDQVIST, MAREK, ORSINI, vak, vloot } from "../basis.ts";
import { PROS, vlootOp, type Scenario } from "../soort.ts";

export default {
  id: "4-ontdekken",
  titel: "Ontdekken en aankomen op een Safe Haven",
  doel: "Het grid opent zich. Een ontdekking moet een klein feest zijn, ook als het tegenvalt.",
  raakt: ["Ontdekken", "Geheime kaart", "Kaart draaien", "Extra gridactie", "Safe Haven", "Non-kaart", "Uitwijken", "Diepteboorstation"],
  scherm: 1,
  begin: {
    generatie: 2, ronde: 2, beurt: MAREK, pot: 8,
    families: {
      [MAREK]: { sporen: [1, 3, 2, 3], geld: 9, materialen: 2, vp: 2, invloedskaarten: ["IK-20"], verkenning: [{ kaart: "H2-06", laag: 2, vp: true }] },
      [HALDEN]: { sporen: [1, 3, 2, 1], geld: 10, materialen: 2, vp: 2 },
      [ORSINI]: { sporen: [3, 3, 2, 1], geld: 12, materialen: 2, vp: 2 },
      [LINDQVIST]: { sporen: [1, 1, 1, 3], geld: 10, materialen: 2, vp: 3 },
    },
    lijn: ["OK-koerier-renn", "OK-rechter-sebe", "OK-premiejager-onyx", "OK-gezant-mira", "OK-propagandist-ilva", "OK-kwantumfysicus-aldric"],
    tegels: [{ id: "IN-diepteboorstation-l1" }, { id: "IN-interjovian-motion-systems-l1", koper: MAREK }],
    overig(s) {
      s.laagdecks["2"] = s.laagdecks["2"].filter((k) => k !== "H2-06");
      leg(s, vak(2, 3), "S2-01");
      bovenop(s, "2", "N2-01", "H2-14", "H2-01");
      vloot(s, MAREK, 1, "2-1", "1-2");
      vloot(s, MAREK, 2, "1-2");
      vloot(s, HALDEN, 0, "2-2");
      vloot(s, ORSINI, null, "2-1", "1-2");
    },
  },
  stappen: [
    {
      kop: "Huis Marek ontdekt met een kaart uit de hand",
      tekst: "Marek vliegt van de Dokring naar een leeg vakje in laag 2. Marek won vorige generatie de Prospecteerders en hield een kaart achter de hand. Die komt nu op tafel in plaats van blind te trekken: Handelsboei Himalia. Marek kiest zelf of de kaart rechtop of omgekeerd ligt. Claimt Marek haar, dan geeft dat 1 VP extra.",
      regels: ["§11 Ontdekken", "§7 Verkenningsmissie", "§11 Kaarten mogen worden gedraaid"],
      bord: "De kaart draait om op het vakje. Bij het kiezen van de stand zie je de hyperlanes meedraaien en welke routes open of dicht gaan.",
      scherm: 1,
      doe(l) {
        l.zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, 1).id, doel: vak(2, 2) });
        l.antwoord((o) => o.find((x) => x === "H2-06") ?? o.at(-1));
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Invloedskaart: Extra vlucht naar de Safe Haven",
      tekst: "De gridactie is op, maar Extra vlucht geeft er een bij. Mareks tweede vloot vliegt naar Vrijplaats Mneme. Omdat zij elders begon, krijgt Marek direct een extra hoofdactie.",
      regels: ["§14 Invloedskaarten", "§11 Safe Haven"],
      bord: "De teller springt naar twee hoofdacties, met de naam van de Safe Haven erbij.",
      kaarten: ["IK-20"],
      scherm: 1,
      doe(l) {
        l.kaart("IK-20", "grid").zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, 2).id, doel: vak(2, 3) });
      },
    },
    {
      kop: "Twee hoofdacties achter elkaar",
      tekst: "Marek doet Publieke Werken (1 VP en 1 materiaal, en het onderhoud van de pot daalt deze generatie met 3) en biedt daarna 3 geld op de Prospecteerders.",
      regels: ["§6 Extra hoofdacties", "§9 Publieke Werken"],
      bord: "Je hoeft niet terug naar een beginpunt: na de eerste hoofdactie blijft alles wat kan goud omrand.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "publieke-werken" }).zet({ soort: "bied", factie: PROS, munt: 3 }),
    },
    {
      kop: "Huis Halden trekt een lege sector",
      tekst: "Halden vliegt ook naar een leeg vakje, maar trekt de Verdwaalde koerier. Er komt een personage bij op plek 1, dus de kaart op plek 6 valt meteen, met verval. Daarna moet de vloot door naar een vakje ernaast. Halden kiest de Dokring.",
      regels: ["§11 Non-kaart getrokken", "§14 Extra kaart op de lijn"],
      bord: "Twee schermen tegelijk: op het grid de lege sector, en bij de kolonie een kaart die valt. Het bord moet je meenemen naar wat er bij de lijn gebeurt.",
      kaarten: ["OK-kwantumfysicus-aldric"],
      scherm: 1,
      doe(l) {
        l.volgende().zet({ soort: "beweeg", vloot: vlootOp(l.staat, HALDEN, 0).id, doel: vak(2, 1) });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => typeof o === "object" && "vak" in o && o.vak === 0) ?? l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Orsini boort: kies 1 van 2 kaarten",
      tekst: "Met het Diepteboorstation (1 P en een hoofdactie) trekt Orsini 2 kaarten van laag 2, kiest er 1 en legt haar op een leeg vakje. Een schip uit zijn basis staat er meteen op, zonder te vliegen.",
      regels: ["§9 Diepteboorstation", "Bijlage A"],
      bord: "Twee hemellichaamkaarten groot naast elkaar, met opbrengst en hyperlanes. Daarna lichten de lege vakjes op.",
      scherm: 1,
      doe(l) {
        l.volgende().zet({ soort: "p-tegel", tegel: "IN-diepteboorstation-l1" });
        for (let i = 0; l.staat.vraag && i < 8; i++) {
          const { opties } = l.staat.vraag;
          l.antwoord(opties.includes("H2-14") ? "H2-14" : (opties.find((o) => typeof o === "object" && "laag" in o && o.laag === 2) ?? opties[0]!));
        }
      },
    },
  ],
} satisfies Scenario as Scenario;
