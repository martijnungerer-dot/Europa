import type { Staat } from "../../../motor/src/index.ts";
import { HALDEN, LINDQVIST, ORSINI, SARRA } from "../basis.ts";
import { GILDE, type Scenario } from "../soort.ts";

export default {
  id: "9-noodprotocol",
  titel: "De pot is te leeg",
  doel: "Eerst stemmen, dan dreigen er tegels onder te lopen. Daarna bouwen en een nieuwe generatie beginnen.",
  raakt: ["Wetstemming", "Wet geeft de pot geld", "Onderhoud", "Noodprotocol", "Invloedskaart", "Beschermen", "Een huis onder water", "Leegpompen", "Noodherstel", "Reparatie", "Herstructurering", "Tegel kopen", "Missie-uitkering", "Nieuwe generatie"],
  scherm: 0,
  begin: {
    generatie: 3, ronde: 5, pot: 10,
    families: {
      [ORSINI]: { sporen: [5, 3, 2, 1], geld: 8, materialen: 3, vp: 9 },
      [LINDQVIST]: { sporen: [2, 3, 1, 4], geld: 4, materialen: 2, legitimiteit: 1, vp: 12, bijdrage: 12, invloedskaarten: ["IK-12"], acties: ["herstructurering"] },
      [HALDEN]: { sporen: [2, 5, 2, 2], geld: 7, materialen: 5, vp: 10, bijdrage: 8, invloedskaarten: ["IK-11"], acties: ["reparatie"] },
      [SARRA]: { sporen: [2, 2, 1, 6], geld: 5, materialen: 2, invloed: 2, vp: 10, P: 1, publiekeWerken: true },
    },
    tijdlijn: [],
    missie: "MI-het-ganymedes-akkoord",
    tegels: [{ id: "IN-onderhoudscorps-l2" }, { id: "IN-wapendepot-l2", koper: HALDEN }, { id: "IN-kelpkoepel-l3", koper: ORSINI }, { id: "IN-rekruteringscentrum-l2", koper: SARRA, actief: false }],
    stappen: [
      { doe: "inkomen" }, { doe: "stemming", wet: "WK-05", door: SARRA, herstemming: false }, { doe: "onderhoud" }, { doe: "dividend" }, { doe: "aanschaf", beurt: 0, passen: 0, gekocht: {} }, { doe: "pot-bouwt" }, { doe: "missie" },
      ...[ORSINI, LINDQVIST, HALDEN, SARRA].flatMap((speler) => [{ doe: "terugkeer", speler } as const, { doe: "incentive-weg", speler } as const]),
      { doe: "kaarten-op" }, { doe: "reset" },
    ],
    overig(s) {
      s.onderhoudsverlaging = 3;
      s.biedingenOpen = true;
      s.missie = { ...s.missie, links: [LINDQVIST, HALDEN], barometer: 11 };
      s.rangorde = { [GILDE]: [HALDEN, LINDQVIST, null] };
      s.gildevolgorde = [HALDEN, LINDQVIST];
      s.wetten.stapel = s.wetten.stapel.filter((w) => w !== "WK-05");
    },
  },
  stappen: [
    {
      kop: "Eerst nog een stemming",
      tekst: "Sarra bracht Het koloniale arbeidsstatuut op de tijdlijn, maar de kaart schoof voorbij ronde 5. Daarom stemt de tafel nu, vóór het onderhoud. Iedereen kiest gesloten een variant, met eventueel invloed of legitimiteit erbij. Sarra legt 2 losse invloed bij de rechterkant en wint. De wet geldt direct en de pot krijgt 4 geld: dat scheelt straks tegels.",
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
      tekst: "Verschuldigd: 5 voor de facties, 8 voor de bevolking en 10 voor de tegels, min 3 door Publieke Werken. Dat is 20 en er zit 14 in de pot, met het geld van de wet erbij. Er moet 6 level onderlopen, en vanaf 6 tekort loopt er straks ook een huis onder. Lindqvist droeg het meest bij en wijst eerst aan, dan Halden (winnaar van het Gilde), dan Sarra (hoogste I). Het Pompstation en de Scheepswerf lopen nooit onder en staan er dus niet bij.",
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
      tekst: "Halden wil het Wapendepot houden en speelt Noodpomp. De tegel is gered, gratis, en er komt geen andere voor in de plaats.",
      regels: ["§14 Invloedskaarten", "§13 Beschermen"],
      bord: "Aangewezen tegels knipperen rustig. Na de kaart gaat het Wapendepot weer gewoon aan.",
      kaarten: ["IK-11"],
      scherm: 0,
      doe: (l) => l.speel("IK-11", "IN-wapendepot-l2"),
    },
    {
      kop: "Huis Orsini betaalt voor de Kelpkoepel",
      tekst: "Om en om mag iedere familie een aangewezen tegel beschermen. Orsini betaalt 4 aan de pot: het level (3) voor het onderhoud en 1 geld dat in de pot blijft. De Engineering Bay redt niemand: die loopt onder.",
      regels: ["§13 Beschermen", "§9 Onderloop"],
      bord: "Per tegel zie je de prijs. Ondergelopen is een duidelijk beeld, geen klein icoon.",
      scherm: 0,
      doe: (l) => l.zolang("beschermen", (s) => (s.vraag!.speler === ORSINI && s.vraag!.opties.includes("IN-kelpkoepel-l3") ? "IN-kelpkoepel-l3" : s.vraag!.opties.find((o) => typeof o === "string" && !o.startsWith("IN-"))!)),
    },
    {
      kop: "Huis Sarra loopt onder",
      tekst: "Ook het huis met de minste legitimiteit loopt onder. Lindqvist heeft 1 token en is veilig. Orsini, Halden en Sarra hebben er geen. Bij die gelijke stand kiest Halden, de winnaar van het Technisch Gilde: Sarra. Dat huis mag nu op de kolonie alleen nog leegpompen en koopt dus ook geen tegel.",
      regels: ["§13 Een huis onder water"],
      bord: "Het water staat zichtbaar in het huis, en de knoppen die niet mogen zijn gedoofd met de reden erbij.",
      scherm: 0,
      doe: (l) => l.antwoord(SARRA),
    },
    {
      kop: "Huis Halden bouwt een tegel",
      tekst: "In beurtvolgorde mag iedereen tegels kopen, hooguit 2 per generatie. Halden koopt er een van level 1 voor 2 geld en 1 materiaal en krijgt de ontwikkelstap. Er zit nog maar 1 geld in de pot, dus Halden kan als winnaar van het Gilde niets met de pot bouwen.",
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
      tekst: "De anderen bouwen niets. Lindqvist krijgt 4 VP en Halden 2 VP voor hun vakje links. De barometer staat op 11 van 13, dus er is geen bonus. Dan ruimt de tafel op voor de volgende generatie. Niemand won de Kolonistenraad, dus er komt geen nieuwe wet op de tijdlijn.",
      regels: ["§8 Barometer", "§5 Statusfase stap 9"],
      bord: "Per gevuld vakje gaan de VP zichtbaar naar de familie. De barometer laat zien dat er 2 geld ontbrak voor de bonus.",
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
    {
      kop: "Huis Sarra pompt leeg",
      tekst: "Sarra begint met een hoofdactie op het Pompstation: leegpompen. Dat kost verder niets. Het huis is weer vrij, en het Pompstation ook. Een ander huis had dit ook mogen doen.",
      regels: ["§13 Een huis onder water"],
      bord: "Eén knop op het Pompstation. Het water zakt weg en alle acties van Sarra lichten weer op.",
      scherm: 0,
      doe: (l) => l.zet({ soort: "leegpompen", huis: SARRA }),
    },
    {
      kop: "Huis Lindqvist herstelt en verschuift",
      tekst: "Lindqvist speelt Noodherstel: voor 2 geld aan de pot werkt de Engineering Bay weer. De hoofdactie is Herstructurering, gewonnen bij het Technisch Gilde: het Wapendepot van Halden gaat van level 2 naar 3. De upgrade en het fiche van die tegel worden daardoor duurder, en het onderhoud ook.",
      regels: ["§14 Invloedskaarten", "§7 Het Technisch Gilde"],
      bord: "De tegel schuift naar de rij van level 3. Alleen plekken waar het kan lichten op, en de nieuwe prijzen staan er meteen bij.",
      kaarten: ["IK-12"],
      scherm: 0,
      doe: (l) => l.volgende().kaart("IK-12", "bord").antwoord("IN-engineering-bay-l1").zet({ soort: "herstructurering", tegel: "IN-wapendepot-l2", naar: 3 }),
    },
    {
      kop: "Huis Halden repareert en gebruikt meteen",
      tekst: "Met Reparatie, ook van het Technisch Gilde, herstelt Halden het Rekruteringscentrum gratis en gebruikt het in dezelfde hoofdactie voor 1 P. Halden haalt drie kaarten van de lijn, zonder verval, en reserveert Senator Voran met 2 geld korting.",
      regels: ["§7 Het Technisch Gilde", "§9 Populatie-acties"],
      bord: "Na het herstel vraagt het bord meteen: gebruik je de tegel ook? Daarna klik je de kaarten aan die weg mogen.",
      scherm: 0,
      doe(l) {
        l.volgende().zet({ soort: "gilde-herstel", tegel: "IN-rekruteringscentrum-l2", bron: "reparatie" });
        while (l.staat.vraag) l.antwoord(l.staat.vraag.opties[1] ?? l.staat.vraag.opties[0]!);
      },
    },
  ],
} satisfies Scenario as Scenario;
