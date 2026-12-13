#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

if ! command -v node >/dev/null 2>&1 || ! command -v tsc >/dev/null 2>&1; then
  echo "Node.js and the TypeScript compiler (tsc) are required for this isolated policy check." >&2
  exit 2
fi

cd "$ROOT"
tsc --target ES2023 --module commonjs --strict --skipLibCheck \
  --rootDir apps/api/src/modules --outDir "$TMP_DIR" \
  apps/api/src/modules/customers/shipment-tracking.policy.ts \
  apps/api/src/modules/returns/return-selection.policy.ts \
  apps/api/src/modules/returns/return.policy.ts \
  apps/api/src/modules/auth/private-response.ts \
  apps/api/src/modules/auth/proxy-policy.ts \
  apps/api/src/modules/payments/payment-policy.ts \
  apps/api/src/modules/admin-auth/admin-access.policy.ts
ATLASEN_POLICY_BUILD_DIR="$TMP_DIR" node --test \
  apps/api/tests/shipment-tracking-policy.test.cjs \
  apps/api/tests/private-response.test.cjs \
  apps/api/tests/return-selection-policy.test.cjs \
  apps/api/tests/return-policy.test.cjs \
  apps/api/tests/proxy-policy.test.cjs \
  apps/api/tests/payment-policy.test.cjs \
  apps/api/tests/admin-access-policy.test.cjs
