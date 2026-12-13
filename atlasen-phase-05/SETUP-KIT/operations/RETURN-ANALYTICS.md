# İade analitiği ve ürün iyileştirme döngüsü

Bu modülün amacı iade talebini zorlaştırmak değil; müşterinin yanlış beden, yanlış beklenti, ürün kusuru veya yanlış sevkiyat nedeniyle iade etmek zorunda kalmasını önlemektir.

## SQL görünümleri

`ReturnRequestedRateBySku` görünümü SKU/varyant bazında teslim edilen birim, iade talep edilen birim ve fiziksel olarak teslim alınıp incelemeye giren birimleri ayırır. `requestedUnitRatePct` talep oranıdır; nihai iade veya refund oranı değildir. `receivedOrInspectedUnitRatePct` yalnızca `RECEIVED`, `INSPECTED`, `REFUNDED` durumlarını sayar; kapatılmış taleplerin ayrı incelenmesi gerekir.

```sql
SELECT *
FROM "ReturnRequestedRateBySku"
ORDER BY "requestedUnitRatePct" DESC, "requestedUnits" DESC
LIMIT 100;
```

SKU ve varyant bazında neden dağılımı:

```sql
SELECT "skuSnapshot", "variantId", "reasonCode", "requestedUnits", "requestCount"
FROM "ReturnReasonBySku"
ORDER BY "requestedUnits" DESC, "requestCount" DESC;
```

Görünümler müşteri adı, e-posta, adres veya serbest metin içermez ve `PUBLIC` rolünden SELECT yetkisi kaldırılmıştır. Analitik erişimi ayrı DB rolü veya güvenli BI bağlantısıyla verilmelidir. Uygulama rolüne gereksiz tablo/görünüm yetkisi tanımlamayın.

## KPI sözlüğü

| KPI | Formül | Ne anlatır? |
|---|---|---|
| Sipariş bazlı talep oranı | İade talebi açılmış teslim siparişi / teslim siparişi | Kaç sipariş sonrası müşteri çözüm arıyor? |
| Birim bazlı talep oranı | İade talep edilen adet / teslim edilen adet | Hacim ağırlıklı talep |
| Fiziksel iade kabul oranı | Teslim alınıp incelenmiş adet / teslim edilen adet | Depoya ulaşan iade |
| Beden kaynaklı talep oranı | `WRONG_SIZE` adet / teslim edilen adet | Fit/ölçü hatası sinyali |
| Kusur kaynaklı talep oranı | `QUALITY_ISSUE` + `DAMAGED_ITEM` adet / teslim edilen adet | Üretim/kalite problemi |
| Yanlış ürün oranı | `INCORRECT_ITEM` adet / teslim edilen adet | Picking/packing hatası |
| İade başına maliyet | Tersine lojistik + inceleme + yeniden paketleme + değer kaybı + destek maliyeti | Net ekonomik etki |

**Önemli:** İade talep oranı ile gerçek tamamlanmış iade oranını tek KPI gibi raporlamayın. İade statülerinin operasyon tarafından tutarlı ilerletilmesi gerekir. Veritabanında `CLOSED` durumunun sebebi henüz ayrı bir disposition code ile modellenmediğinden, bu durumdaki kayıtlar manuel rapor kontrolü gerektirir.

## Haftalık kalite toplantısı

1. En çok talep alan ilk 20 SKU ve varyantı incele.
2. Neden kodlarını önceki 4 hafta ve önceki sezonla karşılaştır.
3. `WRONG_SIZE` artmışsa ölçüm tablosu, kalıp notu, numune ve grading doğruluğunu kontrol et.
4. `COLOR_DIFFERENT` artmışsa tüm renkleri gerçek ışıkta, tutarlı beyaz ayarıyla yeniden çek.
5. `MATERIAL_EXPECTATION` artmışsa bileşim, gramaj, esneklik ve yüzey hissini ürün sayfasında doğru açıkla.
6. `QUALITY_ISSUE` artmışsa lot, tedarikçi, fabrika, QC kontrol noktası ve üretim tarihini eşleştir.
7. `INCORRECT_ITEM` artmışsa pick ve pack aşamalarında SKU/barkod çift tarama uygula.
8. Alınan aksiyonu, sorumlusunu, son tarihini ve 2-4 haftalık sonrasındaki KPI etkisini yazılı kaydet.

## Veri disiplini

- Bir fit tablosunu yalnızca gerçek ürünü ölçtükten ve QA onayladıktan sonra yayınla.
- Vücut ölçüsü ile giysi ölçüsünü karıştırma.
- Ölçüm yöntemi ve toleransı belirt; her varyantın ayrı ölçüsü olabilir.
- Her fit veri değişikliğinde `fitDataRevision` artır ve `fitDataVerifiedAt` yenile.
- İade müşteri notlarını BI tablolarına kopyalama; serbest metinlerde kişisel bilgi veya sağlık verisi olabilir.
- Kampanya, kanal, müşteri segmenti gibi kırılımları yalnızca hukuki dayanak ve amaç sınırı varsa işle.

İade oranını sıfıra indirmek gerçekçi veya garanti edilebilir bir hedef değildir. Sağlıklı hedef; talep ve tamamlanmış iade oranlarını kategori/SKU/beden bazında ölçerek, müşteri haklarını kısıtlamadan, kök nedenleri dönemsel olarak azaltmaktır.
