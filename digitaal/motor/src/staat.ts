import type { Laagbonus } from "./inhoud.ts";
import type { Boete, Spoor } from "./opbrengst.ts";
import type { Tafel } from "./tafel.ts";

export type Munt = 1 | 3 | 5;
export type Conversie = "materiaal-verkopen" | "materiaal-kopen" | "invloed-voor-geld" | "invloed-voor-materiaal";
export type Scheepstype = "2-1" | "1-2" | "2-2";
export type Verkenningsmissie = "verkenningsmissie-1" | "verkenningsmissie-2";
/** Een plek in de beurtvolgorde. */
export type Plekkeuze = { plek: number; richting?: "naar voren" | "naar achteren" };
export type Keuze =
  | string
  | Plekkeuze
  | { vak: number }
  /** Doorreizen: deze schepen gaan mee, de rest blijft als eigen vloot achter. */
  | { doel: number; mee: string[] }
  | Doorreis
  /** Losse invloed in de vuist voor de beurtvolgorde. */
  | { invloed: number }
  /** Materialen om een tegel te redden (De Bodem Scheurt en Het IJs Breekt). */
  | { materialen: number }
  /** Een variant van de wet in stemming, van links naar rechts, en de legitimiteit bij je stem (§19). */
  | { variant: Variant }
  /** Zoveel invloed betaal je met de Corporatie, voor 3 geld per stuk (§7). */
  | { metGeld: number }
  /** De invloedskaarten die je bij de opzet houdt. */
  | { kaarten: string[] }
  | { legitimiteit: number }
  | Speelkeuze
  | { laag: 2 | 3 }
  /** Een schip met een technologiefiche (of een kaart) die in deze gevechtsronde meedoet. */
  | { inzet: string; doel?: string }
  /** Een vloot die je in statusfase stap 9 naar dit vakje in de Dokring haalt. */
  | { vloot: string; vak: number }
  /** `schip` null: het fiche gaat gesloten naar het familiebord. */
  | { schip: string | null; fiche: string }
  | { schade: Record<string, number> }
  | { schip: string; vloot: string; vak: number | null }
  /** Een geplaatste munt die naar een andere factie gaat. */
  | { munt: Munt; van: string; naar: string }
  | Tegelgebruik;

/** Doorreizen met schepen achterlaten of oppikken onderweg. Staat niet bij de opties; het mag als `Vraag.reis` er staat. */
export interface Doorreis {
  doel: number;
  route: Tussenstop[];
  bij?: string;
}

/** Een invloedskaart op een gevraagd moment: welke kaart, welk effect erop, en waar het op gericht is. `vak` alleen bij Noodsprong. */
export interface Speelkeuze {
  speelt: string;
  effect: string;
  doel?: string;
  vak?: number;
}

/** Waar de motor vraagt of iemand een invloedskaart speelt (§14). */
export type Moment = "beurtvolgorde" | "verval" | "onthuld" | "rangorde" | "aangewezen" | "stemmen" | "gevecht";

/** Een invloedskaart die in je beurt klaarligt voor de actie waar hij bij hoort. Hij is nog niet gespeeld. */
export interface Klaar {
  kaart: string;
  gebruik: "bord" | "grid";
  effect: string;
  keuze?: string;
}

export type Variant = 0 | 1 | 2;

/** Een gesloten stem met de inzet erbij. */
export interface Stem {
  variant: Variant;
  invloed: number;
  /** Invloed die je met de Corporatie voor geld erbij legt. */
  metGeld: number;
  legitimiteit: number;
}

/** Een stemming over een wet. `door`: wie haar op de tijdlijn legde of de herstemming begon (§19). */
export interface Stemming {
  wet: string;
  door: string;
  herstemming: boolean;
  /** Stemkracht die `door` bij deze stemming extra heeft, door Agendazetter (Bijlage B). */
  extra?: number;
}

/** De ene actie op het gezamenlijke bord waar een Incentive om vraagt (§14). */
export type Incentivedoel =
  | { soort: "tegel"; actie: "kopen" | "gebruiken" | "herstellen"; tegel: string }
  | { soort: "kaart"; actie: "kopen" | "afkopen"; kaart: string }
  | { soort: "missie"; kant: "links" | "rechts" }
  /** Een open bod van 5 op deze factie. */
  | { soort: "factie"; factie: string }
  /** Een vloot laten aankomen op dit vakje van het grid. */
  | { soort: "vakje"; vak: number };

export interface Incentive {
  id: string;
  eigenaar: string;
  doel: Incentivedoel;
  /** Alleen deze families kunnen het contract innen. */
  deelnemers: string[];
  /** Geld uit de bank, of een spoorstap naar keuze bij een ultieme Incentive. Ligt vast bij het plaatsen. */
  beloning: number | "stap";
}

