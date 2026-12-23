# Prompts voor de portretten (Google Flow)

**Stand:** 22-12-2026. **Besluit van Martijn:** fotorealistisch, met het portret van Dietz als voorbeeld. **Voorstel van Claude:** de mal en hoe de personen eruitzien; dat laatste staat nergens vast. De prompts zijn nog niet in Flow getest.

Eerst vijf proefportretten, één per spoor. Vormen die samen één reeks, dan volgen de andere 46 volgens dezelfde mal.

## Zo werkt het in Flow

1. Kies **Nano Banana 3** en een staand beeld van **3:4**. Verhouding 5:7 vonden we niet; Claude snijdt links en rechts een smalle strook weg.
2. Voeg `beeldverhaal/bron/portret-dietz.png` toe en maak met prompt 1 een **lichtere Dietz**. Dat beeld wordt het vaste voorbeeld voor alle andere, zodat ze niet te donker worden.
3. Sleep de lichte Dietz in het promptveld, of typ `@` en de naam van het beeld. Plak dan prompt 2, 3, 4 of 5.
4. Download zonder tekst of kader. Noem het bestand naar de kaart, zoals onder elke kop staat, en zet het in de projectchat. Claude plaatst het op de kaart.

Volgens de hulppagina's van Google kosten beelden in Flow geen credits, wel geldt er een daglimiet per model ([beelden maken](https://support.google.com/flow/answer/16729550?hl=en), [modellen](https://support.google.com/flow/answer/16352836?hl=en), gelezen op 22-12-2026).

## Prompt 1: Laboratoriumhoofd Dietz, lichter (Technologie)

Bestand: `OK-laboratoriumhoofd-dietz`

```text
Bewerk deze foto. Houd de persoon, de houding, de kleding, de kolf en de camera-afstand precies gelijk.
Maak de achtergrond duidelijk lichter: helder turquoise water met zonlicht dat van boven door het ijs valt, en een lichte, opgeruimde werkbank. Het gezicht blijft het duidelijkste punt van de foto. De amberkleurige vloeistof blijft de enige warme kleur.
Haal het naamplaatje, de badge en alle letters weg; daar is alleen stof van de jas te zien.
Voeg niets anders toe: geen kader, iconen of tekst.
```

## Prompt 2: Handelsmagnaat Kesh (Geld)

Bestand: `OK-handelsmagnaat-kesh`

```text
Een portretfoto die bij het toegevoegde voorbeeld hoort. Neem uit het voorbeeld alleen de camera-afstand, de scherpte, de echte huid en het zachte licht over; niet de persoon, de kleding of de plek.

Persoon: een rijke handelaar van rond de vijftig, zelfverzekerd en vriendelijk, in een goed gesneden donkere jas met een klein gouden sieraad. Houdt een munt omhoog tussen duim en wijsvinger.
Plek: een licht handelskantoor onder een glazen koepel op de zeebodem, met buiten helder blauwgroen water.
Kleur: warm zandgeel licht binnen; de gouden munt is de enige felle kleur.

Camera: full-frame camera, 85 mm-lens, diafragma f/2, fijne filmkorrel. De ogen zijn scherp, de achtergrond is zacht. Echte huid met kleine oneffenheden, kleding met kreukels en slijtage.
Licht: helder en zacht daglicht. De achtergrond is licht, het gezicht is het duidelijkste punt van de foto.
Kader: staand, van hoofd tot heup, persoon in het midden. Het gezicht op ruim een derde van boven, ruimte boven het hoofd, de handen boven het midden. Links en rechts niets belangrijks aan de rand. Het onderste derde deel is rustig, zonder voorwerpen.
Alleen de foto: geen kaart, kader, iconen, letters, cijfers, logo's of naamplaatjes. Geen bestaande persoon.
```

## Prompt 3: Kapitein Voss (Deep Space)

Bestand: `OK-kapitein-voss`

