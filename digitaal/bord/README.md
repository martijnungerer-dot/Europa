# Speelbaar bord

Eerste speelbare versie van Europa: het goedgekeurde bord met twee schermen (`ontwerp/digitaal-bord/tweeschermen/`), aangesloten op de regelmotor in [`../motor/`](../motor/README.md). Je speelt met 3 tot 5 families aan één scherm, of online ieder op een eigen apparaat.

## Gebruiken

```
npm ci
npm run dev        # lokaal spelen, ververst bij elke wijziging
npm run build      # maakt dist/index.html: één bestand, werkt ook zonder internet
npm run controle   # typecheck, tests en build
```

Een partij wordt in de browser bewaard. Op het startscherm kun je verder spelen.

## Het bord in 3D (proef)

`npm run build:3d` maakt `dist-3d/drie.html`: hetzelfde spel met dezelfde regelmotor, vensters, vragen en feedback, maar met de tafel in 3D. Alles daarvoor staat in `src/drie/`; `App.tsx` krijgt alleen een andere `weergave` mee. Het gewone bord blijft bestaan tot Martijn kiest.

- **Camera:** vaste stand van 76 graden, door Martijn gekozen. Hij beweegt alleen als je schuift (muiswiel, pijltjes, Page Up en Down, de koperen balk) of als je iets aanklikt dat half buiten beeld ligt. Wie op zijn computer "minder beweging" aanzet, ziet geen beweging.
- **Muis:** zweven tilt een kaart op en toont hem groot, stilstaan op een kader toont alles wat erin ligt. Links klikken zet vast (hooguit drie), rechts klikken haalt weg. Eén klik op een vakje doet de actie, een dubbelklik bevestigt alleen die actie.
- **Kaarten:** de goedgekeurde beelden zonder extra tekst. De vakjes op de kaart zijn de knoppen; waar ze zitten staat in `drie/zones.ts`. Ook de 24 invloedskaarten tonen hun goedgekeurde beeld (`kaartstijl/invloed/`), in je hand, bij een keuze en groot. De factietegels komen uit `kaartstijl/factietegels/`; ernaast liggen de biedmunten, in een vak per familie.
- **Gevecht:** een uitvergroting met het hemellichaam, de hyperlanes, beide vloten, wat er te winnen is en de kaarten die je kunt inzetten (`drie/Gevecht.tsx`). Met Bord bekijken leg je het even weg.
- **Klaarplek:** alles wat je kocht of kreeg en wat nog op het grid moet, ligt op één vaste plek onder de Dokring: schepen, technologiefiches en verdedigingswerken. Wat nu ergens heen kan, licht op. Klik aan wat je wilt neerleggen; rechts klikken legt het terug. Bij de kolonie licht een aankoop rechts in beeld op (`drie/Klaar.tsx`).
- **Beginscherm:** zweef over een familie of tik haar aan en je ziet haar familiebord, met de startbonus en de eenmalige actie uit `data/familieborden.csv`.
- **Familieborden:** de goedgekeurde beelden uit `kaartstijl/borden/` (Martijn, 2-1-2027). Je eigen bord is een brede balk; zweef over een kaart en je leest hem. Het bord van een ander toont geen voorraad en hand. Wat erop ligt, tekent `Familiebord.tsx` op de plekken uit `zones-borden.json`. Het groene fiche bij 1× per spel ligt er zolang het effect nog kan. Het generatieschip en Publieke Werken liggen in dezelfde stijl; wat je nu kunt doen licht op en is zelf de knop. Elk deel van een familiebord (populatie, Incentives, middelen, sporen, de kopjes boven je kaarten) en elke vloot zet je met een klik groot vast, naast tegels en andere kaarten (`src/drie/Huisdeel.tsx`). Het kruisje op de regel onderaan haalt je familiebord helemaal weg; je huisteken links haalt het terug. Elk technologiefiche heeft zijn eigen symbool (`src/techtekens.ts`). Het gewone bord houdt zijn eigen balk en vensters.
- **In je hand:** pionnen, technologiefiches, Incentives en gekochte schepen hangen aan de cursor en gaan naar een groene plek (`Hand` in `Deel.tsx`). Slepen kan ook.
- **Kleuren:** goud = hier kun je nu iets mee, wit = hier werk je mee, groen = hier kun je het voor gebruiken. De rest wordt donkerder.
- **Deep Space** schuift naar het midden, met de kolonie donker aan beide kanten. Klik ernaast om terug te gaan. Een vloot kun je slepen, of aanklikken en dan een groen vakje kiezen.
- **Uitleg bij symbolen:** zweef over een symbool op een kaart, een tegel of het scherm en je ziet wat het betekent. Elk symbool heeft één vaste betekenis, in `symbolen.ts`. Waar ze op de kaartbeelden staan, staat in `kaartstijl/symbolen.json`.
- Over elk onderdeel op tafel ligt een gewone knop (`Vlak`), zodat toetsenbord en feedback blijven werken.