/** Alles wat een speler kan doen, als gegevens. Een partij is een lijst zetten. */
export type Zet =
  | { soort: "bied"; speler: string; factie: string; munt: Munt; gratis?: true; open?: true }
  /** Protocolchef: twee munten op twee facties in één hoofdactie. */
  | { soort: "bied-dubbel"; speler: string; biedingen: Bod[] }
  | { soort: "koop-kaart"; speler: string; kaart: string; betaal: "geld" | "P" }
  | { soort: "koop-af"; speler: string; kaart: string }
  | { soort: "missie-links"; speler: string }
  | { soort: "missie-rechts"; speler: string; versneller: number }
  | { soort: "publieke-werken"; speler: string }
  /** Een onderdeel van het generatieschip bouwen (§9). */
  | { soort: "schipdeel"; speler: string; deel: string }
  /** Het familiebord van Huis Sarra: de tafel stemt aan het einde van de ronde opnieuw over deze wet (§4, §19.2). */
  | { soort: "herstemming"; speler: string; wet: string }
  /** Signaalonderschepping: de gesloten biedingen van één tegenstander op één factie (§10). */
  | { soort: "afluisteren"; speler: string; familie: string; factie: string }
  | { soort: "ruil"; speler: string; conversies: Conversie[] }
  | { soort: "corporatiekaart"; speler: string }
  /** Reparatie of de basis ability Noodreparatie van het Technisch Gilde: herstel een tegel en gebruik hem meteen. */
  | { soort: "gilde-herstel"; speler: string; tegel: string; bron: "reparatie" | "FA-technisch-gilde" }
  | { soort: "versnelde-bouw"; speler: string; tegel: string }
  | { soort: "brownout"; speler: string; tegel: string }
  /** Herstructurering: een tegel 1 level omhoog of omlaag. */
  | { soort: "herstructurering"; speler: string; tegel: string; naar: number }
  /** Technological Prowess: koop een kaart met een T-eis voor 0 geld. */
  | { soort: "prowess"; speler: string; kaart: string }
  | { soort: "loge-wegsturen"; speler: string; kaart: string }
  /** Een blokje op een personage dat op het bord ligt. */
  | { soort: "blokje"; speler: string; kaart: string }
  | { soort: "herstel"; speler: string; tegel: string }
  /** Een ondergelopen huis leegpompen met het Pompstation: je eigen huis of dat van een ander (§13). */
  | { soort: "leegpompen"; speler: string; huis: string }
  | { soort: "legitimiteit-omzetten"; speler: string }
  /**
   * `fiches`: vertrekkende schepen die hun technologiefiche voor deze beweging gebruiken.
   * `route`: waar de vloot onderweg schepen achterlaat of oppikt, in volgorde; de eerste mag het vertrekpunt zijn.
   * `bij`: de eigen vloot in de Dokring of de basis waar ze aan het einde bij gaat.
   */
  | { soort: "beweeg"; speler: string; vloot: string; doel: number; fiches?: string[]; route?: Tussenstop[]; bij?: string }
  /** Een andere bonus kiezen op een hemellichaam waar je al ligt (§11). */
  | { soort: "activeer"; speler: string; vak: number }
  | { soort: "dronehangar"; speler: string; schip: string }
  /** `schip` alleen bij een technologiefiche: het schip dat het fiche krijgt, of null voor het familiebord. */
  | { soort: "koop-techniek"; speler: string; techniek: string; schip: string | null; subactie: boolean; werkplaats?: Tweelingplaats }
  /** De eigen actie van een tegel, voor P of (level 3 en 4) voor geld. */
  | { soort: "p-tegel"; speler: string; tegel: string; werkplaats?: Tweelingplaats }
  /** Eén invloedskaart in de Koeriersdienst, voor 2 geld aan de eigenaar. */
  | { soort: "koeriersdienst"; speler: string }
  /** Marktspeculant: materialen aan de pot voor 3 geld, zonder ruilactie. */
  | { soort: "speculeer"; speler: string; aantal: number }
  /** De Markt op het IJs of De Grote Veiling: 1 materiaal van de pot voor 2 geld. */
  | { soort: "markt"; speler: string }
  /** Een ruil met een familie op dezelfde Safe Haven (§11). De ander beslist. Bij een invloedskaart en een fiche van het familiebord biedt die iets terug, en beslis jij daarna. */
  | { soort: "handel"; speler: string; vak: number; met: string; geef: Handelswaar; krijg: Handelswaar }
  | { soort: "snelheid"; speler: string; bron: "FA-prospecteerders" | "familiebord" }
  /** Een fiche van het familiebord op een schip zonder fiche leggen. */
  | { soort: "laad-fiche"; speler: string; fiche: string; schip: string }
  /** Het verdedigingswerk van dit schip op het hemellichaam zetten waar het ligt. */
  | { soort: "plaats-werk"; speler: string; schip: string }
  /**
   * Koop schepen en haal schepen terug, samen hooguit 3, voor één vloot in de Dokring.
   * `werken`: het aantal verdedigingswerken, die naar het familiebord gaan. Komt er geen schip bij, dan is `vloot` "geen".
   */
  | { soort: "scheepswerf"; speler: string; vloot: string; vak: number | null; koop: Scheepstype[]; werken?: number; werkplaats?: Tweelingplaats }
  | { soort: "verkenningsmissie"; speler: string; missie: Verkenningsmissie; laag: 2 | 3 }
  | { soort: "incentive"; speler: string; doel: Incentivedoel; deelnemers: string[]; ultiem: boolean }
  /** Tijdelijke P door het koloniale arbeidsstatuut (wet 5). */
  | { soort: "arbeid"; speler: string }
  /**
   * Een invloedskaart in je eigen beurt (§14). Hoort het effect bij een andere actie, dan ligt de kaart klaar tot je die doet;
   * dezelfde zet nog een keer neemt hem terug. `keuze`: de factie bij Geleende pas, blokkade of verbinding bij Smokkelroute.
   */
  | { soort: "invloedskaart"; speler: string; kaart: string; gebruik: "middel" | "bord" | "grid"; keuze?: string }
  | { soort: "beeindig-beurt"; speler: string }
  | { soort: "antwoord"; speler: string; keuze: Keuze };

