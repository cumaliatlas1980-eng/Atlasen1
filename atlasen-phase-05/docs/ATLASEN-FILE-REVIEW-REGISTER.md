# ATLASEN dosya denetim kayıt defteri

- Güncelleme: 2026-12-14
- Çalışma dalı: `feature/atlasen-ultimate-foundation`
- Git tree SHA: `87117554bc04e2e83fdfe39752597f79de0c9546a2a2ed1bd43bc86016e44e93`
- Git ağacındaki toplam dosya: **330**
- Otomatik audit envanterine alınan metin dosyası: **327** (arşiv/ikili dosyalar ve tarama kapsamı dışında kalan dosyalar hariç).
- Bu kayıt dosyası bir denetim envanteridir. `İncelenmedi` durumundaki hiçbir dosya incelenmiş kabul edilmez.
- Otomatik tarama insan incelemesi, bağımlılık denetimi, tarayıcı testleri veya penetrasyon testinin yerine geçmez.
- Hassas anahtarlar ve bağlantı sırları bu kayıtta tutulmaz.

## Dosya türleri

| Tür | Sayı |
|---|---:|
| `ts` | 125 |
| `md` | 63 |
| `tsx` | 42 |
| `cjs` | 33 |
| `json` | 18 |
| `sql` | 17 |
| `css` | 13 |
| `sh` | 4 |
| `yml` | 2 |
| `csv` | 2 |
| `zip` | 1 |
| `example` | 1 |
| `gitignore` | 1 |
| `npmrc` | 1 |
| `nvmrc` | 1 |
| `ps1` | 1 |
| `[no-extension]` | 1 |
| `cts` | 1 |
| `toml` | 1 |
| `prisma` | 1 |
| `yaml` | 1 |

## Uygulamalar ve test varlıkları

| Alan | Sayı |
|---|---:|
| apps/admin | 9 |
| apps/api | 124 |
| apps/storefront | 62 |
| apps/worker | 7 |
| Test/spec dosyaları | 32 |
| Yerel görsel/font/video dosyaları | 0 |

## Denetim kapsamı

### Tamamlanan otomatik kontroller

- 156 TypeScript/TSX kaynak dosyasında sözdizimi taraması geçti. Bu kontrol tam TypeScript tip denetimi değildir.
- Prisma şeması doğrulandı.
- Canonical `0_init` ve yedi artımlı migration (toplam sekiz) geçici PostgreSQL 17 veritabanında uygulandı.
- Kritik tablo kontrolü ve sekiz tamamlanmış migration geçmişi kaydı doğrulandı.
- API, domain ve worker test paketleri geçti.
- Tüm workspace build'i geçti.
- Statik güvenlik taraması 327 dosyada tanımlı sezgisel pattern'ler için 0 bulgu verdi. Bu, güvenlik açığı olmadığına dair kanıt değildir.

### Dosya bazlı takip

