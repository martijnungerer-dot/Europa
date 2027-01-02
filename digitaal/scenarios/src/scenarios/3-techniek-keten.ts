import { HALDEN, LINDQVIST, MAREK, ORSINI, vloot } from "../basis.ts";
import { DENK, RAILGUN, vlootOp, type Scenario } from "../soort.ts";

const DIENST = "IN-inlichtingendienst-l2";
const DRONE = "IN-constructiewerf-l1:fiche";

export default {
  id: "3-techniek-keten",
  titel: "Een lange techniekbeurt",
  doel: "Eén ronde waarin alles op elkaar volgt. Blijft het overzicht als een speler zes dingen achter elkaar doet?",
  raakt: ["P-tegel", "Topeffect", "Upgrade", "Technologiefiche", "Enginekaart", "Technische subacties", "Verdedigingswerk kopen", "Denktank-ability", "Dronehangar", "Koeriersdienst", "Vashti Fabriek", "Tegel kopen in je beurt", "Incentive op een tegel", "Zes invloedskaarten"],
  scherm: 0,
  begin: {
    generatie: 3, ronde: 2, beurt: HALDEN, pot: 14,
    families: {
      [HALDEN]: { sporen: [2, 5, 3, 3], geld: 22, materialen: 6, vp: 6, P: 3, vasteP: 3, kaarten: ["OK-hoofd-onderhoud"], invloedskaarten: ["IK-03", "IK-07"] },
      [ORSINI]: { sporen: [4, 3, 2, 2], geld: 16, materialen: 3, vp: 7, abilities: [DENK] },
      [MAREK]: { sporen: [1, 3, 3, 2], geld: 12, materialen: 2, vp: 8, invloedskaarten: ["IK-14"] },
      [LINDQVIST]: { sporen: [2, 6, 2, 4], geld: 20, materialen: 4, vp: 7, invloedskaarten: ["IK-02", "IK-23", "IK-16"] },
    },
    tegels: [{ id: "IN-interjovian-motion-systems-l1", koper: MAREK }, { id: "IN-constructiewerf-l1", koper: LINDQVIST }, { id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-raffinaderij-l2", koper: ORSINI }],
    overig(s) {
      s.werkplaatsen = [{ soort: "koeriersdienst", eigenaar: ORSINI }, { soort: "vashti-fabriek", eigenaar: MAREK }];
      s.tegels.push({ id: "WP-koeriersdienst", actief: true, koper: ORSINI }, { id: "WP-vashti-fabriek", actief: true, koper: MAREK });
      vloot(s, HALDEN, 0, "2-1", "1-2");
      vloot(s, MAREK, 1, "2-1");
      vloot(s, LINDQVIST, 2, "1-2");
    },
  },
  stappen: [
    {
      kop: "Hoofdactie: het Onderhoudscorps",
      tekst: "Halden betaalt 1 P. Het onderhoud daalt deze generatie met 4 en Halden zet twee stappen naar keuze: twee keer T, van 5 naar 7.",
      regels: ["§9 Populatie-acties", "§10 T1 tot en met T9"],
      bord: "De tegel gaat zichtbaar dicht met de kleur van Halden. De twee stappen kies je direct op je eigen sporen, niet in een los lijstje.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "p-tegel", tegel: "IN-onderhoudscorps-l2" }).zolang("kies-token", (s) => (s.vraag!.opties.includes("T") ? "T" : s.vraag!.opties[0]!)),
    },
    {
      kop: "Invloedskaart: Nog een keer",
      tekst: "Halden heeft een Ingenieur in huis (Hoofd Onderhoud). Daardoor mag Halden met Nog een keer dezelfde tegel meteen weer gebruiken. Dat kost opnieuw 1 P: het onderhoud daalt nog eens met 4, en Halden kiest T en D. T 8 opent Automatisering: twee technische aankopen per generatie zonder hoofdactie.",
      regels: ["§14 Topeffecten", "§10 T8"],
      bord: "De kaart licht alleen op als de voorwaarde klopt, en zegt waarom: Ingenieur in huis. Een nieuwe drempel op een spoor krijgt een duidelijk moment.",
      kaarten: ["IK-03", "OK-hoofd-onderhoud"],
      scherm: 0,
      doe(l) {
        l.kaart("IK-03", "bord").zolang("tegelgebruik", (s) => s.vraag!.opties[0]!);
        let n = 0;
        l.zolang("kies-token", (s) => (n++ === 0 || !s.vraag!.opties.includes("D") ? "T" : "D"));
      },
    },
    {
      kop: "Twee subacties: Railgun-sloten en Whisperdrive",
      tekst: "Zonder hoofdactie koopt Halden Railgun-sloten voor de laatste P, en een Whisperdrive. Die kost 8, met Hoofd Onderhoud 6, en met de invloedskaart Vriendenprijs nog 2. Het fiche gaat op de 2-1. Daarmee kan die vloot straks één blokkade voorbij.",
      regels: ["§10 Technische subacties", "§10 Technologiefiches", "§14 Invloedskaarten"],
      bord: "Een teller laat zien: subacties 2, dan 1, dan 0. Bij het fiche kies je een schip, of je familiebord.",
      kaarten: ["IK-07"],
      scherm: 0,
      doe(l) {
        l.zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: true });
        l.kaart("IK-07", "bord").zet({ soort: "koop-techniek", techniek: "IN-wapendepot-l2:fiche", schip: vlootOp(l.staat, HALDEN, 0).schepen[0]!.id, subactie: true });
      },
    },
    {
      kop: "Gridactie: een schip en een verdedigingswerk",
      tekst: "Met Railgun-sloten mag Halden ook verdedigingswerken kopen. Halden neemt een 2-2 en één verdedigingswerk en legt het werk op de 1-2, in plaats van een technologiefiche.",
      regels: ["§9 Scheepswerf", "§11 Verdedigingswerk", "§10 Fiches bewaren"],
      bord: "Het gekochte werk ligt eerst gesloten op je familiebord. Slepen of klikken legt het op een schip. Anderen zien alleen dat er iets ligt.",
      scherm: 1,
      doe(l) {
        l.zet({ soort: "scheepswerf", vloot: vlootOp(l.staat, HALDEN, 0).id, vak: null, koop: ["2-2"], terug: [], werken: 1 });
        l.zet({ soort: "laad-fiche", fiche: l.staat.families[HALDEN]!.fiches[0]!, schip: vlootOp(l.staat, HALDEN, 0).schepen[1]!.id });
      },
    },
    {
      kop: "Huis Orsini koopt wat al verkocht is",
      tekst: "De Railgun-sloten zijn deze generatie al verkocht. Maar Orsini heeft de Denktank-ability en mag ze toch kopen, voor 1 P. Daarna betaalt Orsini 2 geld voor een Incentive: Lindqvist of Halden krijgt 2 geld van de bank voor het kopen van de Inlichtingendienst.",
      regels: ["§7 De Denktank", "§14 Incentives"],
      bord: "Voor Orsini ziet de verkochte upgrade er toch koopbaar uit, met de reden erbij. De Incentive ligt op de tegel in het aanbod, niet alleen op gebouwde tegels.",
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: false }).zet({ soort: "incentive", doel: { soort: "tegel", actie: "kopen", tegel: DIENST }, deelnemers: [LINDQVIST, HALDEN], ultiem: false }),
    },
    {
      kop: "Huis Marek: een drone, een boodschap en een schip",
      tekst: "Marek koopt als subactie een Dronehangar voor 4 geld en gebruikt hem meteen: er komt een gratis 1-1-drone in de vloot, tot het einde van de generatie. De hoofdactie is de Koeriersdienst: 2 geld aan Orsini, en Marek trekt een invloedskaart. Tot slot geeft Reserveschip gratis een 1-2 in dezelfde vloot.",
      regels: ["§10 Technologiefiches", "Bijlage C Koeriersdienst", "§14 Invloedskaarten"],
      bord: "De drone ziet er anders uit dan een gewoon schip. De Koeriersdienst ligt als werkplaats bij de tegels van level 1, met de kleur van de eigenaar.",
      kaarten: ["IK-14"],
      scherm: 1,
      doe(l) {
        const schip = vlootOp(l.volgende().staat, MAREK, 1).schepen[0]!.id;
        l.zet({ soort: "koop-techniek", techniek: DRONE, schip, subactie: true }).zet({ soort: "dronehangar", schip });
        l.zet({ soort: "koeriersdienst" }).kaart("IK-14", "grid");
        while (l.staat.vraag) l.antwoord((o) => o.find((x) => JSON.stringify(x).includes("1-2")) ?? o[0]);
      },
    },
    {
      kop: "Huis Lindqvist: enginekaart voor de halve prijs",
      tekst: "Met T 6 mag Lindqvist Doorbraak spelen: de enginekaart Deep Space Raffinage kost 6 in plaats van 12. Een enginekaart is voor altijd: elk hemellichaam in laag 2 levert nu 2 geld extra op. De gridactie is een nieuw schip uit de Vashti Fabriek. Dat kost hetzelfde als op de Scheepswerf, maar Marek krijgt er 2 geld van de bank voor.",
      regels: ["§10 Enginekaarten", "§14 Topeffecten"],
      bord: "De halve prijs staat op de kaart voordat je betaalt. De enginekaart schuift onder je familiebord en blijft daar leesbaar.",
      kaarten: ["IK-02"],
      scherm: 0,
      doe: (l) => l.volgende().kaart("IK-02", "bord").zet({ soort: "koop-techniek", techniek: "IN-raffinaderij-l2:engine", schip: null, subactie: false }).zet({ soort: "scheepswerf", vloot: vlootOp(l.staat, LINDQVIST, 2).id, vak: null, koop: ["2-1"], terug: [], werken: 0, werkplaats: "vashti-fabriek" }),
    },
    {
      kop: "Lindqvist bouwt midden in de beurt",
      tekst: "Tegels koop je normaal in de statusfase. Met Bouwvergunning mag het nu: Lindqvist koopt de Inlichtingendienst voor 4 geld en 2 materialen, krijgt de stappen van de tegel (T en D) en 2 geld van de Incentive van Orsini. Daarna legt Verdedigingsplatform gratis een verdedigingswerk op de 1-2.",
      regels: ["§9 Aanschaf", "§14 Invloedskaarten", "§14 Incentives"],
      bord: "Het aanbod van tegels gaat open, alleen voor deze ene aankoop. De nieuwe tegel klikt op zijn plek en het roze label gaat terug naar Orsini.",
      kaarten: ["IK-23", "IK-16"],
      scherm: 0,
      doe(l) {
        l.kaart("IK-23", "bord");
        while (l.staat.vraag) l.antwoord((o) => o.find((x) => x === DIENST) ?? o[0]);
        l.kaart("IK-16", "grid");
        while (l.staat.vraag) l.antwoord((o) => o[0]);
      },
    },
  ],
} satisfies Scenario as Scenario;