export type Handelszet = Extract<Zet, { soort: "handel" }>;
/** Wat één kant bij een ruil op een Safe Haven geeft. */
export interface Handelswaar {
  geld?: number;
  materialen?: number;
  invloed?: number;
  /** Een technologiefiche: het ID van het schip waar het op ligt, of het ID van een fiche op het familiebord. */
  fiche?: string;
  schip?: string;
  kaart?: string;
  invloedskaart?: string;
}

/** Wat je op een tegel kunt doen. */
export type Tegelgebruik = Extract<Zet, { soort: "p-tegel" | "koop-techniek" | "scheepswerf" }>;

export interface MogelijkeZet {
  zet: Zet;
  /** null als de zet mag, anders waarom niet. */
  reden: string | null;
  paragraaf: string;
}

export interface Bod {
  factie: string;
  munt: Munt;
  /** De factie is openbaar. */
  open?: true;
}

export interface Bezoek {
  kaart: string;
  generatie: number;
  ronde: number;
  loge: boolean;
  /** Het effect van deze kaart komt nog, op een later moment. */
  wacht: boolean;
}

export type Werkplaats =
  | { soort: "koeriersdienst" | "vashti-fabriek"; eigenaar: string }
  | { soort: "tinkerwerkplaats"; eigenaar: string; tegel: string };
/** De werkplaatsen waar je hetzelfde doet als op een tegel. */
export type Tweelingplaats = "vashti-fabriek" | "tinkerwerkplaats";

/** Een gevallen personage dat op het bord blijft liggen (§14). */
export interface Bordpersonage {
  kaart: string;
  /** Een tegel, een factie, "level 1", "level 2" of "facties". */
  plek: string;
  /** Van wie elk blokje is, in de volgorde waarin ze zijn gelegd. */
  blokjes: string[];
  generatie: number;
  ronde: number;
}

export interface Schip {
  id: string;
  aanval: number;
  verdediging: number;
  schade: number;
  /** Ongebruikt technologiefiche, of een verdedigingswerk dat meereist. */
  fiche: string | null;
  /** Verdwijnt aan het einde van de generatie. */
  drone: boolean;
}

/** Een vakje waar een vloot van samenstelling verandert: alleen de schepen in `mee` vliegen verder (§11). */
export interface Tussenstop {
  vak: number;
  mee: string[];
}

export interface Vloot {
  id: string;
  /** null is een piratenschip. */
  eigenaar: string | null;
  /** Nummer van het vakje op het grid. */
  vak: number;
  /** Een piratenschip vertrekt aan het einde van deze generatie; null is tot het verslagen is. */
  tot: number | null;
  /** Door een kaart of tegel geplaatst; mag boven de vlootlimiet blijven staan. */
  extra: boolean;
  /** Extra snelheid tot het einde van de generatie, door een afgekocht personage (§14). */
  snel?: number;
  schepen: Schip[];
}

export interface Vak {
  kaart: string | null;
  /** De kaart ligt een halve slag gedraaid. */
  gedraaid: boolean;
  /** Wiens familiefiche in het midden ligt: die houdt het hemellichaam bezet, ook zonder vloot (§11). */
  bezetter: string | null;
  /** Wie de VP bij inname al een keer kreeg. Wie hier staat en niet de bezetter is, heeft een fiche aan de rand (§11). */
  ingenomen: string[];
  /** Wie 1 VP extra krijgt bij inname, door een Verkenningsmissie. */
  verkend: string | null;
  /** Het verdedigingswerk van de bezetter. Het is geen schip, maar vecht en krijgt schade zoals een 1-3 (§11). */
  werk: Schip | null;
  /** De bonussen waar een huisfiche op ligt, als plaats in de rij op de kaart. In de Dokring gaan de fiches elke generatie weg (§11). */
  gebruikt: number[];
  /** Wiens huisfiche op een bonus ligt, per plaats in de rij op de kaart. */
  gebruiktDoor?: Record<number, string>;
  /** De onderste balk is op, voor de rest van het spel. */
  balkOp: boolean;
  /** Wiens huisfiche op de onderste balk ligt. */
  balkDoor?: string;
}

