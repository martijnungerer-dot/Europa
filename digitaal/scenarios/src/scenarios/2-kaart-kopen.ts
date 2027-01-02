import { HALDEN, LINDQVIST, MAREK, ORSINI, wetten } from "../basis.ts";
import type { Scenario } from "../soort.ts";

const KAAN = "OK-sluismeester-kaan", CHEF = "OK-chef-werktuigbouw", SPECULANT = "OK-marktspeculant", PETRA = "OK-xenobioloog-petra", YUEN = "OK-dr-yuen", ONYX = "OK-premiejager-onyx";

export default {
  id: "2-kaart-kopen",
  titel: "Een personage kopen, afkopen of laten vallen",
  doel: "De ontwikkelingslijn in twee rondes, met alles wat je met een personage kunt doen. Zie je steeds wat een kaart kost en wat er gebeurt als niemand hem neemt?",
  raakt: ["Kaart kopen met geld", "Kaart kopen met P", "Afkopen", "Reserveren", "Incentive op een kaart", "Technological Prowess", "Speculeren", "Logé wegsturen", "Personage op het bord", "Corporatiekaart", "Wet werkt door", "Rood en groen verval", "Vijf invloedskaarten"],
  scherm: 0,
  begin: {
    generatie: 2, ronde: 3, beurt: ORSINI, pot: 9,
    families: {
      [ORSINI]: { sporen: [3, 2, 1, 1], geld: 14, materialen: 4, vp: 2, invloedskaarten: ["IK-17"] },
      [HALDEN]: { sporen: [1, 4, 1, 0], geld: 9, materialen: 4, vp: 1, invloedskaarten: ["IK-18", "IK-06"], bezoek: [{ kaart: "OK-raadsdelegatie", generatie: 2, ronde: 1, loge: true, wacht: false }] },
      [MAREK]: { sporen: [1, 3, 2, 1], geld: 8, materialen: 1, vp: 3, invloedskaarten: ["IK-08"] },
      [LINDQVIST]: { sporen: [2, 3, 1, 3], geld: 13, materialen: 2, invloed: 2, vp: 3, invloedskaarten: ["IK-15", "IK-14"], acties: ["corporatiekaart", "technological-prowess"] },
    },
    lijn: [YUEN, CHEF, "OK-systeemarchitect", "OK-contractarbeiders", "OK-handelsmagnaat-kesh", SPECULANT],
    stapel: [PETRA, "OK-koerier-renn", ONYX, "OK-rechter-sebe", "OK-propagandist-ilva", "OK-gezant-mira"],
    tijdlijn: ["EV1-05", "EV2-01", "EV1-02"],
    tegels: [{ id: "IN-datacentrum-l1", koper: HALDEN }, { id: "IN-mediastation-l1", koper: LINDQVIST }, { id: "IN-raffinaderij-l2", koper: ORSINI }],
    overig(s) {
      s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => k !== KAAN);
      s.opBord = [{ kaart: KAAN, plek: "level 1", blokjes: [], generatie: 2, ronde: 1 }];
      wetten(s, [{ wet: "WK-09", variant: 1, vanaf: 2 }]);
    },
  },
  stappen: [
    {
      kop: "Huis Orsini koopt de Contractarbeiders",
      tekst: "De kaart kost 8. Op de laatste plekken van de lijn krijg je 1 korting, ook op plek 4. Door de wet Gereguleerde toelating is de eerste Kolonist van de generatie nog 2 goedkoper. Orsini betaalt dus 5 en krijgt 1 tijdelijke P en een stap op het G-spoor.",
      regels: ["§14 De ontwikkelingslijn", "§19.4 Wet 9"],
      bord: "De prijs op het bord is meteen 5, met de opbouw erbij: 8 − 1 (plek 4) − 2 (wet). De kaarten erachter schuiven op en plek 1 wordt gevuld.",
      kaarten: ["OK-contractarbeiders"],
      scherm: 0,
      doe: (l) => l.zet({ soort: "koop-kaart", kaart: "OK-contractarbeiders", betaal: "geld" }),
    },
    {
      kop: "Huis Halden koopt af met een invloedskaart",
      tekst: "De Systeemarchitect zou bij Halden intrekken, want Halden staat vooraan op T. Halden koopt hem af. Dat kost 5, maar met Doorgestreepte rekening betaalt Halden er 2. Die 2 gaan naar de pot en Halden zet een stap op het T-spoor. De kaart is voorgoed uit het spel.",
      regels: ["§14 Kopen en afkopen", "§14 Invloedskaarten"],
      bord: "Bij het afkopen licht de passende invloedskaart in de hand op. Eén klik legt hem erbij en de prijs gaat van 5 naar 2.",
      kaarten: ["IK-18", "OK-systeemarchitect"],
      scherm: 0,
      doe: (l) => l.volgende().kaart("IK-18", "bord").zet({ soort: "koop-af", kaart: "OK-systeemarchitect" }),
    },
    {
      kop: "Huis Marek: een blokje en een reservering",
      tekst: "Sluismeester Kaan ligt op het bord en maakt elke tegel van level 1 voor iedereen 1 geld duurder. Marek legt er als hoofdactie een blokje op. Eén blokje is genoeg: Kaan gaat weg en Marek krijgt 1 materiaal. Daarna speelt Marek Onder vier ogen en reserveert de Chef-Werktuigbouw. Die kaart ligt nu bij Marek en niemand anders kan hem kopen.",
      regels: ["§14 Personages die op het bord blijven liggen", "§14 Invloedskaarten"],
      bord: "Kaan ligt zichtbaar bij level 1, met één leeg blokjesvak. Een gereserveerde kaart ligt bij je huis, met je kleur en de lagere prijs.",
      kaarten: ["OK-sluismeester-kaan", "IK-08"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "blokje", kaart: KAAN }).kaart("IK-08", "bord").antwoord(CHEF),
    },
    {
      kop: "Huis Lindqvist legt een Incentive en een Corporatiekaart",
      tekst: "Lindqvist wil dat iemand de Marktspeculant van de lijn haalt. Voor 2 geld legt Lindqvist er een Incentive op: Orsini of Halden krijgt 2 geld van de bank voor het kopen. Marek mag niet meedoen. De hoofdactie is een Corporatiekaart: Tol op de Hyperlanes komt in de tijdlijn, direct achter het actieve event. Dat geeft meteen 1 VP.",
      regels: ["§14 Incentives", "§7 De Corporatie", "§14 Corporatiekaarten"],
      bord: "Op de Marktspeculant ligt een roze label met de beloning. De tijdlijn schuift open en de Corporatiekaart komt op plek 2, met de kleur van Lindqvist.",
      kaarten: ["OK-marktspeculant"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "incentive", doel: { soort: "kaart", actie: "kopen", kaart: SPECULANT }, deelnemers: [ORSINI, HALDEN], ultiem: false }).zet({ soort: "corporatiekaart" }),
    },
    {
      kop: "Einde van de ronde: rood wordt groen",
      tekst: "Op plek 6 ligt de Marktspeculant: Orsini staat vooraan op G en zou 4 geld verliezen. Vlak voor het verval speelt Orsini Stoelendans en wisselt plek 5 en 6. Nu valt Handelsmagnaat Kesh en krijgt Orsini juist 2 geld. Daarvoor kreeg iedereen 1 materiaal van De IJzeren Meteoriet en betaalde Halden 1 geld voor de Raadsdelegatie die daar woont.",
      regels: ["§5 Einde van de ronde", "§14 Rood en groen verval", "§14 Intrekken"],
      bord: "Vlak voor het verval stopt het spel even, zodat iedereen nog een kaart kan spelen. Je ziet vooraf wie de vallende kaart gaat bezoeken.",
      let: "Het bord stopt alleen als iemand een kaart heeft die nu kan. De tafel kan daaraan merken dat iemand iets in de hand heeft (regelvraag 55).",
      kaarten: ["IK-17", SPECULANT, "OK-handelsmagnaat-kesh", "EV1-05"],
      scherm: 0,
      doe: (l) => l.volgende().speel("IK-17"),
    },
    {
      kop: "Huis Orsini vervult de Incentive en speculeert",
      tekst: "Nieuwe ronde. Orsini koopt de Marktspeculant op plek 6 voor 3 geld en krijgt 2 geld van de Incentive. De Incentive gaat meteen terug naar Lindqvist. Met de Marktspeculant verkoopt Orsini 3 materialen aan de pot voor 9 geld. Dat kost geen ruilactie en geen hoofdactie.",
      regels: ["§14 Incentives", "Bijlage C Marktspeculant", "§12 Ruilkoersen"],
      bord: "De beloning komt zichtbaar uit de bank en het label verdwijnt. De gekochte kaart toont hoeveel materialen je nog mag verkopen.",
      kaarten: [SPECULANT],
      scherm: 0,
      doe: (l) => l.zet({ soort: "koop-kaart", kaart: SPECULANT, betaal: "geld" }).zet({ soort: "speculeer", aantal: 3 }),
    },
    {
      kop: "Huis Halden stuurt de Raadsdelegatie weg",
      tekst: "De Raadsdelegatie woont bij Halden en kost elke ronde 1 geld. Wegsturen kost een hoofdactie. Daarna is Halden ervan af.",
      regels: ["§14 Intrekken"],
      bord: "De logé ligt bij je huis, met wat hij per ronde kost en een knop om hem weg te sturen.",
      kaarten: ["OK-raadsdelegatie"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "loge-wegsturen", kaart: "OK-raadsdelegatie" }),
    },
    {
      kop: "Huis Marek betaalt met een pion",
      tekst: "De Chef-Werktuigbouw lag gereserveerd. Hij kost 9 geld of 1 P. Marek betaalt 1 P en neemt direct een upgrade van level 1, ook als die al verkocht was: Snelle Reactieprotocollen, voor elke vloot +1 snelheid.",
      regels: ["§14 Kopen en afkopen", "Bijlage C Chef-Werktuigbouw"],
      bord: "Je kiest op de kaart waarmee je betaalt. Daarna lichten de upgrades op waaruit je mag kiezen.",
      kaarten: [CHEF],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "koop-kaart", kaart: CHEF, betaal: "P" }).antwoord((o) => o.find((x) => JSON.stringify(x).includes("interjovian")) ?? o[0]),
    },
    {
      kop: "Huis Lindqvist: Prowess en een ongeluk",
      tekst: "Met Technological Prowess van de Denktank koopt Lindqvist een personage met een T-eis voor 0 geld: Dr. Yuen, goed voor twee stappen naar keuze. Daarna speelt Lindqvist Ongeluk in de luchtsluis: voor 3 geld aan de pot gaat Koerier Renn van de lijn, zonder verval.",
      regels: ["§7 De Denktank", "§14 Invloedskaarten"],
      bord: "Gewonnen acties liggen klaar bij je huis. Alleen kaarten met een T-eis lichten op als je Prowess kiest.",
      kaarten: [YUEN, "IK-15"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "prowess", kaart: YUEN }).zolang("kies-token", (s) => (s.vraag!.opties.includes("I") ? "I" : s.vraag!.opties[0]!)).kaart("IK-15", "bord").antwoord("OK-koerier-renn"),
    },
    {
      kop: "Invloedskaart: Herstemming",
      tekst: "Lindqvist speelt ook nog Herstemming, voor 2 losse invloed, en wijst de wet Gereguleerde toelating aan. Aan het einde van de ronde stemt de tafel daar opnieuw over. De hele tafel kiest nu Open vestigingsbeleid: bij elke Kolonist betaalt de pot voortaan 2 geld mee. Eerst ging nog de Tol op de Hyperlanes in.",
      regels: ["§14 Invloedskaarten", "§19.2 Herstemmen"],
      bord: "Op de geldende wet komt een markering. Aan het einde van de ronde opent vanzelf het stemvenster, met de drie varianten van die wet.",
      kaarten: ["IK-14"],
      scherm: 0,
      doe(l) {
        l.kaart("IK-14", "bord");
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
        l.volgende().zolang("stem", (s) => s.vraag!.opties[0]!);
      },
    },
    {
      kop: "Einde van de ronde: Asiel onder het ijs",
      tekst: "Xenobioloog Petra valt met rood verval en zoekt de familie vooraan op T: Halden, die 2 geld zou verliezen. Halden speelt Asiel onder het ijs en neemt Petra op voor 1 P. Het verval gaat niet door en Halden krijgt wat op de kaart staat: een stap naar keuze en 1 losse invloed.",
      regels: ["§14 Rood en groen verval", "§14 Topeffecten"],
      bord: "Het bord vraagt het aan de familie die bezoek krijgt: laten gebeuren of opnemen. Je ziet beide uitkomsten.",
      kaarten: [PETRA, "IK-06"],
      scherm: 0,
      doe: (l) => l.speel("IK-06").zolang("kies-token", (s) => s.vraag!.opties[0]!),
    },
  ],
} satisfies Scenario as Scenario;