## Terugnemen

Besluit van Martijn (28-12-2026): je mag alle acties terugnemen tot je op Volgende drukt, behalve als je nieuwe informatie hebt gekregen. Wat telt als nieuwe informatie, is een uitwerking van Claude:

- een getrokken of omgedraaide kaart, ook de nieuwe kaart die op de ontwikkelingslijn komt als je koopt of afkoopt;
- een ontdekking op het grid;
- iets wat door loting wordt bepaald;
- een onthuld bod, of een gesloten bod dat je met Signaalonderschepping bekijkt;
- een keuze die een andere familie door jouw actie maakt.

Vanaf dat moment kun je niet verder terug. Wat je daarna doet, kun je wel weer terugnemen. Moet je buiten je eigen beurt kiezen, dan staat je keuze pas vast na Volgende.

## Indeling

De indeling is die van het goedgekeurde bord: plekken en maten komen uit `ontwerp/digitaal-bord/tweeschermen/bron/bord.bron.html`. Verander ze niet zonder Martijn (28-12-2026). Op zijn verzoek is de kolonie hoger dan het scherm: alles staat op dezelfde plek, maar de vakken en letters zijn groter en je schuift het bord omlaag. De bovenbalk, je huisbalk en de strook naar Deep Space blijven staan. Wat er voor het spelen bij kwam:

- links staat een smalle donkere strook met losse tabjes (wens 30-12-2026): van boven naar beneden de missie, de geldende wetten en de familieborden van de tegenstanders, en daaronder Publieke Werken. Wijs een tabje aan en het schuift uitvergroot over het bord; klik erop om er iets te doen. Een klik op de strook zelf, of op `Alles tonen`, laat alles van die kant tegelijk zien. Op een tablet tik je een tabje aan. De missie en de wetten staan er als echte kaart met art (`ontwerp/digitaal-bord/kaartstijl/missies` en `/wetten`); bij een geldende wet licht de gekozen variant op;
- op Deep Space staan de knoppen Beurt beëindigen en Ongedaan maken ook rechtsonder, want daar is geen onderbalk;
- klik je op je vloot, dan kies je in de groene balk welke schepen meevliegen en met `Tussenstop` waar je onderweg schepen achterlaat of oppikt;
- een schildje in een vakje is een verdedigingswerk; klik het vakje aan om er een te plaatsen. Fiches en werken die je bewaart, liggen in de stapel Engine, en van een ander zie je alleen het aantal;
- een doorgestreepte bonus op een hemellichaam is al gekozen; licht het vakje op waar je ligt, dan kun je er met je gridactie nog een bonus kiezen;
- een cijfer bij een vloot is het aantal schepen;
- ligt je vloot met die van een ander op een Safe Haven, klik dan het vakje aan om een ruil voor te stellen; de ander beslist daarna zelf;
- een gouden rand laat zien wat je nu kunt doen, ook op de smalle regel van je dichte familiebord;
- op een onderdeel van een tegel dat deze biedfase al gebruikt is (de actie, de upgrade of de enginekaart), ligt het fiche van de familie die het gebruikte (§9).

De geldende wetten staan als kaart in het uitschuifblad van het tabje Wetten; de wet waarover nog gestemd wordt, ligt paars op de tijdlijn. Klik een wet aan voor de volledige tekst, die uit `data/wetvarianten.csv` komt. De stapel is gesloten en staat niet op het bord.

