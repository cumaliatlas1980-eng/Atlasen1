# Ürün verisi kalite kontrolü — iade azaltma standardı

Her ürün/varyant yayımlanmadan önce ürün sahibi ve kalite sorumlusu bu kontrolü tamamlamalı. Bilinmeyen alan boş kalır; tahminle doldurulmaz.

## 1. Ürün kimliği ve varyant doğruluğu

- [ ] Ürün adı, model kodu, SKU ve barkod birbiriyle eşleşiyor.
- [ ] Renk, beden, materyal ve diğer varyant seçenekleri gerçek fiziksel numuneyi yansıtıyor.
- [ ] Fotoğraf ve açıklama doğru varyanta bağlı; başka rengin/bedenin görseli yanlışlıkla kullanılmıyor.
- [ ] Ürün fotoğrafları doğru sırada; ön, arka, detay ve ölçek referansı yeterli.
- [ ] Görsellerin renk profili ve beyaz ayarı tutarlı; bilinçli post-prodüksiyon rengi değiştirmiyor.
- [ ] Ürün sayfasındaki örnek/konsept görsel, satılan gerçek ürün fotoğrafı gibi sunulmuyor.

## 2. Fit, beden ve ölçüm

- [ ] Ürün fiziksel numuneden gerçek ölçüm yöntemiyle ölçüldü.
- [ ] Giysi ölçüsü ile vücut ölçüsü ayrı anlatıldı.
- [ ] Ölçüm noktaları, birim (CM), tolerans ve düz zemin/gerginlik yöntemi kaydedildi.
- [ ] Her beden/varyantın ölçüsü ayrı kontrol edildi; tek beden verisi tüm ürünlere kopyalanmadı.
- [ ] Kalıp profili SLIM / REGULAR / RELAXED / OVERSIZED olarak numuneye göre seçildi.
- [ ] Esneme seviyesi kumaş testine göre seçildi.
- [ ] Kumaş gramajı (GSM) gerçek teknik veriden alındı.
- [ ] Fit notu, ürünün gerçek kullanım payını ve katman uyumunu abartmadan anlatıyor.
- [ ] QA onayı sonrası `fitDataVerifiedAt` ve `fitDataRevision` güncellendi.

## 3. Materyal, renk ve bakım

- [ ] Lif bileşimi ve yüzdeler üretici/etiket belgesinden doğrulandı.
- [ ] Kumaş ağırlığı, esneme, astar, kaplama, dokuma/örme ve yüzey bilgisi doğru.
- [ ] Aksesuar, fermuar, düğme, baskı, nakış ve kaplama bilgisi eksiksiz.
- [ ] Bakım talimatı ürün etiketinden alındı; genel tavsiye olarak uydurulmadı.
- [ ] Renk, gün ışığı ve iç mekân ışığında kontrol edildi.
- [ ] Materyal hissini tarif eden kelimeler fiziksel numuneyle uyumlu.

## 4. Fiyat, stok ve teslimat sözü

- [ ] Aktif pazar, para birimi, fiyat ve geçerlilik tarihleri doğru.
- [ ] İndirim/karşılaştırma fiyatı gerçek ve onaylı.
- [ ] Satılabilir stok, rezerve ve karantina stoktan ayrılmış.
- [ ] Teslimat aralığı ancak gerçek taşıyıcı/operasyon verisiyle gösteriliyor.
- [ ] Vergi ve kargo kuralı ilgili pazar/posta kodu için onaylı.
- [ ] Ürün sayfası kesin teslimat günü veya iade süresi uydurmuyor.

## 5. Yayın onayı

- [ ] Ürün yöneticisi içeriği kontrol etti.
- [ ] Kalite sorumlusu teknik özellikleri onayladı.
- [ ] Görsel/telif kullanım hakkı doğrulandı.
- [ ] Mobil ve masaüstünde kart, ürün detay, sepet bağlantısı test edildi.
- [ ] Erişilebilir alt metin ve klavye erişimi kontrol edildi.
- [ ] Son revizyon ve sorumlu kişi kayıt altına alındı.

## 6. İade geri besleme döngüsü

İade nedenleri `WRONG_SIZE`, `QUALITY_ISSUE`, `DAMAGED_ITEM`, `INCORRECT_ITEM`, `COLOR_DIFFERENT`, `MATERIAL_EXPECTATION` ve `DESCRIPTION_MISMATCH` olarak SKU/varyant bazında izlenir. Haftalık toplantıda en çok yükselen 10 ürüne sahip atanır; aksiyon, son tarih, düzeltme ve 2-4 hafta sonraki KPI sonucu kaydedilir. İade talebini zorlaştırmak, iade seçeneğini gizlemek veya müşteriyi yasal hakkından vazgeçmeye zorlamak bir iyileştirme yöntemi değildir.
