/**
 * De elf wetkaarten met hun varianten, van links naar rechts, letterlijk uit §19.4. `pot` is wat de gemeenschapspot krijgt als
 * de variant bij een gewone stemming wint. Een test vergelijkt dit bestand met de regels, `data/wetkaarten.csv` en `data/wetvarianten.csv`.
 */
export const WETTEN = [
  {
    id: "WK-01",
    naam: "Verdeling van de koloniale welvaart",
    vraag: "Van wie is het geld?",
    varianten: [
      { naam: "Progressieve herverdeling", tekst: "Heeft één familie de hoogste G en één de laagste, dan geeft de hoogste bij de inkomensstap 4 geld aan de laagste.", stembonus: -1, pot: 4 },
      { naam: "Koloniale reservebijdrage", tekst: "Elke familie betaalt 1 geld van haar inkomen aan de pot.", stembonus: 1, pot: 2 },
      { naam: "Burgerdividend", tekst: "Na het onderhoud krijgt elke familie 1 geld uit de pot, als er genoeg is voor iedereen.", stembonus: 2, pot: 6 },
    ],
  },
  {
    id: "WK-02",
    naam: "Handvest voor infrastructuur",
    vraag: "Wie betaalt voor de voorzieningen?",
    varianten: [
      { naam: "Publieke exploitatie", tekst: "Wie een tegel van level 2 of hoger activeert, betaalt 1 geld extra aan de pot.", stembonus: 0, pot: 3 },
      { naam: "Gebruikersbijdrage", tekst: "Wie een tegel van level 3 of 4 activeert, betaalt 1 geld extra aan de pot.", stembonus: 1, pot: 3 },
      { naam: "Deregulering van de bouw", tekst: "Zelf bouwen kost 2 geld minder; het onderhoud is 4 geld hoger.", stembonus: 0, pot: 6 },
    ],
  },
  {
    id: "WK-03",
    naam: "Handvest voor buitenaardse claims",
    vraag: "Van wie zijn de grondstoffen?",
    varianten: [
      { naam: "Gemeenschappelijk erfgoed", tekst: "Bij elke claim in laag 2 of 3 betaal je 1 geld aan de pot.", stembonus: 0, pot: 3 },
      { naam: "Exploratievergunningen", tekst: "Vanaf je tweede claim in een generatie betaal je per claim 1 geld aan de pot.", stembonus: 1, pot: 3 },
      { naam: "Eerste claimdoctrine", tekst: "Bij elke claim in laag 2 of 3 krijg jij 1 geld uit de pot.", stembonus: 2, pot: 5 },
    ],
  },
  {
    id: "WK-04",
    naam: "Het kennisstatuut",
    vraag: "Is kennis vrij of een bezit?",
    varianten: [
      { naam: "Open protocollen", tekst: "Je T telt als 1 hoger voor technische aankopen, maar elke technische aankoop kost 1 geld extra.", stembonus: 1, pot: 4 },
      { naam: "Publieke certificering", tekst: "Een technische aankoop kost 1 geld minder als je T hoger is dan de voorwaarde.", stembonus: 0, pot: 4 },
      { naam: "Patentrechten", tekst: "Wie een technische aankoop doet, betaalt 1 geld aan de familie met de hoogste T.", stembonus: 0, pot: 4 },
    ],
  },
  {
    id: "WK-05",
    naam: "Het koloniale arbeidsstatuut",
    vraag: "Is werken een plicht, een keuze of handel?",
    varianten: [
      { naam: "Universele burgerdienst", tekst: "Wie deze generatie geen Publieke Werken deed, betaalt bij het onderhoud 2 geld aan de pot.", stembonus: -1, pot: 2 },
      { naam: "Vrijwillige arbeidsreserve", tekst: "Eén keer per generatie mag je een hoofdactie en 1 invloed besteden voor +1 tijdelijke P.", stembonus: 1, pot: 4 },
      { naam: "Vrije arbeidsmarkt", tekst: "Eén keer per generatie mag je 4 geld en 1 invloed betalen voor +1 tijdelijke P.", stembonus: 2, pot: 4 },
    ],
  },
  {
    id: "WK-06",
    naam: "De veiligheidsdoctrine",
    vraag: "Hoe houdt Europa zich veilig?",
    varianten: [
      { naam: "Demilitarisering", tekst: "Aanvallende vloten hebben −1 aanval, met een minimum van 0.", stembonus: 2, pot: 4 },
      { naam: "Inzetregels", tekst: "Wie een gevecht begint, betaalt 2 geld aan de pot.", stembonus: 1, pot: 3 },
      { naam: "Gemilitariseerde grens", tekst: "Elke vloot heeft +1 aanval; het onderhoud is 1 geld per vloot hoger.", stembonus: 2, pot: 6 },
    ],
  },
  {
    id: "WK-07",
    naam: "De wet op de gemeenschappelijke opdracht",
    vraag: "Moet je meedoen aan het gezamenlijke doel?",
    varianten: [
      { naam: "Collectieve plicht", tekst: "Wie deze generatie niets aan de missiekaart bijdroeg, betaalt bij de missie-uitkering 2 geld aan de pot.", stembonus: -1, pot: 3 },
      { naam: "Gedeelde verantwoordelijkheid", tekst: "Wie links bijdraagt, krijgt 1 geld van de bank.", stembonus: 1, pot: 4 },
      { naam: "Vrijwillig initiatief", tekst: "Wie rechts bijdraagt, krijgt 2 geld van de bank; links bijdragen kost 1 geld extra.", stembonus: 2, pot: 2 },
    ],
  },
  {
    id: "WK-08",
    naam: "Het bestuursstatuut",
    vraag: "Wie heeft de macht?",
    varianten: [
      { naam: "Coalitiebestuur", tekst: "De winnaar van een factie geeft de 2e plaats een van zijn beloningen: Direct, Indirect of Actie.", stembonus: 0, pot: 4 },
      { naam: "Consultatierecht", tekst: "Wie bij een factie 2e wordt, krijgt 1 invloed extra.", stembonus: 1, pot: 4 },
      { naam: "Mandaat van de winnaar", tekst: "De winnaar van een factie krijgt 1 invloed.", stembonus: 1, pot: 4 },
    ],
  },
  {
    id: "WK-09",
    naam: "Het migratiestatuut",
    vraag: "Wie mag erin?",
    varianten: [
      { naam: "Open vestigingsbeleid", tekst: "Koop je een Kolonist, dan betaalt de pot 2 geld mee.", stembonus: 0, pot: 5 },
      { naam: "Gereguleerde toelating", tekst: "De eerste Kolonist die in een generatie wordt gekocht, kost 2 geld minder; elke volgende kost 2 geld meer.", stembonus: 2, pot: 4 },
      { naam: "Immigratiestop", tekst: "Kolonisten kosten 2 geld extra; het onderhoud is 1 geld lager.", stembonus: 1, pot: 3 },
    ],
  },
  {
    id: "WK-10",
    naam: "De wet op koloniale productie",
    vraag: "Wie bouwt en wie bezit?",
    varianten: [
      { naam: "Gemeenschappelijke productie", tekst: "Infrastructuur die de pot betaalt, kost 2 geld minder; materialen betaalt zij gewoon.", stembonus: 0, pot: 3 },
      { naam: "Gereguleerde aanbesteding", tekst: "Wie in één bouwstap een tweede tegel koopt, betaalt 2 geld aan de pot.", stembonus: 2, pot: 3 },
      { naam: "Beschermde concessies", tekst: "Wie een tegel activeert die een andere familie kocht, betaalt die familie 1 geld.", stembonus: 1, pot: 4 },
    ],
  },
  {
    id: "WK-11",
    naam: "De wet op geautomatiseerde exploitatie",
    vraag: "Mens of machine?",
    varianten: [
      { naam: "Menselijke arbeid voorop", tekst: "Neem je een hemellichaam in laag 2 of 3 in, dan mag je 1 P inzetten: zet er een verdedigingswerk op.", stembonus: 0, pot: 4 },
      { naam: "Gereguleerde automatisering", tekst: "Je eerste claim per generatie geeft jou en de pot elk 1 geld extra.", stembonus: 2, pot: 2 },
      { naam: "Volledige robotisering", tekst: "Elke claim geeft 3 geld extra; in het deck van laag 2 en dat van laag 3 zitten voortaan twee kaarten Uitgeputte sector.", stembonus: 0, pot: 4 },
    ],
  },
] as const;

export type Variantnaam = (typeof WETTEN)[number]["varianten"][number]["naam"];
export const wetkaart = (id: string) => WETTEN.find((w) => w.id === id)!;
export const isWet = (id: string): boolean => id.startsWith("WK-");
