import { LINDQVIST, MAREK, ORSINI, SARRA } from "../basis.ts";
import { type Scenario } from "../soort.ts";

export default {
  id: "7-missie-incentive",
  titel: "Samen aan de missie, met een Incentive als lokkertje",
  doel: "Spelers sturen elkaar met geld. Is duidelijk wie wat uitlokt en wat het de kolonie brengt?",
  raakt: ["Incentive", "Ultieme Incentive", "Incentive op een tegel gebruiken", "Incentive weghalen", "Extra hoofdactie", "Versnelde Bouw", "Missie links en rechts", "Barometer", "Topeffect", "Tegel herstellen", "Ruilen met de pot", "Legitimiteit", "De Bodem Scheurt"],
  scherm: 0,
  begin: {
    generatie: 3, ronde: 5, beurt: SARRA, pot: 11,
    families: {
      [SARRA]: { sporen: [2, 2, 1, 4], geld: 17, materialen: 2, invloed: 3, vp: 7 },
      [ORSINI]: { sporen: [6, 3, 2, 1], geld: 26, materialen: 3, vp: 8, invloedskaarten: ["IK-01"] },
      [LINDQVIST]: { sporen: [2, 3, 1, 3], geld: 13, materialen: 5, invloed: 1, legitimiteit: 3, vp: 8, kaarten: ["OK-senator-voran"], acties: ["versnelde-bouw"], invloedskaarten: ["IK-05"] },
      [MAREK]: { sporen: [1, 3, 3, 2], geld: 9, materialen: 2, vp: 9, invloedskaarten: ["IK-21"] },
    },
    tijdlijn: ["EV2-02"],
    missie: "MI-het-buitenringkonvooi",
    tegels: [{ id: "IN-diplomatiek-kantoor-l1", koper: SARRA }, { id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: MAREK }, { id: "IN-raffinaderij-l2", koper: ORSINI, actief: false }],
    overig(s) {
      s.incentives.push({ id: "I900", eigenaar: LINDQVIST, doel: { soort: "tegel", actie: "gebruiken", tegel: "IN-diplomatiek-kantoor-l1" }, deelnemers: [SARRA, MAREK], beloning: 2 });
    },
  },
  stappen: [
    {
      kop: "Huis Sarra legt twee Incentives",
      tekst: "Sarra betaalt 2 geld voor een gewone Incentive op links bijdragen. Wie dat doet, krijgt 3 geld van de bank, want Sarra staat op I 4. Marek is uitgesloten. Daarna legt Sarra voor 8 geld de ultieme Incentive op het herstellen van de Raffinaderij: die geeft een stap op een spoor naar keuze.",
      regels: ["§14 Incentives", "§14 Drempels op het I-spoor"],
      bord: "Bij de missie en de tegel ligt een label met de beloning en de kleuren van wie mag meedoen. De ultieme ziet er anders uit.",
      scherm: 0,
      doe(l) {
        l.zet({ soort: "incentive", doel: { soort: "missie", kant: "links" }, deelnemers: [ORSINI, LINDQVIST], ultiem: false });
        l.zet({ soort: "incentive", doel: { soort: "tegel", actie: "herstellen", tegel: "IN-raffinaderij-l2" }, deelnemers: [ORSINI, LINDQVIST, MAREK], ultiem: true });
      },
    },
    {
      kop: "Hoofdactie op het Diplomatiek Kantoor",
      tekst: "Sarra betaalt 2 losse invloed en trekt 2 invloedskaarten. Op deze tegel lag al een Incentive van Lindqvist voor wie hem gebruikt: Sarra krijgt 2 geld van de bank en het label gaat terug naar Lindqvist.",
      regels: ["§9 Acties voor invloed", "§14 Handprocedure", "§14 Incentives"],
      bord: "De twee nieuwe kaarten komen open in je hand, alleen voor jou. De tegel gaat dicht.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "p-tegel", tegel: "IN-diplomatiek-kantoor-l1" }),
    },
    {
      kop: "Huis Orsini vult twee missievakjes",
      tekst: "Orsini draagt links bij: 7 geld voor het eerste vakje en 1 legitimiteit, en krijgt meteen 3 geld van de Incentive. Met G 6 mag Orsini Dubbele bijdrage spelen en ook het tweede vakje vullen, voor 4 geld en nog 1 legitimiteit. Samen is dat één hoofdactie. De barometer staat op 11 van 13. De VP komen in de statusfase.",
      regels: ["§8 Linkerkant", "§14 Topeffecten", "§12 Inkomsten van de pot"],
      bord: "De barometer loopt op en laat zien wat er nog mist. In elk vakje staat van wie het is.",
      kaarten: ["IK-01"],
      scherm: 0,
      doe: (l) => l.volgende().kaart("IK-01", "bord").zet({ soort: "missie-links" }),
    },
    {
      kop: "Huis Lindqvist herstelt, ruilt en zet legitimiteit om",
      tekst: "Herstellen kost geen hoofdactie: 4 geld aan de pot en de Raffinaderij werkt weer. De ultieme Incentive geeft Lindqvist een stap op T. Lindqvist legt een legitimiteitstoken om in een stap op I. De hoofdactie is een ruil met de pot: 2 materialen worden 4 geld.",
      regels: ["§13 Herstel", "§14 Incentives", "§8 Legitimiteitstokens", "§12 Ruilkoersen"],
      bord: "Wat geen hoofdactie kost, is herkenbaar. Bij de ruil stel je maximaal 3 ruilen samen en zie je het totaal.",
      scherm: 0,
      doe(l) {
        l.volgende().zet({ soort: "herstel", tegel: "IN-raffinaderij-l2" });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.includes("T") ? "T" : l.staat.vraag.opties[0]!);
        l.zet({ soort: "legitimiteit-omzetten" }).zet({ soort: "ruil", conversies: ["materiaal-verkopen", "materiaal-verkopen"] });
      },
    },
    {
      kop: "Lindqvist speelt Extra zitting en bouwt versneld",
      tekst: "Met Senator Voran in huis mag Lindqvist Extra zitting spelen: 2 legitimiteit inleveren voor een tweede hoofdactie. Die gaat naar Versnelde Bouw, vorige generatie gewonnen bij het Technisch Gilde. Lindqvist koopt nu al het Kredietkantoor, krijgt de stap van de tegel en gebruikt hem meteen: 5 geld voor nog een stap op G.",
      regels: ["§14 Invloedskaarten", "§7 Het Technisch Gilde", "§9 Aanschaf"],
      bord: "Na Extra zitting staat de teller van de hoofdactie weer op 1. Versnelde Bouw ligt klaar bij je huis als gewonnen actie, en opent het aanbod van tegels.",
      kaarten: ["IK-05", "OK-senator-voran"],
      scherm: 0,
      doe(l) {
        l.kaart("IK-05", "bord").zet({ soort: "versnelde-bouw", tegel: "IN-kredietkantoor-l1" });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => o !== "niet") ?? l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Marek kiest rechts en haalt de drempel",
      tekst: "Marek legt eerst voor 2 geld een Incentive op het kopen van Noor Haddad. Daarna koopt Marek Konvooischeepsbouw voor 3 geld: meteen een schip in de Dokring, zonder VP. Daarmee staat de barometer op 14 en is de drempel van 13 gehaald. Publieke garantie schuift hem nog 4 door, naar 18. Daar verdient Marek zelf niets aan, maar elk gevuld linkervakje wordt 1 VP meer waard.",
      regels: ["§8 Rechterkant en barometer", "§14 Invloedskaarten"],
      let: "Publieke garantie is hier niet meer nodig voor de drempel. Marek speelt hem toch, zodat je ziet hoe de kaart werkt.",
      bord: "Het halen van de drempel is een duidelijk moment voor de hele tafel. Je ziet ook wie ervan profiteert.",
      kaarten: ["IK-21", "OK-noor-haddad"],
      scherm: 0,
      doe(l) {
        l.volgende().zet({ soort: "incentive", doel: { soort: "kaart", actie: "kopen", kaart: "OK-noor-haddad" }, deelnemers: [SARRA, ORSINI], ultiem: false }).kaart("IK-21", "bord").zet({ soort: "missie-rechts", versneller: 0 });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "De Bodem Scheurt",
      tekst: "De twee tegels met het hoogste level dreigen onder te lopen. Alle families leggen samen materialen in: bij een tegel van level 2 zijn er 2 nodig. De eerste tegel wordt gered, de tweede niet.",
      regels: ["§14 De Bodem Scheurt", "§13 Ondergelopen tegels"],
      bord: "Bij de bedreigde tegel staat hoeveel er nog nodig is en wie al iets inlegde. Een ondergelopen tegel is in één blik te herkennen.",
      kaarten: ["EV2-02"],
      scherm: 0,
      doe(l) {
        l.volgende();
        let gered: string | null = null;
        for (let i = 0; l.staat.vraag && i < 30; i++) {
          const stap = l.staat.stappen[0]!;
          if (gered && stap.doe !== "redden") return;
          if (stap.doe === "redden") {
            gered ??= stap.tegel;
            const inleg = l.staat.vraag.opties as { materialen: number }[];
            l.antwoord(stap.tegel === gered ? (inleg.find((o) => o.materialen === 1) ?? inleg[0]!) : inleg.find((o) => o.materialen === 0)!);
          } else l.antwoord(l.staat.vraag.opties[0]!);
        }
      },
    },
    {
      kop: "Statusfase: de missie en de laatste Incentive",
      tekst: "Sarra neemt eerst nog de Verstekelingen op, voor 5 geld en 1 tijdelijke P. Dan betaalt de missie uit, met de bonus voor de gehaalde drempel. Niemand kocht het personage waar de Incentive van Marek op lag. In de statusfase mag Marek hem weghalen, zonder geld terug. Zo is hij volgende generatie weer vrij.",
      regels: ["§8 Barometer", "§14 Incentives", "§5 Statusfase stap 9"],
      bord: "Het bord vraagt het alleen aan wie nog een Incentive heeft liggen, en laat zien waarop.",
      scherm: 0,
      doe(l) {
        for (let i = 0; l.staat.vraag && l.staat.vraag.soort !== "incentive-weg" && i < 80; i++) l.antwoord(l.staat.vraag.opties[0]!);
        l.antwoord((o) => o[1]);
      },
    },
  ],
} satisfies Scenario as Scenario;