| Dosya | Durum |
|---|---|
| `.github/workflows/atlasen-feature-ci.yml` | Test edildi |
| `atlasen-phase-05.zip` | İncelenmedi |
| `atlasen-phase-05/.env.example` | İncelenmedi |
| `atlasen-phase-05/.gitignore` | İncelenmedi |
| `atlasen-phase-05/.npmrc` | İncelenmedi |
| `atlasen-phase-05/.nvmrc` | İncelenmedi |
| `atlasen-phase-05/README.md` | İncelenmedi |
| `atlasen-phase-05/SECURITY.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/ENVIRONMENT-VARIABLES.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/README.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/START-HERE.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/VERIFICATION-CHECKLIST.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/database/00-postgres-preflight.sql` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/database/01-DATABASE-START-HERE.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/database/02-create-fresh-database-baseline.sh` | İncelendi |
| `atlasen-phase-05/SETUP-KIT/database/03-supabase-connection.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/database/04-existing-phase-03-database.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/database/06-product-fit-data-template.sql` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/integrations/CARRIER-TRACKING.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/integrations/PAYMENT-PROVIDERS.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/integrations/SHIPPING-PROVIDERS.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/operations/PRODUCT-DATA-QA-CHECKLIST.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/operations/PRODUCTION-READINESS.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/operations/RETURN-ANALYTICS.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/operations/RETURNS-REDUCTION-PLAYBOOK.md` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/scripts/01-local-bootstrap.ps1` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/scripts/01-local-bootstrap.sh` | İncelenmedi |
| `atlasen-phase-05/SETUP-KIT/security/PROXY-AND-RATE-LIMIT.md` | İncelenmedi |
| `atlasen-phase-05/apps/admin/app/admin.css` | İncelenmedi |
| `atlasen-phase-05/apps/admin/app/layout.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/admin/app/login/login.css` | İncelenmedi |
| `atlasen-phase-05/apps/admin/app/login/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/admin/app/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/admin/next.config.ts` | İncelenmedi |
| `atlasen-phase-05/apps/admin/package.json` | İncelenmedi |
| `atlasen-phase-05/apps/admin/proxy.ts` | İncelendi |
| `atlasen-phase-05/apps/admin/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/apps/api/Dockerfile` | İncelenmedi |
| `atlasen-phase-05/apps/api/nest-cli.json` | İncelenmedi |
| `atlasen-phase-05/apps/api/package.json` | Düzeltildi / test edildi |
| `atlasen-phase-05/apps/api/scripts/copy-runtime-assets.cjs` | Düzeltildi / test edildi |
| `atlasen-phase-05/apps/api/src/app.module.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/main.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-access.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-auth.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-auth.types.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-permission.guard.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-permissions.decorator.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-session.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-session.guard.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.cookies.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.service.spec.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/auth.types.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/customer-session.guard.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/origin.guard.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/auth/private-response.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/auth/proxy-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart-cookie.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart-identity.guard.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart.service.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/cart/cart.types.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog-query.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog-query.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.service.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/catalog/product-fit.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout-quote-query.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.controller.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.service.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent-cookie.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/consent/consent.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/address-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/customer.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/customer.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/customer.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/customer.service.spec.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/customer.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/membership-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/customers/shipment-tracking.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/database/database.module.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/health/health.controller.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/health/health.module.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/inventory/inventory.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/inventory/inventory.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/inventory/inventory.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/payment-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/payment.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/payment.module.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/payments/payment.service.spec.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/payment.service.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-crypto.cjs` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-crypto.d.cts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-iframe.adapter.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-notification.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-notification.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/payments/paytr-notification.service.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/returns/admin-return.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return-selection.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/returns/return.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/reviews/review.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/reviews/review.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/reviews/review.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/reviews/review.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/reviews/review.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/support/support.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/support/support.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/support/support.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/support/support.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/support/support.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/wishlist/wishlist-options.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/wishlist/wishlist.controller.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/wishlist/wishlist.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/wishlist/wishlist.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/wishlist/wishlist.service.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/address-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/admin-access-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/auth-cookies.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/cart-cookie.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/cart-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/catalog-query-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/consent-cookie.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/consent-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/membership-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/payment-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/paytr-crypto.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/private-response.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/product-fit-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/proxy-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/return-policy.test.cjs` | Düzeltildi / test edildi |
| `atlasen-phase-05/apps/api/tests/return-selection-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/review-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/shipment-tracking-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/support-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/wishlist-options-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/wishlist-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/apps/api/vitest.config.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/about/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-client.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-membership.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-resources.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-returns.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-reviews.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-sessions.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-support.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account-wishlist.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/account.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/account/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/care/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cart/cart-client.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/cart/cart.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cart/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/checkout/checkout-client.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/checkout/checkout.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/checkout/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/contact/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cookie-consent.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cookie-consent.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/error.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/fit-guide/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/global-error.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/help/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/layout.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/loading.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/not-found.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/privacy/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/products/[slug]/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/products/catalog.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/products/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/returns/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/robots.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/service-pages.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/shipping/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/site.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/sitemap.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/components/cart/add-to-cart.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/components/product/product-gallery.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/components/product/product-reviews.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/components/ui/service-icon.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/lib/catalog.ts` | İncelendi |
| `atlasen-phase-05/apps/storefront/lib/checkout.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/lib/format-money.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/lib/public-api.ts` | İncelendi |
| `atlasen-phase-05/apps/storefront/lib/wishlist.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/next.config.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/package.json` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/proxy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/catalog-contract.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/checkout-contract.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/public-api-origin.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/wishlist-contract.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/apps/worker/package.json` | İncelenmedi |
| `atlasen-phase-05/apps/worker/src/main.ts` | Düzeltildi / test edildi |
| `atlasen-phase-05/apps/worker/src/outbox-policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/worker/src/outbox-worker.ts` | İncelenmedi |
| `atlasen-phase-05/apps/worker/tests/outbox-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/worker/tests/outbox-worker.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/worker/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/docker-compose.yml` | İncelenmedi |
| `atlasen-phase-05/docs/ATLASEN-FILE-REVIEW-REGISTER.md` | İncelenmedi |
| `atlasen-phase-05/docs/ATLASEN-ULTIMATE-IMPLEMENTATION-ROADMAP.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_14_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_15_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_16_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_17_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_18_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_19_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/PHASE_STATUS.md` | İncelenmedi |
| `atlasen-phase-05/docs/TEST_REPORT_2026-12-12.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CATALOG_SEARCH_AND_FILTERS.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CATALOG_SEARCH_AND_PAGINATION.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/COOKIE_CONSENT.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CUSTOMER_ACCOUNT_DATA.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CUSTOMER_RETURNS.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CUSTOMER_SHIPMENT_TRACKING.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/CUSTOMER_SUPPORT.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/GUEST_CART_AND_CHECKOUT_BOUNDARY.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/MARKET_SHIPPING_AND_TAX_RULES.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/MEMBERSHIP_READ_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/MULTI_WAREHOUSE_RESERVATION_LEDGER.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/ORDER_LIFECYCLE_AND_CHECKOUT_READINESS.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/PHASE_03_CATALOG_INVENTORY_COMMERCE.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/PRODUCT_REVIEWS.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/RETURN_EXPERIENCE_AND_REDUCTION.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/TRANSACTIONAL_OUTBOX.md` | İncelenmedi |
| `atlasen-phase-05/docs/architecture/WISHLIST.md` | İncelenmedi |
| `atlasen-phase-05/docs/audit/FILE_INVENTORY.csv` | İncelenmedi |
| `atlasen-phase-05/docs/audit/SOURCE_SCAN_SUMMARY.md` | İncelenmedi |
| `atlasen-phase-05/docs/database/POSTGRESQL_INVARIANTS.md` | İncelenmedi |
| `atlasen-phase-05/docs/integrations/PAYTR_IFRAME_ADAPTER.md` | İncelenmedi |
| `atlasen-phase-05/docs/legal/TURKEY_AND_INTERNATIONAL_COMPLIANCE_CHECKLIST.md` | İncelenmedi |
| `atlasen-phase-05/docs/research/REFERENCE_BRAND_REGISTER.csv` | İncelenmedi |
| `atlasen-phase-05/docs/research/REFERENCE_SITE_AUDIT_2026-12-12.md` | İncelenmedi |
| `atlasen-phase-05/docs/research/REFERENCE_SITE_AUDIT_BATCH_02.md` | İncelenmedi |
| `atlasen-phase-05/docs/research/REFERENCE_SITE_AUDIT_BATCH_03.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/ADMIN_MFA_AND_RBAC.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/AUTHENTICATION_SESSION_BOUNDARY.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/COOKIE_CONSENT_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/CUSTOMER_RETURNS_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/CUSTOMER_SESSION_MANAGEMENT.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/CUSTOMER_SHIPMENT_TRACKING_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/CUSTOMER_SUPPORT_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/MEMBERSHIP_READ_MODEL_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/PRODUCT_REVIEWS_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/SECURITY_BASELINE.md` | İncelenmedi |
| `atlasen-phase-05/docs/security/WISHLIST_THREAT_MODEL.md` | İncelenmedi |
| `atlasen-phase-05/package.json` | İncelenmedi |
| `atlasen-phase-05/packages/database/package.json` | İncelendi |
| `atlasen-phase-05/packages/database/prisma.config.ts` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/0_init/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212050000_order_reservation_expiry/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212060000_market_shipping_tax_rules/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212070000_order_checkout_idempotency/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212080000_admin_mfa_session_proof/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212090000_shipment_item_delivery/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212100000_return_and_fit_experience/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/migration_lock.toml` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/schema.prisma` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/sql/PRODUCT_REVIEWS_MIGRATION.sql` | İncelenmedi |
| `atlasen-phase-05/packages/database/src/client.ts` | İncelendi |
| `atlasen-phase-05/packages/database/src/index.ts` | İncelendi |
| `atlasen-phase-05/packages/database/src/outbox.ts` | İncelenmedi |
| `atlasen-phase-05/packages/database/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/packages/design-system/package.json` | İncelenmedi |
| `atlasen-phase-05/packages/design-system/src/base.css` | İncelenmedi |
| `atlasen-phase-05/packages/design-system/src/index.css` | İncelenmedi |
| `atlasen-phase-05/packages/design-system/src/tokens.css` | İncelenmedi |
| `atlasen-phase-05/packages/domain/README.md` | İncelenmedi |
| `atlasen-phase-05/packages/domain/package.json` | İncelendi |
| `atlasen-phase-05/packages/domain/src/checkout-readiness.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/checkout.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/index.ts` | İncelendi |
| `atlasen-phase-05/packages/domain/src/inventory-allocation.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/inventory.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/market-shipping-tax.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/money.ts` | İncelendi |
| `atlasen-phase-05/packages/domain/src/order-lifecycle.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/payment.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/pricing.ts` | İncelendi |
| `atlasen-phase-05/packages/domain/src/referral.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/tests/domain.test.cjs` | İncelenmedi |
| `atlasen-phase-05/packages/domain/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/pnpm-workspace.yaml` | İncelenmedi |
| `atlasen-phase-05/scripts/audit-project.cjs` | Test edildi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_CATALOG_SEARCH_INDEXES.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_CONSENT_DENIED_ENUM.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_DOMAIN_INVARIANTS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_RETURN_ANALYTICS_VIEWS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_RETURN_AND_FIT_EXPERIENCE_MIGRATION.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_WISHLIST_INVARIANTS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-focused.sh` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-policy-only.sh` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-source-syntax.cjs` | Test edildi |
| `atlasen-phase-05/tsconfig.base.json` | İncelenmedi |
| `atlasen-phase-05/turbo.json` | İncelenmedi |
| `atlasen-phase-05/vercel.json` | İncelendi |


