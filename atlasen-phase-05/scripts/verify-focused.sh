#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js >=24.15.0 is required. Install the version recorded in .nvmrc." >&2
  exit 2
fi
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); if (major < 24 || (major === 24 && minor < 15)) { console.error(`Found Node.js ${process.versions.node}; this workspace requires >=24.15.0.`); process.exit(2); }'

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm >=10 is required. Run: corepack enable && corepack prepare pnpm@10.24.0 --activate" >&2
  exit 2
fi
pnpm --version | awk -F. '{ if ($1 + 0 < 10) { print "pnpm >=10 is required." > "/dev/stderr"; exit 2 } }'

pnpm --filter @atlasen/domain test
pnpm --filter @atlasen/storefront test:unit
pnpm --filter @atlasen/api test
