import { HALDEN, leg, MAREK, ORSINI, SARRA } from "../basis.ts";
import { CORP, PROS, RAILGUN, vlootOp, type Scenario } from "../soort.ts";

export default {
  id: "1-eerste-ronde",
  titel: "De eerste ronde van het spel",
  doel: "Van opzet tot het einde van ronde 1. Begrijp je zonder uitleg wat je moet doen?",
  raakt: ["Invloedskaarten kiezen", "Beurtvolgorde", "Geheim bieden", "Schepen kopen", "Publieke Werken", "Upgrade kopen", "Invloedskaart als middel", "Groen verval"],
  scherm: 0,
  begin(motor) {
    const { staat, gebeurtenissen } = motor.nieuwSpel({ zaad: "scenario-1", families: [ORSINI, HALDEN, MAREK, SARRA] });
    ["HD-01", "HD-03", "HD-05"].forEach((kaart, i) => leg(staat, i, kaart));
    const alles = [...staat.lijn, ...staat.ontwikkelstapel];
    const val = "OK-cryo-transport-aurora";
    staat.lijn = [...alles.filter((k) => k !== val).slice(0, 5), val];
    staat.ontwikkelstapel = alles.filter((k) => !staat.lijn.includes(k));
    // De kaarten van drie families liggen vast, zodat de uitleg klopt.
    for (const stap of staat.stappen) {
      if (stap.doe === "startkaarten") Object.assign(stap.kaarten, { [MAREK]: ["IK-20", "IK-12", "IK-09", "IK-18"], [HALDEN]: ["IK-24", "IK-02", "IK-16", "IK-08"], [ORSINI]: ["IK-03", "IK-07", "IK-11", "IK-22"] });
    }
    staat.tijdlijn[0] = { kaart: "EV1-05", plaatser: null };
    return { staat, gebeurtenissen };
  },
  stappen: [
    {
      kop: "Huis Marek legt zijn startschip neer",
      tekst: "De startbonus van Huis Marek is een schip 2-1 of 1-2 in de Dokring. Marek kiest 2-1 bij Meetstation Metis. Wie daar het eerst ligt, mag het straks claimen.",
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
      doe: (l) => l.zolang("startkaarten", (s) => {
        const wens = { [MAREK]: ["IK-12", "IK-20"], [HALDEN]: ["IK-24", "IK-02"], [ORSINI]: ["IK-03", "IK-07"] }[s.vraag!.speler];
        return s.vraag!.opties.find((o) => wens && typeof o === "object" && "kaarten" in o && wens.every((k) => o.kaarten.includes(k))) ?? s.vraag!.opties[0]!;
      }),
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
      kop: "Invloedskaart: Het laatste woord",
      tekst: "De volgorde ligt er: Marek, Sarra, Orsini, Halden. Nu mag iedereen nog een kaart spelen. Halden speelt Het laatste woord en schuift 1 plaats naar links. Halden is nu derde en Orsini laatste.",
      regels: ["§5 Beurtvolgorde", "§14 Invloedskaarten"],
      bord: "Het bord stopt even als iemand een kaart heeft die nu kan. De twee markers wisselen zichtbaar van plaats.",
      kaarten: ["IK-24"],
      scherm: 0,
      doe: (l) => l.antwoord((o) => o.find((x) => typeof x === "object" && "speelt" in x && x.speelt === "IK-24")),
    },
    {
      kop: "Huis Marek: schip kopen en geheim bieden",
      tekst: "Een beurt is één hoofdactie en één gridactie, in elke volgorde. Marek koopt een 1-2 bij de vloot (gridactie: 2 geld en 1 materiaal) en biedt daarna 3 geld op de Prospecteerders (hoofdactie).",
      regels: ["§6 De beurt", "§9 Scheepswerf", "§7 Bieden"],
      bord: "Marek ziet de eigen munt bij de factie liggen. De tafel ziet alleen dat Marek een blind bod deed, niet hoeveel en niet waar.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "scheepswerf", vloot: vlootOp(l.staat, MAREK, 1).id, vak: null, koop: ["1-2"] }).zet({ soort: "bied", factie: PROS, munt: 3 }),
    },
    {
      kop: "Huis Sarra: Publieke Werken",
      tekst: "Sarra betaalt 1 P en krijgt 1 VP en 1 materiaal. Het onderhoud van de pot daalt deze generatie met 3. Daarna koopt zij een schip 2-1.",
      regels: ["§9 Publieke Werken", "§12 Gemeenschapspot"],
      bord: "Publieke Werken heeft een vaste plek links. De VP-stand en het verwachte onderhoud veranderen zichtbaar.",
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "publieke-werken" }).zet({ soort: "scheepswerf", vloot: "nieuw", vak: 0, koop: ["2-1"] }),
    },
    {
      kop: "Huis Halden koopt een upgrade",
      tekst: "Halden koopt Railgun-sloten bij de Engineering Bay voor 1 P: voor altijd +1 aanval voor elke vloot. Deze upgrade is nu tot de volgende generatie niet meer te koop.",
      regels: ["§6 De beurt", "§10 Upgrades"],
      bord: "Op de tegel is te zien dat de upgrade verkocht is en aan wie. Bij Halden verschijnt hij onder Engine.",
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "koop-techniek", techniek: RAILGUN, schip: null, subactie: false }),
    },
    {
      kop: "Huis Orsini levert een kaart in en biedt",
      tekst: "Je kunt elke invloedskaart ook inleveren voor het middel dat erop staat. Orsini levert er een in voor 3 geld. Daarna biedt Orsini 5 geheim op de Corporatie.",
      regels: ["§14 Invloedskaarten", "§6 Bieden"],
      bord: "Op de kaart zelf kies je: bord, grid of middel. Bij middel gaat de kaart weg en komt er 3 geld bij.",
      kaarten: ["IK-03"],
      scherm: 0,
      doe: (l) => l.volgende().zet({ soort: "invloedskaart", kaart: "IK-03", gebruik: "middel" }).zet({ soort: "bied", factie: CORP, munt: 5 }),
    },
    {
      kop: "Einde van de ronde: Aurora valt",
      tekst: "De IJzeren Meteoriet legt 2 materialen in de pot en geeft iedere familie 1 materiaal. Daarna valt Cryo-transport 'Aurora' van plek 6. Haar verval is groen en zoekt de familie achteraan op het G-spoor. Iedereen staat op 0 en niemand heeft losse invloed, dus de eerste in de beurtvolgorde krijgt 3 geld: Huis Marek.",
      regels: ["§5 Einde van de ronde", "§14 Het verval"],
      bord: "In rust na elkaar: event, materialen naar de pot, kaart valt, naar welke familie en waarom, de lijn schuift op.",
      kaarten: ["EV1-05", "OK-cryo-transport-aurora"],
      scherm: 0,
      doe: (l) => l.volgende().zolang("kaartmoment", (s) => s.vraag!.opties[0]!),
    },
  ],
} satisfies Scenario as Scenario;
