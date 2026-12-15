# ATLASEN CONNECT — Tek bağlantı merkezi

Bu klasör, ATLASEN'in bütün dış servislerini tek ve anlaşılır bir kurulum noktasında toplar.

## Tek dosya kuralı

Düzenleyeceğin tek şablon dosya repository kökündeki **[.env.example](../../.env.example)** dosyasıdır.

1. Bu dosyayı repository köküne `.env` adıyla kopyala.
2. Yalnızca kullandığın servislerin boş alanlarını kendi sağlayıcı panellerinden aldığın bilgilerle doldur.
3. `.env` dosyası .gitignore tarafından hariç tutulur. Gerçek anahtarları GitHub'a commit etme.
4. `pnpm env:check` çalıştır. Komut değerleri yazdırmadan eksik ve riskli değişken adlarını denetler.
5. Vercel'de aynı isimleri Project → Settings → Environment Variables alanına ayrı ayrı ekle. Gizli değerlerin türünü **Sensitive** seç; Development, Preview ve Production kapsamlarını ayrı yönet.
6. Yeni Vercel environment değişkenlerinden sonra yeni deployment gerekir.

## Kapsam

Neon/PostgreSQL, Redis, OAuth/MFA, PayTR, iyzico, Stripe, kargo, e-posta/SMS, Klaviyo, HubSpot, PostHog, Sentry, medya depolama, Canva, Creative Claw, Everygen, Magnific, HeyGen, Higgsfield, ElevenLabs, Daybreak ve AI sağlayıcılarının değişkenleri tek şablonda gruplandırılmıştır.

## Güvenlik

- NEXT_PUBLIC_ yalnızca tarayıcıya açılması güvenli olan tanımlayıcılar içindir. API key, password, token, private key veya DB URL hiçbir zaman bu önekle adlandırılmamalıdır.
- ChatGPT eklentisinin bağlı olması web uygulamasının API erişimine sahip olduğu anlamına gelmez. Sağlayıcının resmi API erişimi ve izinleri ayrıca gerekir.
- Üretim DB'sine bağlamadan önce monorepo Prisma şeması ayrı Neon staging branch üzerinde doğrulanmalıdır.
- Canlı ödeme, gerçek sipariş, admin yazma yetkisi, müşteri e-postası ve otomatik güvenlik engellemesi test/uyum kapıları geçilmeden açılmaz.
- Anahtarları ChatGPT sohbetine yazma. Yerel .env dosyası veya Vercel'in şifreli değişken kasasını kullan.

## İlk kurulum

```bash
cp .env.example .env
pnpm env:check
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
pnpm env:check
```

Boş servis alanları bağlı değil kabul edilir. Dashboard'da yalnızca gerçek API doğrulaması tamamlanan entegrasyonlar Connected gösterilmelidir.
