$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
Set-Location $Root

function Stop-Setup([string]$Message) {
  Write-Host "`n[HATA] $Message" -ForegroundColor Red
  exit 1
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Stop-Setup 'Node.js 24.15+ kurulu değil.' }
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) { Stop-Setup 'pnpm 10+ bulunamadı.' }
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Stop-Setup 'Docker bulunamadı. Docker Desktop kur ve çalıştır.' }

$NodeVersion = [version](node -p "process.versions.node")
if ($NodeVersion -lt [version]'24.15.0') { Stop-Setup "Node.js 24.15 veya üstü gerekli. Mevcut: $NodeVersion" }
$PnpmMajor = [int]((pnpm --version).Split('.')[0])
if ($PnpmMajor -lt 10) { Stop-Setup 'pnpm 10 veya üstü gerekli.' }
docker compose version *> $null
if ($LASTEXITCODE -ne 0) { Stop-Setup 'Docker Compose v2 bulunamadı veya Docker Desktop çalışmıyor.' }

function New-UrlSafeSecret {
  $Bytes = [byte[]]::new(48)
  $Generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $Generator.GetBytes($Bytes) } finally { $Generator.Dispose() }
  return [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

function Set-EnvValue([string]$Text, [string]$Key, [string]$Value) {
  $Pattern = "(?m)^$([regex]::Escape($Key))=.*$"
  $Replacement = "$Key=$Value"
  if ([regex]::IsMatch($Text, $Pattern)) { return [regex]::Replace($Text, $Pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $Replacement }) }
  return "$Text`r`n$Replacement"
}

if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
  $Content = Get-Content '.env' -Raw
  $PostgresPassword = New-UrlSafeSecret
  $RedisPassword = New-UrlSafeSecret
  $SessionSecret = New-UrlSafeSecret
  $Content = Set-EnvValue $Content 'POSTGRES_PASSWORD' $PostgresPassword
  $Content = Set-EnvValue $Content 'REDIS_PASSWORD' $RedisPassword
  $Content = Set-EnvValue $Content 'SESSION_SECRET' $SessionSecret
  $Content = Set-EnvValue $Content 'DATABASE_URL' "postgresql://atlasen:$([uri]::EscapeDataString($PostgresPassword))@localhost:5432/atlasen?schema=public"
  $Content = Set-EnvValue $Content 'REDIS_URL' "redis://:$([uri]::EscapeDataString($RedisPassword))@localhost:6379"
  Set-Content -Path '.env' -Value $Content -NoNewline -Encoding utf8
  Write-Host '[OK] Yerel .env dosyası kriptografik rastgele secret değerleriyle oluşturuldu.' -ForegroundColor Green
} else {
  Write-Host '[BİLGİ] Var olan .env korundu; secret değerleri değiştirilmedi.' -ForegroundColor Yellow
}

if (Test-Path 'pnpm-lock.yaml') {
  pnpm install --frozen-lockfile
  if ($LASTEXITCODE -ne 0) { Stop-Setup 'Frozen dependency install başarısız.' }
} else {
  Write-Host '[BİLGİ] pnpm-lock.yaml bulunamadı; ilk kurulum lockfile oluşturacak. Dosyayı Git reposuna ekle.' -ForegroundColor Yellow
  pnpm install
  if ($LASTEXITCODE -ne 0) { Stop-Setup 'Dependency install başarısız.' }
}

docker compose --env-file .env up -d postgres redis
if ($LASTEXITCODE -ne 0) { Stop-Setup 'PostgreSQL/Redis servisleri başlatılamadı.' }
pnpm db:generate
if ($LASTEXITCODE -ne 0) { Stop-Setup 'Prisma Client üretilemedi.' }
pnpm db:validate
if ($LASTEXITCODE -ne 0) { Stop-Setup 'Prisma şema doğrulaması başarısız.' }

Write-Host "`n[OK] Yerel servisler ve bağımlılıklar hazır." -ForegroundColor Green
Write-Host 'Sonraki adım: Git Bash/WSL içinde bash SETUP-KIT/database/02-create-fresh-database-baseline.sh'
Write-Host 'Ardından: pnpm dev'
