import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { createHmac, generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { chmodSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

/**
 * Een nagebouwd Supabase op je eigen computer: Postgres met schema.sql, een klein stukje van de REST-laag
 * en de echte Edge Function in Deno. Zo wordt alles getest behalve Supabase zelf.
 */
const bin = process.env.PGBIN ?? "/usr/lib/postgresql/16/bin";
const pad = (naam: string) => fileURLToPath(new URL(naam, import.meta.url));
const online = "../../../ontwerp/digitaal-bord/online/";
const GEHEIM = `sb_secret_${createHmac("sha256", "test").digest("hex").slice(0, 24)}`;
const OPENBAAR = "sb_publishable_test";

export interface Omgeving {
  beheer: pg.Client;
  /** Een nieuw account; geeft het ID en een geldig inlogbewijs. */
  account(naam: string): Promise<{ id: string; bewijs: string }>;
  /** Voert SQL uit met de rechten van deze speler. */
  als<T extends pg.QueryResultRow>(id: string, sql: string, waarden?: unknown[]): Promise<T[]>;
  stuur(bewijs: string | null, verzoek: unknown): Promise<{ status: number; antwoord: { stand?: number; fout?: string } }>;
  sluit(): Promise<void>;
}

export async function begin(): Promise<Omgeving> {
  const map = mkdtempSync(join(tmpdir(), "europa-"));
  const root = process.getuid?.() === 0;
  if (root) execFileSync("chown", ["postgres", map]);
  chmodSync(map, 0o755);
  const pgdoe = (programma: string, ...rest: string[]) =>
    root ? execFileSync("runuser", ["-u", "postgres", "--", `${bin}/${programma}`, ...rest], { cwd: "/", stdio: "ignore" })
      : execFileSync(`${bin}/${programma}`, rest, { cwd: "/", stdio: "ignore" });
  pgdoe("initdb", "-D", `${map}/db`, "-U", "postgres", "-A", "trust");
  pgdoe("pg_ctl", "-D", `${map}/db`, "-o", `-k ${map} -c listen_addresses=''`, "-w", "-l", `${map}/log`, "start");
  const beheer = new pg.Client({ host: map, user: "postgres" });
  const server = new pg.Client({ host: map, user: "postgres" });
  await beheer.connect();
  await server.connect();
  for (const naam of ["test/nagebootst-supabase.sql", "schema.sql"]) await beheer.query(readFileSync(pad(online + naam), "utf8"));
  await server.query("set role service_role");

  // De REST-laag: alleen het aanroepen van functies, met de geheime sleutel.
  let rij: Promise<unknown> = Promise.resolve();
  const rest: Server = createServer(async (req, res) => {
    let ruw = "";
    for await (const deel of req) ruw += deel;
    const functie = /^\/rest\/v1\/rpc\/(server_[a-z]+)$/.exec(req.url ?? "")?.[1];
    if (!functie || req.headers.apikey !== GEHEIM) return void res.writeHead(401).end("{}");
    const waarden = Object.entries(JSON.parse(ruw) as Record<string, unknown>);
    const sql = `select public.${functie}(${waarden.map(([naam], i) => `${naam} => $${i + 1}`).join(", ")}) as uit`;
    const vraag = rij.then(() => server.query(sql, waarden.map(([, w]) => (typeof w === "object" && w !== null ? JSON.stringify(w) : w))));
    rij = vraag.catch(() => null);
    try {
      const uit = await vraag;
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(uit.rows[0].uit));
    } catch (fout) {
      const { message, code } = fout as { message: string; code: string };
      res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ message, code, details: null, hint: null }));
    }
  });
  await new Promise<void>((klaar) => rest.listen(0, "127.0.0.1", klaar));
  const url = `http://127.0.0.1:${(rest.address() as AddressInfo).port}`;

  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwks = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "test", alg: "ES256", use: "sig" }] };
  const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");
  const bewijsVoor = (sub: string) => {
    const nu = Math.floor(Date.now() / 1000);
    const romp = `${b64({ alg: "ES256", typ: "JWT", kid: "test" })}.${b64({ sub, role: "authenticated", aud: "authenticated", iss: `${url}/auth/v1`, iat: nu, exp: nu + 3600 })}`;
    return `${romp}.${sign("sha256", Buffer.from(romp), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
  };

  const poort = 20000 + Math.floor(Math.random() * 20000);
  const deno: ChildProcess = spawn(pad("../node_modules/.bin/deno"), ["serve", "-A", "--no-lock", "--host", "127.0.0.1", "--port", String(poort), pad("../src/index.ts")], {
    env: { ...process.env, NO_PROXY: "127.0.0.1", no_proxy: "127.0.0.1", SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: OPENBAAR }), SUPABASE_SECRET_KEYS: JSON.stringify({ default: GEHEIM }), SUPABASE_JWKS: JSON.stringify(jwks) },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const adres = `http://127.0.0.1:${poort}`;
  const sluit = async () => {
    deno.kill("SIGKILL");
    rest.closeAllConnections();
    rest.close();
    await Promise.all([beheer.end(), server.end()]);
    pgdoe("pg_ctl", "-D", `${map}/db`, "-m", "immediate", "stop");
    rmSync(map, { recursive: true, force: true });
  };
  const uiterlijk = Date.now() + 60_000;
  while (!(await fetch(adres).then(() => true, () => false))) {
    if (Date.now() > uiterlijk || deno.exitCode !== null) {
      await sluit();
      throw new Error("De spelserver start niet");
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  return {
    beheer,
    async account(naam) {
      const id = randomUUID();
      await beheer.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [id, naam, { naam }]);
      return { id, bewijs: bewijsVoor(id) };
    },
    async als(id, sql, waarden = []) {
      await beheer.query("begin");
      try {
        await beheer.query("select set_config('request.jwt.claim.sub', $1, true)", [id]);
        await beheer.query("set local role authenticated");
        const { rows } = await beheer.query(sql, waarden);
        await beheer.query("commit");
        return rows;
      } catch (fout) {
        await beheer.query("rollback");
        throw fout;
      }
    },
    async stuur(bewijs, verzoek) {
      const kop: Record<string, string> = { "content-type": "application/json", apikey: OPENBAAR };
      if (bewijs) kop.authorization = `Bearer ${bewijs}`;
      const uit = await fetch(adres, { method: "POST", headers: kop, body: JSON.stringify(verzoek) });
      return { status: uit.status, antwoord: (await uit.json()) as { stand?: number; fout?: string } };
    },
    sluit,
  };
}
