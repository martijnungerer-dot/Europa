import { HALDEN, leg, LINDQVIST, MAREK, ORSINI, vak, vloot, wetten } from "../basis.ts";
import { vlootOp, schade, type Scenario } from "../soort.ts";

export default {
  id: "5-gevecht",
  titel: "Een gevecht in laag 2",
  doel: "Aanvallen, kaarten spelen, schade verdelen, vluchten en doorreizen. Kun je de uitkomst narekenen op het scherm?",
  raakt: ["Aanval", "Invloedskaarten in gevecht", "Technologiefiche", "Schade verdelen", "Terugtocht", "Doorbraak", "Wet in gevecht", "Personage-effect"],
  scherm: 1,
  begin: {
    generatie: 3, ronde: 4, beurt: MAREK, pot: 12,
    families: {
      [MAREK]: { sporen: [1, 4, 3, 3], geld: 8, materialen: 1, vp: 8, kaarten: ["OK-bergingskapitein"], invloedskaarten: ["IK-09", "IK-13"], techniek: ["IN-interjovian-motion-systems-l1:upgrade"] },
      [LINDQVIST]: { sporen: [2, 3, 2, 5], geld: 12, materialen: 2, vp: 9, techniek: ["IN-schildfaciliteit-l2:upgrade"] },
      [ORSINI]: { sporen: [5, 3, 2, 2], geld: 15, materialen: 3, vp: 7 },
      [HALDEN]: { sporen: [2, 6, 2, 2], geld: 9, materialen: 4, vp: 7 },
    },
    tegels: [{ id: "IN-interjovian-motion-systems-l1", koper: MAREK }, { id: "IN-schildfaciliteit-l2", koper: LINDQVIST }, { id: "IN-wapendepot-l2", koper: HALDEN }],
    overig(s) {
      wetten(s, [{ wet: "WK-06", variant: 1, vanaf: 2 }]);
      leg(s, vak(2, 2), "H2-02", { bezetter: MAREK, ingenomen: [MAREK] });
      leg(s, vak(3, 2), "H2-06", { bezetter: LINDQVIST, ingenomen: [LINDQVIST] });
      leg(s, vak(2, 3), "H2-08");
      leg(s, vak(3, 3), "H2-09");
      vloot(s, MAREK, vak(2, 2), "2-1", "2-2", "1-2");
      vloot(s, LINDQVIST, vak(3, 2), "2-2", "1-2", ["2-2", "IN-schildfaciliteit-l2:fiche"]);
      vloot(s, ORSINI, 0, "2-1");
    },
  },
  stappen: [
    {
      kop: "Huis Marek valt aan",
      tekst: "Marek vliegt naar Handelsboei Himalia, waar Lindqvist ligt. Er begint direct een gevecht. Door de wet Inzetregels betaalt Marek 2 geld aan de pot. Marek heeft 5 aanval, Lindqvist ook.",
      regels: ["§11 Gevechten", "§19.4 Wet 6"],
      bord: "Voor je aanvalt zie je de vergelijking: jouw aanval, hun aanval, wat er kan sneuvelen en de 2 geld van de wet.",
      scherm: 1,
      doe: (l) => l.zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, vak(2, 2)).id, doel: vak(3, 2) }),
    },
    {
      kop: "Invloedskaart: Koud geschut",
      tekst: "Kaarten gaan om en om, de aanvaller eerst, tot beiden passen. Marek speelt Koud geschut: deze ronde +2 aanval, samen 7. Lindqvist past. Daarna zet Lindqvist zijn Schildgenerator in: dat schip krijgt geen schade, maar valt ook niet aan.",
      regels: ["§11 Per gevechtsronde", "§14 Invloedskaarten", "§10 Technologiefiches"],
      bord: "Een vast gevechtsvenster met links en rechts de schepen, daaronder de gespeelde kaarten. De som loopt mee: 5 + 2 = 7.",
      let: "Eerst Marek en dan Lindqvist fiches laten kiezen is een keuze van Claude (regelvraag 18).",
      kaarten: ["IK-09"],
      scherm: 1,
      doe(l) {
        l.speel("IK-09");
        l.zolang("gevechtsinzet", (s) => s.vraag!.opties.find((o) => typeof o === "object" && "inzet" in o) ?? s.vraag!.opties[0]!);
      },
    },
    {
      kop: "Iedereen verdeelt zijn eigen schade",
      tekst: "Reactive Armor houdt in de eerste ronde 1 schade tegen, dus Lindqvist krijgt er 6. Zijn 2-2 en 1-2 sneuvelen; het schip met het schild blijft heel en de rest van de schade verdwijnt. Lindqvist had zonder dat schip 3 aanval. Marek verdeelt: de 2-1 sneuvelt en de andere 2 schade gaan over zijn twee overgebleven schepen, zodat die het redden.",
      regels: ["§11 Schade verdelen", "§10 Reactive Armor"],
      bord: "Schadeblokjes die je zelf op je schepen legt. Een schip dat gaat sneuvelen kleurt meteen rood.",
      scherm: 1,
      doe(l) {
        l.zolang("schade", (s) => {
          // Zo veel mogelijk schepen overhouden; bij gelijke uitkomst de sterkste.
          const heel = (o: unknown) => s.vloten.flatMap((v) => v.schepen).reduce((n, x) => n + ((schade(o)[x.id] ?? -1) >= 0 && x.schade + schade(o)[x.id]! < x.verdediging ? 10 + x.aanval : 0), 0);
          return [...s.vraag!.opties].sort((a, b) => heel(b) - heel(a))[0]!;
        });
      },
    },
    {
      kop: "Lindqvist vlucht, Marek schiet na",
      tekst: "Marek gaat door. Lindqvist trekt zich terug naar een ontdekt vakje in de rij eronder. Marek speelt Vuur tijdens de terugtocht: het vluchtende schip krijgt eerst 1 schade. Het overleeft met een schademarker.",
      regels: ["§11 Terugtocht", "§14 Invloedskaarten", "§11 Schade en herstel"],
      bord: "De mogelijke vluchtroutes lichten op, alleen omlaag en alleen via ontdekte vakjes. De aanvaller krijgt nog een moment voor een kaart.",
      kaarten: ["IK-13"],
      scherm: 1,
      doe(l) {
        l.zolang("terugtocht", (s) => (s.vraag!.speler === MAREK ? s.vraag!.opties.find((o) => typeof o === "string")! : s.vraag!.opties.find((o) => typeof o === "object" && "vak" in o && o.vak === vak(2, 3)) ?? s.vraag!.opties.at(-1)!));
        l.speel("IK-13").zolang("vuurschade", (s) => s.vraag!.opties[0]!);
      },
    },
    {
      kop: "Bergen, en dan blijven of doorreizen",
      tekst: "Er sneuvelden drie schepen. De Bergingskapitein geeft Marek daarvoor 3 materialen. Voor de aankomst op Handelsboei Himalia krijgt Marek een stap op het G-spoor. Marek heeft snelheid 2 en dus nog één stap over. Doorreizen mag, maar Marek blijft liggen. Zo neemt Marek Himalia in de statusfase over van Lindqvist. Het fiche van Lindqvist blijft daar tot dan liggen.",
      regels: ["Bijlage C Bergingskapitein", "§11 Doorbraak", "§11 Claimen en bezet houden"],
      kaarten: ["OK-bergingskapitein"],
      bord: "Twee duidelijke keuzes: blijven, of een oplichtend vakje aanklikken. Je ziet dat het fiche van Lindqvist gevaar loopt.",
      scherm: 1,
      doe(l) {
        l.antwoord("3 materialen");
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => typeof o === "string") ?? l.staat.vraag.opties[0]!);
      },
    },
  ],
} satisfies Scenario as Scenario;
