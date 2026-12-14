# ATLASEN dosya denetim kayıt defteri

- Güncelleme: 2026-12-14
- Çalışma dalı: `feature/atlasen-ultimate-foundation`
- Son değişiklik öncesi kaynak commit'i: `eb8573b47eef1fcb26a548e404068ce68c328faa803c473b7d93ab8fa3e9c337` (bu kayıt dosyasının kendi commit'i değildir).nın kendi commit'i değildir).
- Git ağacındaki toplam dosya: **336**
- Otomatik audit envanterinin beklenen sayısı: **333** (arşiv/ikili dosyalar ve iki rapor hariç).n raporlar hariç). (arşiv/ikili dosyalar ve üretilen iki rapor hariç).
- Bu kayıt dosyası bir envanterdir. `İncelenmedi` durumundaki hiçbir dosya incelenmiş kabul edilmez.
- Otomatik tarama insan incelemesi, bağımlılık denetimi, tarayıcı testi veya penetrasyon testinin yerine geçmez.
- Hassas anahtarlar ve bağlantı sırları bu kayıtta tutulmaz.

## Dosya türleri

| Tür | Sayı |
|---|---:|
| `ts` | 128 |
| `md` | 63 |
| `tsx` | 42 |
| `cjs` | 35 |
| `sql` | 18 |
| `json` | 18 |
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
| apps/api | 125 |
| apps/storefront | 66 |
| apps/worker | 7 |
| Test/spec dosyaları | 34 |
| Yerel görsel/font/video dosyaları | 0 |

## Tamamlanan otomatik kontroller

- TypeScript kaynak sözdizimi taraması geçti; bu tek başına tam semantik TypeScript denetimi değildir.
- Prisma şeması doğrulandı.
- Canonical `0_init` ve sekiz artımlı migration (toplam dokuz) tek kullanımlık PostgreSQL 17 veritabanında uygulandı.
- Kritik tablo kontrolü ve dokuz tamamlanmış migration geçmişi kaydı doğrulandı.
- API, domain ve worker test paketleri geçti.
- Tüm workspace build'i geçti.
- Son tamamlanmış yeşil GitHub Actions run: `49208729026` — success (API/domain/worker tests + all workspace builds).
- Son CI audit taraması sezgisel pattern setiyle çalışır; sıfır bulgu güvenlik garantisi değildir.
- Neon Preview: 59 base table + 2 view; dokuz migration tamam. Production DB: sıfır tablo, migration yok.

## Dosya bazlı takip

Her dosya için durum ayrı tutulur. Build'in geçmesi, bir dosyanın kullanıcı akışının E2E doğrulandığı anlamına gelmez.

