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
chmod 755 "$DIR"
run "'$BIN/initdb' -D '$DIR/data' -A trust -U postgres >/dev/null"
run "'$BIN/pg_ctl' -D '$DIR/data' -o '-p $PORT -k $DIR -c listen_addresses=' -l '$DIR/log' -w start >/dev/null"
trap 'run "\"$BIN/pg_ctl\" -D \"$DIR/data\" -m fast stop >/dev/null"; rm -rf "$DIR"' EXIT
PSQL=(psql -h "$DIR" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -t -o /dev/null)
"${PSQL[@]}" -f supabase/tests/local-shim.sql
# Apply exactly the script that goes to the staging SQL Editor (one transaction).
bash supabase/tests/bundle-staging.sh > "$DIR/bundle.sql"
"${PSQL[@]}" -f "$DIR/bundle.sql" 2>&1 | grep -v "skipping$" || true
"${PSQL[@]}" -c "select 1 from public.family_guardians limit 0" >/dev/null
echo "migrations 0001–0006 (as one bundle): ok"
# Re-running every migration must be harmless where it claims to be (0002–0006).
for f in supabase/migrations/000[2-6]*.sql; do "${PSQL[@]}" -f "$f" 2>/dev/null; done
echo "re-run of 0002–0006: ok"
"${PSQL[@]}" -f supabase/tests/after-migrations.sql
OUT=$(psql -h "$DIR" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -t -A -f supabase/tests/isolation.test.sql)
echo "$OUT" | sed 's/^/  /'
LEFT=$(psql -h "$DIR" -p "$PORT" -U postgres -d postgres -q -t -A -c "select (select count(*) from auth.users) + (select count(*) from public.families) + (select count(*) from public.question_feedback_totals)")
echo "  rows left after the test: $LEFT"
if grep -q "ALLE CONTROLES GESLAAGD" <<<"$OUT" && [ "$LEFT" = 0 ]; then echo "ISOLATION TEST PASSED"; else echo "ISOLATION TEST FAILED"; exit 1; fi
