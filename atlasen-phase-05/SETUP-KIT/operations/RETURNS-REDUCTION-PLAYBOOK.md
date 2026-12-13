# İade oranını düşürme ve iade operasyonu playbook'u

## Hedef tanımı

İade oranını `iade edilen adet / teslim edilmiş satılan adet` olarak ana KPI tanımla. Ayrıca `iade talebi / teslim edilmiş sipariş`, `beden kaynaklı iade / giyim satışı`, `hasar/kalite iadesi / teslim edilen adet`, `ürün sayfası içerik hatası` ve `iade başına maliyet` raporla. İptal ve teslim edilememe ile gerçek tüketici iadesini aynı KPI'da karıştırma.

## Satın alma öncesi veri kalitesi

- Her SKU/variant için onaylı ölçüm tablosu; ölçüm yöntemi, ölçen kişi, tolerans ve revizyon tarihi.
- Ürün bazlı kalıp adı, kesim, kumaş bileşimi, gramaj, esneme, astar, kapama ve şeffaflık bilgisi (test edilmişse).
- Fotoğraf kontrolü: doğal ışık, önden/arkadan/detay, ürünün gerçek rengi ve her varyantın ayrı görseli.
- Fotoğraftaki styling/aksesuarların ürüne dahil olup olmadığını yaz.
- Model bilgisi yalnızca izinli ve doğru ölçüm verisiyle, çekim tarihini/bedenini belirterek göster.
- Ürün sayfası metni üretim numunesiyle karşılaştırılmadan yayınlanmasın.
- Ürün ve varyant fiyat/stok verisi cache'den kesin gerçek gibi sunulmasın.
- Beden rehberi ürün grubu/fit profile göre versiyonlansın; herkese tek beden tablosu uygulanmasın.

## İade nedenlerinin analizi

- `WRONG_SIZE`: ürün grubu, varyant, beden, ölçüm aralığı, fit ve müşteri yorumunu çaprazla.
- `COLOR_DIFFERENT`: ürün görseli, ekran/ışık beklentisi, tedarikçi boya partisi ve renk QA sonuçlarını incele.
- `MATERIAL_EXPECTATION`: materyal bileşimi, gramaj, doku açıklaması ve gerçek numune karşılaştırması.
- `DESCRIPTION_MISMATCH`: yayın anındaki ürün metni/görseli sürümünü siparişe snapshot et.
- `DAMAGED_ITEM` / `QUALITY_ISSUE`: üretim lotu, paketleme partisi, depo ve taşıyıcı olayını ilişkilendir.
- `INCORRECT_ITEM`: SKU/variant picking scan ve paketleme doğrulamasını kontrol et.

## İade işlemi

- Talep alınması onay, iade etiketi, stok geri alımı veya para transferi değildir.
- Yetkili ekip, pazar bazlı hukuk ve ürün bazlı şartları kontrol eder.
- Müşteriye her statü değişiminde açık, doğru ve ölçülü bildirim ver.
- Depo kabulünde fotoğraf/seri-lot kanıtı, kondisyon, eksik parça ve ambalaj kaydı alın.
- `RESTOCK`, `QUARANTINE`, `REPAIR`, `RETURN_TO_VENDOR`, `WRITE_OFF` disposition seçenekleri ayrı tutulmalı.
- Refund, finansal sağlayıcıdan doğrulanmış sonuç gelene kadar `pending` durumunda kalmalı.
- İade talebi engellenmemeli; yasal haklar ve müşteri erişilebilirliği korunmalı.

## Haftalık kalite döngüsü

Pazartesi: en çok iade edilen 20 SKU / varyant. Çarşamba: numune ölçüm + fotoğraf/ürün içeriği QA. Cuma: aksiyon sahibi, son tarih ve ölçülebilir sonuç. Değişiklik sonrası cohort analizi yap; yalnızca düşük örneklemden sonuç çıkarma.
