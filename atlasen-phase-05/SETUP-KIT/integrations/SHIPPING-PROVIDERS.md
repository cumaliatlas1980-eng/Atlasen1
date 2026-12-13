# Kargo sağlayıcısı entegrasyon kontrol listesi

1. Sözleşme, gönderi bölgeleri, desi/ağırlık tarifesi, iade taşıması ve SLA koşullarını doğrula.
2. API auth, rate limit, test hesabı, etiket PDF formatı, takip URL biçimi ve webhook imza yöntemini kaydet.
3. Etiket satın alırken order shipment idempotency key kullan; aynı siparişe çift etiket alma.
4. Webhook'u imza + timestamp + replay koruması ile doğrula. Sağlayıcı event ID'lerini unique sakla.
5. Durum makinesi monoton ilerlemeli; geç gelen event daha ileri bir terminal durumu geriye çevirmemeli.
6. `DELIVERED` yalnızca güvenilir taşıyıcı event'iyle işaretlenmeli. Teslim edilemedi/iade edildi/hasar/istisna durumlarını ayrı tut.
7. İade gönderisi ayrı shipment relation ve takip koduyla izlenmeli.
8. Sandbox: etiket, iptal, webhook retry, yanlış imza, duplicate event, timeout ve provider outage testleri yapılmalı.

Gerçek taşıyıcı ve sözleşme bilgisi henüz bu dosyaya yazılmadı; sağlayıcı seçimi yapıldığında adapter eklenmeli.