```text
Een portretfoto die bij het toegevoegde voorbeeld hoort. Neem uit het voorbeeld alleen de camera-afstand, de scherpte, de echte huid en het zachte licht over; niet de persoon, de kleding of de plek.

Persoon: een ruimtekapitein van rond de veertig met een verweerd gezicht, in een versleten vliegersjack. Eén hand rust op een stuurhendel op borsthoogte.
Plek: de goed verlichte brug van een ruimteschip, met achter het raam een lichte, ijzige maan die het beeld helder maakt.
Kleur: zacht indigoblauw; een klein oranje lampje is de enige warme kleur.

Camera: full-frame camera, 85 mm-lens, diafragma f/2, fijne filmkorrel. De ogen zijn scherp, de achtergrond is zacht. Echte huid met kleine oneffenheden, kleding met kreukels en slijtage.
Licht: helder en zacht daglicht. De achtergrond is licht, het gezicht is het duidelijkste punt van de foto.
Kader: staand, van hoofd tot heup, persoon in het midden. Het gezicht op ruim een derde van boven, ruimte boven het hoofd, de handen boven het midden. Links en rechts niets belangrijks aan de rand. Het onderste derde deel is rustig, zonder voorwerpen.
Alleen de foto: geen kaart, kader, iconen, letters, cijfers, logo's of naamplaatjes. Geen bestaande persoon.
```

## Prompt 4: Propagandist Ilva (Invloed)

Bestand: `OK-propagandist-ilva`

```text
Een portretfoto die bij het toegevoegde voorbeeld hoort. Neem uit het voorbeeld alleen de camera-afstand, de scherpte, de echte huid en het zachte licht over; niet de persoon, de kleding of de plek.

Persoon: een spreker van rond de vijfendertig met een doordringende blik, in een strakke wijnrode jas met hoge kraag. Houdt een kleine microfoon vast op borsthoogte.
Plek: een lichte raadszaal met witte bogen en hoge ramen, met vaag een luisterende menigte.
Kleur: gebroken wit en grijs; de wijnrode jas is de enige felle kleur.

Camera: full-frame camera, 85 mm-lens, diafragma f/2, fijne filmkorrel. De ogen zijn scherp, de achtergrond is zacht. Echte huid met kleine oneffenheden, kleding met kreukels en slijtage.
Licht: helder en zacht daglicht. De achtergrond is licht, het gezicht is het duidelijkste punt van de foto.
Kader: staand, van hoofd tot heup, persoon in het midden. Het gezicht op ruim een derde van boven, ruimte boven het hoofd, de handen boven het midden. Links en rechts niets belangrijks aan de rand. Het onderste derde deel is rustig, zonder voorwerpen.
Alleen de foto: geen kaart, kader, iconen, letters, cijfers, logo's of naamplaatjes. Geen bestaande persoon.
```

## Prompt 5: Gouverneur van de Instroom (Populatie)

Bestand: `OK-gouverneur-van-de-instroom`

```text
Een portretfoto die bij het toegevoegde voorbeeld hoort. Neem uit het voorbeeld alleen de camera-afstand, de scherpte, de echte huid en het zachte licht over; niet de persoon, de kleding of de plek.

Persoon: een bestuurder van rond de zestig met een kalm, vermoeid gezicht, in een eenvoudige groene jas. Houdt een doorzichtige tablet zonder tekst vast op borsthoogte.
Plek: een lichte aankomsthal onder een koepel vol planten, met op de achtergrond vaag gezinnen met bagage.
Kleur: fris groen en wit; een warm lampje boven de poort is de enige warme kleur.

Camera: full-frame camera, 85 mm-lens, diafragma f/2, fijne filmkorrel. De ogen zijn scherp, de achtergrond is zacht. Echte huid met kleine oneffenheden, kleding met kreukels en slijtage.
Licht: helder en zacht daglicht. De achtergrond is licht, het gezicht is het duidelijkste punt van de foto.
Kader: staand, van hoofd tot heup, persoon in het midden. Het gezicht op ruim een derde van boven, ruimte boven het hoofd, de handen boven het midden. Links en rechts niets belangrijks aan de rand. Het onderste derde deel is rustig, zonder voorwerpen.
Alleen de foto: geen kaart, kader, iconen, letters, cijfers, logo's of naamplaatjes. Geen bestaande persoon.
```

## De vaste mal

