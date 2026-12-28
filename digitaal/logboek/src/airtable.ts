import type { Logboek } from "./logregels.ts";

/** Alleen op een server gebruiken: de sleutel geeft schrijfrecht op Airtable en hoort nooit in het bord of in de repo. */
export interface Verbinding {
  sleutel: string;
  base: string;
}

/** Wat er van buiten nodig is; de tests geven hier een namaakversie. */
export interface Omgeving {
  fetch: typeof fetch;
  wacht(ms: number): Promise<void>;
}
const ECHT: Omgeving = { fetch: (...a) => fetch(...a), wacht: (ms) => new Promise((klaar) => setTimeout(klaar, ms)) };

/** Airtable neemt 10 rijen per verzoek en 5 verzoeken per seconde aan; na een 429 moet je 30 seconden wachten. */
const PER_KEER = 10;
const PAUZE = 250;
const NA_LIMIET = 30_000;
const POGINGEN = 3;

/**
 * Schrijft een partij naar de tabellen Partijen en Acties. Nog een keer versturen werkt dezelfde rijen bij, dus na een
 * fout halverwege kan het gewoon opnieuw. Eigen kolommen, zoals Opmerking, blijven ongemoeid.
 */
export async function stuurNaarAirtable({ partij, acties }: Logboek, verbinding: Verbinding, omgeving: Omgeving = ECHT): Promise<void> {
  const [id] = await zet("Partijen", "Partij", [partij], verbinding, omgeving);
  for (let i = 0; i < acties.length; i += PER_KEER) {
    await omgeving.wacht(PAUZE);
    // De koppeling gaat op het ID van de partij, zodat Airtable er niet zelf een tweede partij bij maakt.
    await zet("Acties", "Sleutel", acties.slice(i, i + PER_KEER).map((rij) => ({ ...rij, Partij: [id!] })), verbinding, omgeving);
  }
}

async function zet(tabel: string, sleutelveld: string, rijen: object[], { sleutel, base }: Verbinding, { fetch, wacht }: Omgeving): Promise<string[]> {
  for (let poging = 1; ; poging++) {
    const antwoord = await fetch(`https://api.airtable.com/v0/${base}/${tabel}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${sleutel}`, "Content-Type": "application/json" },
      body: JSON.stringify({ performUpsert: { fieldsToMergeOn: [sleutelveld] }, typecast: true, records: rijen.map((fields) => ({ fields })) }),
    });
    if (antwoord.ok) return ((await antwoord.json()) as { records: { id: string }[] }).records.map((r) => r.id);
    if (antwoord.status !== 429 || poging === POGINGEN) throw new Error(`Airtable weigert ${tabel} (${antwoord.status}): ${await antwoord.text()}`);
    await wacht(NA_LIMIET);
  }
}
