# ATLASEN Ultimate — uygulama ve mimari yol haritası

## 1. Değişmez koruma kuralları

- Çalışma tabanı mevcut `Atlasen1` deposu ve `atlasen-phase-05/` monoreposudur.
- Mevcut Vercel projesi ve GitHub bağlantısı korunur. Yeni bağımsız mağaza oluşturulmaz.
- Geliştirme `feature/atlasen-ultimate-foundation` dalında yürütülür; `main` ve Production dağıtımı ayrı onay olmadan değiştirilmez.
- Mevcut kayıtları silen, resetleyen veya geri dönüşü zor veritabanı işlemi yapılmaz.
- Ödeme, iade/hakediş transferi, DNS değişikliği, ücretli servis ve yasal metinleri yayınlama işlemleri hesap/işletme sahibi onayı gerektirir.
- Her özellik için API, UI, veri yetkisi, test, log ve geri alma planı birlikte tamamlanır.

## 2. Başlangıç fotoğrafı (repo ve canlı sistem)

- Monorepo: pnpm + Turborepo.
- Uygulamalar: Next.js storefront, Next.js admin, NestJS API, worker.
- Paketler: database/Prisma, domain, design-system.
- Git ağacı: 316 dosya; tür dağılımı bu klasördeki `ATLASEN-FILE-REVIEW-REGISTER.md` dosyasında.
- Uygulama dosyaları: {"admin":9,"api":118,"storefront":56,"worker":7}.
- Test dosyası: 31.
- Tasarımcı/pazaryeri API modülü veya `designer/marketplace/royalty/payout/production-order` adlı mevcut kaynak klasörü yok.
- Mevcut Prisma şeması müşteri, kullanıcı, ürün/varyant/fiyat, sepet, sipariş/kalem, ödeme/webhook, stok/depo, kargo, iade, kampanya/kupon, üyelik, favori, yorum, destek, onay ve yönetici/RBAC tablolarını içeriyor; tasarımcı ekosistemi için model yok.
- Yönetici arayüzünün mevcut ana sayfası modülleri `PLANNED` / `NOT IMPLEMENTED` olarak işaretliyor; mevcut admin arayüzü tam bir operasyon paneli değil.
- Yerel PNG/JPEG/WebP/SVG/font dosyası bulunmuyor. Ürün medyası ve görsel kimlik için CDN/uzak URL veya placeholder kullanımını ayrıca doğrulamak gerekiyor.

### Canlı erişim testinin mevcut sonucu

