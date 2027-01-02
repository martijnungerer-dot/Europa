import type { Hand, Tafelblad } from "../Deel.tsx";
import { inhoud } from "../spel.ts";
import { techteken } from "../techtekens.ts";
import { fichehand, vraaghand } from "./Kaart.tsx";
import type { Soort } from "./toneel.ts";
import { werfhand } from "./Werf.tsx";

/** Eén ding dat nog op het grid moet komen. */
export interface Klaarstuk {
  sleutel: string;
  vorm: Soort;
  titel: string;
  /** Hoe je het oppakt; null als het nu nergens heen kan. */
  hand: Hand | null;
  /** Het hangt al aan je cursor. */
  weg: boolean;
  /** Het ligt op je familiebord: bij de kolonie pak je het daar. */
  voorraad: boolean;
}

/** Alles wat je kocht of kreeg en wat nog op het grid moet komen: schepen, technologiefiches en verdedigingswerken. */
export function klaarstukken(blad: Tafelblad): Klaarstuk[] {
  const { zicht, spel } = blad;
  const { hand, wacht } = blad.drie!;
  if (spel.bedekt || spel.automaat) return [];
  const uit: Klaarstuk[] = [];
  if (hand?.moet) uit.push({ sleutel: "hand", vorm: hand.vorm, titel: hand.titel, hand, weg: hand.vast, voorraad: false });
  const later = wacht && werfhand(blad, wacht);
  if (later) uit.push({ sleutel: "werf", vorm: later.vorm, titel: later.titel, hand: later, weg: false, voorraad: false });
  const schepen = new Set((zicht.vraag?.opties ?? []).flatMap((o) => (typeof o === "object" && "schip" in o && "vloot" in o ? [o.schip] : [])));
  if (spel.concept === null) for (const id of schepen) {
    const h = vraaghand(blad, id);
    if (h.titel !== hand?.titel) uit.push({ sleutel: `schip:${id}`, vorm: h.vorm, titel: h.titel, hand: h, weg: false, voorraad: false });
  }
  let gepakt = false;
  zicht.families[spel.kijker]!.fiches.forEach((fiche, i) => {
    if (!fiche) return;
    const techniek = inhoud.techniek.get(fiche)!;
    const weg = !gepakt && hand?.vast === true && hand.titel === `fiche ${fiche}`;
    gepakt ||= weg;
    uit.push({ sleutel: `fiche:${i}`, vorm: { soort: "techfiche", teken: techteken(techniek.tekst) ?? "werk" }, titel: techniek.tekst, hand: fichehand(blad, fiche), weg, voorraad: true });
  });
  return uit;
}
