import { HALDEN, leg, LINDQVIST, MAREK, ORSINI, vak, vloot } from "../basis.ts";
import { PROS, RAILGUN, vlootOp, type Scenario } from "../soort.ts";

export default {
  id: "6-bezet-houden",
  titel: "Splitsen, bewaken en oogsten",
  doel: "Een sterke Deep Space-speler aan het einde van een generatie. Zie je wat van wie is en wat het oplevert?",
  raakt: ["Verdedigingswerk plaatsen", "Schepen achterlaten", "Schepen oppikken", "Laag 3", "Topeffect", "Grote gebeurtenis", "Inname", "Bezet houden", "Piratenschip"],
  scherm: 1,
  begin: {
    generatie: 4, ronde: 5, beurt: MAREK, pot: 20,
    families: {
      [HALDEN]: { sporen: [3, 7, 2, 2], geld: 11, materialen: 3, vp: 14 },
      [ORSINI]: { sporen: [7, 4, 2, 3], geld: 14, materialen: 2, vp: 15 },
      [LINDQVIST]: { sporen: [3, 3, 2, 7], geld: 8, materialen: 2, vp: 17 },
      [MAREK]: { sporen: [2, 6, 4, 6], geld: 7, materialen: 2, vp: 16, invloedskaarten: ["IK-07"], techniek: ["IN-interjovian-motion-systems-l1:upgrade", RAILGUN] },
    },
    tijdlijn: ["EV2-12"],
    tegels: [{ id: "IN-interjovian-motion-systems-l1", koper: MAREK }, { id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-raffinaderij-l2", koper: ORSINI }],
    overig(s) {
      leg(s, vak(2, 2), "H2-02", { bezetter: MAREK, ingenomen: [MAREK] });
      leg(s, vak(3, 2), "H2-06");
      leg(s, vak(4, 2), "H3-05");
      leg(s, vak(3, 3), "H2-14", { bezetter: MAREK, ingenomen: [MAREK] });
      leg(s, vak(2, 1), "H2-13", { bezetter: HALDEN, ingenomen: [HALDEN] });
      vloot(s, MAREK, vak(2, 2), ["2-1", "verdedigingswerk"], "3-4");
      vloot(s, MAREK, vak(3, 2), "1-2");
      vloot(s, HALDEN, vak(2, 1), "2-2", "2-2");
      vloot(s, ORSINI, 0, "2-1");
      vloot(s, null, vak(3, 3), "4-3");
    },
  },
  stappen: [
    {
      kop: "Een verdedigingswerk op Kristalveld Carme",
      tekst: "Mareks fiche ligt al op Carme, dus Marek mag het meegenomen verdedigingswerk gratis plaatsen. Wie Carme wil hebben, moet nu eerst langs een 1-3, ook als Mareks vloot weg is.",
      regels: ["§11 Verdedigingswerk"],
      bord: "Het werk staat bij het fiche op de kaart, met 1-3 leesbaar. Het ziet er duidelijk anders uit dan een vloot.",
      scherm: 1,
      doe: (l) => l.zet({ soort: "plaats-werk", schip: vlootOp(l.staat, MAREK, vak(2, 2)).schepen[0]!.id }),
    },
    {
      kop: "Onderweg schepen wisselen",
      tekst: "Met snelheid 2 vliegt de vloot via Himalia naar Stormoog Autonoe in laag 3. Bij Himalia ligt al een 1-2 van Marek. Die pikt Marek op, en de zware 3-4 blijft achter. Dat kost geen extra actie, en Marek houdt 2 vloten; 3 mag (I 6 en D 4). Bij aankomst kiest Marek één bonus: een stap op D of 5 geld. Marek neemt het geld.",
      regels: ["§11 Schepen achterlaten en oppikken", "§11 Aantal vloten", "§11 Reach"],
      bord: "Je bouwt de route stap voor stap op: vakje kiezen, aanvinken welke schepen meevliegen en welke blijven, verder. Een stippellijn toont de route voor je bevestigt. De twee bonussen staan op de kaart zelf en zijn daar te kiezen.",
      scherm: 1,
      doe(l) {
        const v = vlootOp(l.staat, MAREK, vak(2, 2));
        const licht = vlootOp(l.staat, MAREK, vak(3, 2)).schepen[0]!;
        l.zet({ soort: "beweeg", vloot: v.id, doel: vak(4, 2), route: [{ vak: vak(3, 2), mee: [v.schepen[0]!.id, licht.id] }] }).antwoord("5 geld");
      },
    },
    {
      kop: "Invloedskaart: Tweede oogst",
      tekst: "Marek heeft nu een vloot in laag 3 en voldoet aan de voorwaarde. Marek krijgt meteen 1 VP van Carme, dat al sinds vorige generatie van Marek is. Daarna biedt Marek 5 op de Prospecteerders.",
      regels: ["§14 Topeffecten"],
      bord: "Alleen hemellichamen die meetellen lichten op. De VP vliegt zichtbaar van de kaart naar de stand.",
      kaarten: ["IK-07"],
      scherm: 1,
      doe(l) {
        l.kaart("IK-07", "grid").zolang("oogst", (s) => s.vraag!.opties[0]!);
        l.zet({ soort: "bied", factie: PROS, munt: 5 });
      },
    },
    {
      kop: "De Meteorenstorm",
      tekst: "Elke vloot in laag 2 en 3 krijgt 2 schade en iedere eigenaar verdeelt zelf. Bij Autonoe legt Marek op elk schip 1 schade: de 2-1 sneuvelt en de 1-2 redt het. De 3-4 bij Himalia vangt alles alleen op. Een verdedigingswerk is geen vloot en blijft heel. Nu moet Halden nog kiezen.",
      regels: ["§14 Grote gebeurtenissen", "§11 Schade en herstel"],
      bord: "De kaart vult kort het scherm. Daarna loopt het bord de vloten één voor één langs.",
      kaarten: ["EV2-12"],
      let: "Dat een verdedigingswerk geen schade krijgt van de Meteorenstorm, staat niet letterlijk in de regels; zo leest de regelmotor het.",
      scherm: 1,
      doe(l) {
        l.volgende();
        l.antwoord((o) => o.find((x) => typeof x === "object" && "schade" in x && Object.values(x.schade).every((n) => n < 2)));
      },
    },
    {
      kop: "Statusfase: oogsten in Deep Space",
      tekst: "Halden verdeelt de schade zelf en de statusfase begint. Marek neemt Himalia in (1 VP) en Autonoe (3 VP en de onderste balk van de kaart), en legt er een fiche neer. Voor Carme, dat Marek al bezet hield, komen er 2 VP bij. Kometenstaart Iocaste levert niets op, want daar ligt een piratenschip.",
      regels: ["§5 Statusfase stap 4", "§11 Claimen, bezet houden en opbrengst", "§11 Piratenschip"],
      bord: "Per hemellichaam één regel: nieuw, bezet of geblokkeerd, met geld, tokens, VP en wat naar de pot gaat. Aan het einde een totaal per familie.",
      scherm: 1,
      doe(l) {
        for (let i = 0; l.staat.vraag && l.staat.vraag.soort !== "aanschaf" && i < 60; i++) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
  ],
} satisfies Scenario as Scenario;