## 2026-12-14 yeni denetim ve uygulama dilimi

| Dosya / alan | Durum | Kanıt / not |
|---|---|---|
| `apps/api/src/modules/designers/designer.dto.ts` | Test edildi | DTO doğrulaması; metin/fiyat alanı sınırları |
| `apps/api/src/modules/designers/designer.policy.ts` | Test edildi | Unicode normalizasyonu, kontrol karakteri temizliği ve alan doğrulama testleri |
| `apps/api/src/modules/designers/designer.service.ts` | Build/test edildi | Mevcut müşteri hesabına bağlı profil ve yalnızca sahip olunan taslak sorguları |
| `apps/api/src/modules/designers/designer.controller.ts` | Build/test edildi | Mevcut oturum guard'ı, same-origin mutasyon koruması ve rate limit |
| `apps/api/src/modules/designers/designer.module.ts` | Build/test edildi | Ana Nest modülüne kayıt |
| `apps/storefront/app/designers/page.tsx` | Build/test edildi | Tasarım & Üretim tanıtım sayfası |
| `apps/storefront/app/designers/apply/page.tsx` | Build/test edildi | Tasarımcı başvuru sayfası |
| `apps/storefront/app/designers/apply/designer-apply-client.tsx` | Build/test edildi | Mevcut müşteri oturumu ile profil başvurusu |
| `apps/storefront/app/designers/dashboard/page.tsx` | Build/test edildi | Özel tasarımcı paneli |
| `apps/storefront/app/designers/dashboard/designer-dashboard-client.tsx` | Build/test edildi | Sahibine ait taslak listesi ve taslak oluşturma |
| `packages/domain/src/designer-pricing.ts` | Test edildi | BigInt/minor-unit birim ekonomi motoru; beş paylaşım modeli |
| `packages/database/prisma/schema.prisma` | Test edildi | DesignerProfile, DesignerSubmission, Asset, ReviewEvent modelleri |
| `packages/database/prisma/migrations/20261214100000_designer_submission_foundation/migration.sql` | Preview'da uygulandı | Yalnızca Neon Preview dalında; Production'a uygulanmadı |
| `packages/database/prisma/migrations/0_init/migration.sql` | Test edildi | Mevcut şemadan canonical başlangıç şeması; tarihsel migration'lar korundu |

