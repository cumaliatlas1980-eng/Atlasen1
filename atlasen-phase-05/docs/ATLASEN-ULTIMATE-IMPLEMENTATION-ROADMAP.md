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
- Git ağacı: 332 dosya; tür dağılımı bu klasördeki `ATLASEN-FILE-REVIEW-REGISTER.md` dosyasında.
- Uygulama dosyaları: {"admin":9,"api":125,"storefront":62,"worker":7}.
- Test/spec dosyası: 32.
- Tasarımcı API modülü ve ilk tasarımcı sayfaları eklendi; tam pazaryeri, AI inceleme, lisans/teklif, üretim emri, hakediş ve payout modülleri henüz yok.
- Mevcut Prisma şeması müşteri, kullanıcı, ürün/varyant/fiyat, sepet, sipariş/kalem, ödeme/webhook, stok/depo, kargo, iade, kampanya/kupon, üyelik, favori, yorum, destek, onay ve yönetici/RBAC tablolarını içeriyor. Dört ek tasarımcı modeli (DesignerProfile, DesignerSubmission, DesignerSubmissionAsset, DesignerReviewEvent) eklendi.
- Yönetici arayüzünün mevcut ana sayfası modülleri `PLANNED` / `NOT IMPLEMENTED` olarak işaretliyor; mevcut admin arayüzü tam bir operasyon paneli değil.
- Yerel PNG/JPEG/WebP/SVG/font dosyası bulunmuyor; tasarımcı dosyaları için henüz özel depolama/virüs taraması bağlı değil. Ürün medyası ve görsel kimlik için CDN/uzak URL veya placeholder kullanımını ayrıca doğrulamak gerekiyor.

### Canlı erişim testinin mevcut sonucu