export interface Gevecht {
  vak: number;
  ronde: number;
  aanvaller: string;
  /** De verdedigende vloot, of null als alleen het verdedigingswerk op dit vakje vecht. */
  verdediger: string | null;
  /** Stappen die elke kant nog kan terugtrekken. */
  terug: { aanvaller: number; verdediger: number };
  /** Extra aanval in deze ronde, en schepen met een schild in deze ronde. */
  extra: { aanvaller: number; verdediger: number };
  schild: string[];
  /** Schade die een kant deze ronde extra negeert. */
  dekking: { aanvaller: number; verdediger: number };
  /** Extra verdediging in dit gevecht, per schip. */
  decoy: Record<string, number>;
  /** Schepen waarvan het fiche dit gevecht niet werkt. */
  emp: string[];
  /** Gesneuvelde schepen in dit gevecht, van beide kanten. */
  gesneuveld: number;
  /** Kreeg een schip deze ronde schade? */
  geraakt: boolean;
  /** De invloedskaarten van deze ronde: elk effect werkt per speler één keer (§14). */
  gespeeld: { speler: string; effect: string }[];
  /** Kanten die zich aan het einde van deze ronde niet kunnen terugtrekken. */
  afgesneden: ("aanvaller" | "verdediger")[];
}

/** Waar een kaart buiten een beweging om mag komen. */
export type Plaatswijze = "leeg" | "zonder-schip" | "leeg-of-over" | "leeg-anders-over" | "leeg-desnoods-over" | "haven";
/** Het schip dat meekomt: uit de Dokring naar keuze, een piratenschip, of een nieuw schip. */
export type Meekomer = "dokring" | "piraat" | { waarden: string; fiche: string | null };

export interface Verkend {
  kaart: string;
  laag: 2 | 3;
  vp: boolean;
}

export interface Familie {
  id: string;
  sporen: Record<Spoor, number>;
  geld: number;
  materialen: number;
  invloed: number;
  legitimiteit: number;
  /** De invloedskaarten in de hand; elke kaart bestaat twee keer (§14). */
  invloedskaarten: string[];
  vasteP: number;
  P: number;
  vp: number;
  vpPolitiek: number;
  biedingen: Bod[];
  /** Gekochte ontwikkelingskaarten van deze generatie. */
  kaarten: string[];
  /** Gekochte kaarten die omgedraaid liggen omdat hun effect gebruikt is (§14, Tapsymbool). */
  getapt: string[];
  /** Gevallen personages die bij deze familie liggen. */
  bezoek: Bezoek[];
  /** Gewonnen factie-acties en abilities voor de huidige of eerstvolgende biedfase. */
  acties: string[];
  abilities: string[];
  /** Betaald aan de linkerkant van de missie in deze generatie. */
  bijdrage: number;
  ruilacties: number;
  /** Tijdelijke P die in stap 9 na de reset komt. */
  latereP: number;
  /** Technologiefiches en verdedigingswerken die gesloten op het familiebord liggen (§10). */
  fiches: string[];
  /** Geheime kaarten uit een Verkenningsmissie. */
  verkenning: Verkend[];
  /** Eenmalige dingen die al gebruikt zijn; het familiebord geldt voor het hele spel. */
  gebruikt: string[];
  /** Bonussen van laag 3 voor deze en voor de volgende generatie. */
  bonussen: Laagbonus[];
  straks: Laagbonus[];
  extraAanschaf: number;
  /** Hoe vaak deze familie deze generatie een versneller kocht. */
  versnellers: number;
  /** Claims in deze generatie: in de Dokring en door een inname (§11). */
  claims: number;
  publiekeWerken: boolean;
  /** Dit huis staat onder water: op de kolonie kan het alleen leegpompen (§13). */
  ondergelopen: boolean;
  /** De tijdelijke P van wet 5 is deze generatie al gebruikt. */
  arbeid: boolean;
  /** Juridisch Vetorecht is deze generatie al gebruikt. */
  veto: boolean;
  /** Upgrades en enginekaarten. */
  techniek: string[];
  /** Gebruikte technische subacties in deze generatie. */
  subacties: number;
  /** Ontwikkelingskaarten die alleen deze familie deze generatie mag kopen, met 2 geld korting. */
  reserveringen: string[];
  /** De korting op een gereserveerde kaart, als die anders is dan 2 geld. */
  reservekorting: Record<string, number>;
  /** Zoveel geld is de volgende aankoop op een tegel goedkoper, door afgekochte personages (§14). */
  tegelkorting: number;
  /** De factie waar het Onderhandelingsmandaat geldt. */
  mandaat: string | null;
  /** De factie waar het totaalbod deze generatie 2 hoger telt. */
  bodbonus: string | null;
  /** Wat Signaalonderschepping deze generatie liet zien; alleen deze familie weet het. */
  afgeluisterd: { familie: string; factie: string; munten: Munt[] } | null;
  /** Wat Afluisteren deze generatie liet zien; alleen deze familie weet het. */
  ingezien: { factie: string; biedingen: { familie: string; munten: Munt[] }[] }[];
  /** Wint deze generatie elke gelijke stand bij de facties. */
  onderonsje: boolean;
  /** De factie waar het familiebord van Huis Lindqvist de gelijke stand beslist. */
  gelijkstand: string | null;
  /** Nam of ontdekte deze generatie een hemellichaam in laag 2 of 3. */
  hemelvondst: boolean;
  /** Marktspeculant: zoveel materialen mag deze familie nog voor 3 geld aan de pot verkopen. */
  speculatie: number;
  /** De ultieme Incentive is deze generatie al geplaatst. */
  ultiem: boolean;
}