### 2026-12-14 CI ve veritabanı kanıtı

- Son tamamlanmış yeşil GitHub Actions çalıştırması: `49195522650` — **success**. TypeScript kaynak sözdizimi, Prisma doğrulama, sekiz migration'ın disposable PostgreSQL 17'de uygulanması, API/domain/worker testleri ve tüm workspace build'i geçti.
- Sonraki küçük fiyat örneği metni düzeltmesi commit'i `87117554bc04e2e83fdfe39752597f79de0c9546a2a2ed1bd43bc86016e44e93`; bu commit için CI çalıştırması `49196001261` kontrol sırasında çalışıyordu. Yeşil önceki commit ile son metin değişikliğini birbirine karıştırma.
- Neon Preview: 59 base table + 2 view; sekiz migration kaydı tamamlandı; ürün, kullanıcı, tasarımcı ve tasarım başvurusu sayıları sıfır (test verisi eklenmedi).
- Neon Production: 0 table; hiçbir migration uygulanmadı.
- Vercel yeni Preview dağıtımı, günlük 100 API deployment kotası aşıldığından HTTP 402 `api-deployments-free-per-day` ile engellendi. Güncel tasarımcı arayüzü için yeni Vercel deployment ve canlı HTTP/E2E doğrulaması yapılamadı.
- Önceki Preview deployment'ında API health/readiness ve boş katalog API'si 200 dönmüştü; bu eski deployment güncel tasarımcı UI'sinin canlıda olduğu anlamına gelmez.

