import { HALDEN, LINDQVIST, ORSINI, SARRA } from "../basis.ts";
import { CORP, DENK, RAAD, PROS, GILDE, type Scenario } from "../soort.ts";

export default {
  id: "8-facties",
  titel: "De facties worden verdeeld",
  doel: "Alle geheime biedingen gaan open. Volgt iedereen aan tafel wie wat wint en waarom?",
  raakt: ["Open bod", "Twee munten in één beurt", "Biedingen bekijken", "Noodreparatie met Geleende pas", "Gelijke stand", "Onthulling", "Vijf facties", "Dubbelagent", "Livia op een factie", "Gezant Mira", "Invloedskaart", "Beloning kiezen", "Wet kiezen"],
  scherm: 0,
  begin: {
    generatie: 3, ronde: 5, beurt: SARRA, pot: 25,
    families: {
      [SARRA]: { sporen: [2, 2, 1, 5], geld: 15, materialen: 2, invloed: 1, vp: 9, kaarten: ["OK-gezant-mira"], invloedskaarten: ["IK-13", "IK-04"], biedingen: [{ factie: CORP, munt: 3 }, { factie: DENK, munt: 1 }] },
      [ORSINI]: { sporen: [5, 3, 2, 1], geld: 16, materialen: 2, invloed: 3, vp: 9, kaarten: ["OK-protocolchef"], invloedskaarten: ["IK-10", "IK-22"], biedingen: [{ factie: CORP, munt: 5 }] },
      [LINDQVIST]: { sporen: [2, 3, 1, 4], geld: 11, materialen: 2, invloed: 3, vp: 11, techniek: ["IN-inlichtingendienst-l2:engine"], invloedskaarten: ["IK-20"], biedingen: [{ factie: DENK, munt: 5 }, { factie: GILDE, munt: 5 }, { factie: RAAD, munt: 5 }] },
      [HALDEN]: { sporen: [2, 5, 2, 2], geld: 9, materialen: 3, vp: 9, kaarten: ["OK-dubbelagent"], biedingen: [{ factie: DENK, munt: 5 }, { factie: PROS, munt: 3 }] },
    },
    tijdlijn: ["EV2-04"],
    tegels: [{ id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-inlichtingendienst-l2", koper: ORSINI }, { id: "IN-kredietkantoor-l1", koper: SARRA, actief: false }],
    overig(s) {
      const livia = "OK-livia-castellane";
      [s.lijn, s.ontwikkelstapel] = [s.lijn, s.ontwikkelstapel].map((l) => l.filter((k) => k !== livia)) as [string[], string[]];
      while (s.lijn.length < 6) s.lijn.unshift(s.ontwikkelstapel.shift()!);
      s.opBord = [{ kaart: livia, plek: CORP, blokjes: [], generatie: 3, ronde: 2 }];
    },
  },
  stappen: [
    {
      kop: "Huis Sarra lokt een open bod uit",
      tekst: "Sarra legt voor 2 geld een Incentive op de Prospecteerders: Halden of Orsini krijgt geld van de bank voor een open bod van 5 op die factie. De hoofdactie is een geheim bod van 5 op de Kolonistenraad.",
      regels: ["§14 Incentives", "§6 Bieden"],
      bord: "Op de factietegel ligt het roze label met de beloning. Het geheime bod ligt er omgekeerd bij, in de kleur van Sarra.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "incentive", doel: { soort: "factie", factie: PROS }, deelnemers: [HALDEN, ORSINI], ultiem: false }).zet({ soort: "bied", factie: RAAD, munt: 5 }),
    },
    {
      kop: "Huis Orsini kijkt en legt twee munten",
      tekst: "Orsini speelt Afluisteren en bekijkt alle gesloten biedingen op het Technisch Gilde: Lindqvist ligt daar met 5. Daarna zet Orsini de Protocolchef in: in één hoofdactie twee munten op twee facties, 3 op de Corporatie en 3 op het Gilde.",
      regels: ["§14 Invloedskaarten", "Bijlage C Protocolchef"],
      bord: "Alleen Orsini ziet de munten open liggen; de rest ziet dat er gekeken is. Bij de Protocolchef kies je twee facties achter elkaar en bevestig je één keer.",
      kaarten: ["IK-22", "OK-protocolchef"],
      scherm: 0,
      doe: (l) => l.volgende().kaart("IK-22", "bord").antwoord(GILDE).zet({ soort: "bied-dubbel", biedingen: [{ factie: CORP, munt: 3 }, { factie: GILDE, munt: 3 }] }),
    },
    {
      kop: "Huis Lindqvist luistert af en leent een pas",
      tekst: "Lindqvist heeft de enginekaart Signaalonderschepping en bekijkt één keer per generatie de biedingen van één familie op één factie: Halden op de Denktank. Daarna leent Lindqvist met Geleende pas de ability van het Technisch Gilde: het ondergelopen Kredietkantoor werkt weer, en Lindqvist gebruikt het meteen voor 5 geld.",
      regels: ["§10 Enginekaarten", "§14 Invloedskaarten", "§7 Het Technisch Gilde"],
      bord: "De enginekaart is aanklikbaar onder het familiebord en draait daarna om. Bij Geleende pas kies je eerst een factie; de Kolonistenraad doet niet mee.",
      kaarten: ["IK-20"],
      scherm: 0,
      doe(l) {
        l.volgende().zet({ soort: "afluisteren", familie: HALDEN, factie: DENK }).zet({ soort: "invloedskaart", kaart: "IK-20", gebruik: "bord", keuze: GILDE }).zet({ soort: "gilde-herstel", tegel: "IN-kredietkantoor-l1", bron: GILDE });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => o !== "niet") ?? l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Halden biedt open",
      tekst: "Halden legt een open bod van 5 op de Prospecteerders en krijgt daarvoor het geld van de Incentive van Sarra. Daarna loopt de ronde af en begint de statusfase: alle geheime biedingen gaan tegelijk open.",
      regels: ["§6 Bieden", "§14 Incentives", "§5 Statusfase stap 1"],
      bord: "Een open munt ligt met de waarde naar boven. Daarna draaien alle andere munten tegelijk om, factie voor factie, in de kleur van de familie.",
      scherm: 0,
      doe(l) {
        l.volgende().zet({ soort: "bied", factie: PROS, munt: 5, open: true }).volgende();
      },
    },
    {
      kop: "Invloedskaart: Onderonsje",
      tekst: "Bij de Kolonistenraad staan Sarra en Lindqvist gelijk op 5. Lindqvist heeft meer invloed en zou winnen. Sarra speelt Onderonsje en wint deze generatie elke gelijke stand.",
      regels: ["§7 Factieregel", "§14 Invloedskaarten"],
      bord: "Bij een gelijke stand staat erbij wie er nu wint en waarom. Na de kaart verandert die uitleg mee.",
      kaarten: ["IK-13"],
      scherm: 0,
      doe: (l) => l.speel("IK-13"),
    },
    {
      kop: "De Dubbelagent verlegt een munt",
      tekst: "Halden en Lindqvist staan bij de Denktank gelijk op 5, en Lindqvist heeft meer invloed. Halden draait de Dubbelagent om en verplaatst een 3 van de Prospecteerders naar de Denktank: 8, en wint.",
      regels: ["§7 Factieregel", "Bijlage C Dubbelagent"],
      bord: "Terwijl je kiest, zie je de nieuwe rangorde al. Daarna kunnen anderen nog een kaart spelen, als ze er een hebben die nu past.",
      kaarten: ["OK-dubbelagent"],
      scherm: 0,
      doe: (l) => l.antwoord("Dubbelagent").antwoord((o) => o.find((x) => typeof x === "object" && "van" in x && x.van === PROS && x.naar === DENK)),
    },
    {
      kop: "Gezant Mira schuift Sarra omhoog",
      tekst: "Sarra staat 3e bij de Denktank en gebruikt Gezant Mira om 2e te worden. Lindqvist zakt naar de 3e plaats. Bij de Corporatie bezet Livia Castellane met haar bod van 6 de 2e plaats: die beloning krijgt niemand. Orsini wint daar met 8.",
      regels: ["Bijlage C Gezant Mira", "§7 Een factie manipuleren", "§14 Livia Castellane"],
      bord: "Livia staat als portret tussen de biedingen, met haar 6. Haar plaats is zichtbaar bezet.",
      kaarten: ["OK-gezant-mira", "OK-livia-castellane"],
      scherm: 0,
      doe: (l) => l.antwoord("Gezant Mira").antwoord(DENK),
    },
    {
      kop: "Invloedskaart: Achterkamertje",
      tekst: "De rangorde staat vast. Orsini is 2e bij het Technisch Gilde, achter Lindqvist. Orsini speelt Achterkamertje en betaalt 2 invloed: de twee wisselen van plaats. Orsini wint nu het Gilde en bepaalt straks ook wat de pot bouwt.",
      regels: ["§14 Invloedskaarten", "§7 Het Technisch Gilde"],
      bord: "De twee markers wisselen zichtbaar. De kaart blijft even open liggen, zodat iedereen kan lezen wat er gebeurde.",
      kaarten: ["IK-10"],
      scherm: 0,
      doe: (l) => l.speel("IK-10", GILDE),
    },
    {
      kop: "Invloedskaart: Voldongen feit",
      tekst: "Sarra staat nu bij drie facties in de top 3 en heeft met Mira een Diplomaat in huis. Dan mag Voldongen feit: Sarra wint één factie waar het huis 2e of 3e staat. Dat wordt de Corporatie: Sarra springt van 3 naar 1, en Orsini is daar nu 2e.",
      regels: ["§14 Topeffecten", "§14 Invloedskaarten"],
      bord: "Alleen de facties waar het kan lichten op. De marker springt naar plaats 1 en de rest schuift zichtbaar op.",
      kaarten: ["IK-04"],
      scherm: 0,
      doe: (l) => l.speel("IK-04", CORP),
    },
    {
      kop: "Beloningen kiezen",
      tekst: "Per factie krijgt elke plaats haar beloning. Waar je kunt kiezen, vraagt het bord het. Orsini kiest als winnaar drie van de vier Gilde-acties. Daarna krijgt iedereen inkomen en betaalt de pot 23 onderhoud.",
      regels: ["§7 Beloningen per plaats"],
      bord: "Eén overzicht: vijf facties, drie plaatsen, per vakje de beloning. Iedereen kiest tegelijk; op één scherm gaat dat na elkaar.",
      scherm: 0,
      doe: (l) => l.zolang("factiekeuze", (s) => s.vraag!.opties[0]!),
    },
    {
      kop: "De rest van de statusfase",
      tekst: "Bouwen, de missie en het opruimen volgen in vaste volgorde. In dit scenario bouwt niemand een tegel en droeg niemand bij aan de missie. Generatie 4 begint: er komt een nieuwe missie. De nieuwe tijdlijn ontbreekt nog, want daar hoort eerst een wet bij.",
      regels: ["§5 Statusfase", "§14 Handprocedure"],
      bord: "Stappen waar niemand iets kiest, lopen vanzelf door, maar rustig genoeg om te volgen. Een balk toont welke stap van de statusfase nu loopt.",
      scherm: 0,
      doe(l) {
        while (l.staat.vraag && l.staat.vraag.soort !== "wet-kiezen") l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Sarra kiest een wet",
      tekst: "Sarra won de Kolonistenraad. Zij trekt geheim drie wetten, kiest er één en schudt de andere twee terug. De gekozen wet gaat met vier eventkaarten op de tijdlijn van de volgende generatie. Bij die stemming heeft Sarra 1 stemkracht extra.",
      regels: ["§19.1 Een wet op de tijdlijn", "§7 Europa Verenigd"],
      bord: "Drie hele wetkaarten naast elkaar, alleen voor Sarra, met de drie varianten leesbaar. Daarna ligt de gekozen wet open op de tijdlijn en ziet iedereen wanneer de tafel stemt.",
      scherm: 0,
      doe: (l) => l.antwoord((o) => o[2] ?? o.at(-1)),
    },
  ],
} satisfies Scenario as Scenario;