Je invloedskaarten liggen in je huisbalk, met het middel en de twee effecten. Klik er een aan om hem te gebruiken. Sommige effecten leg je klaar voor je volgende actie; op de kaart staat dan `Ligt klaar`, en met dezelfde knop neem je hem terug. Effecten die buiten je beurt horen, vraagt het bord je zodra ze kunnen. Een gouden rand om een kaart betekent dat een van de effecten nu kan; als middel kan elke kaart altijd.

Wat je bij de facties won, staat bovenaan bij `alles bekijken`. De acties zelf vind je op het onderdeel waar ze over gaan: een tegel, een kaart op de lijn of de pot. De Koeriersdienst en de Vashti Fabriek staan rechts in de kop van de infrastructuur, de Tinkerwerkplaats op de tegel ernaast.

## Logboek bewaren

In het logboek staat `Download alle acties`: een CSV met één rij per actie, voor het logboek in Airtable ([`../logboek/`](../logboek/README.md)). Speel je met een afgedekt scherm, dan verschijnt de knop pas na afloop, want de geheime biedingen staan erin.

## Feedback tijdens een testpartij

Stap 1 van de feedbackmodule (besluit van Martijn, 29-12-2026: alle vier de stappen achter elkaar). Er doet nog geen AI mee.

- `Feedback geven`: tik op een onderdeel of sleep over een stuk van het scherm, en schrijf wat er was. Hoe erg het was, kiest de speler zelf van 1 tot 5 (5 is het ergst).
- `Bewaar dit moment`: één tik en je speelt door. Na de ronde vraagt het bord wat er was.
- Na elke ronde komt elke familie langs in een vragenronde: de bewaarde momenten, en een cijfer van 1 tot 5 (5 is goed) voor hooguit drie dingen die zij die ronde gebruikte. Alles mag je overslaan, en onder `Mijn feedback` zet je de vragenronde uit.
- `Mijn feedback`: alles nalezen, aanpassen, weghalen en downloaden.

Er wordt geen schermafbeelding bewaard. Bij elke melding staat na hoeveel zetten hij kwam, met het scherm, de grootte van het venster en het aangewezen vlak. De partij zit in de download, dus het scherm is precies na te maken. Alleen acties die later zijn teruggenomen, zijn dan weg.

De feedback staat in de browser, apart per partij, en gaat nergens anders heen. In de download staan de geheime biedingen.

Een onderdeel op het bord is aan te wijzen als het `data-onderdeel` heeft. Kaarten, tegels, facties en families houden hun ID uit `data/`, regels heten `RG-*` en wat alleen op het scherm bestaat `SCHERM-*`.

## Eén familie zelf spelen

Op het beginscherm kies je onder "Wie speel je zelf?" één familie. De andere families doen hun zetten dan automatisch, één zet per halve seconde, en het scherm blijft van jou. Wat zij deden, lees je in "Sinds je laatste actie" en in het logboek. De automatische families zijn de vuistregelspelers van de testpartijen (`digitaal/simulatie/`): ze kijken één zet vooruit en zien geen verborgen kaarten of geheime biedingen. Het zijn oefentegenstanders, geen sterke spelers. Verzoek van Martijn (2-1-2027).

## Online spelen

`Online spelen` op het beginscherm werkt op het gewone bord en op het bord in 3D. Je logt in met e-mail en wachtwoord, maakt een partij of doet mee met een code of uitnodigingslink (`#online/CODE`), en wacht in de wachtkamer tot alle plaatsen bezet zijn. Bij het kiezen en in de wachtkamer zie je de art van elk huis; wijs een huis aan en je ziet zijn startbonus en actie (`src/Startbord.tsx`, hetzelfde als op het beginscherm in 3D). Wie de partij maakte, begint. Onder `Account` wijzig je je naam en wachtwoord (minstens 12 tekens, keuze van Claude). Een nieuwe speler maakt zelf een account, maar alleen met de code van een partij waar nog plaats is (keuze van Martijn, 2-1-2027). De database kijkt dat na, niet het scherm. Er gaat geen mail uit: wie zijn wachtwoord kwijt is, vraagt een nieuw.

