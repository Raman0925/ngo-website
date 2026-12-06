#!/usr/bin/env bash
# Runs the database tests against a throwaway local Postgres 16.
#
#   bash supabase/tests/run.sh
#
# 1. Creates a temporary cluster (deleted afterwards; listens on a Unix socket only).
# 2. Loads supabase-stub.sql (roles, auth.users, auth.uid()).
# 3. Applies every migration in supabase/migrations, in order.
# 4. Loads helpers.sql and fixtures.sql, then runs every *.test.sql file.
#
# Exits non-zero if anything fails. Set PG_BIN to use other Postgres binaries.
set -euo pipefail

PG_BIN="${PG_BIN:-/usr/lib/postgresql/16/bin}"
TESTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATIONS_DIR="$(cd "$TESTS_DIR/../migrations" && pwd)"

if [[ ! -x "$PG_BIN/initdb" ]]; then
  echo "Postgres binaries not found in $PG_BIN (install postgresql-16 or set PG_BIN)." >&2
  exit 1
fi

# Postgres refuses to run as root, so use the `postgres` OS user (created if missing).
run_as_db_owner() {
  if [[ "$(id -u)" == "0" ]]; then
    runuser -u postgres -- "$@"
  else
    "$@"
  fi
}
if [[ "$(id -u)" == "0" ]] && ! id postgres > /dev/null 2>&1; then
  useradd --system --no-create-home postgres
fi

WORK_DIR="$(mktemp -d)"
[[ "$(id -u)" == "0" ]] && chown postgres "$WORK_DIR"

cleanup() {
  run_as_db_owner "$PG_BIN/pg_ctl" -D "$WORK_DIR/data" -m immediate stop > /dev/null 2>&1 || true
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

echo "Starting a temporary Postgres..."
run_as_db_owner "$PG_BIN/initdb" -D "$WORK_DIR/data" -U supabase_admin --auth=trust \
  --encoding=UTF8 --locale=C > /dev/null
run_as_db_owner "$PG_BIN/pg_ctl" -D "$WORK_DIR/data" -l "$WORK_DIR/postgres.log" -w \
  -o "-k $WORK_DIR -c listen_addresses=''" start > /dev/null

# psql against the temporary cluster. First argument is the database user.
db() {
  local user="$1"
  shift
  "$PG_BIN/psql" -X -q -h "$WORK_DIR" -U "$user" -d postgres \
    -v ON_ERROR_STOP=1 -v VERBOSITY=terse "$@"
}

echo "Loading the Supabase stub and migrations..."
db supabase_admin -f "$TESTS_DIR/supabase-stub.sql"
for migration in "$MIGRATIONS_DIR"/*.sql; do
  echo "  $(basename "$migration")"
  db postgres -f "$migration"
done
db postgres -f "$TESTS_DIR/helpers.sql"
db postgres -f "$TESTS_DIR/fixtures.sql"

passed=0
failed_files=()
for test_file in "$TESTS_DIR"/*.test.sql; do
  echo
  echo "# $(basename "$test_file")"
  # -t -A prints each check's 'ok - ...' line on its own.
  if output="$(db postgres -t -A -f "$test_file" 2>&1)"; then
    status=0
  else
    status=$?
  fi
  [[ -n "$output" ]] && echo "$output"
  passed=$((passed + $(grep -c '^ok - ' <<< "$output" || true)))
  if [[ $status -ne 0 ]]; then
    failed_files+=("$(basename "$test_file")")
  fi
done

echo
if [[ ${#failed_files[@]} -gt 0 ]]; then
  echo "FAILED: ${failed_files[*]} (a failing check stops the rest of its file; $passed checks passed)"
  exit 1
fi
echo "All $passed checks passed."
