import { HALDEN, LINDQVIST, ORSINI, SARRA, wetten } from "../basis.ts";
import { RAAD, GILDE, type Scenario } from "../soort.ts";

export default {
  id: "10-einde",
  titel: "De race naar 40",
  doel: "Generatie 5, laatste ronde. Iemand haalt 40 VP, dus dit is de laatste generatie. Er wordt nog gestemd, gebouwd en geteld. Voelt het einde als een ontknoping?",
  raakt: ["Generatieschip", "Wet weghalen", "Arbeid door een wet", "Gerichte Brownout", "Herstemming", "Race tot 40", "Wetstemming", "Legitimiteit", "Vetorecht", "Invloedskaart", "Pot herstelt", "Pot bouwt", "Barometerbonus", "Eindtelling"],
  scherm: 0,
  begin: {
    generatie: 5, ronde: 5, beurt: HALDEN, pot: 48,
    families: {
      [HALDEN]: { sporen: [4, 9, 4, 5], geld: 7, materialen: 3, invloed: 2, vp: 24, vpPolitiek: 4, bijdrage: 4, acties: ["gerichte-brownout"], biedingen: [{ factie: GILDE, munt: 5 }] },
      [LINDQVIST]: { sporen: [3, 4, 2, 8], geld: 9, materialen: 1, invloed: 2, legitimiteit: 4, vp: 32, vpPolitiek: 9, bijdrage: 12, kaarten: ["OK-senator-voran"], invloedskaarten: ["IK-09", "IK-16"], biedingen: [{ factie: RAAD, munt: 5 }] },
      [ORSINI]: { sporen: [9, 6, 3, 4], geld: 14, materialen: 3, P: 1, vp: 28, vpPolitiek: 4, bijdrage: 8, techniek: ["IN-hooggerechtshof-l3:engine"] },
      [SARRA]: { sporen: [4, 7, 8, 6], geld: 6, materialen: 2, vp: 31, vpPolitiek: 2 },
    },
    tijdlijn: [],
    missie: "MI-de-volksraadpleging",
    tegels: [{ id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-raffinaderij-l2", koper: ORSINI, actief: false }, { id: "IN-hooggerechtshof-l3", koper: ORSINI }, { id: "IN-onderhoudscorps-l2" }],
    overig(s) {
      s.potMaterialen = 5;
      s.missie = { ...s.missie, links: [LINDQVIST, ORSINI, HALDEN], barometer: 13 };
      wetten(
        s,
        [{ wet: "WK-09", variant: 1, vanaf: 2 }, { wet: "WK-06", variant: 1, vanaf: 3 }, { wet: "WK-05", variant: 2, vanaf: 4 }],
        { kaart: "WK-01", plaatser: LINDQVIST },
      );
    },
  },
  stappen: [
    {
      kop: "Huis Halden legt een tegel plat",
      tekst: "Halden gebruikt de Gerichte Brownout van het Technisch Gilde op het Onderhoudscorps. Niemand kan die tegel deze biedfase nog gebruiken. Zo voorkom je dat een ander er op het laatst nog twee stappen haalt.",
      regels: ["§7 Het Technisch Gilde"],
      bord: "De tegel wordt donker, met de reden erbij. Dat ziet er anders uit dan bezet of ondergelopen.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "brownout", tegel: "IN-onderhoudscorps-l2" }),
    },
    {
      kop: "Huis Lindqvist bouwt aan het generatieschip",
      tekst: "Lindqvist speelt Nietig verklaard. Dat mag met I 6 en een Politicus in huis, en kost 2 legitimiteit: de wet Inzetregels is weg. Daarna koopt Lindqvist met de wet Vrije arbeidsmarkt een tijdelijke P voor 4 geld en 1 invloed. Met die P bouwt het huis de Brug van het generatieschip: 3 VP.",
      regels: ["§14 Topeffecten", "§19.4 Wet 5", "§9 Het generatieschip"],
      bord: "Een geldende wet die iets mogelijk maakt, heeft zelf een knop. Het generatieschip groeit zichtbaar, met de kleur van wie het deel bouwde.",
      kaarten: ["IK-16", "OK-senator-voran"],
      scherm: 0,
      doe(l) {
        l.volgende().kaart("IK-16", "bord");
        while (l.staat.vraag) l.antwoord((o) => o.find((x) => x === "WK-06") ?? o[0]);
        l.zet({ soort: "arbeid" }).zolang("betaal-invloed", (s) => s.vraag!.opties[0]!).zet({ soort: "schipdeel", deel: "GS-brug" });
      },
    },
    {
      kop: "Huis Orsini bouwt ook mee",
      tekst: "Orsini staat op G 9 en bouwt de Boerderij voor 1 P: 3 VP. Elk deel kan maar één keer gebouwd worden.",
      regels: ["§9 Het generatieschip"],
      bord: "Delen die je nu kunt bouwen lichten op. Bij de andere staat wat je mist.",
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "schipdeel", deel: "GS-boerderij" }),
    },
    {
      kop: "Huis Sarra vraagt een herstemming",
      tekst: "Het familiebord van Sarra geeft één keer per spel een herstemming. Sarra wijst het arbeidsstatuut aan: aan het einde van de ronde stemt de tafel daar opnieuw over. De hoofdactie is een geheim bod van 3 op de Kolonistenraad.",
      regels: ["§4 Huis Sarra", "§19.2 Herstemmen"],
      bord: "De knop zit op het familiebord van Sarra. De aangewezen wet krijgt een markering, zodat niemand de stemming mist.",
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "herstemming", wet: "WK-05" }).zet({ soort: "bied", factie: RAAD, munt: 3 }),
    },
    {
      kop: "De laatste stemming",
      tekst: "Sarra eindigt de laatste beurt van het spel. Op de tijdlijn is nu de wet aan de beurt, dus de tafel stemt. Iedereen kiest gesloten een variant van de Verdeling van de koloniale welvaart. Lindqvist kiest links en legt er 2 legitimiteit bij, samen 6 stemkracht extra. Dit huis bracht deze wet zelf op de tijdlijn en krijgt daar 1 voor. Orsini en Sarra kiezen rechts. Halden kiest links. De wet geldt daarna direct, dus ook nog in de laatste statusfase.",
      regels: ["§19.1 Een wet op de tijdlijn", "§8 Verbranden van legitimiteit"],
      bord: "Je ziet vooraf je eigen stemkracht: I-spoor, invloed, legitimiteit, bonus. Van een ander zie je alleen dát hij stemde.",
      scherm: 0,
      doe: (l) =>
        l.volgende().zolang("stem", (s) => {
          const { speler, opties } = s.vraag!;
          if (opties.some((o) => typeof o === "object" && "variant" in o)) return { variant: speler === ORSINI || speler === SARRA ? 2 : 0 };
          return speler === LINDQVIST && opties.some((o) => typeof o === "object" && "legitimiteit" in o) ? opties.at(-1)! : opties[0]!;
        }),
    },
    {
      kop: "Vetorecht tegen Motie van orde",
      tekst: "De stemmen zijn open. Lindqvist speelt Motie van orde: 2 stemkracht extra voor links. Orsini heeft het Juridisch Vetorecht van het Hooggerechtshof en haalt 3 van links af. Links wint toch: Lindqvist en Halden krijgen 2 VP, Lindqvist nog 1 voor de grootste steun, en de pot krijgt 4 geld.",
      regels: ["§19.1 Een wet op de tijdlijn", "§14 Invloedskaarten", "Bijlage A Hooggerechtshof"],
      bord: "Drie balken met de tussenstand, die verspringen bij elke kaart. Zo is het tot het laatst spannend.",
      kaarten: ["IK-09"],
      scherm: 0,
      doe(l) {
        l.speel("IK-09");
        l.antwoord((o) => o.find((x) => x !== "pas"));
        if (l.staat.vraag!.soort !== "stem") l.antwoord({ variant: 0 });
      },
    },
    {
      kop: "De herstemming",
      tekst: "Nu komt de herstemming die Sarra vroeg. Halden en Lindqvist willen de wet links hebben, Orsini en Sarra in het midden. Links wint nipt, met 12 tegen 11: wie deze generatie geen Publieke Werken deed, betaalt straks 2 geld aan de pot. Daarna valt het Handelsraad-lid bij Orsini, die kiest: 6 geld betalen of doorgeven.",
      regels: ["§19.2 Herstemmen"],
      bord: "Hetzelfde stemvenster, met erbij wat er nu geldt. Zo ziet iedereen wat er verandert als een andere variant wint.",
      scherm: 0,
      doe: (l) =>
        l.zolang("stem", (s) => {
          const { speler, opties } = s.vraag!;
          if (opties.some((o) => typeof o === "object" && "variant" in o)) return { variant: speler === ORSINI || speler === SARRA ? 1 : 0 };
          return opties[0]!;
        }),
    },
    {
      kop: "De pot herstelt en bouwt",
      tekst: "Orsini betaalt en de statusfase begint. Lindqvist wint de Kolonistenraad en krijgt 2 VP. Daarmee staat het huis op 41 en is de race gelopen: wie in de statusfase 40 haalt, maakt dit de laatste generatie. Bij het inkomen werkt de nieuwe wet al: Orsini betaalt 4 geld aan Lindqvist. De pot kan het onderhoud betalen en herstelt meteen de Raffinaderij. Huis Halden wint het Technisch Gilde en kiest wat de pot bouwt: InterJovian Motion Prime, voor 6 geld en 3 materialen. Een tegel van de pot geeft niemand een stap op een spoor.",
      regels: ["§19.4 Wet 1", "§13 Herstel", "§9 Bouwen met de pot"],
      bord: "Het moment waarop iemand 40 haalt, is groot in beeld. De pot telt zichtbaar af: onderhoud, herstel, bouwen. Je ziet wat er overblijft en wie van de bouw profiteert.",
      scherm: 0,
      doe(l) {
        let gebouwd = false;
        for (let i = 0; l.staat.vraag && !gebouwd && i < 40; i++) {
          const { opties, soort } = l.staat.vraag;
          if (soort === "pot-bouwt") {
            l.antwoord(opties.find((o) => typeof o === "string" && o.endsWith("-l3")) ?? opties[1]!);
            gebouwd = true;
          } else l.antwoord(opties[0]!);
        }
      },
    },
    {
      kop: "Missie en eindstand",
      tekst: "Halden laat de pot niets meer bouwen. De barometer is vol, dus elk linkervakje geeft 1 VP extra: 5, 3 en 2. Daarna tellen de sporen mee en staat de uitslag vast: Lindqvist wint met 50 VP. In deze telling komt de laatste generatie dus uit politiek, missie en sporen samen.",
      regels: ["§8 Barometer", "§2 Eindtelling", "§2 Gelijkspel"],
      bord: "De eindstand bouwt zich per bron op: tot nu toe, politiek, missie, sporen. Je ziet waar iemand won.",
      let: "Missie en telling gaan nu in één keer; op dit scherm zie je meteen de uitslag.",
      scherm: 0,
      doe(l) {
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
  ],
} satisfies Scenario as Scenario;
