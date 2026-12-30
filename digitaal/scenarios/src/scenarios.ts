import { Motor, type Gebeurtenis, type Staat } from "../../motor/src/index.ts";
import { bovenop, HALDEN, leg, LINDQVIST, Loper, MAREK, ORSINI, SARRA, vak, vloot, wetten, zetStand, type Stand } from "./basis.ts";

export interface Stap {
  kop: string;
  /** Wat er gebeurt en waarom. */
  tekst: string;
  regels: string[];
  /** Wat het bord hier moet laten zien. */
  bord: string;
  /** Wat nog niet werkt, of waar een lezing van Claude onder zit. */
  let?: string;
  /** Kaarten die volledig in beeld horen: IK-… (invloedskaart), OK-… (personage) of EV… (event). */
  kaarten?: string[];
  /** 0 is de kolonie, 1 is Deep Space. */
  scherm: 0 | 1;
  /** Zonder: een stap om alleen naar te kijken. */
  doe?(loper: Loper): void;
}
export interface Scenario {
  id: string;
  titel: string;
  doel: string;
  raakt: string[];
  begin: Stand | ((motor: Motor) => { staat: Staat; gebeurtenissen: Gebeurtenis[] });
  scherm: 0 | 1;
  stappen: Stap[];
}

const CORP = "FA-corporatie", DENK = "FA-denktank", RAAD = "FA-kolonistenraad", PROS = "FA-prospecteerders", GILDE = "FA-technisch-gilde";
const RAILGUN = "IN-engineering-bay-l1:upgrade";
const vlootOp = (s: Staat, speler: string, plek: number) => s.vloten.find((v) => v.eigenaar === speler && v.vak === plek)!;
const schade = (o: unknown) => (o as { schade: Record<string, number> }).schade;

