# Ortam değişkenleri — hızlı referans

`.env.example` tüm yerel ayarların başlangıç şablonudur. Gerçek değerleri `.env` veya secret manager içinde tut; kaynak koda, ekran görüntüsüne ya da destek talebine ekleme.

| Değişken | Amaç | Güvenli varsayılan / not |
|---|---|---|
| `NODE_ENV` / `APP_ENV` | Uygulama modu | Yerelde development/local; production ayrı deploy ortamı |
| `STOREFRONT_URL` / `PUBLIC_STOREFRONT_URL` | Mağaza origin | Production'da HTTPS |
| `ADMIN_URL` | Admin origin | MFA/SSO ve ağ politikası ile sınırla |
| `API_URL` / `PUBLIC_API_URL` | API bağlantısı | Public origin'de yalnızca gereken endpoint'ler |
| `DATABASE_URL` | PostgreSQL | Secret manager; production SSL; migration için direct connection |
| `REDIS_URL` | Redis bağlantısı | Strong password/ACL, private network |
| `SESSION_SECRET` | Session signing/encryption anahtarı | En az 32 random byte; ortamlar arasında paylaşılmaz |
| `CORS_ALLOWED_ORIGINS` | Tarayıcı origin allowlist | Wildcard kullanma |
| `TRUST_PROXY_HOPS` | Number of trusted reverse-proxy hops used to resolve client IPs | `0`; configure only the exact controlled proxy-chain length (0–5); never trust all forwarded headers |
| `PAYMENT_PROVIDER` | Ödeme adaptörü | `disabled`; sandbox doğrulanmadan açma |
| `PAYTR_*` / `IYZICO_*` | Ödeme erişim bilgisi | Canlı sırlar sadece secret manager |
| `PAYMENT_LIVE_APPROVED` | Canlı tahsilat ek onayı | `false`; bağımsız onay kapısı |
| `SHIPPING_PROVIDER` | Kargo adaptörü | `disabled`; sözleşme ve test olmadan açma |
| `CARRIER_TRACKING_ALLOWED_HOSTS` | Müşteriye gösterilebilecek taşıyıcı takip linki host allowlist’i | Boş bırakılırsa dış takip bağlantısı gösterilmez; yalnızca doğrulanmış HTTPS host adlarını virgülle ayırarak ekle |
| `EMAIL_PROVIDER` / `EMAIL_API_KEY` | Transactional e-posta | `disabled`; SPF/DKIM/DMARC ve bounce takibi |
| `OBJECT_STORAGE_*` | Ürün görselleri/dosyalar | Private bucket, signed upload, MIME/size scan |
| `CDN_URL` | Public media base URL | HTTPS, credentials/query/hash yok |
| `SENTRY_DSN` | Hata izleme | PII/secret temizliği ve retention politikası |
| `ROBOTS_INDEXING_ENABLED` | Arama motoru indeksleme | `false`; domain/katalog/hukuki sayfalar doğrulanınca `true` |

Canlı anahtarlar eklenince önce sandbox/staging testi, imza/webhook doğrulaması, idempotency, ters işlem/iade testi, mutabakat ve geri dönüş planı tamamlanmalıdır. Bir değişkenin dolu olması entegrasyonun çalıştığını kanıtlamaz.