2026-12-14 tarihinde Vercel'in mevcut Production alan adında HTTP kontrolü yapıldı:
- `/`, `/products`, `/cart`, `/checkout`: HTTP 200 HTML.
- `/api/v1/health/live`, `/api/v1/health/ready`: HTTP 500 `FUNCTION_INVOCATION_FAILED`.
- Vercel runtime kayıtlarının kök hatası: `Cannot find module './paytr-crypto.cjs'` (Nest build, CJS çalışma zamanı dosyasını dist'e taşımıyor).
- Bu nedenle HTML yanıtı almak, sepet/checkout veya satış akışlarının çalıştığını kanıtlamaz.
- Tarayıcı üzerinden gerçek JS etkileşimleri, mobil cihazlar, ödeme sandbox'ı ve uçtan uca alışveriş henüz tamamlanmış test sayılmaz.

### Veritabanı ve migration durumu

- Neon `atlasen-production` projesi Frankfurt bölgesinde oluşturuldu; veritabanı adı `atlasen`; PostgreSQL 17.
- Neon branch üzerinde doğrudan sorgu ile veritabanı erişimi doğrulandı; public şemada **0 tablo** bulundu.
- `DATABASE_URL` Vercel Production için encrypted environment variable olarak eklendi; değer bu dokümana konulmaz.
- Repodaki aktif altı migration dosyası incremental parçadır; kendi SQL açıklamalarında canonical baseline'ın önceden uygulanmasını ister.
- `SETUP-KIT/database/02-create-fresh-database-baseline.sh` yalnızca boş ve yerel loopback PostgreSQL'de kullanılmak üzere tasarlanmıştır; remote/managed DB'ye uygulanmamalıdır.
- Bu sebeple migration uygulanmadı. Önce migration geçmişi ve canonical baseline local izole testte oluşturulup doğrulanmalı; sonra staging/preview branch üzerinde test edilmeli; son olarak Production'a ayrı onayla taşınmalıdır.


### 2026-12-14 doğrulanmış P0 sonuçları

- Feature branch CI run: `49193323848` — **success**.
- TypeScript kaynak sözdizimi taraması: 156 dosya geçti.
- Prisma şeması geçerli.
- Canonical `0_init` + altı migration tek kullanımlık PostgreSQL 17 veritabanında uygulandı; migration status up to date; gerekli tablolar doğrulandı.
- API, domain ve worker test adımları geçti; tüm monorepo build'i geçti.
- Neon Preview dalında 55 temel tablo, 2 view ve 7 Prisma migration kaydı doğrulandı. Preview başlangıç verisinde 0 ürün ve 0 kullanıcı var.
- Vercel Preview'da `/api/v1/health/ready` 200 ve `/api/v1/products` 200 boş katalog sonucu veriyor. Bu, API'nin veritabanını okuduğunu kanıtlar; gerçek checkout/ödeme E2E'sini kanıtlamaz.
- Production DB'ye migration uygulanmadı; Production deploy yapılmadı.

## 3. P0 — çalışma zamanı ve güvenli veri temeli

1. API'nin Production'da açılmama hatasını düzelt.
2. Preview deploy üzerinde liveness, readiness ve API route testleri.
3. Prisma canonical baseline ve migration geçmişini oluşturma; mevcut SQL fragment'larını körlemesine yürütmeme.
4. Yeni/boş veritabanında schema parity, Prisma generate, migration status, transaction/invariant testleri.
5. API URL rewrite, internal service binding, environment scope ve CORS doğrulaması.
6. API error loglarında secret/PII sızıntısı olmadığını doğrulama.
7. Admin MFA, RBAC, CSRF/origin kontrolü ve oturum yenileme/iptal testleri.
8. Build, TypeScript, unit/integration test ve preview health gate.

## 4. P1 — temel mağaza akışları

- Katalog: arama/filtre/sıralama, ürün detay, varyant/beden/renk, fiyat/stok doğruluğu, görsel fallback.
- Sepet: anonim ve oturumlu sepet, miktar değişimi, sepet birleştirme, server-side fiyat kontrolü.
- Checkout: misafir checkout, adres, vergi/kargo quote, stok rezervasyonu, idempotency, sipariş snapshot.
- Ödeme: PayTR test modu, imza ve replay doğrulama, callback mutabakatı; canlı ödeme kilitli.
- Sipariş sonrası: sipariş durumu, kargo etiketi/takibi, iade/değişim, destek.
- Yönetici: ürün, sipariş, stok, müşteri ve iadede gerçek yetki denetimleri.

## 5. P2 — üretim ve tasarımcı platformu

Mevcut `User`/müşteri kimliği üzerine ayrı tasarımcı profili bağlanır; ikinci bir kimlik sistemi yaratılmaz.

Önerilen iş alanları (önce domain tasarımı ve migration planı; sonra modüller):
- DesignerProfile, DesignerApplication/Submission, SubmissionAsset, DesignReview, DesignReviewEvent.
- DesignerOffer/Quote, AgreementVersion, DesignLicenseGrant, DesignerBrandOption.
- ProductionPartner, Supplier, Material, BOM, Prototype, ProductionOrder, ProductionOrderLine, QualityInspection, DefectRecord.
- ProductCostVersion, RevenueShareRuleVersion, DesignerEarningLedger, PayoutRequest, PayoutBatch, PayoutLine.
- SponsoredPlacement/Campaign, DesignerFollow, Contest/Collection, ReferralAttribution.
- Tasarımcı panelinde yalnızca sahip olduğu tasarım, ürün, satış agregası, teklif, finans ve mesaj kayıtlarına erişim; satıcı/diğer tasarımcı PII'si hiçbir zaman açılmaz.

Tasarım gönderim akışı: draft → submitted → AI triage → human review → request_changes/rejected/approved → offer → license agreement signed → prototype → production approved → product published → sales → return-window settlement → payout.

AI yalnızca eksik/spam/teknik/IP risk sinyali ve özet üretir. Telif sahipliği, marka benzerliği, nihai kabul ve üretim kararı insanda kalır.

## 6. P3 — sürümlü fiyatlama ve hakediş

- Para hesapları kayan nokta ile yapılmaz: minor-unit integer/BigInt ve deterministik yuvarlama kullanılır.
- Fiyat/vergilendirme/kargo/ödeme sağlayıcı fee tarifeleri ve gelir paylaşım koşulları sürümlenir.
- Sipariş satırında satış anındaki `priceSnapshot`, `costSnapshot`, `feeSnapshot`, `revenueShareRuleVersion` ve hesaplama özeti değişmez kayıt olarak saklanır.
- Tasarımcı fiyatı önerir; yayındaki fiyat/indirim/komisyon ve anlaşma değişikliği yönetici onayına tabi olur.
- %5 depo+çalışan varsayılanı oranı `500 bps` olarak yapılandırılabilir; hesaplama tabanı (ör. ürün net hasılatı) sözleşmede tanımlanır ve aynı gider ikinci kez düşülmez.
- Müşteriye ayrıca tahsil edilmiş kargo, maliyet olarak tekrar tasarımcı gelirinden düşülmez. ATLASEN'in sübvanse ettiği ek kargo ayrı masraf olur.
- Ödeme sağlayıcı ücreti gerçek settlement fee tarifesi veya mutabakat verisiyle hesaplanır; yaklaşık oran gerçek komisyon gibi gösterilmez.
- İade/fire rezervi tahmini ve gerçekleşen tutar ayrı tutulur; kullanılmayan rezervin sahibi sözleşmeyle tanımlanır.
- Dolaylı vergiler, stopaj, fatura ve tasarımcı ödemelerinin hukuki/mali niteliği muhasebeci ve hukuk müşaviriyle onaylanmadan formüle sabitlenmez.

Önerilen formül ailesi:
1. Satış fiyatından komisyon (basis-point fee + sabit fee).
2. Gerçek uygun maliyetler sonrası dağıtılabilir net gelir payı.
3. Satış başına sabit telif.
4. Lisans bedeli + per-sale royalty.
5. Ürün/tasarımcı bazlı özel sözleşme.

Hakediş durumları: estimated → pending_return_window → approved_payable → payout_requested → processing → paid / reversed / held. Her durum değişikliği append-only ledger hareketi ve actor audit kaydı oluşturur.

## 7. P4 — büyüme ve pazarlama

- Klaviyo: yalnızca izinli/uygun pazarlama rızası olan e-posta/SMS ve terk edilmiş sepet akışları.
- GA4/GTM/Meta: consent-aware event planı; kişisel/ödeme verisini analytics event'lerine koymama.
- Sentry/monitoring: hatalar, performans ve alarm.
- SEO: robots noindex kilidi yalnızca gerçek alan adı, politika sayfaları, stok ve ürün içeriği doğrulandığında yönetici kontrollü açılır.
- Sponsorlu ürün/yerleşimler reklam olarak açıkça etiketlenir, gösterim/tıklama/fatura kaydı tutulur.
- CAC, LTV, AOV, contribution margin ve return rate tanımları aynı zaman ve net/brüt bazla raporlanır.

## 8. P5 — güvenlik, operasyon ve ölçek

- WAF/bot koruması, upload quarantine/scan, private object storage, short-lived signed URLs.
- IDOR/BOLA, auth bypass, XSS, CSRF, SSRF, file parser, webhook spoof/replay, rate limit, session rotation testleri.
- Yedek alma + düzenli restore tatbikatı; backup varlığı tek başına restore kanıtı değildir.
- Worker outbox retry/backoff/dead-letter, duplicate delivery ve idempotency.
- Query plans/indexes, pagination, CDN/cache, Core Web Vitals, load testing.
- KVKK veri minimizasyonu, erişim kayıtları, retention, silme/anonimleştirme ve ihlal prosedürü.

## 9. Kabul kapıları

Bir modül ancak aşağıdakiler sağlanırsa `Tamamlandı` kabul edilir:
1. Kaynak kod ve veri akışı incelendi.
2. API + UI yetkilendirme testleri geçti.
3. Unit ve integration tests geçti.
4. Preview build ve ilgili route testleri geçti.
5. Negative/security testleri geçti.
6. Log/monitoring ve hata durumu tanımlandı.
7. Veri migration/rollback planı var.
8. Ticari, vergi, hukuki veya üçüncü taraf onayı gereken alanlar imzalı/onaylı.
9. Production deployment için ayrıca kullanıcı onayı alındı.

## 10. Açık riskler / blokajlar

- API runtime asset copy fix, Preview üzerinde henüz doğrulanmadı.
- PostgreSQL public schema boş; API readiness ve tüm DB özellikleri baseline/migration olmadan çalışmaz.
- Admin UI placeholder; gerçek katalog/sipariş/finans modülleri tamamlanmadı.
- Tasarımcı/pazaryeri/üretim/royalty modülleri henüz mevcut değil.
- Ödeme sağlayıcı merchant credentials, sandbox verification, production acceptance yok.
- Kargo, transactional email, Sentry, GA4 ve özel alan adı henüz entegre/verified değil.
- Gerçek ürün görselleri, ürün verisi, üretim partnerleri, BOM ve maliyet tabloları yok.
- Browser-driven E2E, visual regression, gerçek cihaz/mobile, accessibility/performance audit henüz tamamlanmadı.