export const SCENARIOS: Scenario[] = [
  {
    id: "1-eerste-ronde",
    titel: "De eerste ronde van het spel",
    doel: "Van opzet tot het einde van ronde 1. Begrijp je zonder uitleg wat je moet doen?",
    raakt: ["Invloedskaarten kiezen", "Beurtvolgorde", "Geheim bieden", "Schepen kopen", "Publieke Werken", "Upgrade kopen", "Groen verval"],
    scherm: 0,
    begin(motor) {
      const { staat, gebeurtenissen } = motor.nieuwSpel({ zaad: "scenario-1", families: [ORSINI, HALDEN, MAREK, SARRA] });
      ["HD-01", "HD-03", "HD-05"].forEach((kaart, i) => leg(staat, i, kaart));
      const alles = [...staat.lijn, ...staat.ontwikkelstapel];
      const val = "OK-cryo-transport-aurora";
      staat.lijn = [...alles.filter((k) => k !== val).slice(0, 8), val];
      staat.ontwikkelstapel = alles.filter((k) => !staat.lijn.includes(k));
      // De vier kaarten van Marek liggen vast, zodat de uitleg klopt.
      for (const stap of staat.stappen) if (stap.doe === "startkaarten") stap.kaarten[MAREK] = ["IK-20", "IK-12", "IK-09", "IK-18"];
      return { staat, gebeurtenissen };
    },
    stappen: [
      {
        kop: "Huis Marek legt zijn startschip neer",
        tekst: "De startbonus van Huis Marek is een schip 2-1 of 1-2 in de Dokring. Hij kiest 2-1 bij Meetstation Metis. Wie daar het eerst ligt, mag het straks claimen.",
        regels: ["§4 Familieborden", "§11 De Dokring"],
        bord: "Het schip verschijnt op het grid, met een teken dat Marek hier als eerste is.",
        let: "Dat een schip dat je hier neerlegt al als aangekomen telt, is een keuze van Claude (regelvraag 12).",
        scherm: 1,
        doe: (l) => l.antwoord({ schip: "2-1", vloot: "nieuw", vak: 1 }),
      },
      {
        kop: "Kies 2 van je 4 invloedskaarten",
        tekst: "Iedere familie trekt 4 kaarten, houdt er 2 en schudt de andere 2 terug. Huis Marek ziet deze vier en houdt de kaarten met Extra vlucht en Nieuwe Grens: die passen bij Deep Space.",
        regels: ["§5 Opzet", "§14 Handprocedure"],
        bord: "Vier hele kaarten groot naast elkaar. Alleen de eigen speler ziet ze. Twee aantikken, dan bevestigen.",
        kaarten: ["IK-20", "IK-12", "IK-09", "IK-18"],
        scherm: 0,
        doe: (l) => l.zolang("startkaarten", (s) => (s.vraag!.speler === MAREK ? { kaarten: ["IK-12", "IK-20"] } : s.vraag!.opties[0]!)),
      },
      {
        kop: "Beurtvolgorde: wie wacht, ziet het meest",
        tekst: "Iedereen neemt losse invloed in de vuist. Alleen Huis Sarra heeft er een, en zet die in. Wie de minste invloed heeft, kiest het eerst een plek. Sarra kiest als laatste en gaat op de bezette plek 2 staan: de anderen schuiven door.",
        regels: ["§5 Beurtvolgorde"],
        bord: "Vier plekken met de familiekleuren. Je ziet vooraf wie opschuift als je een bezette plek kiest.",
        scherm: 0,
        doe(l) {
          l.antwoord({ invloed: 1 });
          l.zolang("beurtvolgorde", (s) => {
            const plekken = s.vraag!.opties as { plek: number; richting?: string }[];
            const wens = { [MAREK]: 1, [ORSINI]: 2, [HALDEN]: 3, [SARRA]: 2 }[s.vraag!.speler]!;
            return plekken.find((o) => o.plek === wens) as never;
          });
        },
      },
      {
        kop: "Huis Marek: schip kopen en geheim bieden",
        tekst: "Een beurt is één hoofdactie en één gridactie, in elke volgorde. Marek koopt een 1-2 bij zijn vloot (gridactie: 2 geld en 1 materiaal) en biedt daarna 3 geld op de Prospecteerders (hoofdactie).",
        regels: ["§6 De beurt", "§9 Scheepswerf", "§7 Bieden"],
        bord: "Marek ziet zijn eigen munt bij de factie liggen. De tafel ziet alleen: Marek bood 3.",
        scherm: 0,
        doe: (l) => l.zet({ soort: "scheepswerf", vloot: vlootOp(l.staat, MAREK, 1).id, vak: null, koop: ["1-2"], terug: [] }).zet({ soort: "bied", factie: PROS, munt: 3 }),
      },
      {
        kop: "Huis Sarra: Publieke Werken",
        tekst: "Sarra betaalt 1 P en krijgt 1 VP en 3 materialen. Het onderhoud van de pot daalt deze generatie met 3. Daarna koopt zij een schip 2-1.",
        regels: ["§9 Publieke Werken", "§12 Gemeenschapspot"],
        bord: "Publieke Werken heeft een vaste plek links. De VP-stand en het verwachte onderhoud veranderen zichtbaar.",
        scherm: 0,
        doe: (l) => l.volgende().zet({ soort: "publieke-werken" }).zet({ soort: "scheepswerf", vloot: "nieuw", vak: 0, koop: ["2-1"], terug: [] }),
      },
      {
        kop: "Huis Orsini biedt, Huis Halden koopt een upgrade",
        tekst: "Orsini biedt 5 geheim. Halden koopt Railgun-sloten bij de Engineering Bay: 9 geld, voor altijd +1 aanval voor elke vloot. Deze upgrade is nu tot de volgende generatie niet meer te koop.",
        regels: ["§6 Bieden", "§10 Upgrades"],
        bord: "Op de tegel is te zien dat de upgrade verkocht is en aan wie. Bij Halden verschijnt hij onder Engine.",
        scherm: 0,
        doe: (l) => l.volgende().zet({ soort: "bied", factie: CORP, munt: 5 }).volgende().zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: false }),
      },
      {
        kop: "Einde van de ronde: Aurora valt",
        tekst: "De eventkaart legt geld in de pot. Daarna valt Cryo-transport 'Aurora' van plek 9. Haar verval is groen en zoekt de familie achteraan op het G-spoor. Iedereen staat op 0, dus de eerste in de beurtvolgorde krijgt 3 geld: Huis Marek.",
        regels: ["§5 Einde van de ronde", "§14 Het verval"],
        bord: "In rust na elkaar: event, geld naar de pot, kaart valt, naar welke familie en waarom, de lijn schuift op.",
        kaarten: ["OK-cryo-transport-aurora"],
        scherm: 0,
        doe: (l) => l.volgende().zolang("kaartmoment", (s) => s.vraag!.opties[0]!),
      },
    ],
  },
  {
    id: "2-kaart-kopen",
    titel: "Een personage kopen, afkopen of laten vallen",
    doel: "De ontwikkelingslijn met alle drie de uitkomsten, een wet die de prijs verandert en twee invloedskaarten.",
    raakt: ["Kaart kopen", "Afkopen", "Invloedskaart", "Lijn schuift", "Wet werkt door", "Personage op het bord", "Corporatiekaart", "Ingetrokken personage", "Verval"],
    scherm: 0,
    begin: {
      generatie: 2, ronde: 3, beurt: ORSINI, pot: 9,
      families: {
        [ORSINI]: { sporen: [3, 2, 1, 1], geld: 14, materialen: 2, vp: 2, invloedskaarten: ["IK-17"] },
        [HALDEN]: { sporen: [1, 3, 1, 0], geld: 9, materialen: 4, vp: 1, invloedskaarten: ["IK-18"], bezoek: [{ kaart: "OK-raadsdelegatie", generatie: 2, ronde: 1, loge: true, wacht: false }] },
        [MAREK]: { sporen: [1, 2, 2, 1], geld: 8, materialen: 1, vp: 3 },
        [LINDQVIST]: { sporen: [2, 1, 1, 3], geld: 10, materialen: 2, vp: 3, acties: ["corporatiekaart"] },
      },
      lijn: ["OK-xenobioloog-petra", "OK-dr-yuen", "OK-koerier-renn", "OK-kapitein-voss", "OK-premiejager-onyx", "OK-handelsmagnaat-kesh", "OK-systeemarchitect", "OK-contractarbeiders", "OK-marktspeculant"],
      tijdlijn: ["EV1-05", "EV2-01", "EV1-02"],
      tegels: [{ id: "IN-datacentrum-l1", koper: HALDEN }, { id: "IN-mediastation-l1", koper: LINDQVIST }, { id: "IN-raffinaderij-l2", koper: ORSINI }],
      overig(s) {
        const kaan = "OK-sluismeester-kaan";
        s.ontwikkelstapel = s.ontwikkelstapel.filter((k) => k !== kaan);
        s.opBord = [{ kaart: kaan, plek: "level 1", blokjes: [], generatie: 2, ronde: 1 }];
        wetten(s, [{ wet: "WK-09", variant: 1, vanaf: 2 }]);
      },
    },
    stappen: [
      {
        kop: "Huis Orsini koopt de Contractarbeiders",
        tekst: "De kaart kost 8. Op plek 8 krijg je 1 korting, en door de wet Gereguleerde toelating is de eerste Kolonist van de generatie nog 2 goedkoper. Orsini betaalt dus 5, krijgt 1 tijdelijke P en een stap op het G-spoor.",
        regels: ["§14 De ontwikkelingslijn", "§19.4 Wet 9"],
        bord: "De prijs op het bord is meteen 5, met de opbouw erbij: 8 − 1 (plek 8) − 2 (wet). De kaarten erachter schuiven op en plek 1 wordt gevuld.",
        kaarten: ["OK-contractarbeiders"],
        scherm: 0,
        doe: (l) => l.zet({ soort: "koop-kaart", kaart: "OK-contractarbeiders", betaal: "geld" }),
      },
      {
        kop: "Huis Halden koopt af met een invloedskaart",
        tekst: "De Systeemarchitect zou bij Halden intrekken, want Halden staat vooraan op T. Halden koopt hem af. Dat kost 5, maar met Doorgestreepte rekening betaalt hij er 2. Die 2 gaan naar de pot en Halden zet een stap op het T-spoor. De kaart is voorgoed uit het spel.",
        regels: ["§14 Kopen en afkopen", "§14 Invloedskaarten"],
        bord: "Bij het afkopen licht de passende invloedskaart in de hand op. Eén klik legt hem erbij en de prijs gaat van 5 naar 2.",
        kaarten: ["IK-18", "OK-systeemarchitect"],
        scherm: 0,
        doe: (l) => l.volgende().kaart("IK-18", "bord").zet({ soort: "koop-af", kaart: "OK-systeemarchitect" }),
      },
      {
        kop: "Huis Marek stuurt de Sluismeester weg",
        tekst: "Sluismeester Kaan ligt op het bord en maakt elke tegel van level 1 voor iedereen 1 geld duurder. Marek legt er als hoofdactie een blokje op. Eén blokje is genoeg: Kaan gaat weg en Marek krijgt 1 materiaal.",
        regels: ["§14 Personages die op het bord blijven liggen"],
        bord: "Kaan ligt zichtbaar bij level 1, met één leeg blokjesvak. De prijzen van level 1 zakken als hij weg is.",
        kaarten: ["OK-sluismeester-kaan"],
        scherm: 0,
        doe: (l) => l.volgende().zet({ soort: "blokje", kaart: "OK-sluismeester-kaan" }),
      },
      {
        kop: "Huis Lindqvist legt een Corporatiekaart",
        tekst: "Lindqvist won vorige generatie de Corporatie en mag één keer een Corporatiekaart in de tijdlijn leggen, direct achter het actieve event. Dat geeft meteen 1 VP.",
        regels: ["§7 De Corporatie", "§14 Corporatiekaarten"],
        bord: "De tijdlijn schuift open en de kaart komt op plek 2, met de kleur van Lindqvist. Gewonnen acties liggen klaar bij je huis.",
        scherm: 0,
        doe: (l) => l.volgende().zet({ soort: "corporatiekaart" }),
      },
      {
        kop: "Einde van de ronde: rood wordt groen",
        tekst: "Op plek 9 ligt de Marktspeculant: Orsini staat vooraan op G en zou 3 geld verliezen. Vlak voor het verval speelt Orsini Stoelendans en wisselt plek 8 en 9. Nu valt Handelsmagnaat Kesh en krijgt Orsini juist 2 geld. Daarvoor kreeg iedereen 1 materiaal van De IJzeren Meteoriet en betaalde Halden 1 geld voor de Raadsdelegatie die bij hem woont.",
        regels: ["§5 Einde van de ronde", "§14 Rood en groen verval", "§14 Intrekken"],
        bord: "Vlak voor het verval stopt het spel even, zodat iedereen nog een kaart kan spelen. Je ziet vooraf wie de vallende kaart gaat bezoeken.",
        let: "Het bord stopt alleen als iemand een kaart heeft die nu kan. De tafel kan daaraan merken dat iemand iets in de hand heeft (regelvraag 55).",
        kaarten: ["IK-17", "OK-marktspeculant", "OK-handelsmagnaat-kesh", "EV1-05"],
        scherm: 0,
        doe: (l) => l.volgende().speel("IK-17"),
      },
    ],
  },
  {
    id: "3-techniek-keten",
    titel: "Een lange techniekbeurt",
    doel: "Eén beurt waarin alles op elkaar volgt. Blijft het overzicht als een speler zes dingen achter elkaar doet?",
    raakt: ["P-tegel", "Topeffect", "Upgrade", "Technologiefiche", "Technische subacties", "Verdedigingswerk kopen", "Denktank-ability"],
    scherm: 0,
    begin: {
      generatie: 3, ronde: 2, beurt: HALDEN, pot: 14,
      families: {
        [HALDEN]: { sporen: [2, 5, 3, 3], geld: 22, materialen: 6, vp: 6, kaarten: ["OK-hoofd-onderhoud"], invloedskaarten: ["IK-03"] },
        [ORSINI]: { sporen: [4, 3, 2, 2], geld: 16, materialen: 3, vp: 7, abilities: [DENK] },
        [MAREK]: { sporen: [1, 3, 3, 2], geld: 9, materialen: 2, vp: 8 },
        [LINDQVIST]: { sporen: [2, 2, 2, 4], geld: 11, materialen: 3, vp: 7 },
      },
      tegels: [{ id: "IN-interjovian-motion-systems-l1", koper: MAREK }, { id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }],
      overig(s) {
        vloot(s, HALDEN, 0, "2-1", "1-2");
        vloot(s, MAREK, 1, "2-1", "2-1");
      },
    },
    stappen: [
      {
        kop: "Hoofdactie: het Onderhoudscorps",
        tekst: "Halden betaalt 1 P. Het onderhoud daalt deze generatie met 4 en Halden zet twee stappen naar keuze: hij kiest twee keer T, van 5 naar 7.",
        regels: ["§9 Populatie-acties", "§10 T1 tot en met T9"],
        bord: "De tegel gaat zichtbaar dicht met de kleur van Halden. De twee stappen kies je direct op je eigen sporen, niet in een los lijstje.",
        scherm: 0,
        doe: (l) => l.zet({ soort: "p-tegel", tegel: "IN-onderhoudscorps-l2" }).zolang("kies-token", (s) => (s.vraag!.opties.includes("T") ? "T" : s.vraag!.opties[0]!)),
      },
      {
        kop: "Invloedskaart: Nog een keer",
        tekst: "Halden heeft een Ingenieur in huis (Hoofd Onderhoud). Daardoor mag hij met Nog een keer dezelfde tegel meteen weer gebruiken. Hij betaalt opnieuw 1 P: het onderhoud daalt nog eens met 4, en hij kiest T en D. T 8 opent Automatisering: twee technische aankopen per generatie zonder hoofdactie.",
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
        tekst: "Zonder hoofdactie koopt Halden Railgun-sloten (9, met Hoofd Onderhoud 7) en een Whisperdrive (8, nu 6). Het fiche gaat op zijn 2-1. Daarmee kan die vloot straks één blokkade voorbij.",
        regels: ["§10 Technische subacties", "§10 Technologiefiches"],
        bord: "Een teller laat zien: subacties 2, dan 1, dan 0. Bij het fiche kies je een schip, of je familiebord.",
        scherm: 0,
        doe(l) {
          l.zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: true });
          l.zet({ soort: "koop-techniek", techniek: "IN-wapendepot-l2:fiche", schip: vlootOp(l.staat, HALDEN, 0).schepen[0]!.id, subactie: true });
        },
      },
      {
        kop: "Gridactie: een schip en een verdedigingswerk",
        tekst: "Met Railgun-sloten mag Halden ook verdedigingswerken kopen. Hij neemt een 2-2 en één verdedigingswerk en legt het werk op zijn 1-2, in plaats van een technologiefiche.",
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
        tekst: "Railgun-sloten is deze biedfase al verkocht. Orsini heeft de ability van de Denktank en mag één keer toch kopen wat door een ander gesloten is, voor 9 geld.",
        regels: ["§7 De Denktank", "§9 Activeringsregels"],
        bord: "De tegel is voor de anderen dicht, met de reden erbij. Voor Orsini heeft hij een gouden rand met het teken van de Denktank.",
        scherm: 0,
        doe: (l) => l.volgende().zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: false }),
      },
    ],
  },
  {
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
      lijn: ["OK-xenobioloog-petra", "OK-dr-yuen", "OK-koerier-renn", "OK-rechter-sebe", "OK-premiejager-onyx", "OK-gezant-mira", "OK-propagandist-ilva", "OK-kapitein-generaal-osei", "OK-kwantumfysicus-aldric"],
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
        kop: "Huis Marek ontdekt met een kaart uit zijn hand",
        tekst: "Marek vliegt van de Dokring naar een leeg vakje in laag 2. Hij won vorige generatie de Prospecteerders en hield een kaart achter de hand. Die legt hij nu neer in plaats van blind te trekken: Handelsboei Himalia. Hij kiest zelf of de kaart rechtop of omgekeerd ligt. Claimt hij haar, dan krijgt hij 1 VP extra.",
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
        tekst: "Marek doet Publieke Werken (1 VP en 3 materialen) en biedt daarna 3 geld op de Prospecteerders.",
        regels: ["§6 Extra hoofdacties", "§9 Publieke Werken"],
        bord: "Je hoeft niet terug naar een beginpunt: na de eerste hoofdactie blijft alles wat kan goud omrand.",
        scherm: 0,
        doe: (l) => l.zet({ soort: "publieke-werken" }).zet({ soort: "bied", factie: PROS, munt: 3 }),
      },
      {
        kop: "Huis Halden trekt een lege sector",
        tekst: "Halden vliegt ook naar een leeg vakje, maar trekt de Verdwaalde koerier. Er komt een personage bij op plek 1, dus de kaart op plek 9 valt meteen, met verval. Daarna moet de vloot door naar een vakje ernaast. Halden kiest de Dokring.",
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
  },
  {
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
        tekst: "Er sneuvelden drie schepen. De Bergingskapitein geeft Marek daarvoor 3 materialen. Marek heeft snelheid 2 en dus nog één stap over. Hij mag doorreizen, maar blijft liggen. Zo neemt hij Himalia in de statusfase over van Lindqvist. Het fiche van Lindqvist blijft daar tot dan liggen.",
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
  },
  {
    id: "6-bezet-houden",
    titel: "Splitsen, bewaken en oogsten",
    doel: "Een sterke Deep Space-speler aan het einde van een generatie. Zie je wat van wie is en wat het oplevert?",
    raakt: ["Verdedigingswerk plaatsen", "Vloot splitsen", "Laag 3", "Topeffect", "Grote gebeurtenis", "Inname", "Bezet houden", "Piratenschip"],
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
        vloot(s, MAREK, vak(2, 2), ["2-1", "verdedigingswerk"], "3-4", "1-2", );
        vloot(s, HALDEN, vak(2, 1), "2-2", "2-2");
        vloot(s, ORSINI, 0, "2-1");
        vloot(s, null, vak(3, 3), "4-3");
      },
    },
    stappen: [
      {
        kop: "Een verdedigingswerk op Kristalveld Carme",
        tekst: "Mareks fiche ligt al op Carme, dus hij mag het meegenomen verdedigingswerk gratis plaatsen. Wie Carme wil hebben, moet nu eerst langs een 1-3, ook als Mareks vloot weg is.",
        regels: ["§11 Verdedigingswerk"],
        bord: "Het werk staat bij het fiche op de kaart, met 1-3 leesbaar. Het ziet er duidelijk anders uit dan een vloot.",
        scherm: 1,
        doe: (l) => l.zet({ soort: "plaats-werk", schip: vlootOp(l.staat, MAREK, vak(2, 2)).schepen[0]!.id }),
      },
      {
        kop: "Eén beweging, twee vloten",
        tekst: "Met snelheid 2 vliegt de vloot via Himalia naar Stormoog Autonoe in laag 3. Onderweg blijft de zware 3-4 bij Himalia achter. Dat mag, want Marek mag 3 vloten hebben (I 6 en D 4).",
        regels: ["§11 Schepen achterlaten en oppikken", "§11 Aantal vloten", "§11 Reach"],
        bord: "Je bouwt de route stap voor stap op: vakje kiezen, schepen aanvinken die blijven, verder. Een stippellijn toont de route voor je bevestigt.",
        scherm: 1,
        doe(l) {
          const v = vlootOp(l.staat, MAREK, vak(2, 2));
          l.zet({ soort: "beweeg", vloot: v.id, doel: vak(4, 2), route: [{ vak: vak(3, 2), mee: [v.schepen[0]!.id, v.schepen[2]!.id] }] });
        },
      },
      {
        kop: "Invloedskaart: Tweede oogst",
        tekst: "Marek heeft nu een vloot in laag 3 en voldoet aan de voorwaarde. Hij krijgt meteen 1 VP van Carme, die hij al sinds vorige generatie bezet houdt. Daarna biedt hij 5 op de Prospecteerders.",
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
        tekst: "Halden verdeelt zijn schade en de statusfase begint. Marek neemt Himalia en Autonoe in: opbrengst, VP en zijn fiche in het midden. Voor Carme krijgt hij de bezettingsopbrengst: 2 geld en opnieuw 1 VP. Kometenstaart Iocaste levert niets op, want daar ligt een piratenschip.",
        regels: ["§5 Statusfase stap 4", "§11 Inname en bezettingsopbrengst", "§11 Piratenschip"],
        bord: "Per hemellichaam één regel: nieuw, bezet of geblokkeerd, met geld, tokens, VP en wat naar de pot gaat. Aan het einde een totaal per familie.",
        scherm: 1,
        doe(l) {
          for (let i = 0; l.staat.vraag && l.staat.vraag.soort !== "aanschaf" && i < 60; i++) l.antwoord(l.staat.vraag.opties[0]!);
        },
      },
    ],
  },
  {
    id: "7-missie-incentive",
    titel: "Samen aan de missie, met een Incentive als lokkertje",
    doel: "Spelers sturen elkaar met geld. Is duidelijk wie wat uitlokt en wat het de kolonie brengt?",
    raakt: ["Incentive", "Ultieme Incentive", "Missie links en rechts", "Barometer", "Topeffect", "Tegel herstellen", "Ruilen met de pot", "Legitimiteit", "De Bodem Scheurt"],
    scherm: 0,
    begin: {
      generatie: 3, ronde: 3, beurt: SARRA, pot: 7,
      families: {
        [SARRA]: { sporen: [2, 2, 1, 4], geld: 17, materialen: 2, invloed: 3, vp: 7 },
        [ORSINI]: { sporen: [6, 3, 2, 1], geld: 26, materialen: 3, vp: 8, invloedskaarten: ["IK-01"] },
        [LINDQVIST]: { sporen: [2, 3, 1, 3], geld: 9, materialen: 4, invloed: 1, legitimiteit: 2, vp: 8 },
        [MAREK]: { sporen: [1, 3, 3, 2], geld: 8, materialen: 2, vp: 9, invloedskaarten: ["IK-21"] },
      },
      tijdlijn: ["EV2-02", "EV2-01"],
      missie: "MI-het-buitenringkonvooi",
      tegels: [{ id: "IN-diplomatiek-kantoor-l1", koper: SARRA }, { id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: MAREK }, { id: "IN-raffinaderij-l2", koper: ORSINI, actief: false }],
    },
    stappen: [
      {
        kop: "Huis Sarra legt twee Incentives",
        tekst: "Sarra betaalt 2 geld voor een gewone Incentive op links bijdragen. Wie dat doet, krijgt 3 geld van de bank, want Sarra staat op I 4. Marek sluit zij uit. Daarna legt zij voor 8 geld haar ultieme Incentive op het herstellen van de Raffinaderij: die geeft een stap op een spoor naar keuze.",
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
        tekst: "Sarra betaalt 2 losse invloed en trekt 2 invloedskaarten.",
        regels: ["§9 Acties voor invloed", "§14 Handprocedure"],
        bord: "De twee nieuwe kaarten komen open in je hand, alleen voor jou. De tegel gaat dicht.",
        scherm: 0,
        doe: (l) => l.zet({ soort: "p-tegel", tegel: "IN-diplomatiek-kantoor-l1" }),
      },
      {
        kop: "Huis Orsini vult twee missievakjes",
        tekst: "Orsini draagt links bij: 12 geld voor 3 VP en 1 legitimiteit, en krijgt meteen 3 geld van de Incentive. Met G 6 mag hij Dubbele bijdrage spelen en ook het tweede vakje vullen: 8 geld, 2 VP en nog 1 legitimiteit. Samen is dat één hoofdactie. De barometer staat op 20 van 24. De VP komen in de statusfase.",
        regels: ["§8 Linkerkant", "§14 Topeffecten", "§12 Inkomsten van de pot"],
        bord: "De barometer loopt op en laat zien wat er nog mist. In elk vakje staat van wie het is.",
        kaarten: ["IK-01"],
        scherm: 0,
        doe: (l) => l.volgende().kaart("IK-01", "bord").zet({ soort: "missie-links" }),
      },
      {
        kop: "Huis Lindqvist herstelt, ruilt en zet legitimiteit om",
        tekst: "Herstellen kost geen hoofdactie: 4 geld aan de pot en de Raffinaderij werkt weer. De ultieme Incentive geeft Lindqvist een stap op T. Hij legt een legitimiteitstoken om in een stap op I. Zijn hoofdactie is een ruil met de pot: 2 materialen worden 4 geld.",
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
        kop: "Huis Marek kiest rechts en haalt de drempel",
        tekst: "Marek koopt Konvooischeepsbouw voor 3 geld: meteen een schip in de Dokring, zonder VP. De barometer staat op 23. Met Publieke garantie schuift hij 4 extra door en is de drempel gehaald. Daar verdient hij zelf niets aan, maar elk gevuld linkervakje wordt 1 VP meer waard.",
        regels: ["§8 Rechterkant en barometer", "§14 Invloedskaarten"],
        bord: "Het halen van de drempel is een duidelijk moment voor de hele tafel. Je ziet ook wie ervan profiteert.",
        kaarten: ["IK-21"],
        scherm: 0,
        doe(l) {
          l.volgende().kaart("IK-21", "bord").zet({ soort: "missie-rechts", versneller: 0 });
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
            if (stap.doe === "redden") {
              gered ??= stap.tegel;
              const inleg = l.staat.vraag.opties as { materialen: number }[];
              l.antwoord(stap.tegel === gered ? (inleg.find((o) => o.materialen === 1) ?? inleg[0]!) : inleg.find((o) => o.materialen === 0)!);
            } else l.antwoord(l.staat.vraag.opties[0]!);
          }
        },
      },
    ],
  },
  {
    id: "8-facties",
    titel: "De facties worden verdeeld",
    doel: "Alle geheime biedingen gaan open. Volgt iedereen aan tafel wie wat wint en waarom?",
    raakt: ["Onthulling", "Vijf facties", "Dubbelagent", "Livia op een factie", "Gezant Mira", "Invloedskaart", "Beloning kiezen", "Wet kiezen"],
    scherm: 0,
    begin: {
      generatie: 3, ronde: 5, beurt: HALDEN, pot: 25,
      families: {
        [SARRA]: { sporen: [2, 2, 1, 5], geld: 8, materialen: 2, invloed: 1, vp: 9, kaarten: ["OK-gezant-mira"], biedingen: [{ factie: RAAD, munt: 5 }, { factie: CORP, munt: 3 }, { factie: DENK, munt: 1 }] },
        [ORSINI]: { sporen: [5, 3, 2, 1], geld: 10, materialen: 2, invloed: 3, vp: 9, invloedskaarten: ["IK-10"], biedingen: [{ factie: CORP, munt: 5 }, { factie: CORP, munt: 3 }, { factie: GILDE, munt: 3 }] },
        [LINDQVIST]: { sporen: [2, 3, 1, 4], geld: 6, materialen: 2, invloed: 1, vp: 11, biedingen: [{ factie: DENK, munt: 5 }, { factie: GILDE, munt: 5 }, { factie: RAAD, munt: 3 }] },
        [HALDEN]: { sporen: [2, 5, 2, 2], geld: 9, materialen: 3, vp: 9, kaarten: ["OK-dubbelagent"], biedingen: [{ factie: DENK, munt: 5 }, { factie: PROS, munt: 3 }] },
      },
      tijdlijn: ["EV2-04"],
      tegels: [{ id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }],
      overig(s) {
        const livia = "OK-livia-castellane";
        [s.lijn, s.ontwikkelstapel] = [s.lijn, s.ontwikkelstapel].map((l) => l.filter((k) => k !== livia)) as [string[], string[]];
        while (s.lijn.length < 9) s.lijn.unshift(s.ontwikkelstapel.shift()!);
        s.opBord = [{ kaart: livia, plek: CORP, blokjes: [], generatie: 3, ronde: 2 }];
      },
    },
    stappen: [
      {
        kop: "Het laatste geheime bod",
        tekst: "Huis Halden legt nog 3 geld op de Prospecteerders en beëindigt zijn beurt. De ronde loopt af en de statusfase begint: alle biedingen gaan tegelijk open.",
        regels: ["§6 Bieden", "§5 Statusfase stap 1"],
        bord: "Alle munten draaien tegelijk om, factie voor factie, in de kleur van de familie.",
        scherm: 0,
        doe(l) {
          l.zet({ soort: "bied", factie: PROS, munt: 3 }).volgende();
          while (l.staat.vraag && l.staat.vraag.soort !== "munt-verplaatsen") l.antwoord(l.staat.vraag.opties[0]!);
        },
      },
      {
        kop: "De Dubbelagent verlegt een munt",
        tekst: "Halden en Lindqvist staan bij de Denktank gelijk op 5, en Lindqvist heeft meer invloed. Halden draait de Dubbelagent om en verplaatst een 3 van de Prospecteerders naar de Denktank: 8, en hij wint.",
        regels: ["§7 Factieregel", "Bijlage C Dubbelagent"],
        bord: "Terwijl je kiest, zie je de nieuwe rangorde al. Daarna kunnen anderen nog een kaart spelen, als ze er een hebben die nu past.",
        kaarten: ["OK-dubbelagent"],
        scherm: 0,
        doe: (l) => l.antwoord((o) => o.find((x) => typeof x === "object" && "van" in x && x.van === PROS && x.naar === DENK)),
      },
      {
        kop: "Gezant Mira schuift Sarra omhoog",
        tekst: "Sarra staat 3e bij de Denktank en gebruikt Gezant Mira om 2e te worden. Lindqvist zakt naar de 3e plaats. Bij de Corporatie bezet Livia Castellane met haar bod van 6 de 2e plaats: die beloning krijgt niemand. Orsini wint daar met 8.",
        regels: ["Bijlage C Gezant Mira", "§7 Een factie manipuleren", "§14 Livia Castellane"],
        bord: "Livia staat als portret tussen de biedingen, met haar 6. Haar plaats is zichtbaar bezet.",
        kaarten: ["OK-gezant-mira", "OK-livia-castellane"],
        scherm: 0,
        doe: (l) => l.antwoord(DENK),
      },
      {
        kop: "Invloedskaart: Achterkamertje",
        tekst: "De rangorde staat vast. Orsini is 2e bij het Technisch Gilde, achter Lindqvist. Hij speelt Achterkamertje en betaalt 2 invloed: de twee wisselen van plaats. Orsini wint nu het Gilde en bepaalt straks ook wat de pot bouwt.",
        regels: ["§14 Invloedskaarten", "§7 Het Technisch Gilde"],
        bord: "De twee markers wisselen zichtbaar. De kaart blijft even open liggen, zodat iedereen kan lezen wat er gebeurde.",
        kaarten: ["IK-10"],
        scherm: 0,
        doe: (l) => l.speel("IK-10", GILDE),
      },
      {
        kop: "Beloningen kiezen",
        tekst: "Per factie krijgt elke plaats haar beloning. Waar je kunt kiezen, vraagt het bord het. Orsini kiest als winnaar drie van de vier Gilde-acties. Daarna krijgt iedereen inkomen en betaalt de pot 20 onderhoud.",
        regels: ["§7 Beloningen per plaats"],
        bord: "Eén overzicht: vijf facties, drie plaatsen, per vakje de beloning. Iedereen kiest tegelijk; op één scherm gaat dat na elkaar.",
        scherm: 0,
        doe: (l) => l.zolang("factiekeuze", (s) => s.vraag!.opties[0]!),
      },
      {
        kop: "De rest van de statusfase",
        tekst: "Bouwen, de missie en het opruimen volgen in vaste volgorde. In dit scenario bouwt niemand een tegel en droeg niemand bij aan de missie. Generatie 4 begint: er komt een nieuwe missie en iedereen trekt 2 invloedskaarten. Alleen de nieuwe tijdlijn ontbreekt nog, want daar hoort eerst een wet bij.",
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
  },
  {
    id: "9-noodprotocol",
    titel: "De pot is te leeg",
    doel: "Eerst stemmen, dan dreigen er tegels onder te lopen. Daarna bouwen en een nieuwe generatie beginnen.",
    raakt: ["Wetstemming", "Wet geeft de pot geld", "Onderhoud", "Noodprotocol", "Invloedskaart", "Beschermen", "Tegel kopen", "Missie-uitkering", "Nieuwe generatie"],
    scherm: 0,
    begin: {
      generatie: 3, ronde: 5, pot: 10,
      families: {
        [ORSINI]: { sporen: [5, 3, 2, 1], geld: 8, materialen: 3, vp: 9 },
        [LINDQVIST]: { sporen: [2, 3, 1, 4], geld: 4, materialen: 2, legitimiteit: 1, vp: 12, bijdrage: 12 },
        [HALDEN]: { sporen: [2, 5, 2, 2], geld: 7, materialen: 5, vp: 10, bijdrage: 8, invloedskaarten: ["IK-11"] },
        [SARRA]: { sporen: [2, 2, 1, 6], geld: 5, materialen: 2, invloed: 2, vp: 10, P: 1, publiekeWerken: true },
      },
      tijdlijn: [],
      missie: "MI-het-ganymedes-akkoord",
      tegels: [{ id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-kelpkoepel-l3", koper: ORSINI }],
      stappen: [
        { doe: "inkomen" }, { doe: "stemming", wet: "WK-05", door: SARRA, herstemming: false }, { doe: "onderhoud" }, { doe: "dividend" }, { doe: "aanschaf", beurt: 0, passen: 0, gekocht: {} }, { doe: "pot-bouwt" }, { doe: "missie" },
        ...[ORSINI, LINDQVIST, HALDEN, SARRA].flatMap((speler) => [{ doe: "terugkeer", speler } as const, { doe: "incentive-weg", speler } as const]),
        { doe: "kaarten-op" }, { doe: "reset" },
      ],
      overig(s) {
        s.onderhoudsverlaging = 3;
        s.biedingenOpen = true;
        s.missie = { ...s.missie, links: [LINDQVIST, HALDEN], barometer: 20 };
        s.rangorde = { [GILDE]: [HALDEN, SARRA, null] };
        s.gildevolgorde = [HALDEN, SARRA];
        s.wetten.stapel = s.wetten.stapel.filter((w) => w !== "WK-05");
      },
    },
    stappen: [
      {
        kop: "Eerst nog een stemming",
        tekst: "Sarra bracht Het koloniale arbeidsstatuut op de tijdlijn, maar de kaart schoof voorbij ronde 5. Daarom stemt de tafel nu, vóór het onderhoud. Iedereen kiest gesloten een variant, met eventueel invloed of legitimiteit erbij. Sarra legt haar 2 losse invloed bij de rechterkant en wint. De wet geldt direct en de pot krijgt 4 geld: dat scheelt straks tegels.",
        regels: ["§19.1 Een wet op de tijdlijn", "§5 Statusfase stap 5"],
        bord: "De wetkaart vult het scherm met drie varianten, en per variant het geld voor de pot. Pas na de laatste stem gaat alles tegelijk open, met de optelsom per variant.",
        scherm: 0,
        doe: (l) =>
          l.zolang("stem", (s) => {
            const { speler, opties } = s.vraag!;
            const variant = { variant: ({ [SARRA]: 2, [HALDEN]: 2 }[speler] ?? 1) as 0 | 1 | 2 };
            if (opties.some((o) => typeof o === "object" && "variant" in o)) return variant;
            return speler === SARRA ? opties.at(-1)! : opties[0]!;
          }),
      },
      {
        kop: "Tekort 6: wie wijst aan?",
        tekst: "Verschuldigd: 5 voor de facties, 8 voor de bevolking en 10 voor de tegels, min 3 door Publieke Werken. Dat is 20 en er zit 14 in de pot, met het geld van de wet erbij. Er moet 6 level onderlopen. Lindqvist droeg het meest bij en wijst eerst aan, dan Halden (winnaar van het Gilde), dan Sarra (hoogste I).",
        regels: ["§13 Dekking", "§13 Beslissingsvolgorde", "§5 Statusfase stap 5"],
        bord: "De som staat uitgeschreven op het scherm. Een teller loopt van 6 naar 0 terwijl tegels worden aangewezen.",
        scherm: 0,
        doe(l) {
          const wens = ["IN-kelpkoepel-l3", "IN-wapendepot-l2", "IN-engineering-bay-l1"];
          l.zolang("aanwijzen", (s) => s.vraag!.opties.find((o) => o === wens[0] && wens.shift()) ?? s.vraag!.opties[0]!);
        },
      },
      {
        kop: "Invloedskaart: Noodpomp",
        tekst: "Halden wil zijn Wapendepot houden en speelt Noodpomp. De tegel is gered, gratis, en er komt geen andere voor in de plaats.",
        regels: ["§14 Invloedskaarten", "§13 Beschermen"],
        bord: "Aangewezen tegels knipperen rustig. Na de kaart gaat het Wapendepot weer gewoon aan.",
        kaarten: ["IK-11"],
        scherm: 0,
        doe: (l) => l.speel("IK-11", "IN-wapendepot-l2"),
      },
      {
        kop: "Huis Orsini betaalt voor de Kelpkoepel",
        tekst: "Iedere familie mag aangewezen tegels beschermen. Orsini betaalt 4: het level (3) voor het onderhoud en 1 geld aan Halden, de winnaar van het Gilde. De Engineering Bay redt niemand: die loopt onder.",
        regels: ["§13 Beschermen", "§9 Onderloop"],
        bord: "Per tegel zie je de prijs en wie die 1 geld krijgt. Ondergelopen is een duidelijk beeld, geen klein icoon.",
        scherm: 0,
        doe: (l) => l.zolang("beschermen", (s) => (s.vraag!.speler === ORSINI && s.vraag!.opties.includes("IN-kelpkoepel-l3") ? "IN-kelpkoepel-l3" : s.vraag!.opties.find((o) => typeof o === "string" && !o.startsWith("IN-"))!)),
      },
      {
        kop: "Huis Halden bouwt een tegel",
        tekst: "In beurtvolgorde mag iedereen tegels kopen, hooguit 2 per generatie. Halden koopt er een van level 1 voor 2 geld en 1 materiaal en krijgt de ontwikkelstap. Na hem is Sarra nog aan de beurt. De pot is leeg, dus Halden kan als winnaar van het Gilde niets met de pot bouwen.",
        regels: ["§5 Statusfase stap 7", "§9 Aanschaf"],
        bord: "Lege plekken lichten op en de tegels die je kunt betalen liggen ernaast, met voorwaarde en prijs.",
        let: "Huis Halden krijgt één keer per spel 2 geld korting op een tegel. Het bord vraagt of Halden die gebruikt; hier bewaart het huis hem.",
        scherm: 0,
        doe(l) {
          let gekocht = false;
          const kies = (s: Staat) => {
            const tegel = !gekocht && s.vraag!.speler === HALDEN ? s.vraag!.opties.find((o) => typeof o === "string" && o.endsWith("-l1")) : undefined;
            gekocht ||= tegel !== undefined;
            return tegel ?? s.vraag!.opties.find((o) => typeof o === "string" && !o.startsWith("IN-"))!;
          };
          while (!gekocht || l.staat.vraag?.soort === "bordkorting") l.antwoord(l.staat.vraag!.soort === "bordkorting" ? "niet" : kies(l.staat));
        },
      },
      {
        kop: "De missie betaalt uit",
        tekst: "Sarra bouwt niets. Lindqvist krijgt 3 VP en Halden 2 VP voor hun vakje links. De barometer staat op 20 van 24, dus er is geen bonus. Daarna ruimt de tafel op voor de volgende generatie. Niemand won de Kolonistenraad, dus er komt geen nieuwe wet op de tijdlijn.",
        regels: ["§8 Barometer", "§5 Statusfase stap 9"],
        bord: "Per gevuld vakje gaan de VP zichtbaar naar de familie. De barometer laat zien dat er 4 geld ontbrak voor de bonus.",
        scherm: 0,
        doe(l) {
          while (l.staat.generatie === 3 && l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
        },
      },
      {
        kop: "Een nieuwe generatie",
        tekst: "De P gaat terug naar de vaste voorraad, iedereen trekt 2 invloedskaarten (hooguit 5 in de hand), schade verdwijnt en er komen een nieuwe missie en tijdlijn. De wet van vorige generatie blijft gelden. Niemand heeft nog losse invloed, dus het bord vraagt meteen om de plekken in de beurtvolgorde.",
        regels: ["§5 Statusfase stap 9", "§19.1 Een wet op de tijdlijn"],
        bord: "Een rustig tussenscherm: generatie 4, wat is er nieuw, welke wet werkt nu. Pas daarna de volgende keuze.",
        scherm: 0,
        doe(l) {
          l.zolang("beurtvolgorde", (s) => s.vraag!.opties[0]!);
        },
      },
    ],
  },
  {
    id: "10-einde",
    titel: "De laatste wet en de eindstand",
    doel: "Generatie 5. De tafel stemt nog één keer, de pot bouwt en dan wordt er geteld. Voelt het einde als een ontknoping?",
    raakt: ["Wetstemming", "Legitimiteit", "Vetorecht", "Invloedskaart", "Pot herstelt", "Pot bouwt", "Barometerbonus", "Eindtelling"],
    scherm: 0,
    begin: {
      generatie: 5, ronde: 5, beurt: HALDEN, pot: 48,
      families: {
        [LINDQVIST]: { sporen: [3, 4, 2, 8], geld: 5, materialen: 1, invloed: 1, legitimiteit: 2, vp: 25, vpPolitiek: 9, bijdrage: 12, invloedskaarten: ["IK-09"], biedingen: [{ factie: RAAD, munt: 5 }] },
        [ORSINI]: { sporen: [9, 6, 3, 4], geld: 14, materialen: 3, vp: 23, vpPolitiek: 4, bijdrage: 8, techniek: ["IN-hooggerechtshof-l3:engine"] },
        [MAREK]: { sporen: [4, 7, 8, 6], geld: 6, materialen: 2, vp: 27, vpPolitiek: 2 },
        [HALDEN]: { sporen: [4, 9, 4, 5], geld: 7, materialen: 3, invloed: 2, vp: 22, vpPolitiek: 4, bijdrage: 4, biedingen: [{ factie: GILDE, munt: 5 }] },
      },
      tijdlijn: [],
      missie: "MI-de-volksraadpleging",
      tegels: [{ id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-raffinaderij-l2", koper: ORSINI, actief: false }, { id: "IN-hooggerechtshof-l3", koper: ORSINI }, { id: "IN-onderhoudscorps-l2" }],
      overig(s) {
        s.missie = { ...s.missie, links: [LINDQVIST, ORSINI, HALDEN], barometer: 24 };
        wetten(
          s,
          [{ wet: "WK-09", variant: 1, vanaf: 2 }, { wet: "WK-06", variant: 1, vanaf: 3 }, { wet: "WK-05", variant: 2, vanaf: 4 }],
          { kaart: "WK-01", plaatser: LINDQVIST },
        );
      },
    },
    stappen: [
      {
        kop: "De laatste stemming",
        tekst: "Huis Halden eindigt de laatste beurt van het spel. Op de tijdlijn is nu de wet aan de beurt, dus de tafel stemt. Iedereen kiest gesloten een variant van de Verdeling van de koloniale welvaart. Lindqvist kiest links en legt er 2 legitimiteit bij, samen 6 stemkracht extra. Dit huis bracht deze wet zelf op de tijdlijn en krijgt daar 1 voor. Orsini en Marek kiezen rechts. Halden kiest links. De wet geldt daarna direct, dus ook nog in de laatste statusfase.",
        regels: ["§19.1 Een wet op de tijdlijn", "§8 Verbranden van legitimiteit"],
        bord: "Je ziet vooraf je eigen stemkracht: I-spoor, invloed, legitimiteit, bonus. Van een ander zie je alleen dát hij stemde.",
        scherm: 0,
        doe: (l) =>
          l.volgende().zolang("stem", (s) => {
            const { speler, opties } = s.vraag!;
            if (opties.some((o) => typeof o === "object" && "variant" in o)) return { variant: speler === ORSINI || speler === MAREK ? 2 : 0 };
            return speler === LINDQVIST && opties.some((o) => typeof o === "object" && "legitimiteit" in o) ? opties.at(-1)! : opties[0]!;
          }),
      },
      {
        kop: "Vetorecht tegen Motie van orde",
        tekst: "De stemmen zijn open. Lindqvist speelt Motie van orde: 2 stemkracht extra voor links. Orsini heeft het Juridisch Vetorecht van het Hooggerechtshof en haalt 3 van links af. Links wint toch: Lindqvist en Halden krijgen 2 VP, Lindqvist nog 1 voor de grootste steun, en de pot krijgt 4 geld. Daarna valt de laatste kaart van de lijn: het Handelsraad-lid vraagt Orsini iets.",
        regels: ["§19.1 Een wet op de tijdlijn", "§14 Invloedskaarten", "Bijlage A Hooggerechtshof"],
        bord: "Drie balken met de tussenstand, die verspringen bij elke kaart. Zo is het tot het laatst spannend.",
        let: "In welke volgorde de kaart en het vetorecht gaan, staat niet in de regels. De regelmotor doet nu eerst de kaart.",
        kaarten: ["IK-09"],
        scherm: 0,
        doe(l) {
          l.speel("IK-09");
          l.antwoord({ variant: 0 });
        },
      },
      {
        kop: "De pot herstelt en bouwt",
        tekst: "De statusfase begint. Lindqvist wint de Kolonistenraad en krijgt 2 VP. Bij het inkomen werkt de nieuwe wet al: Orsini betaalt 4 geld aan Lindqvist. De pot kan het onderhoud betalen en herstelt meteen de Raffinaderij. Huis Halden wint het Technisch Gilde en kiest wat de pot bouwt: het Wapenarsenaal, voor 12 geld. De ontwikkelstap is voor Halden.",
        regels: ["§19.4 Wet 1", "§13 Herstel", "§9 Bouwen met de pot"],
        bord: "De pot telt zichtbaar af: onderhoud, herstel, bouwen. Je ziet wat er overblijft en wie van de bouw profiteert.",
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
        tekst: "Halden laat de pot niets meer bouwen. De barometer is vol, dus elk linkervakje geeft 1 VP extra: 4, 3 en 2. Daarna tellen de sporen mee en staat de uitslag vast. In deze telling komt de laatste generatie dus uit politiek, missie en sporen samen.",
        regels: ["§8 Barometer", "§2 Eindtelling", "§2 Gelijkspel"],
        bord: "De eindstand bouwt zich per bron op: tot nu toe, politiek, missie, sporen. Je ziet waar iemand won.",
        let: "Missie en telling gaan nu in één keer; op dit scherm zie je meteen de uitslag.",
        scherm: 0,
        doe(l) {
          while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[0]!);
        },
      },
    ],
  },
];

/** De stand na `aantal` stappen, met wat er in de laatste stap gebeurde. */
export function naStap(motor: Motor, scenario: Scenario, aantal: number): { staat: Staat; gebeurtenissen: Gebeurtenis[] } {
  let { staat, gebeurtenissen } = typeof scenario.begin === "function" ? scenario.begin(motor) : zetStand(motor, `scenario-${scenario.id}`, scenario.begin);
  for (const stap of scenario.stappen.slice(0, aantal)) {
    const loper = new Loper(motor, staat);
    stap.doe?.(loper);
    staat = loper.staat;
    // Een stap om alleen naar te kijken laat staan wat er net gebeurde.
    if (loper.gebeurtenissen.length > 0) gebeurtenissen = loper.gebeurtenissen;
  }
  return { staat, gebeurtenissen };
}
