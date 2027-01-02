import { HALDEN, leg, LINDQVIST, MAREK, ORSINI, vak, vloot, wetten } from "../basis.ts";
import type { Staat } from "../../../motor/src/index.ts";
import { schade, vlootOp, type Scenario } from "../soort.ts";

/** Zo veel mogelijk schepen overhouden; bij gelijke uitkomst de sterkste. */
function spaar(s: Staat) {
  const heel = (o: unknown) => s.vloten.flatMap((v) => v.schepen).reduce((n, x) => n + (x.id in schade(o) && x.schade + schade(o)[x.id]! >= x.verdediging ? -10 - x.aanval : 0), 0);
  return [...s.vraag!.opties].sort((a, b) => heel(b) - heel(a))[0]!;
}

export default {
  id: "5-gevecht",
  titel: "Drie gevechten in laag 2",
  doel: "Aanvallen, kaarten inzetten, schade verdelen en terugtrekken. Kun je de uitkomst narekenen op het scherm?",
  raakt: ["Aanval", "Om en om inzetten", "Zes invloedskaarten", "Technologiefiche", "Schade verdelen", "Doorbraak", "Herstel in de Dokring", "Verplicht terugtrekken", "Rij voor rij terug", "Noodsprong", "Vlootlimiet", "Wet in gevecht", "Personage-effect"],
  scherm: 1,
  begin: {
    generatie: 3, ronde: 4, beurt: MAREK, pot: 12,
    families: {
      [MAREK]: { sporen: [1, 4, 3, 3], geld: 8, materialen: 1, vp: 8, kaarten: ["OK-bergingskapitein"], invloedskaarten: ["IK-08", "IK-09", "IK-10", "IK-22"] },
      [ORSINI]: { sporen: [5, 3, 2, 2], geld: 15, materialen: 3, vp: 7, techniek: ["IN-interjovian-motion-systems-l1:upgrade"] },
      [HALDEN]: { sporen: [2, 6, 2, 2], geld: 9, materialen: 4, vp: 7, invloedskaarten: ["IK-13"] },
      [LINDQVIST]: { sporen: [2, 3, 2, 5], geld: 12, materialen: 2, vp: 9, techniek: ["IN-schildfaciliteit-l2:upgrade"] },
    },
    tegels: [{ id: "IN-interjovian-motion-systems-l1", koper: ORSINI }, { id: "IN-schildfaciliteit-l2", koper: LINDQVIST }, { id: "IN-wapendepot-l2", koper: HALDEN }],
    overig(s) {
      wetten(s, [{ wet: "WK-06", variant: 1, vanaf: 2 }]);
      leg(s, vak(2, 1), "H2-09");
      leg(s, vak(2, 2), "H2-04", { bezetter: MAREK, ingenomen: [MAREK] });
      leg(s, vak(2, 3), "H2-03");
      leg(s, vak(3, 2), "H2-06", { bezetter: LINDQVIST, ingenomen: [LINDQVIST] });
      leg(s, vak(3, 3), "H2-08", { bezetter: HALDEN, ingenomen: [HALDEN] });
      vloot(s, MAREK, vak(2, 1), "2-2", "2-2", "1-3");
      vloot(s, MAREK, vak(2, 2), "1-3", "1-3");
      vloot(s, LINDQVIST, vak(3, 2), "2-2", "2-3", ["2-2", "IN-schildfaciliteit-l2:fiche"]);
      vloot(s, HALDEN, vak(3, 3), "2-2", "2-2", "1-3");
      vloot(s, ORSINI, 2, "1-2", "1-2", "2-2").schepen[2]!.schade = 1;
    },
  },
  stappen: [
    {
      kop: "Huis Marek valt aan",
      tekst: "Marek vliegt naar Handelsboei Himalia, waar Lindqvist ligt. Er begint direct een gevecht. Door de wet Inzetregels betaalt Marek 2 geld aan de pot. Marek heeft 5 aanval, Lindqvist 6.",
      regels: ["§11 Gevechten", "§19.4 Wet 6"],
      bord: "Het gevecht komt groot in beeld, met links en rechts de schepen en het hemellichaam erachter. Je ziet beide aanvallen en wat er te winnen is.",
      scherm: 1,
      doe: (l) => l.zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, vak(2, 1)).id, doel: vak(3, 2) }),
    },
    {
      kop: "Inzetten, om en om",
      tekst: "Kaarten, fiches en personages gaan om en om, één tegelijk, de aanvaller eerst. Marek speelt Slagorde: de vloot op het vakje eronder telt mee, +2. Lindqvist zet de Schildgenerator in: dat schip krijgt geen schade, maar valt ook niet aan. Marek speelt Koud geschut (+2) en Afgesneden vluchtroute: Lindqvist kan na deze ronde niet weg. Daarna heeft niemand meer iets.",
      regels: ["§11 Per gevechtsronde", "§14 Invloedskaarten", "§10 Technologiefiches"],
      bord: "Elke inzet komt open in beeld aan de kant van wie hem speelt. De som loopt mee: 5 + 2 + 2 = 9.",
      kaarten: ["IK-08", "IK-09", "IK-22"],
      scherm: 1,
      doe(l) {
        l.speel("IK-08").antwoord((o) => o.find((x) => typeof x === "object" && "inzet" in x)).speel("IK-09").speel("IK-22");
        l.zolang("kaartmoment", () => "pas");
      },
    },
    {
      kop: "Iedereen verdeelt de eigen schade",
      tekst: "Reactive Armor houdt in de eerste ronde 1 schade tegen, dus Lindqvist krijgt er 8. De 2-2 en de 2-3 sneuvelen; het schip met het schild blijft heel en de rest van de schade verdwijnt. Lindqvist had zonder dat schip 4 aanval. Marek verdeelt ze zo dat elk schip het net redt. Marek vecht door en Lindqvist kan niet terug.",
      regels: ["§11 Per gevechtsronde", "§10 Reactive Armor", "§11 Terugtocht"],
      bord: "Schade leg je zelf op je schepen. Een schip dat gaat sneuvelen kleurt meteen rood. Bij Lindqvist staat dat de vluchtroute is afgesneden.",
      scherm: 1,
      doe(l) {
        l.zolang("schade", spaar).zolang("terugtocht", (s) => s.vraag!.opties.find((o) => typeof o === "string")!);
      },
    },
    {
      kop: "Ronde 2: Marek wint",
      tekst: "Het schild is op. Marek doet 5 schade en het laatste schip van Lindqvist sneuvelt. Lindqvist doet tegelijk 2 schade, en dat kost Marek twee beschadigde schepen. Eén schip blijft over.",
      regels: ["§11 Per gevechtsronde", "§11 Schade en herstel"],
      bord: "Je ziet dat het ronde 2 is. De schade uit ronde 1 ligt nog op de schepen.",
      scherm: 1,
      doe(l) {
        l.zolang("kaartmoment", () => "pas").zolang("schade", spaar);
      },
    },
    {
      kop: "Bergen, en dan blijven of doorreizen",
      tekst: "Er sneuvelden vijf schepen. De Bergingskapitein geeft Marek daarvoor 5 materialen. Marek blijft liggen en kiest de bonus: een stap op G. In de statusfase neemt Marek Himalia over van Lindqvist. Tot dan blijft het fiche van Lindqvist liggen.",
      regels: ["Bijlage C Bergingskapitein", "§11 Doorbraak", "§11 Claimen, bezet houden en opbrengst"],
      kaarten: ["OK-bergingskapitein"],
      bord: "Je kiest eerst of je blijft of doorreist, en daarna de bonus. Je ziet dat het fiche van Lindqvist gevaar loopt.",
      scherm: 1,
      doe(l) {
        l.antwoord((o) => o[1]);
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => typeof o === "string") ?? l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Orsini valt aan en doodt niets",
      tekst: "Orsini begint de beurt met een beschadigd schip in de Dokring: dat is meteen hersteld. Met snelheid 2 vliegt Orsini langs Zoutmeer Pasiphae naar Halden en betaalt 2 geld voor Inzetregels. Orsini doet 4 schade, en Halden verdeelt die zo dat geen schip sneuvelt. Halden doet er 5 terug: twee schepen van Orsini gaan kapot. Wie aanvalt en niets doodt, moet terug.",
      regels: ["§11 Herstel in de Dokring", "§11 Per gevechtsronde", "§11 Terugtocht"],
      bord: "Het herstel is even zichtbaar aan het begin van de beurt. Na de ronde staat erbij waarom Orsini terug moet.",
      scherm: 1,
      doe(l) {
        l.volgende().zet({ soort: "beweeg", vloot: vlootOp(l.staat, ORSINI, 2).id, doel: vak(3, 3) });
        l.zolang("kaartmoment", () => "pas").zolang("schade", spaar);
      },
    },
    {
      kop: "Rij voor rij terug",
      tekst: "Terug gaat rij voor rij naar de Dokring, zo ver als je snelheid toelaat. Met snelheid 2 kan Orsini stoppen op Pasiphae of doorvliegen naar de Dokring. Op Sluimerwrak Elara ligt Marek, dus daar begint een nieuw gevecht. Orsini kiest de Dokring, maar Halden speelt Vuur tijdens de terugtocht: eerst 1 schade. Het laatste schip had al 1 schade en gaat verloren.",
      regels: ["§11 Terugtocht", "§14 Invloedskaarten"],
      bord: "Alle vakjes waar je kunt stoppen lichten op, alleen naar beneden en alleen via ontdekte vakjes. Waar een ander ligt, zie je dat er gevochten wordt. Halden krijgt daarna nog een moment voor een kaart.",
      kaarten: ["IK-13"],
      scherm: 1,
      doe(l) {
        l.zolang("terugtocht", (s) => s.vraag!.opties.find((o) => typeof o === "object" && "vak" in o && o.vak === 2)!);
        l.speel("IK-13").zolang("vuurschade", (s) => s.vraag!.opties[0]!);
      },
    },
    {
      kop: "Invloedskaart: Noodsprong",
      tekst: "Halden valt met 5 aanval de andere vloot van Marek aan, bij Sluimerwrak Elara. Marek verliest één 1-3 en houdt er één over. Halden verliest er twee en vecht door. Gewoon terug kan alleen naar de Dokring, maar Marek speelt Noodsprong: omhoog naar Himalia, bij het eigen schip.",
      regels: ["§11 Terugtocht", "§14 Invloedskaarten"],
      bord: "De gewone vakjes en de vakjes van Noodsprong zien er verschillend uit, met de kaart erbij.",
      kaarten: ["IK-10"],
      scherm: 1,
      doe(l) {
        l.volgende().zet({ soort: "beweeg", vloot: vlootOp(l.staat, HALDEN, vak(3, 3)).id, doel: vak(2, 2) });
        l.zolang("kaartmoment", () => "pas").zolang("schade", spaar);
        l.antwoord("doorvechten").antwoord((o) => o.find((x) => typeof x === "object" && "speelt" in x && "vak" in x && x.vak === vak(3, 2)));
        l.zolang("doorbraak", (s) => s.vraag!.opties[0]!);
      },
    },
    {
      kop: "Een schip te veel",
      tekst: "Op Sluimerwrak Elara kiest Halden als bonus een gratis schip 2-1. Dat komt in de Dokring, als nieuwe vloot. Met I 2 mag Halden maar 1 vloot hebben, dus er moet meteen een schip weg. Halden vernietigt het nieuwe schip en blijft op Elara liggen.",
      regels: ["§11 Boven de vlootlimiet", "§11 Een bonus kiezen"],
      let: "Halden had hier beter de stap op T kunnen kiezen. Zo zie je wat de vlootlimiet doet.",
      bord: "Voor je kiest, waarschuwt het bord dat dit schip boven je limiet komt. Daarna klik je het schip aan dat weg moet.",
      scherm: 1,
      doe(l) {
        l.antwoord((o) => o.find((x) => typeof x === "string" && x.includes("schip")));
        l.antwoord((o) => o.find((x) => typeof x === "object" && "schip" in x && x.schip === "2-1"));
        l.antwoord((o) => o.at(-1));
      },
    },
  ],
} satisfies Scenario as Scenario;
