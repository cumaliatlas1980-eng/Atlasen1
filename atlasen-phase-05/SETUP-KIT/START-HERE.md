# ATLASEN — İlk 30 dakika

Bu dosya, kod tabanını ilk kez açan geliştirici/operasyon sorumlusu için başlangıç noktasıdır.

## A. Önce hangi yolu seçeceksin?

| Veritabanı durumu | Doğru dosya |
|---|---|
| Tamamen yeni, boş, yerel PostgreSQL | `database/02-create-fresh-database-baseline.sh` |
| Phase 03'ten gelen mevcut geliştirme veritabanı | `database/04-existing-phase-03-database.md` |
| Supabase / başka yönetilen PostgreSQL | `database/03-supabase-connection.md` ve DBA incelemesi |
| Gerçek üretim veritabanı | `operations/PRODUCTION-READINESS.md`; otomatik baseline çalıştırma |

**Bir dolu veya yönetilen veritabanında temiz kurulum script'ini çalıştırma.** Script bilinçli olarak yalnızca localhost/loopback ve boş `public` şemasını kabul eder.

## B. Gerekenler

- Node.js 24.15 veya üstü
- pnpm 10.x
- Docker Desktop / Docker Engine + Compose v2
- Git ve proje deposuna yazma yetkisi

Windows: PowerShell'i proje kökünde açıp `./SETUP-KIT/scripts/01-local-bootstrap.ps1` çalıştır. Ardından baseline için Git Bash veya WSL aç.

macOS / Linux: proje kökünde `bash SETUP-KIT/scripts/01-local-bootstrap.sh` çalıştır.

## C. Yeni yerel veritabanı

Önce `database/01-DATABASE-START-HERE.md` karar ağacını oku; SQL Editor için yalnızca salt-okunur `database/00-postgres-preflight.sql` dosyasını kullan.

1. Bootstrap script'i `.env` oluşturur; mevcut `.env` dosyasını asla ezmez.
2. PostgreSQL ve Redis yalnızca `127.0.0.1` üzerinde yayınlanır.
3. İlk kurulum lockfile üretirse `pnpm-lock.yaml` dosyasını Git'e ekle.
4. `bash SETUP-KIT/database/02-create-fresh-database-baseline.sh` çalıştır.
5. `pnpm db:status` ve `pnpm db:validate` çıktısını kontrol et.
6. `pnpm dev` ile uygulamaları aç.

## D. İlk kontrol adresleri

- Storefront: `http://localhost:3000`
- Admin shell: `http://localhost:3001` — işlem ekranları ve gerçek yönetici MFA akışı tamamlanmadan operasyon paneli olarak kullanma.
- API liveness: `http://localhost:4000/api/v1/health/live`
- API readiness: `http://localhost:4000/api/v1/health/ready` — veritabanı bağlantısını da denetler.
- API OpenAPI/Swagger: yalnızca development ortamında `http://localhost:4000/api/docs`.

## E. Veri girişi ve entegrasyon dosyaları

- `database/06-product-fit-data-template.sql`: ölçülmüş ve kalite tarafından onaylanmış ürün fit/variant ölçülerini girmek için örnek.
- `operations/PRODUCT-DATA-QA-CHECKLIST.md`: ürün sayfası doğruluk kontrolü.
- `operations/RETURNS-REDUCTION-PLAYBOOK.md`: iade kök nedeni azaltma süreci.
- `operations/RETURN-ANALYTICS.md`: SKU/varyant iade talep analitiği.
- `integrations/PAYMENT-PROVIDERS.md`: iyzico/PayTR bağlantı kabul kapıları.
- `integrations/SHIPPING-PROVIDERS.md`: taşıyıcı, etiket, takip ve iade lojistiği kabul kapıları.
- `ENVIRONMENT-VARIABLES.md`: `.env` değişkenlerinin açıklaması.

## F. Gerçek mağaza açılışı öncesi

Canlı ödeme, kargo, iade etiketi, e-posta/SMS, vergi ve yönetici değişiklikleri için gerçek sağlayıcı hesapları, secret'lar, sandbox/entegrasyon testleri ve operasyon onayı gerekir. Bu repodaki yerel kurulum bu dış hesapları oluşturmaz. `PAYMENT_LIVE_APPROVED` ve indeksleme gibi açma bayrakları bilinçli onay olmadan açılmamalı.

## Production edge and rate-limit gate

Before publishing the API, review [`security/PROXY-AND-RATE-LIMIT.md`](./security/PROXY-AND-RATE-LIMIT.md). The API's proxy hop count defaults to zero and the built-in throttler is process-local; a multi-replica production deployment still needs a shared rate-limit store or verified gateway/WAF enforcement.


Before opening a release, complete [`VERIFICATION-CHECKLIST.md`](./VERIFICATION-CHECKLIST.md). A passing local bootstrap or isolated policy test alone is not production approval.
