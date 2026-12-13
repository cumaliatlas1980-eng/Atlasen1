# Ödeme sağlayıcısı entegrasyon kontrol listesi

- Merchant onboarding / sözleşme ve web site uyum kontrolü tamamlanmış olmalı.
- Sandbox merchant ID, key, salt ve test kartları ayrı secret store'da tutulmalı.
- İstek imzası, callback imzası, amount, currency, merchant order reference, status ve idempotency sunucuda doğrulanmalı.
- Callback raw body gereksinimi sağlayıcının resmi dokümanıyla teyit edilmeli.
- Başarılı ödeme sadece callback/lookup mutabakatı sonrası siparişe uygulanmalı; browser redirect başarı kanıtı değildir.
- Tekrarlı callback, farklı payload, gecikmiş callback ve callback sırası ters senaryoları test edilmeli.
- Refund isteği ile refund sonucu ayrılmalı; refund provider transaction ID, amount, currency ve terminal status saklanmalı.
- Kısmi iade, çoklu ödeme, fazla/eksik tutar ve manuel chargeback uzlaştırma senaryoları kapsanmalı.
- Canlı geçiş için çift onay (teknik + finans), düşük tutarlı test ve rollback planı olmalı.

Projedeki PayTR kodu bir başlangıç adapter'ıdır; merchant sandbox doğrulaması olmadan canlı ödeme etkinleştirilmemelidir.