### Tasarımcı diliminin bilinçli olarak kapalı kalan güvenlik kapıları

- Dosya yükleme ve başvuru gönderme, özel dosya deposu + MIME/içerik doğrulama + zararlı dosya taraması + CLEAN scan kaydı olmadan açılmaz.
- Tasarımcı hesabı mevcut doğrulanmış müşteri oturumuna bağlanır; ayrı kullanıcı/parola altyapısı yoktur.
- PENDING profil taslak oluşturabilir; yönetici ACTIVE onayı olmadan resmi incelemeye gönderemez.
- AI sonucu nihai hukuki/telif kararı değildir; manuel yönetici incelemesi gerekli.
- Lisans/sözleşme olmadan tasarım üretime veya satışa geçemez.
- Finans motoru yalnızca tahminî birim ekonomi hesabıdır; sipariş snapshot, append-only hakediş defteri ve gerçek ödeme transferi henüz bağlı değildir.

## Açık denetim işleri

- Dosyaların önemli bir bölümü henüz semantik olarak satır satır insan incelemesinden geçmedi.
- Görsel dosyası bulunmadığı için ürün medyası/CDN bağlantıları ayrı doğrulanmalı.
- Tarayıcı tabanlı E2E, responsive cihaz matrisi, erişilebilirlik, performans ve görsel regresyon testleri henüz tamamlanmadı.
- Tasarımcı profil/başvuru ve taslak API'si, temel tasarımcı arayüzleri ve birim ekonomi hesap motoru eklendi; dosya yükleme, AI inceleme, yönetici onayı, lisans/sözleşme, teklif, üretim, hakediş defteri, ödemeler ve sponsorlu yerleşimler henüz tamamlanmadı.
