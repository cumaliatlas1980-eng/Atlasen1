#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
fail(){ printf '\n[HATA] %s\n' "$1" >&2; exit 1; }
command -v node >/dev/null 2>&1 || fail "Node.js 24.15+ kurulu değil."
command -v pnpm >/dev/null 2>&1 || fail "pnpm 10+ bulunamadı. Corepack veya pnpm 10 kur."
command -v docker >/dev/null 2>&1 || fail "Docker bulunamadı. Docker Desktop / Docker Engine kur."
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if(a<24 || (a===24 && b<15)) process.exit(1)' || fail "Node.js 24.15 veya üstü gerekli. Mevcut: $(node -v)"
pnpm --version | awk -F. '{ if ($1+0 < 10) exit 1 }' || fail "pnpm 10 veya üstü gerekli."
docker compose version >/dev/null 2>&1 || fail "Docker Compose v2 bulunamadı."
if [[ ! -f .env ]]; then
  cp .env.example .env
  node <<'NODE'
const fs=require('node:fs');
const crypto=require('node:crypto');
const p='.env'; let s=fs.readFileSync(p,'utf8');
const secret=()=>crypto.randomBytes(48).toString('base64url');
s=s.replace(/^POSTGRES_PASSWORD=.*/m,`POSTGRES_PASSWORD=${secret()}`)
 .replace(/^REDIS_PASSWORD=.*/m,`REDIS_PASSWORD=${secret()}`)
 .replace(/^SESSION_SECRET=.*/m,`SESSION_SECRET=${secret()}`);
const pg=s.match(/^POSTGRES_PASSWORD=(.*)$/m)?.[1];
const red=s.match(/^REDIS_PASSWORD=(.*)$/m)?.[1];
s=s.replace(/^DATABASE_URL=.*/m,`DATABASE_URL=postgresql://atlasen:${encodeURIComponent(pg)}@localhost:5432/atlasen?schema=public`)
 .replace(/^REDIS_URL=.*/m,`REDIS_URL=redis://:${encodeURIComponent(red)}@localhost:6379`);
fs.writeFileSync(p,s,{mode:0o600});
NODE
  echo '[OK] Yerel .env üretildi ve dosya izni 600 yapıldı.'
else
  echo '[BİLGİ] Var olan .env korundu; secret değerleri değiştirilmedi.'
fi
chmod 600 .env
if [[ -f pnpm-lock.yaml ]]; then
  pnpm install --frozen-lockfile
else
  echo "[BİLGİ] pnpm-lock.yaml henüz yok; ilk kurulum lockfile oluşturacak. Sonrasında dosyayı Git reposuna ekleyip frozen-lockfile kullan."
  pnpm install
fi
# Ensure compose reads the root .env explicitly.
docker compose --env-file .env up -d postgres redis
pnpm db:generate
pnpm db:validate
printf '\n[OK] Yerel bağımlılık ve servis kurulumu tamamlandı.\n'
printf 'Sonraki adım: bash SETUP-KIT/database/02-create-fresh-database-baseline.sh\n'
printf 'Ardından: pnpm dev\n'