2026-12-14 tarihinde Vercel'in mevcut Production alan adında HTTP kontrolü yapıldı:
- `/`, `/products`, `/cart`, `/checkout`: HTTP 200 HTML.
- `/api/v1/health/live`, `/api/v1/health/ready`: HTTP 500 `FUNCTION_INVOCATION_FAILED`.
- Vercel runtime kayıtlarının kök hatası: `Cannot find module './paytr-crypto.cjs'` (Nest build, CJS çalışma zamanı dosyasını dist'e taşımıyor).
- Bu nedenle HTML yanıtı almak, sepet/checkout veya satış akışlarının çalıştığını kanıtlamaz.
- Tarayıcı üzerinden gerçek JS etkileşimleri, mobil cihazlar, ödeme sandbox'ı ve uçtan uca alışveriş henüz tamamlanmış test sayılmaz.

### Veritabanı ve migration durumu

- Neon `atlasen-production` projesi Frankfurt bölgesinde oluşturuldu; veritabanı adı `atlasen`; PostgreSQL 17.
- Neon Production dalı doğrudan sorguyla doğrulandı: public şemada **0 tablo**; Production'a migration uygulanmadı.
- Neon Preview dalında `0_init` + sekiz artımlı migration uygulandı; 59 base table, 2 view ve dokuz tamamlanmış Prisma migration kaydı doğrulandı.
- Preview'da `DesignerProfile`, `DesignerSubmission`, `DesignerSubmissionAsset`, `DesignerReviewEvent` tabloları mevcut; kullanıcı/ürün/tasarımcı seed verisi eklenmedi.
- `DATABASE_URL` hem Vercel Production hem ilgili feature Preview ortamları için encrypted variable olarak kaydedildi; sırlar dokümana konulmaz.
- Canonical `0_init` CI tarafından `schema.prisma` üzerinden üretildi; tarihsel migration'lar silinmedi veya yeniden yazılmadı.
- Disposable PostgreSQL 17 üzerinde dokuz migration tam olarak test edildi. Preview migration işlemi sadece preview branch'e uygulandı.


### 2026-12-14 doğrulanmış P0/P2 sonuçları

- Son tamamlanmış yeşil CI: `49196877567` — **success**. Kaynak sözdizimi, Prisma validate, disposable PostgreSQL 17'de sekiz migration, API/domain/worker testleri ve tüm workspace build'i geçti.
- En güncel feature ağacı için son tamamlanmış CI run `49196877567` success; son admin review-note UI değişiklikleri dahil tüm workspace build geçti.
- API runtime asset kopyalama düzeltmesi CI build'inde doğrulandı; daha önceki Preview API health/readiness 200 dönmüştü.
- Tasarımcı API profili/başvurusu/taslak uçları, mevcut müşteri oturumuna bağlı, owner-scoped şekilde eklendi.
- Tasarımcı tanıtım, başvuru ve özel panel sayfaları eklendi; admin başvuru ve konsept review API uçları da mevcut MFA/RBAC ile eklendi. Dosya yükleme, AI inceleme, lisans, üretim ve ödeme entegrasyonu tamamlanmadı.
- Birim ekonomi motoru BigInt/minor-unit tabanlıdır; beş paylaşım modeli için testler geçti. Sipariş muhasebe snapshot'ı, ledger ve payout entegrasyonu yok.
- Neon Preview: 59 base table + 2 view; 9 migration kaydı; ürün/kullanıcı/tasarımcı sayıları 0.
- Neon Production: 0 table; migration yok; production deployment veya merge yapılmadı.
- Vercel günlük 100 deployment API kotası aşıldığı için güncel feature Preview deploy'u 402 `api-deployments-free-per-day` ile reddedildi. Bu nedenle güncel tasarımcı sayfalarının Vercel üzerinde HTTP/E2E doğrulaması henüz yapılamadı.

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

**İlk dilim uygulanmıştır:** mevcut `Customer` kimliğine one-to-one `DesignerProfile` bağlandı; ayrı giriş/parola sistemi kurulmadı. Tasarım başvurusu, asset metadata, review event tabloları; owner-scoped API, tasarımcı tanıtım/başvuru/panel UI ve draft oluşturma eklendi. PENDING profil taslak oluşturabilir; ACTIVE yönetici onayı olmadan resmi gönderim kapalıdır. Dosya yükleme, malware scan, AI triyaj ve admin karar uçları henüz yoktur.

Önerilen sonraki iş alanları (önce domain tasarımı ve migration planı; sonra modüller):
- DesignerProfile, DesignerSubmission, DesignerSubmissionAsset, DesignerReviewEvent (ilk dilim mevcut); sonraki: DesignerOffer/Quote, AgreementVersion, DesignLicenseGrant.
- DesignerOffer/Quote, AgreementVersion, DesignLicenseGrant, DesignerBrandOption.
- ProductionPartner, Supplier, Material, BOM, Prototype, ProductionOrder, ProductionOrderLine, QualityInspection, DefectRecord.
- ProductCostVersion, RevenueShareRuleVersion, DesignerEarningLedger, PayoutRequest, PayoutBatch, PayoutLine.
- SponsoredPlacement/Campaign, DesignerFollow, Contest/Collection, ReferralAttribution.
- Tasarımcı panelinde yalnızca sahip olduğu tasarım, ürün, satış agregası, teklif, finans ve mesaj kayıtlarına erişim; satıcı/diğer tasarımcı PII'si hiçbir zaman açılmaz.

Tasarım gönderim akışı: draft → submitted → AI triage → human review → request_changes/rejected/approved → offer → license agreement signed → prototype → production approved → product published → sales → return-window settlement → payout.

AI yalnızca eksik/spam/teknik/IP risk sinyali ve özet üretir. Telif sahipliği, marka benzerliği, nihai kabul ve üretim kararı insanda kalır.


### Admin designer moderation (feature branch)

- Bekleyen tasarımcı başvurularını listeleme ve APPROVE/REJECT kararı için API uçları eklendi.
- Submitted design concepts için APPROVE/REQUEST_CHANGES/REJECT uçları eklendi.
- İşlemler mevcut `AdminSessionGuard`, `AdminPermissionGuard`, `SameOriginMutationGuard` ve rol izinleri üzerinden gider.
- Hassas onay/review izinleri step-up MFA permission set'ine eklendi. Yeni izinler hiçbir role otomatik atanmaz; uygun yönetici rolüne süper yönetici tarafından verilmelidir.
- Admin onayı tasarımcının profilini ACTIVE yapabilir ancak public hale getirmez. Konsept onayı lisans, production veya ürünü yayımlama yetkisi vermez.
- Profil inceleme notu/tarihi/admin kimliği saklanır; tasarımcı kendi başvuru ekranında notu görür.

## 6. P3 — sürümlü fiyatlama ve hakediş

**İlk bağımsız hesaplama motoru eklendi:** `packages/domain/src/designer-pricing.ts`; bigint/minor-unit kullanır, KDV'yi hasılattan ayırır, müşteri kargosunu ikinci kez kesmez, %5 depo/çalışan varsayılanını ve beş paylaşım modelini destekler. Bu henüz sipariş, sözleşme, hakediş defteri veya payout ile bağlı muhasebe değildir.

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


### Vercel Preview kota blokajı (2026-12-14)

- Güncel feature dalı için yeni Vercel Preview deployment API çağrısı, günlük 100 deployment kotası dolduğu için HTTP 402 `api-deployments-free-per-day` döndürdü (retryAfter 24 saat).
- Çalışma ortamında Vercel CLI / kullanıcı CLI oturumu bulunmadığı için eşdeğer CLI dağıtımı yapılamadı. Plan/ücret değişikliği kullanıcı izni olmadan yapılmadı.
- Önceki Preview deployment'ındaki API health ve boş katalog yanıtları, güncel tasarımcı UI'sinin o deployment'ta bulunduğu anlamına gelmez.

## 10. Açık riskler / blokajlar

- API runtime asset copy fix CI build'inde doğrulandı; güncel feature deployment'ı Vercel kotası nedeniyle henüz yayınlanamadı.
- Neon Production şeması boş ve migration bekliyor; Preview ise sekiz migration ve 59 base table ile hazır.
- Admin UI hâlâ placeholder; tasarımcı moderation API uçları mevcut ama admin panel ekranları henüz yapılmadı. Gerçek katalog/sipariş/finans modülleri tamamlanmadı.
- Tasarımcı profil/başvuru/taslak, admin review API uçları ve unit-economics ilk dilimi eklendi; AI, dosya deposu, lisans, teklif, üretim, ledger/payout, reklam modülleri açık.
- Ödeme sağlayıcı merchant credentials, sandbox verification, production acceptance yok.
- Kargo, transactional email, Sentry, GA4 ve özel alan adı henüz entegre/verified değil.
- Gerçek ürün görselleri, ürün verisi, üretim partnerleri, BOM ve maliyet tabloları yok.
- Güncel feature için browser-driven E2E, visual regression, gerçek cihaz/mobile, accessibility/performance ve security penetration audit henüz tamamlanmadı (Vercel quota blokajı).

## 2026-12-14 mağaza geliştirme dilimi — doğrulanmış

- Canonical storefront URL doğrulaması eklendi; üretimde HTTPS dışında URL kabul edilmez. Alan adı yoksa metadataBase uydurulmaz ve indeksleme kilidi kapalı kalır.
- Google Search Console için GOOGLE_SITE_VERIFICATION metadata desteği eklendi. Sahiplik doğrulaması gerçek alan adı kaydı yapıldıktan sonra tamamlanmalıdır.
- Sitemap'e yalnızca API'den yayınlanmış, aktif TRY fiyatlı ürünler eklenir; ürün sayfa sorgusu sınırlandırılmıştır.
- Katalog kategorileri için API uç noktası eklendi. Sadece yayında, fiyatı aktif ürünle ilişkili kategoriler döner; storefront filtresi canlı kategori verisini kullanır.
- Apparel varyantlarında beden/renk ayrı seçimlere ayrıldı; beden sıralaması standardize edildi. Diğer varyant yapıları için birleşik seçim korunur.
- Ürün API'si TR depolarındaki satılabilir durumu yalnız boolean olarak verir (onHand - reserved - quarantined > 0). Depo miktarları public API'den açılmaz; sepete ekleme/checkout sunucu doğrulaması devam eder.
- Alan adı kuralları, katalog kategori/ürün payload sözleşmesi için yeni unit testleri eklendi. Güncel feature CI run 49208729026 success: kaynak sözdizimi, Prisma validate, disposable PostgreSQL migration testleri, API/domain/worker testleri ve tüm workspace build'i geçti.
- Bu CI sonucu browser E2E, gerçek ödeme, canlı kargo, mobil görsel, erişilebilirlik veya penetrasyon testinin yerine geçmez. Production deploy/merge ve Production DB migration yapılmadı.
## 2026-12-14 ikinci mağaza geliştirme dilimi — doğrulanmış

- Ürün detay sayfalarına Schema.org Product JSON-LD eklendi. Teklif/fiyat yalnız gerçek aktif varyant fiyatından üretilir; fiyat yoksa Offer üretilmez; stok uygunluğu yalnız boolean olarak görünür.
- JSON-LD tutar biçimlendirmesi BigInt/minor-unit üzerinden yapılır; script içeriğinde <, >, &, U+2028 ve U+2029 kaçışları uygulanır. Tek varyant SKU erişimi TypeScript noUncheckedIndexedAccess ile uyumlu ve undefined kontrollüdür.
- Checkout quote public payload'undan kesin availableStock/availableQuantity/onHand/reserved/quarantined miktar alanları kaldırıldı. UI sadece 'Stok uygun / Stok yetersiz' gösterir; miktar backend içinde sipariş uygunluğu için hesaplanmaya devam eder.
- Checkout sözleşmesi miktar alanları sızdıran payload'ları reddeder; ürün JSON-LD ve checkout stok gizliliği regresyon testleri eklendi.
- Güncel yeşil CI run: 49209859877 — source syntax, Prisma validation, geçici PostgreSQL migration testi, API/domain/worker testleri ve tüm workspace build başarılı.
- Bu doğrulama browser E2E, canlı ödeme/kargo, özel alan adı doğrulaması veya production deployment anlamına gelmez. Production DB ve main değişmedi.