| Dosya | Durum |
|---|---|
| `.github/workflows/atlasen-feature-ci.yml` | Test edildi |
| `atlasen-phase-05.zip` | İncelenmedi |
| `atlasen-phase-05/.env.example` | Düzeltildi |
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
| `atlasen-phase-05/apps/api/package.json` | Düzeltildi |
| `atlasen-phase-05/apps/api/scripts/copy-runtime-assets.cjs` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/app.module.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/main.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-access.policy.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/admin-auth/admin-auth.module.ts` | Düzeltildi |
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
| `atlasen-phase-05/apps/api/src/modules/auth/customer-session.guard.ts` | İncelendi |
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
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.controller.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/catalog/catalog.service.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/catalog/product-fit.policy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout-quote-query.dto.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.controller.ts` | İncelendi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.module.ts` | İncelenmedi |
| `atlasen-phase-05/apps/api/src/modules/checkout/checkout.service.ts` | Düzeltildi |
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
| `atlasen-phase-05/apps/api/src/modules/designers/admin-designer.controller.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/designers/designer.controller.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/designers/designer.dto.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/designers/designer.module.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/designers/designer.policy.ts` | Düzeltildi |
| `atlasen-phase-05/apps/api/src/modules/designers/designer.service.ts` | Düzeltildi |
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
| `atlasen-phase-05/apps/api/tests/admin-access-policy.test.cjs` | Test edildi |
| `atlasen-phase-05/apps/api/tests/auth-cookies.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/cart-cookie.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/cart-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/catalog-query-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/consent-cookie.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/consent-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/designer-policy.test.cjs` | Test edildi |
| `atlasen-phase-05/apps/api/tests/membership-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/payment-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/paytr-crypto.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/private-response.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/product-fit-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/proxy-policy.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/api/tests/return-policy.test.cjs` | Düzeltildi |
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
| `atlasen-phase-05/apps/storefront/app/cart/cart.css` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/cart/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/checkout/checkout-client.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/checkout/checkout.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/checkout/page.tsx` | İncelendi |
| `atlasen-phase-05/apps/storefront/app/contact/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cookie-consent.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/cookie-consent.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/designers/apply/designer-apply-client.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/designers/apply/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/designers/dashboard/designer-dashboard-client.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/designers/dashboard/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/designers/designer-pages.module.css` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/designers/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/error.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/fit-guide/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/global-error.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/help/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/layout.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/loading.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/not-found.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/privacy/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/products/[slug]/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/products/catalog.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/products/page.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/returns/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/robots.ts` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/app/service-pages.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/shipping/page.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/site.css` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/app/sitemap.ts` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/components/cart/add-to-cart.tsx` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/components/product/product-gallery.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/components/product/product-reviews.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/components/ui/service-icon.tsx` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/lib/catalog.ts` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/lib/checkout.ts` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/lib/format-money.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/lib/public-api.ts` | İncelendi |
| `atlasen-phase-05/apps/storefront/lib/wishlist.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/next.config.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/package.json` | Düzeltildi |
| `atlasen-phase-05/apps/storefront/proxy.ts` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/catalog-contract.test.cjs` | Test edildi |
| `atlasen-phase-05/apps/storefront/tests/checkout-contract.test.cjs` | Test edildi |
| `atlasen-phase-05/apps/storefront/tests/public-api-origin.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tests/wishlist-contract.test.cjs` | İncelenmedi |
| `atlasen-phase-05/apps/storefront/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/apps/worker/package.json` | İncelenmedi |
| `atlasen-phase-05/apps/worker/src/main.ts` | Düzeltildi |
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
| `atlasen-phase-05/packages/database/prisma.config.ts` | İncelendi |
| `atlasen-phase-05/packages/database/prisma/migrations/0_init/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212050000_order_reservation_expiry/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212060000_market_shipping_tax_rules/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212070000_order_checkout_idempotency/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212080000_admin_mfa_session_proof/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212090000_shipment_item_delivery/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261212100000_return_and_fit_experience/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261214100000_designer_submission_foundation/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/20261214110000_designer_profile_review_note/migration.sql` | Test edildi |
| `atlasen-phase-05/packages/database/prisma/migrations/migration_lock.toml` | Düzeltildi |
| `atlasen-phase-05/packages/database/prisma/schema.prisma` | Düzeltildi |
| `atlasen-phase-05/packages/database/prisma/sql/PRODUCT_REVIEWS_MIGRATION.sql` | İncelenmedi |
| `atlasen-phase-05/packages/database/src/client.ts` | İncelendi |
| `atlasen-phase-05/packages/database/src/index.ts` | Düzeltildi |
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
| `atlasen-phase-05/packages/domain/src/designer-pricing.ts` | Düzeltildi |
| `atlasen-phase-05/packages/domain/src/index.ts` | Düzeltildi |
| `atlasen-phase-05/packages/domain/src/inventory-allocation.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/inventory.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/market-shipping-tax.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/money.ts` | İncelendi |
| `atlasen-phase-05/packages/domain/src/order-lifecycle.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/payment.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/src/pricing.ts` | İncelendi |
| `atlasen-phase-05/packages/domain/src/referral.ts` | İncelenmedi |
| `atlasen-phase-05/packages/domain/tests/domain.test.cjs` | Test edildi |
| `atlasen-phase-05/packages/domain/tsconfig.json` | İncelenmedi |
| `atlasen-phase-05/pnpm-workspace.yaml` | İncelenmedi |
| `atlasen-phase-05/scripts/audit-project.cjs` | İncelendi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_CATALOG_SEARCH_INDEXES.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_CONSENT_DENIED_ENUM.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_DOMAIN_INVARIANTS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_RETURN_ANALYTICS_VIEWS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_RETURN_AND_FIT_EXPERIENCE_MIGRATION.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/database/POSTGRESQL_WISHLIST_INVARIANTS.sql` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-focused.sh` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-policy-only.sh` | İncelenmedi |
| `atlasen-phase-05/scripts/verify-source-syntax.cjs` | İncelendi |
| `atlasen-phase-05/tsconfig.base.json` | İncelenmedi |
| `atlasen-phase-05/turbo.json` | İncelenmedi |
| `atlasen-phase-05/vercel.json` | İncelendi |

| `atlasen-phase-05/apps/storefront/lib/site-url.ts` | Test edildi |
| `atlasen-phase-05/apps/storefront/tests/site-url.test.cjs` | Test edildi |
| `atlasen-phase-05/apps/storefront/lib/product-jsonld.ts` | Test edildi |
| `atlasen-phase-05/apps/storefront/tests/product-jsonld.test.cjs` | Test edildi |
## 2026-12-14 uygulama dilimi

- API runtime asset kopyalama hatası düzeltildi; Preview API daha önce health/readiness 200 döndürdü. Güncel feature UI'si Vercel daily deployment quota nedeniyle henüz yayınlanmadı.
- Tasarımcı profili/başvurusu/taslak API'si mevcut doğrulanmış müşteri oturumuna bağlandı; ayrı kimlik sistemi yok.
- Tasarımcı başvuru, taslak ve panel sayfaları mağaza içine eklendi.
- Admin başvuru ve konsept review uçları mevcut admin session/MFA/RBAC guard'larıyla eklendi. Yeni admin izinleri rollere varsayılan olarak verilmez.
- Profil inceleme notu/tarihi/inceleyen alanları eklendi. Başvuru onayı profili ACTIVE yapar fakat public hale getirmez.
- BigInt/minor-unit tabanlı beş model destekleyen tahminî designer unit economics motoru eklendi. Bu henüz sipariş muhasebesi, hakediş ledger'ı veya payout değildir.
- Dosya yükleme, malware scan, AI triage, lisans/sözleşme, üretim, hakediş ledger'ı, ödeme ve admin UI tamamlanmadı.

## Canlı ortam ve sınırlar

- `main` değişmedi. Hiçbir Production deploy/merge yapılmadı.
- Production API health uçları 500; canlı checkout/ödeme kullanılabilir değil.
- Vercel feature Preview deployment, günlük 100 API deployment kotası nedeniyle HTTP 402 ile engellendi; güncel feature UI için browser HTTP/E2E testi yapılamadı.
- Production DB boş ve dokuz migration yalnız Preview'a uygulandı.

## Açık denetim işleri

- Dosyaların önemli bir kısmı hâlâ semantik olarak satır satır insan incelemesinden geçmedi.
- Yerel medya dosyası yok; ürün görsel/CDN bağlantıları doğrulanmalı.
- Güncel feature için browser E2E, mobil cihaz, erişilebilirlik, görsel regresyon, performans ve penetrasyon testleri tamamlanmadı.