/** Een lopende beweging: `vandaan` is het vakje waar ze begon , `snelheid` geldt voor een terugtocht. */
export interface Reis {
  vloot: string;
  vandaan: number;
  snelheid: number;
}

export type Stap =
  /** Kies 2 van de 4 invloedskaarten; `terug` gaat aan het einde weer in de stapel. */
  | { doe: "startkaarten"; wachtend: string[]; kaarten: Record<string, string[]>; terug: string[] }
  | { doe: "handlimiet"; speler: string }
  /** Om en om, tot iedereen in `rij` na elkaar past. */
  | { doe: "kaartmoment"; moment: Moment; rij: string[]; beurt: number; passen: number }
  /** Rood verval komt bij deze familie, die het personage nog kan kopen. */
  /** `onderweg`: een ander gaf het personage door; zonder Asiel gaat de volgende stap gewoon verder. */
  | { doe: "bezoek"; speler: string; kaart: string; onderweg?: true }
  | { doe: "vuur" | "vuurschade"; kant: "aanvaller" | "verdediger" }
  | { doe: "trek-terug"; kant: "aanvaller" | "verdediger"; doel: number; over: number }
  | { doe: "bouwvergunning" | "noodherstel" | "luchtsluis" | "inzien" | "grenslaag" | "oogst" | "platform"; speler: string }
  /** Losse invloed voor de beurtvolgorde: iedereen kiest gesloten, daarna gaat alles tegelijk open. */
  | { doe: "vuist"; wachtend: string[]; inzet: Record<string, number>; metGeld: Record<string, number> }
  /** Zoveel invloed is net betaald; met de Corporatie mag dat ook (deels) met geld. */
  | { doe: "corporatie"; speler: string; betaald: number }
  | { doe: "tegelactie"; speler: string; tegel: string }
  | { doe: "beurtvolgorde"; wachtend: string[]; plekken: (string | null)[] }
  | { doe: "beurt"; nummer: number; speler: string }
  | { doe: "ronde" | "tijdlijn" | "herstemmen" | "loges" | "verval" | "lijn-aanvullen" | "statusfase" }
  | { doe: "onthulling" | "facties" | "kaarten-op" | "inkomen" | "onderhoud" | "dividend" | "wet-kiezen" | "missie" | "reset" | "nieuwe-hand" | "generatie-einde" }
  /** `zonder`: deze beloning gaf de winnaar met Coalitiebestuur weg. */
  | { doe: "beloon"; speler: string; factie: string; plaats: number; zonder?: string }
  /** Coalitiebestuur: de winnaar kiest wat de 2e plaats van hem krijgt (§19.4). */
  | { doe: "coalitie"; factie: string }
  | { doe: "geschenk"; speler: string; factie: string; deel: string }
  | { doe: "factiekeuze"; speler: string; factie: string; plaats: number; opties: string[] }
  | { doe: "kies-token"; speler: string; uit: Spoor[]; aantal: number; hooguit?: number; gekozen?: Spoor[] }
  | { doe: "aanwijzen"; posities: string[]; beurt: number; rest: number; aangewezen: string[] }
  | { doe: "beschermen"; beurt: number; passen: number; aangewezen: string[] }
  /** Bij een groot tekort loopt er ook een huis onder (§13). */
  | { doe: "huis-onder" }
  | { doe: "pot-herstel"; posities: string[]; beurt: number }
  | { doe: "aanschaf"; beurt: number; passen: number; gekocht: Record<string, number> }
  /** Huis Halden kiest of haar bord de prijs van deze tegel 2 geld lager maakt. */
  | { doe: "bordkorting"; speler: string; tegel: string; beurt: number; gekocht: Record<string, number> }
  | { doe: "gelijke-stand" | "tinkerplek"; speler: string }
  /** Consul Baret; `geplaatst`: de facties waar deze familie op plaats 1 t/m 3 eindigde. */
  | { doe: "basis-ability"; speler: string; geplaatst: string[] }
  | { doe: "pot-bouwt" }
  | { doe: "exclusief"; speler: string; gekozen: string[] }
  | ({ doe: "stemming" } & Stemming)
  | { doe: "kies-herstemming" | "kies-weghalen" | "wetsstapel"; speler: string }
  /** `nu` is de stem waar de eerste van `wachtend` mee bezig is. */
  | { doe: "stem"; wachtend: string[]; stemmen: Record<string, Stem>; nu: Partial<Stem> }
  | { doe: "stemmen-open"; stemmen: Record<string, Stem> }
  | { doe: "stemuitslag"; stemmen: Record<string, Stem>; minder: number[] }
  | { doe: "bestuurswet"; factie: string }
  /** Een overgebleven event in statusfase stap 5. */
  | { doe: "restkaart" }
  | { doe: "konvooi" | "verduistering" | "ark" | "jupiter-vloot" | "laagste-spoor" | "komeet"; speler: string }
  | { doe: "jupiter-doel"; speler: string; vloot: string }
  | { doe: "meteoor"; vloot: string }
  | { doe: "scheur"; aantal: number; gekozen: string[] }
  | { doe: "redden"; tegel: string; nodig: number; wachtend: string[] }
  | { doe: "gratis-herstel"; aantal: number }
  | { doe: "bouwploeg" | "agendazetter" | "headhunter" | "talentscout" | "leerwerkplaats" | "gridkaarten" | "missie-tegel" | "missie-haven" | "achterkamer"; speler: string }
  /** `samen`: er lag al een eigen vloot, dus een Safe Haven geeft geen extra hoofdactie. */
  | ({ doe: "aankomst"; samen?: boolean } & Reis)
  | { doe: "hemelbonus"; speler: string; vak: number }
  | ({ doe: "uitwijk" } & Reis)
  | ({ doe: "ontdek"; opties: string[] } & Reis)
  | { doe: "leg-kaart"; speler: string; vak: number; vloot: string | null; kaart: string; verkend: string | null; vliegt?: true }
  | { doe: "boorlaag"; speler: string; lagen: (2 | 3)[] }
  | { doe: "kies-hemel"; speler: string; laag: 2 | 3; kaarten: string[]; wijze: Plaatswijze; schip: Meekomer | null }
  | { doe: "plaats-hemel"; speler: string; laag: 2 | 3; kaart: string; wijze: Plaatswijze; schip: Meekomer | null }
  | { doe: "land"; speler: string; vak: number; schip: Meekomer }
  | { doe: "pompstation" | "mandaat"; speler: string }
  | { doe: "reserveer"; speler: string; korting?: number }
  | { doe: "pompactie"; speler: string; tegel: string }
  | { doe: "wegleggen"; speler: string; gekozen: string[] }
  | { doe: "gratis-fiche"; speler: string; level: number; aantal: number; fiche?: string }
  | { doe: "commando"; vloot: string }
  | { doe: "gratis-techniek"; speler: string; soort: "upgrade" | "engine"; level: number }
  /** De kaart zwerft tot een familie hem neemt. */
  | { doe: "opvang"; kaart: string; wachtend: string[]; prijs: number }
  | { doe: "lading"; kaart: string; wachtend: string[]; geld: number }
  | { doe: "heel-vloot" | "leg-laag" | "munt-verplaatsen" | "bod-hoger" | "vetorecht" | "marker-hoger"; speler: string }
  /** `aantal`: zoveel materialen in plaats van een herstel. */
  | { doe: "herstel-of-materialen"; speler: string; aantal: number }
  | { doe: "snelle-vloot" | "tegel-beschermen" | "kijk-laag"; speler: string }
  | { doe: "laagvolgorde"; speler: string; laag: 2 | 3 }
  /** Noor: elke familie wint hooguit één factie. `alsTweede`: wie bij welke factie de 2e beloning krijgt in plaats van de 1e. */
  | { doe: "een-winst"; wachtend: string[]; alsTweede: { speler: string; factie: string }[] }
  | { doe: "uitbetalen"; alsTweede: { speler: string; factie: string }[] }
  | { doe: "leg-personage"; speler: string; kaart: string }
  /** Gebruik deze tegel meteen, buiten je hoofdactie om. */
  | { doe: "tegelgebruik"; speler: string; tegel: string; zonderP?: true; moet?: true }
  /** Getijdencentrale: `gebruikt` zijn de tegels die al gekozen zijn. */
  | { doe: "andere-tegels"; speler: string; gebruikt: string[] }
  | { doe: "incentive-weg"; speler: string }
  | { doe: "sluisvloot"; speler: string }
  | { doe: "sluisdoel"; speler: string; vloot: string }
  | { doe: "handel"; zet: Handelszet }
  | { doe: "sabotage" | "soldij"; speler: string; kaart: string }
  | { doe: "boete"; speler: string; kaart: string; opties: Boete[] }
  | { doe: "gevechtsronde" | "treffen" | "ronde-einde" | "deep-space" }
  /** `aantal[n]`: de schade aan de vloot als het verdedigingswerk er n opvangt; zonder verdedigingswerk staat er één getal. */
  | { doe: "schade"; kant: "aanvaller" | "verdediger"; aantal: number[] }
  /** De vloot trok zich terug; het verdedigingswerk vecht alleen verder. */
  | { doe: "hervat"; gevecht: Gevecht }
  | { doe: "werk-plaatsen" | "werk-door-wet"; speler: string; vak: number }
  | { doe: "terugtocht"; kant: "aanvaller" | "verdediger"; verplicht: boolean; patstelling?: true }
  | { doe: "naar-dokring"; vloot: string }
  | ({ doe: "doorbraak"; vak: number; over: number } & Reis)
  /** `overal`: ook in een vloot op een Safe Haven. `haven`: ook op een Safe Haven binnen je Reach, met of zonder vloot. */
  | { doe: "schip"; speler: string; waarden?: string; overal?: true; haven?: true }
  | { doe: "vloot-weg" | "terugkeer"; speler: string }
  | { doe: "verkenning"; speler: string; laag: 2 | 3; kaarten: string[]; vp: boolean }
  | { doe: "evacuatie"; kant: "aanvaller" | "verdediger" }
  | { doe: "berging"; speler: string; aantal: number }
  /** Een piratenschip zonder nieuwe kaart; `leeg`: alleen op een vakje zonder hemellichaam. */
  | { doe: "piraat-plek"; speler: string; leeg: boolean };

