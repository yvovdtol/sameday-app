#!/usr/bin/env bash
# Test all migrations and the family-isolation test against a throwaway local
# PostgreSQL (never a real Supabase project). Needs PostgreSQL 15+ binaries.
# Usage: bash supabase/tests/run-local.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
DIR="$(mktemp -d /var/tmp/sameday-pgtest.XXXXXX)"
PORT="${PG_PORT:-54331}"
AS=""; [ "$(id -u)" = 0 ] && { chown postgres "$DIR"; AS="su postgres -c"; }
run() { if [ -n "$AS" ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
run "'$BIN/initdb' -D '$DIR/data' -A trust -U postgres >/dev/null"
run "'$BIN/pg_ctl' -D '$DIR/data' -o '-p $PORT -k $DIR -c listen_addresses=' -l '$DIR/log' -w start >/dev/null"
trap 'run "\"$BIN/pg_ctl\" -D \"$DIR/data\" -m fast stop >/dev/null"; rm -rf "$DIR"' EXIT
PSQL=(psql -h "$DIR" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -t -o /dev/null)
"${PSQL[@]}" -f supabase/tests/local-shim.sql
for f in supabase/migrations/*.sql; do
  echo "migration: $f"; "${PSQL[@]}" -f "$f" 2>&1 | grep -v "skipping$" || true
done
# Re-running every migration must be harmless where it claims to be (0002–0006).
for f in supabase/migrations/000[2-6]*.sql; do "${PSQL[@]}" -f "$f" 2>/dev/null; done
echo "re-run of 0002–0006: ok"
"${PSQL[@]}" -f supabase/tests/after-migrations.sql
if "${PSQL[@]}" -f supabase/tests/isolation.test.sql > "$DIR/isolation.log" 2>&1; then
  sed -n 's/^psql:[^ ]* NOTICE:  /  /p' "$DIR/isolation.log"
  echo "ISOLATION TEST PASSED"
else
  sed 's/^psql:[^ ]* NOTICE:  /  /' "$DIR/isolation.log"
  echo "ISOLATION TEST FAILED"; exit 1
fi
