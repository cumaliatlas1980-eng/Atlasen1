#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
fail() { printf '\n[HATA] %s\n' "$1" >&2; exit 1; }

[[ -f .env ]] || fail "Önce pnpm setup:local çalıştır ve .env dosyasını oluştur."
command -v pnpm >/dev/null 2>&1 || fail "pnpm 10+ gerekli."

PRISMA_DIR="$ROOT/packages/database/prisma"
MIGRATIONS_DIR="$PRISMA_DIR/migrations"
BASELINE_NAME='0_init'
BASELINE_DIR="$MIGRATIONS_DIR/$BASELINE_NAME"
[[ ! -e "$BASELINE_DIR" ]] || fail "$BASELINE_NAME zaten mevcut. Otomatik yeniden oluşturma yapılmadı."

# This helper is deliberately local-only. It must never create a schema on a remote or production DB.
pnpm --filter @atlasen/database exec node <<'NODE'
const dotenv = require('dotenv');
const { resolve } = require('node:path');
dotenv.config({ path: resolve(process.cwd(), '../../.env') });
const raw = process.env.DATABASE_URL;
if (!raw) throw new Error('DATABASE_URL missing');
const url = new URL(raw);
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
  throw new Error('Fresh baseline is allowed only for a local loopback PostgreSQL host. Managed/remote databases require a separately reviewed baselining procedure.');
}
if (process.env.NODE_ENV === 'production') throw new Error('Refusing to run a fresh baseline with NODE_ENV=production');
const { Client } = require('pg');
(async () => {
  const client = new Client({ connectionString: raw, connectionTimeoutMillis: 5000 });
  await client.connect();
  try {
    const result = await client.query(`
      SELECT
        (SELECT count(*)::int FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
          WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','S')) AS object_count,
        (SELECT count(*)::int FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace
          WHERE n.nspname='public' AND t.typtype IN ('e','d')) AS custom_type_count
    `);
    const row = result.rows[0];
    if (row.object_count !== 0 || row.custom_type_count !== 0) {
      throw new Error(`Public schema is not empty (objects=${row.object_count}, custom_types=${row.custom_type_count}). No baseline was applied.`);
    }
    console.log('[OK] Database host is local and public schema has no tables, views, sequences or custom enum/domain types.');
  } finally {
    await client.end();
  }
})().catch((error) => { console.error(`[HATA] ${error.message}`); process.exitCode = 1; });
NODE

TEMP_SQL="$(mktemp "$PRISMA_DIR/baseline.XXXXXX.sql")"
cleanup() { rm -f "$TEMP_SQL"; }
trap cleanup EXIT

printf '[INFO] Canonical initial schema is being generated from schema.prisma...\n'
pnpm --filter @atlasen/database exec prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > "$TEMP_SQL"
[[ -s "$TEMP_SQL" ]] || fail "Prisma did not generate a baseline SQL file."

# Prisma schema language does not express every PostgreSQL CHECK/partial-index invariant.
# Keep these reviewed constraints inside the canonical first migration.
cat scripts/database/POSTGRESQL_DOMAIN_INVARIANTS.sql >> "$TEMP_SQL"
cat scripts/database/POSTGRESQL_WISHLIST_INVARIANTS.sql >> "$TEMP_SQL"
cat scripts/database/POSTGRESQL_RETURN_ANALYTICS_VIEWS.sql >> "$TEMP_SQL"
sed -n '/CREATE OR REPLACE FUNCTION public.atlasen_enforce_shipment_item_quantity()/,$p' packages/database/prisma/migrations/20261212090000_shipment_item_delivery/migration.sql >> "$TEMP_SQL"

# Existing Phase 03 migrations are incremental fragments that assume a baseline.
# The new 0_init includes the current Prisma schema plus the reviewed custom invariants,
# so those earlier fragments are archived and must not be executed after it.
mkdir -p "$PRISMA_DIR/migrations-archive"
ARCHIVE_DIR="$(mktemp -d "$PRISMA_DIR/migrations-archive/phase03-legacy.XXXXXX")"
if [[ -d "$MIGRATIONS_DIR" ]]; then
  while IFS= read -r -d '' entry; do
    [[ -d "$entry" ]] || fail "Unexpected file in active migrations: $entry. Manual review required."
    mv "$entry" "$ARCHIVE_DIR/"
  done < <(find "$MIGRATIONS_DIR" -mindepth 1 -maxdepth 1 -print0)
fi
mkdir -p "$BASELINE_DIR"
[[ -f "$MIGRATIONS_DIR/migration_lock.toml" ]] || printf 'provider = "postgresql"\n' > "$MIGRATIONS_DIR/migration_lock.toml"
mv "$TEMP_SQL" "$BASELINE_DIR/migration.sql"
trap - EXIT

printf '\n[INFO] One canonical migration is active: %s\n' "$BASELINE_DIR/migration.sql"
printf '[INFO] Historical incremental fragments were retained at: %s\n' "$ARCHIVE_DIR"
printf '[INFO] Applying initial migration to the empty local database...\n'
pnpm db:deploy
pnpm db:generate
pnpm db:validate
pnpm db:status

cat <<'DONE'

[OK] Local database baseline was created and recorded.

NEXT:
  1. pnpm dev
  2. Open http://localhost:3000
  3. Run the focused checks: pnpm verify:syntax

IMPORTANT:
  - This operation is only for a brand-new, empty local database.
  - Never run it against Supabase, staging, production, or an existing customer database.
  - The old migration fragments remain archived for traceability; the new 0_init is the active history.
  - For an existing database, follow SETUP-KIT/database/04-existing-phase-03-database.md.
DONE