export type StapVan<D extends Stap["doe"]> = Extract<Stap, { doe: D }>;

export interface Afhandeling<S extends Stap> {
  /** Voert de stap uit, of geeft een vraag terug die eerst beantwoord moet worden. */
  voer(tafel: Tafel, stap: S): Omit<Vraag, "soort"> | void;
  antwoord?(tafel: Tafel, stap: S, keuze: Keuze, speler: string): void;
}

/** Een keuze die een speler moet maken voordat het spel verder kan. */
export interface Vraag {
  soort: Stap["doe"];
  speler: string;
  tekst: string;
  opties: Keuze[];
  /** De factie waarvan je een beloning kiest; dezelfde sleutel betekent bij elke factie iets anders. */
  factie?: string;
  /** Alleen de speler zelf mag de opties zien. */
  geheim?: boolean;
  /** De vraag zelf verraadt wat je hebt: de tafel ziet dat er gewacht wordt, niet op wie of waarvoor (§14). In haar zicht is `speler` dan leeg. */
  anoniem?: true;
  /** Deze vloot mag met zoveel stappen reizen, ook met een `Doorreis` langs tussenstops (§11). */
  reis?: { vloot: string; stappen: number };
  /** Dit is een eigen beurt in de statusfase: je mag eerst ook een Incentive plaatsen (§14). */
  incentive?: true;
}

