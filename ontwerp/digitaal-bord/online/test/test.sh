#!/usr/bin/env bash
# Test schema.sql in een tijdelijke, lege Postgres 16. Er gaat niets naar Supabase.
set -euo pipefail
hier=$(cd "$(dirname "$0")" && pwd)
bin=${PGBIN:-/usr/lib/postgresql/16/bin}
map=$(mktemp -d)
als=()
if [ "$(id -u)" = 0 ]; then chown postgres "$map"; als=(runuser -u postgres --); fi
opruimen() { "${als[@]}" "$bin/pg_ctl" -D "$map/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$map"; }
trap opruimen EXIT
cd /
"${als[@]}" "$bin/initdb" -D "$map/db" -U postgres -A trust >/dev/null
"${als[@]}" "$bin/pg_ctl" -D "$map/db" -o "-k $map -c listen_addresses=''" -w -l "$map/log" start >/dev/null
sql() { psql -h "$map" -U postgres -v ON_ERROR_STOP=1 -q -f - "$@"; }
sql < "$hier/nagebootst-supabase.sql"
sql < "$hier/../schema.sql"
sql < "$hier/rechten.test.sql" 2>&1 | sed -n 's/.*NOTICE:  //p; /ERROR/p; /FOUT/p' | tee "$map/uit"
[ -n "${NA:-}" ] && "$NA" "$map"
! grep -qE 'ERROR|FOUT' "$map/uit"
echo "$(grep -c '^ok' "$map/uit") controles goed"