Alleen de regels Persoon, Plek en Kleur wisselen per kaart. De rest blijft woordelijk gelijk, want daardoor horen de portretten bij elkaar.

```text
Een portretfoto die bij het toegevoegde voorbeeld hoort. Neem uit het voorbeeld alleen de camera-afstand, de scherpte, de echte huid en het zachte licht over; niet de persoon, de kleding of de plek.

Persoon: [leeftijd, uitstraling, kleding en één voorwerp in de hand]
Plek: [lichte plek die bij het spoor past]
Kleur: [rustige basiskleur van het spoor, plus één felle kleur]

Camera: full-frame camera, 85 mm-lens, diafragma f/2, fijne filmkorrel. De ogen zijn scherp, de achtergrond is zacht. Echte huid met kleine oneffenheden, kleding met kreukels en slijtage.
Licht: helder en zacht daglicht. De achtergrond is licht, het gezicht is het duidelijkste punt van de foto.
Kader: staand, van hoofd tot heup, persoon in het midden. Het gezicht op ruim een derde van boven, ruimte boven het hoofd, de handen boven het midden. Links en rechts niets belangrijks aan de rand. Het onderste derde deel is rustig, zonder voorwerpen.
Alleen de foto: geen kaart, kader, iconen, letters, cijfers, logo's of naamplaatjes. Geen bestaande persoon.
```

De camera-instellingen komen uit Martijns eerdere kaart van de Ambassadeur van Ganymedes: wel een camera en lens noemen, niet de woorden "photorealistic" of "8k", want die gaven een te glad beeld.

## Met foto's van echte mensen

**Plan van Martijn (23-12-2026):** hij fotografeert familie, vrienden en mensen die graag in het spel willen, en maakt daar met AI de portretten van. **Voorstel van Claude:** de werkwijze hieronder, nog niet getest.

**Begin met één persoon.** Blijft die herkenbaar en past het beeld bij Dietz, dan volgt de rest.

**De foto maken**

- Staand, van hoofd tot heup, met ruimte boven het hoofd.
- Zacht daglicht van opzij, bijvoorbeeld bij een raam. Geen flits en geen filter.
- Een effen achtergrond, zonder andere mensen in beeld.
- Steeds dezelfde afstand. Met een telefoon liefst 2× zoom, want dichtbij met de gewone lens vervormt een gezicht.
- Drie foto's per persoon: recht vooruit, iets naar links en iets naar rechts gedraaid.
- Laat de persoon alvast iets vasthouden op borsthoogte, zoals op de kaart.

**Toestemming**

- Vraag iedereen vooraf schriftelijk akkoord, ook per app. Noem daarin dat de foto naar een AI-dienst gaat, dat het beeld met AI wordt aangepast, op welke kaart het komt en dat het spel misschien gepubliceerd of verkocht wordt.
- Laat iedereen het eindbeeld en de rol zien voordat het op de kaart komt. Niet iedereen wil een piraat of propagandist zijn.
- Alleen volwassenen. Kinderen op de Pioniersfamilie verzint de AI zelf.
- Zet de losse foto's niet in de repo, alleen het goedgekeurde kaartbeeld.

**De prompt**

Voeg twee beelden toe: eerst de foto van de persoon, daarna de lichte Dietz. Gebruik de vaste mal met twee wijzigingen, want die vraagt nu juist om een verzonnen persoon.

Vervang de eerste alinea door:

```text
Beeld 1 is de persoon. Houd het gezicht, de leeftijd, de lichaamsbouw en het haar precies zoals op beeld 1, zodat de persoon herkenbaar blijft. Maak het gezicht niet gladder, jonger of mooier.
Beeld 2 is het voorbeeld voor de fotostijl. Neem daaruit alleen de camera-afstand, de scherpte en het zachte licht over; niet de persoon, de kleding of de plek.
```

Beschrijf bij `Persoon` alleen kleding, houding en voorwerp, geen leeftijd of uiterlijk. Haal in de laatste regel `Geen bestaande persoon.` weg.

## Waar we op letten bij de proef

- Is het licht even helder op alle vijf?
- Is het gezicht overal even groot?
- Blijft het onderste deel rustig genoeg voor de tekst?
- Staan er nergens letters in beeld?