export interface Uitslag {
  /** Meer dan één bij een volledig gelijke stand (§2). */
  winnaars: string[];
  /** `delen`: onderdelen van het generatieschip; `stappen`: alle vier de sporen samen. Samen beslissen ze een gelijke stand. */
  stand: { speler: string; vp: number; spoorVp: number; delen: number; stappen: number }[];
}

export interface Staat {
  zaad: string;
  toeval: number;
  generatie: number;
  ronde: number;
  fase: "voorbereiding" | "biedfase" | "statusfase" | "einde";
  beurtvolgorde: string[];
  beurt: {
    speler: string;
    hoofdacties: number;
    gridacties: number;
    snelheid: number;
    commando: boolean;
    klaar: Klaar[];
    /** De tegel van je laatste hoofdactie, zolang je daarna niets anders deed. */
    laatsteTegel: string | null;
    /** Er is al een bod gedaan op een Safe Haven: hooguit één per beurt, ook als het is geweigerd (§11). */
    handel?: true;
  } | null;
  vraag: Vraag | null;
  /** Wat de motor hierna doet; de eerste stap is aan de beurt. */
  stappen: Stap[];
  families: Record<string, Familie>;
  /** Het geld in de gemeenschapspot. */
  pot: number;
  /** De materialen in de pot: alleen om tegels te bouwen (§12). */
  potMaterialen: number;
  onderhoudsverlaging: number;
  /** Kelpkoepel: de vaste P kost deze generatie geen onderhoud. */
  populatieGratis: boolean;
  /** De Grote Sluis: extra snelheid voor alle vloten in deze generatie. */
  snelheid: number;
  /** De wetten (§19). Een wet die op de tijdlijn ligt, staat in `tijdlijn`. */
  wetten: {
    /** Gesloten; de bovenste eerst. */
    stapel: string[];
    /** Waar de tafel nu over stemt. */
    stemming: Stemming | null;
    /** `vanaf`: de generatie waarin deze variant is aangenomen. */
    aangenomen: { wet: string; variant: Variant; vanaf: number }[];
    /** Waar de tafel aan het einde van deze ronde opnieuw over stemt. */
    herstemmingen: { wet: string; door: string; extra?: number }[];
    /** Over deze wetten is deze generatie al een herstemming begonnen. */
    herstemd: string[];
  };
  /** Hoeveel Kolonisten de tafel deze generatie kocht. */
  kolonisten: number;
  /** De Grote Zonnevlam: `komt` tot de volgende ronde begint, dan `nu`. */
  zonnevlam: "komt" | "nu" | null;
  /** Eventkaarten en hooguit één wet; `plaatser` is wie de kaart op de tijdlijn bracht. */
  tijdlijn: { kaart: string; plaatser: string | null }[];
  eventdecks: Record<string, string[]>;
  /** lijn[0] is plek 1, lijn[5] is plek 6. */
  lijn: string[];
  ontwikkelstapel: string[];
  aflegstapel: string[];
  uitSpel: string[];
  invloedstapel: string[];
  /** Gespeelde en afgelegde invloedskaarten, open. */
  invloedsafleg: string[];
  missie: { id: string; links: string[]; barometer: number };
  missiestapel: string[];
  /** `koper`: wie de tegel met eigen geld kocht (§9). `nieuw`: gekocht met Bouwploeg, kost deze generatie nog geen onderhoud (Bijlage B). */
  /** `verschoven`: zoveel levels hoger of lager dan op de tegel staat, door Herstructurering. */
  tegels: { id: string; actief: boolean; nieuw?: true; koper?: string; verschoven?: number }[];
  aanbod: string[];
  /** De gebouwde onderdelen van het generatieschip, in de volgorde waarin ze gebouwd zijn (§9). */
  generatieschip: { deel: string; familie: string }[];
  /** Tegels die deze generatie niet kunnen onderlopen. */
  beschermd: string[];
  /** Tegels waarvan de eigen actie deze biedfase gebruikt zijn, en upgrades en enginekaarten die verkocht zijn, met door wie. */
  bezet: Record<string, string[]>;
  /** Wat Renn, Vashti en de Tinkerer blijvend neerlegden (Bijlage C). */
  werkplaatsen: Werkplaats[];
  /** Tegels die door Gerichte Brownout deze biedfase dicht zijn. */
  brownout: string[];
  /** Tol op de Hyperlanes: elke laaggrens kost deze generatie geld, behalve voor `vrij` (§14). */
  tol: { vrij: string | null } | null;
  /** Exclusieve Rechten: alleen deze familie gebruikt deze tegels deze generatie (§14). */
  exclusief: { speler: string; tegels: string[] } | null;
  /** De Markt op het IJs of De Grote Veiling: in deze ronde mogen deze families nog 1 materiaal voor 2 geld kopen. */
  markt: { ronde: number; open: string[] } | null;
  /** Viel zo'n kaart na de laatste beurt van een generatie, dan geldt hij vanaf de volgende (§14). */
  straks: Pick<Staat, "tol" | "exclusief" | "markt">;
  /** Personages die op het bord liggen. */
  opBord: Bordpersonage[];
  /** Hoeveel er van elke upgrade en enginekaart uit de voorraad weg zijn. */
  verkocht: Record<string, number>;
  incentives: Incentive[];
  biedingenOpen: boolean;
  /** Per factie plaats 1 t/m 3 van de laatste factieresolutie. */
  rangorde: Record<string, (string | null)[]>;
  /** Iedereen die op het Technisch Gilde bood, van hoog naar laag (§13). */
  gildevolgorde: string[];
  uitslag: Uitslag | null;
  /** 18 vakjes: 0 t/m 2 de Dokring, 3 t/m 8 laag 2, 9 t/m 17 laag 3; per rij van links naar rechts. */
  grid: Vak[];
  laagdecks: { "2": string[]; "3": string[] };
  /** Hemellichaamkaarten die niet meer meedoen. */
  hemelWeg: string[];
  vloten: Vloot[];
  gevecht: Gevecht | null;
  /** Volgnummer voor nieuwe schepen en vloten. */
  teller: number;
}

