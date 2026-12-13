import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'İade ve değişim',
  description: 'ATLASEN sipariş sonrası destek, iade talebi ve değişim süreci hakkında bilgi.',
  alternates: { canonical: '/returns' },
};

const steps = [
  { number: '01', title: 'Siparişini bul', body: 'Hesabına giriş yap ve taşıyıcı tarafından teslim edildiği doğrulanan ürün satırlarını seç. Kısmi gönderilerde yalnızca ulaşan ürünler görünür.' },
  { number: '02', title: 'Ürün ve nedeni belirt', body: 'İade veya değişim talebine dahil etmek istediğin ürünleri ve her ürün için ayrı nedeni seç. Açıklama eklemek incelemeyi hızlandırabilir.' },
  { number: '03', title: 'Tercihini paylaş', body: 'Ücret iadesi, ürün / beden değişimi veya mağaza kredisi tercihini iletebilirsin. Tercihin inceleme ve uygulanabilirlik kontrolü sonrasında teyit edilir.' },
  { number: '04', title: 'Durumu takip et', body: 'Talebin hesabındaki iade merkezinde görünür. Onay, iade adresi, taşıma adımı ve olası geri ödeme ayrı ayrı bildirilecektir.' },
];

const statuses = [
  ['Talep alındı', 'Kayıt oluşturuldu; henüz onay veya geri ödeme anlamına gelmez.'],
  ['İncelemede / onaylandı', 'Sipariş, ürün, pazar koşulları ve talep bilgileri kontrol edilir.'],
  ['Ürün yolda / teslim alındı', 'İade gönderisi için ilgili taşıma süreci başlatılmış ve ürün depoya ulaşmıştır. Bu durumlar yalnızca operasyon sistemi güncellediğinde gösterilir.'],
  ['Ürün incelendi', 'Depo kontrolü ve ürünün sonraki işlem kararı kaydedilir.'],
  ['İade tamamlandı', 'İade işlemi sağlayıcı ve finans mutabakatıyla doğrulanmıştır. Banka / kart ekstresine yansıma süresi ödeme kuruluşuna ve bankaya göre değişebilir.'],
];

export default function ReturnsPage() {
  return <main className="catalog-shell service-page returns-page">
    <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><nav className="service-header-nav"><Link className="catalog-back" href="/account">Hesabım</Link><Link className="catalog-back" href="/shipping">Teslimat</Link><Link className="catalog-back" href="/">Ana sayfa</Link></nav></header>
    <section className="service-hero"><p className="eyebrow">AFTERCARE / CUSTOMER SERVICE</p><h1>İade ve değişim.<br /><i>Açık, adil, takip edilebilir.</i></h1><p>Bir sorun yaşadığında seni belirsizlikte bırakmamak istiyoruz. Talebini ürün bazında kaydediyor, inceleme ve sonraki adımları hesabından takip edilebilir hale getiriyoruz.</p><div className="service-hero-actions"><Link className="service-primary-link" href="/account">İade merkezine git <span aria-hidden="true">↗</span></Link><Link className="service-secondary-link" href="/account">Destek ekibine ulaş</Link></div></section>
    <section className="service-section"><div className="service-section-heading"><span>01 / PROCESS</span><h2>Nasıl işler?</h2></div><div className="service-step-grid">{steps.map((step) => <article className="service-step" key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.body}</p></article>)}</div></section>
    <section className="service-section service-section-tinted"><div className="service-section-heading"><span>02 / TRACKING</span><h2>Talep durumları</h2></div><div className="service-status-list">{statuses.map(([title, body], index) => <article key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>
    <section className="service-section"><div className="service-section-heading"><span>03 / DETAILS</span><h2>Talebini kolaylaştır</h2></div><div className="service-info-grid"><article><h3>Ürün bazında neden</h3><p>Her ürün için beden, kalite, hasar, yanlış ürün, renk, materyal veya açıklama farkını ayrı seçebilirsin. Böylece bir siparişteki farklı sorunlar tek bir genel açıklama altında kaybolmaz.</p></article><article><h3>Ürün durumu</h3><p>Etiket, kullanım ve ambalaj durumunu doğru belirt. Bu bilgiler ürün incelemesini kolaylaştırır; tek başına otomatik onay veya ret kararı oluşturmaz.</p></article><article><h3>Çözüm tercihi</h3><p>Değişim, mağaza kredisi veya ücret iadesi tercihini iletebilirsin. Uygulanabilirlik ürün, stok, pazar ve mevzuata göre kontrol edilir.</p></article><article><h3>Yasal hakların</h3><p>Bu bilgilendirme, yürürlükteki zorunlu tüketici haklarını sınırlamaz. Ürün, pazar ve satış kanalına göre geçerli şartlar sipariş anındaki kayıtlarla birlikte değerlendirilir.</p></article></div></section>
    <section className="service-notice"><p className="eyebrow">CURRENT SERVICE CONFIGURATION</p><h2>Şeffaflık önemli.</h2><p>Bu proje sürümünde iade talebi kayıt ve operasyon inceleme aşamasındadır. Otomatik kargo etiketi, otomatik iade onayı, depoya ürün kabulü ve ödeme iadesi entegrasyonları etkin değildir. Bu nedenle sayfada doğrulanmamış sabit iade günü, kargo ücreti veya geri ödeme süresi vaat edilmez. Pazar bazlı hukuki ve operasyonel kurallar onaylanmadan talep otomatik olarak kabul veya reddedilmez.</p><Link href="/account">Hesabımdaki talep durumunu görüntüle →</Link></section>
    <footer className="service-footer"><Link href="/help">Yardım merkezi</Link><Link href="/fit-guide">Beden rehberi</Link><Link href="/care">Ürün bakımı</Link><Link href="/shipping">Teslimat bilgileri</Link><Link href="/privacy">Gizlilik</Link></footer>
  </main>;
}
