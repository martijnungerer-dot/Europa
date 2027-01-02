import { bovenop, HALDEN, leg, LINDQVIST, MAREK, ORSINI, vak, vloot } from "../basis.ts";
import { vlootOp, type Scenario } from "../soort.ts";

export default {
  id: "4-ontdekken",
  titel: "Ontdekken en aankomen op een Safe Haven",
  doel: "Het grid opent zich. Een ontdekking moet een klein feest zijn, ook als het tegenvalt.",
  raakt: ["Verkenningsmissie", "Extra snelheid", "Ontdekken", "Bonus kiezen", "Kaart draaien", "Extra gridactie", "Safe Haven", "Ruilen met een ander", "De Markt op het IJs", "Non-kaart", "Diepteboorstation", "Nog een bonus pakken", "Incentive op een vakje", "Zes invloedskaarten"],
  scherm: 1,
  begin: {
    generatie: 2, ronde: 2, beurt: MAREK, pot: 8,
    families: {
      [MAREK]: { sporen: [1, 3, 2, 3], geld: 9, materialen: 3, vp: 2, invloedskaarten: ["IK-20"], acties: ["verkenningsmissie-2"], abilities: ["FA-prospecteerders"] },
      [HALDEN]: { sporen: [1, 3, 2, 1], geld: 10, materialen: 2, vp: 2, invloedskaarten: ["IK-03"] },
      [ORSINI]: { sporen: [3, 3, 2, 1], geld: 12, materialen: 2, vp: 2 },
      [LINDQVIST]: { sporen: [1, 3, 2, 3], geld: 10, materialen: 2, vp: 3, invloedskaarten: ["IK-12", "IK-15"] },
    },
    lijn: ["OK-koerier-renn", "OK-rechter-sebe", "OK-premiejager-onyx", "OK-gezant-mira", "OK-propagandist-ilva", "OK-kwantumfysicus-aldric"],
    tegels: [{ id: "IN-diepteboorstation-l1" }, { id: "IN-interjovian-motion-systems-l1", koper: MAREK }],
    overig(s) {
      leg(s, vak(2, 1), "H2-07");
      leg(s, vak(2, 3), "S2-02");
      leg(s, vak(3, 3), "H2-12");
      bovenop(s, "2", "H2-06", "N2-01", "H2-14", "H2-01", "S2-03", "H2-10");
      s.markt = { ronde: 2, open: [MAREK, HALDEN, ORSINI, LINDQVIST] };
      vloot(s, MAREK, 1, "2-1", "1-2");
      vloot(s, MAREK, 2, "1-2");
      vloot(s, HALDEN, 0, "2-2");
      vloot(s, ORSINI, 2, "2-1", "1-2");
      vloot(s, LINDQVIST, vak(2, 3), "2-1");
    },
  },
  stappen: [
    {
      kop: "Hoofdactie: een Verkenningsmissie",
      tekst: "Marek won vorige generatie de Prospecteerders. Met Verkenningsmissie (2) bekijkt Marek geheim de bovenste 2 kaarten van laag 2: Handelsboei Himalia en de Verdwaalde koerier. Himalia gaat verborgen in de hand. De Verdwaalde koerier gaat terug op de stapel, dus Marek weet dat de volgende ontdekking tegenvalt.",
      regels: ["§7 Verkenningsmissie", "§7 De Prospecteerders"],
      bord: "Twee kaarten groot naast elkaar, alleen voor Marek. De tafel ziet dat Marek een kaart in de hand houdt, niet welke.",
      scherm: 1,
      doe: (l) => l.zet({ soort: "verkenningsmissie", missie: "verkenningsmissie-2", laag: 2 }).antwoord("H2-06"),
    },
    {
      kop: "Huis Marek vliegt verder en ontdekt",
      tekst: "De ability van de Prospecteerders geeft deze gridactie +1 snelheid. Zo vliegt Marek in één keer langs een leeg vakje naar de tweede rij van laag 2. Daar legt Marek Himalia neer, in plaats van blind te trekken. Als eerste bij deze kaart kiest Marek een bonus: een stap op G. Claimt Marek haar in de statusfase, dan geeft dat 1 VP extra.",
      regels: ["§7 De Prospecteerders", "§11 Ontdekken", "§11 Een bonus kiezen"],
      bord: "Na de extra snelheid lichten ook de vakjes op 2 stappen op. De kaart draait om op het vakje, en daarna kies je de bonus op de kaart zelf.",
      scherm: 1,
      doe(l) {
        l.zet({ soort: "snelheid", bron: "FA-prospecteerders" }).zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, 1).id, doel: vak(3, 2) });
        l.antwoord((o) => o.find((x) => x === "H2-06"));
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Invloedskaart: Extra vlucht naar de Safe Haven",
      tekst: "De gridactie is op, maar Extra vlucht geeft er een bij. Mareks tweede vloot vliegt naar de Markt van Eukelade. Daar ligt al een vloot van Lindqvist, maar op een Safe Haven wordt niet gevochten. Marek krijgt meteen een extra hoofdactie.",
      regels: ["§14 Invloedskaarten", "§11 Safe Haven"],
      bord: "De hoofdactie komt zichtbaar terug, met de naam van de Safe Haven erbij. De twee vloten liggen rustig naast elkaar.",
      kaarten: ["IK-20"],
      scherm: 1,
      doe(l) {
        l.kaart("IK-20", "grid").zet({ soort: "beweeg", vloot: vlootOp(l.staat, MAREK, 2).id, doel: vak(2, 3) });
      },
    },
    {
      kop: "Een ruil op de Safe Haven",
      tekst: "Op de Markt van Eukelade ruil je geld, materialen en losse invloed met een familie die er ook ligt. Marek geeft 2 materialen voor 3 geld en Lindqvist gaat akkoord. Ze betalen allebei 2 geld aan de pot. De ruil kost geen actie. Met de extra hoofdactie doet Marek daarna Publieke Werken, voor 1 VP en 1 materiaal.",
      regels: ["§11 Vrijplaats voor handel", "§6 Extra hoofdacties", "§9 Publieke Werken"],
      bord: "Een ruilvenster met links wat jij geeft en rechts wat je krijgt, en de 2 geld voor de pot erbij. Lindqvist zegt ja of nee; aanpassen kan niet meer.",
      scherm: 1,
      doe(l) {
        l.zet({ soort: "handel", vak: vak(2, 3), met: LINDQVIST, geef: { materialen: 2 }, krijg: { geld: 3 } }).antwoord((o) => o[0]);
        l.zet({ soort: "publieke-werken" });
      },
    },
    {
      kop: "Huis Halden koopt op de Markt op het IJs",
      tekst: "Vorige ronde kwam De Markt op het IJs voorbij. Tot het einde van deze ronde mag iedere familie één keer 1 materiaal van de pot kopen voor 2 geld. Halden doet dat meteen. Het kost geen actie.",
      regels: ["§14 De gebeurtenissen", "§12 Ruilkoersen"],
      bord: "Zolang de markt open is, zie je dat bij de pot. Heb je al gekocht, dan gaat hij voor jou dicht.",
      kaarten: ["EV1-08"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "markt" }),
    },
    {
      kop: "Naverbrander, en dan een lege sector",
      tekst: "Halden speelt Naverbrander: +1 snelheid voor deze beweging. De vloot vliegt 2 stappen naar een leeg vakje en trekt de Verdwaalde koerier. Er komt een personage bij op plek 1, dus de kaart op plek 6 valt meteen, met verval. De vloot moet door naar een vakje ernaast: IJsvlok Kale. Daar kiest Halden 2 materialen en 2 geld.",
      regels: ["§14 Invloedskaarten", "§11 Non-kaart getrokken", "§14 Extra kaart op de lijn"],
      bord: "Op het grid zie je de lege sector, en bij de kolonie een kaart die valt. Het bord moet je meenemen naar wat er bij de lijn gebeurt.",
      kaarten: ["IK-03", "OK-kwantumfysicus-aldric"],
      scherm: 1,
      doe(l) {
        l.kaart("IK-03", "grid").zet({ soort: "beweeg", vloot: vlootOp(l.staat, HALDEN, 0).id, doel: vak(3, 1) });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties.find((o) => typeof o === "object" && "vak" in o && o.vak === vak(2, 1)) ?? l.staat.vraag.opties[0]!);
      },
    },
    {
      kop: "Huis Orsini boort: kies 1 van 2 kaarten",
      tekst: "Met het Diepteboorstation (1 P en een hoofdactie) trekt Orsini 2 kaarten van laag 2, kiest er 1 en legt haar op een leeg vakje. Een schip uit de Dokring staat er meteen op, zonder te vliegen. Orsini kiest Kometenstaart Iocaste en neemt een stap op G.",
      regels: ["§9 Diepteboorstation", "Bijlage A"],
      bord: "Twee hemellichaamkaarten groot naast elkaar, met bonussen en hyperlanes. Daarna lichten de lege vakjes op.",
      scherm: 1,
      doe(l) {
        l.volgende().zet({ soort: "p-tegel", tegel: "IN-diepteboorstation-l1" });
        for (let i = 0; l.staat.vraag && i < 8; i++) {
          const { opties } = l.staat.vraag;
          l.antwoord((opties.includes("H2-14") ? "H2-14" : opties.find((o) => typeof o === "object" && (("laag" in o && o.laag === 2) || ("vak" in o && o.vak === vak(2, 2))))) ?? opties[0]!);
        }
      },
    },
    {
      kop: "Nog een bonus, en een Incentive op een vakje",
      tekst: "Orsini heeft de gridactie nog. Daarmee pakt Orsini op dezelfde kaart nog een bonus: 4 materialen. Op een gebruikte bonus ligt een fiche, dus die is voor niemand meer. Daarna legt Orsini voor 2 geld een Incentive op het vakje met Ertsader Harpalyke: Lindqvist of Halden krijgt 2 geld van de bank als hun vloot daar aankomt.",
      regels: ["§11 De gridactie", "§11 Een bonus kiezen", "§14 Incentives"],
      bord: "De vrije bonussen op de kaart lichten op. Na de Incentive ligt er een label met de beloning op het vakje.",
      scherm: 1,
      doe(l) {
        l.zet({ soort: "activeer", vak: vak(2, 2) }).antwoord((o) => o.at(-1));
        l.zet({ soort: "incentive", doel: { soort: "vakje", vak: vak(3, 3) }, deelnemers: [LINDQVIST, HALDEN], ultiem: false });
      },
    },
    {
      kop: "Invloedskaart: Nieuwe Grens",
      tekst: "Lindqvist trekt 2 kaarten van laag 2 en legt er 1 op een leeg vakje: de Safe Haven Schuilhaven Hermippe. De andere gaat onder de stapel. Er vliegt niemand heen, dus er is nog geen bonus of extra hoofdactie.",
      regels: ["§14 Invloedskaarten", "§11 Safe Haven"],
      bord: "Eerst kies je de kaart, dan het vakje, dan hoe ze ligt. Bij het draaien zie je welke hyperlanes aansluiten.",
      kaarten: ["IK-12"],
      scherm: 1,
      doe(l) {
        l.volgende().kaart("IK-12", "grid");
        for (let i = 0; l.staat.vraag && i < 8; i++) {
          const { opties } = l.staat.vraag;
          l.antwoord((opties.includes("S2-03") ? "S2-03" : opties.find((o) => typeof o === "object" && "laag" in o && o.laag === 2)) ?? opties[0]!);
        }
      },
    },
    {
      kop: "Invloedskaart: Smokkelroute",
      tekst: "Tussen de Safe Haven en Ertsader Harpalyke loopt geen hyperlane: Harpalyke heeft er geen naar beneden. Met Smokkelroute gebruikt Lindqvist toch die verbinding. De vloot komt aan, int 2 geld van de Incentive en kiest de bonus van 6 geld.",
      regels: ["§14 Invloedskaarten", "§11 Snelheid en bewegen", "§14 Incentives"],
      bord: "Je kiest eerst: een blokkade passeren of een verbinding die er niet is. Daarna licht het nieuwe vakje op en loopt er een stippellijn.",
      kaarten: ["IK-15"],
      scherm: 1,
      doe(l) {
        l.zet({ soort: "invloedskaart", kaart: "IK-15", gebruik: "grid", keuze: "verbinding" }).zet({ soort: "beweeg", vloot: vlootOp(l.staat, LINDQVIST, vak(2, 3)).id, doel: vak(3, 3) });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
      },
    },
  ],
} satisfies Scenario as Scenario;
