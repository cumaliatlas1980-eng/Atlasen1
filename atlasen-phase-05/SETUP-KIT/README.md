# ATLASEN SETUP-KIT — kullanıcı dostu kurulum ve entegrasyon paketi

Bu klasör, ana kod tabanından ayrı olarak ilk kurulumda neyin hangi sırayla yapılacağını, hangi bilgilerin alınacağını, hangi dosyanın nereye bağlanacağını ve hangi güvenlik kontrollerinin geçilmesi gerektiğini açıklar. Veritabanı, ürün fit bilgisi, entegrasyonlar, operasyon ve üretime hazırlık rehberleri burada tek yerde toplanır.

> **Önemli:** Bu paket canlı mağaza açma düğmesi değildir. Ödeme, kargo, e-posta/SMS, vergi ve hukuki pazar kuralları gerçek sağlayıcı hesabı, sözleşme, test ve onay gerektirir. Secret değerleri kaynak koda yazılmaz. `.env` dosyası repoya yüklenmez.

## En kısa yerel kurulum

1. Node.js **24.15 veya üstü**, pnpm 10 ve Docker Compose v2 kur.
2. İlk yönlendirme: `START-HERE.md`.
3. Windows PowerShell: `./SETUP-KIT/scripts/01-local-bootstrap.ps1`. macOS/Linux/Git Bash: `bash SETUP-KIT/scripts/01-local-bootstrap.sh`.
4. Script `.env` dosyasını yalnızca dosya yoksa oluşturur, güçlü yerel secret üretir, PostgreSQL/Redis'i başlatır, bağımlılıkları kurar ve Prisma Client/şema kontrollerini çalıştırır. Var olan `.env` dosyası korunur.
5. `pnpm-lock.yaml` yoksa ilk `pnpm install` dosyayı oluşturur; bu dosyayı Git'e ekle. Sonraki kurulumlarda `--frozen-lockfile` kullanılır.
6. **Yalnızca boş localhost veritabanında** `bash SETUP-KIT/database/02-create-fresh-database-baseline.sh` çalıştır. Script Prisma schema'dan `0_init` üretir, özel CHECK/trigger/view SQL'lerini ekler ve tarihî parçaları arşivler. Supabase veya dolu veritabanında bu script'i çalıştırma.
7. `pnpm db:status`, `pnpm db:validate`, `pnpm verify:syntax` kontrollerini çalıştır; ardından `pnpm dev`.

Tam, Prisma uyumlu DDL'yi SQL Editor'e elle kopyalanmış parçalı bir dosya olarak tutmuyoruz; bu şema drift riski doğurur. `database/00-postgres-preflight.sql` sadece salt-okunur bağlantı/şema kontrolüdür. Yeni şemanın tamamı guarded Prisma baseline script'inden oluşturulur.

## Çalışma alanları

| Klasör | Ne için? | Ne yapmalısın? |
|---|---|---|
| `database/` | PostgreSQL ve Prisma başlangıcı | `00-postgres-preflight.sql` ile bağlantıyı kontrol et; yeni boş local DB için `02-create-fresh-database-baseline.sh` kullan; mevcut DB için migration tarihçesini doğrula. |
| `integrations/` | Ödeme, kargo, e-posta ve nesne depolama | Sağlayıcı hesabı/anahtarını edin, sandbox testi yap, webhook URL ve imza doğrulamasını ekle. |
| `operations/` | İade, ürün kalite, katalog ve canlıya geçiş | `PRODUCT-DATA-QA-CHECKLIST.md` ürün yayımlama kontrolü; `RETURNS-REDUCTION-PLAYBOOK.md` kök neden yönetimi; `RETURN-ANALYTICS.md` SKU/varyant KPI takibi. |
| `scripts/` | Yerel kurulum otomasyonu | Sadece geliştirme makinesinde çalıştır; production'da ayrıca onaylı deployment süreci kullan. |

## Yerel servis adresleri

- Storefront: `http://localhost:3000`
- API liveness: `http://localhost:4000/api/v1/health/live`
- API readiness: `http://localhost:4000/api/v1/health/ready`
- Admin shell: `http://localhost:3001` (işlem API'leri tamamlanmadan operasyon paneli değildir)
- API: `http://localhost:4000/api/v1`
- API dokümantasyonu: `http://localhost:4000/api/docs` (yalnızca development)
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Asla yapılmaması gerekenler

- Test anahtarını production'da veya production anahtarını local `.env` dosyasında kullanma.
- `.env`, private key, API token, webhook secret, müşteri verisi veya gerçek sipariş export'unu Git'e koyma.
- `migrate reset`, `db push --accept-data-loss` veya veri silen SQL'i canlı ortamda çalıştırma.
- Ödeme callback'ini yalnızca tarayıcı redirect'ine dayanarak başarılı sayma.
- Kargo takip numarası, ürün stok adedi, tahmini teslim tarihi veya iade tamamlandı durumunu sağlayıcı doğrulaması olmadan üretme.
- Kullanıcıdan yasal iade hakkından vazgeçmesini isteyen zorlayıcı arayüz kullanma.

## İade azaltma yaklaşımı

İade sayısını baskılayarak değil, yanlış beklentiyi satın almadan önce azaltarak düşür: gerçek ürün fotoğrafları, ölçülmüş beden/ürün tabloları, varyant bazında stok, materyal bileşimi, kumaş ağırlığı/gerginliği, model ölçüleri (onaylıysa), doğru renk gösterimi, bakım bilgisi, açık teslimat sözü ve neden bazında iade analitiği. İade talebini gizlemek veya zorlaştırmak bir kalite iyileştirmesi değildir.

## Ek dokümanlar

- `START-HERE.md` — ilk kurulumun adım adım akışı.
- `ENVIRONMENT-VARIABLES.md` — tüm ortam değişkenleri ve açılma koşulları.
- `database/00-postgres-preflight.sql` — SQL Editor için salt-okunur kontrol.
- `database/01-DATABASE-START-HERE.md` — yeni local DB, mevcut DB ve managed DB için karar ağacı ve komut sırası.
- `operations/PRODUCT-DATA-QA-CHECKLIST.md` — ürün içeriği, varyant, fit, materyal, fotoğraf, stok ve teslimat QA.
