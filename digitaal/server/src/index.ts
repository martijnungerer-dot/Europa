// De ingang voor Supabase (Edge Function). Alles wat met de regels te maken heeft, staat in spelserver.ts.
import { withSupabase } from "npm:@supabase/server@1.10.0";
import { BESTANDEN, laadInhoud, Motor } from "../../motor/src/index.ts";
import { type Database, leesVerzoek, verwerk, Weigering } from "./spelserver.ts";

// data/ staat naast deze code: op schijf bij het testen, op GitHub bij Supabase.
const data = new URL("../../../data/", import.meta.url);
async function lees(naam: string): Promise<[string, string]> {
  const antwoord = await fetch(new URL(naam, data));
  if (!antwoord.ok) throw new Error(`${naam} kan niet worden gelezen (${antwoord.status})`);
  return [naam, await antwoord.text()];
}
let motor: Promise<Motor> | null = null;
function haalMotor(): Promise<Motor> {
  motor ??= Promise.all(BESTANDEN.map(lees)).then((b) => new Motor(laadInhoud(Object.fromEntries(b) as Parameters<typeof laadInhoud>[0])));
  // Mislukt het laden, dan probeert het volgende verzoek het opnieuw.
  motor.catch(() => (motor = null));
  return motor;
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    const database: Database = async (functie, waarden) => {
      const { data, error } = await ctx.supabaseAdmin.rpc(functie, waarden);
      if (error?.code === "40001") throw new Weigering(error.message, 409);
      if (error?.code === "P0001") throw new Weigering(error.message);
      if (error) throw new Error(`${functie}: ${error.message}`);
      return data;
    };
    try {
      if (req.method !== "POST") throw new Weigering("Alleen POST", 405);
      const verzoek = leesVerzoek(await req.json().catch(() => null));
      return Response.json(await verwerk(await haalMotor(), database, ctx.userClaims!.id, verzoek));
    } catch (fout) {
      if (fout instanceof Weigering) return Response.json({ fout: fout.message }, { status: fout.status });
      console.error(fout);
      return Response.json({ fout: "Er ging iets mis op de server" }, { status: 500 });
    }
  }),
};