export interface Gebeurtenis {
  soort: string;
  tekst: string;
  speler?: string;
  /** Alleen deze speler mag de gebeurtenis zien. */
  alleenVoor?: string;
}

export interface Uitkomst {
  staat: Staat;
  gebeurtenissen: Gebeurtenis[];
  /** Er kwam nieuwe informatie vrij; terugdraaien mag dan niet meer. */
  onthuld: boolean;
}

/** Wat een familie hiervan in voorraad heeft, is altijd geheim: een ander ziet `null` (§3). Haar pionnetjes, Incentives en sporen zijn openbaar. */
export const MIDDELEN = ["geld", "materialen", "invloed", "legitimiteit"] as const;
export type Middel = (typeof MIDDELEN)[number];

/** Een factie van een tegenstander is null zolang de biedingen geheim zijn. */
export type Zicht = Omit<
  Staat,
  "zaad" | "toeval" | "stappen" | "ontwikkelstapel" | "eventdecks" | "missiestapel" | "families" | "laagdecks" | "invloedstapel" | "wetten"
> & {
  wetten: Omit<Staat["wetten"], "stapel"> & { stapel: number };
  invloedstapel: number;
  /** Hoeveel er van elke upgrade, elk technologiefiche en elke enginekaart nog te koop is (§10). */
  voorraad: Record<string, number>;
  ontwikkelstapel: number;
  eventdecks: Record<string, number>;
  missiestapel: number;
  laagdecks: { "2": number; "3": number };
  families: Record<string, Omit<Familie, "biedingen" | "verkenning" | "fiches" | "invloedskaarten" | Middel> & Record<Middel, number | null> & {
    /** Van een ander zie je alleen hoeveel het er zijn. */
    fiches: (string | null)[];
    invloedskaarten: (string | null)[];
    verkenning: (Omit<Verkend, "kaart"> & { kaart: string | null })[];
    /** Een blind bod van een ander: je weet dat het er ligt, niet waar en niet hoeveel (§6). */
    biedingen: { factie: string | null; munt: Munt | null; open?: true }[] }>;
};