- De spelregels draaien op de server ([`../server/`](../server/README.md)). Het bord krijgt alleen wat jouw familie mag zien. Waar het bord een volledige stand verwacht, vult `vulAan` het verborgen deel met vaste opvulling; daar valt niets uit af te leiden.
- Terugnemen werkt zoals aan één scherm. Hangt het gevolg van een zet af van iets wat je niet mag weten, dan toont het bord dat gevolg niet.
- Na een zet krijgen de anderen een seintje. Valt dat weg, dan kijkt het bord zelf elke paar seconden.
- Het bord en de server moeten dezelfde `MOTORVERSIE` hebben. Is dat niet zo, dan zegt het bord dat en gaat de partij niet open.
- Feedback blijft in de eigen browser van elke speler.
- Adres en openbare sleutel staan in `src/online/verbinding.ts`. Met `VITE_SUPABASE_URL` en `VITE_SUPABASE_KEY` test je tegen een andere server.

Als pagina op claude.ai werkt online spelen niet, omdat zo'n pagina geen andere servers mag aanroepen. Daarvoor is er de eigen website.

## De website

Het bord staat op GitHub Pages (besluit K1, aangezet na akkoord van Martijn op 2-1-2027): het gewone bord op https://martijnungerer-dot.github.io/Europa/ en het bord in 3D op https://martijnungerer-dot.github.io/Europa/3d/. De website is openbaar; online meedoen kan alleen met een account.

De website vernieuwt niet vanzelf, want zij moet dezelfde `MOTORVERSIE` hebben als de spelserver. Start na het vernieuwen van de spelserver de workflow `Website` (GitHub, Actions, Website, Run workflow). `npm run build:site` maakt dezelfde website lokaal in `dist-site/`.

## Wat nog niet werkt

- Alles wat de motor nog niet kan (zie zijn README). Het bord doet nooit alsof: een effect dat ontbreekt, staat in het logboek.
- Deep Space heeft nog de eerste opmaak, en de hemellichamen hebben daar nog geen beeld (wacht op het stappenplan voor de grid). De beelden die er zijn, staan in `ontwerp/digitaal-bord/kaartstijl/`.
- Online met automatische families spelen, en een indeling voor telefoons. Het bord is bedoeld voor een scherm van minstens 1080 punten breed.

De speler ziet deze lijst op het startscherm en in de Speelhulp (`NOG_NIET` in `src/Begin.tsx`).

De donkere stijl volgt het voorstel in kaartstijl. Die vervangt het gewone bord nog niet (Martijn, 28-12-2026).

## Opbouw

| Bestand | Wat het doet |
|---|---|
| `src/verloop.ts` | Beurten, terugnemen, Volgende, scherm afdekken en bewaren. Zonder scherm te testen. |
| `src/teksten.ts` | Elke zet en elk antwoord in gewone taal |
| `src/spel.ts` | Leest `data/` in en legt iconen en kleuren vast |
| `src/App.tsx` | Het geheel: bovenbalk, twee schermen, nieuws, logboek en uitslag |
| `src/Kolonie.tsx`, `src/Ruimte.tsx` | De twee schermen |
| `src/reis.ts` | De route die je op het grid samenstelt; de motor keurt elke zet |
| `src/Linkerstrook.tsx`, `src/Wetten.tsx` | De linkerstrook met tabjes, uitschuifbladen en het overzicht; de wetten en Publieke Werken |
| `src/Huisbalk.tsx`, `src/Familiebord.tsx` | De onderbalk van je eigen huis; de goedgekeurde familieborden op de 3D-tafel en het beginscherm |
| `src/online/Online.tsx` | Inloggen, partijen, wachtkamer en account |
| `src/online/onlineverloop.ts` | Een partij op de server, voor het bord net zo te gebruiken als `verloop.ts`. Zonder scherm te testen. |
| `src/online/verbinding.ts` | Alles wat met Supabase praat |
| `src/feedback.ts` | Meldingen, cijfers en wat er na een ronde gevraagd wordt. Zonder scherm te testen. |
| `src/Aanwijzen.tsx`, `src/Feedbackvensters.tsx` | Tikken en slepen op het bord, en de vensters voor feedback |
| `src/beelden.ts` | De art en de achtergronden |
| `src/Venster.tsx`, `src/Vraag.tsx` | Wat je met een onderdeel kunt doen, en de vragen van de motor |

Het bord kent zelf geen spelregels. Wat mag, wat iets kost en waarom iets niet kan, komt uit de motor.
