import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'İletişim ve destek',
  description: 'ATLASEN sipariş, teslimat, iade ve ürün soruları için doğrulanmış müşteri destek kanalları.',
  alternates: { canonical: '/contact' },
};

const channels = [
  { number: '01', title: 'Sipariş ve teslimat', body: 'Sipariş numaranı, paket hareketlerini ve doğrulanmış gönderi olaylarını hesabından görüntüle.', href: '/account', action: 'Hesabıma git' },
  { number: '02', title: 'İade ve değişim', body: 'Teslim edilmiş sipariş kalemleri için iade talebi oluştur; talep durumunu ve müşteriye açık olay geçmişini takip et.', href: '/returns', action: 'İade sürecini incele' },
  { number: '03', title: 'Ürün ve beden', body: 'Kalıp, ölçü ve bakım bilgilerini sipariş vermeden önce inceleyerek doğru ürünü seçmene yardımcı olacak rehberlere ulaş.', href: '/fit-guide', action: 'Beden rehberini aç' },
  { number: '04', title: 'Genel sorular', body: 'Sık sorulan sorular ve mevcut müşteri destek süreci hakkında açıklamalara göz at.', href: '/help', action: 'Yardım merkezini aç' },
];

export default function ContactPage() {
  return (
    <main className="catalog-shell service-page contact-page">
      <header className="catalog-header">
        <Link className="catalog-wordmark" href="/">ATLASEN</Link>
        <nav className="service-header-nav" aria-label="Sayfa navigasyonu">
          <Link className="catalog-back" href="/about">Marka hakkında</Link>
          <Link className="catalog-back" href="/help">Yardım merkezi</Link>
          <Link className="catalog-back" href="/">Ana sayfa</Link>
        </nav>
      </header>

      <section className="service-hero">
        <p className="eyebrow">CUSTOMER CARE / CONTACT</p>
        <h1>Doğru kanala,<br /><i>doğru destek.</i></h1>
        <p>Sipariş, ürün, teslimat veya iade konularında aşağıdaki doğrulanmış site akışlarını kullan. Hesapla ilişkili bir konu için oturum açarak destek talebi oluşturabilir ve yanıtları aynı yerden takip edebilirsin.</p>
        <div className="service-hero-actions">
          <Link className="service-primary-link" href="/account">Hesap içi destek <span aria-hidden="true">↗</span></Link>
          <Link className="service-secondary-link" href="/help">Sık sorulan sorular</Link>
        </div>
      </section>

      <section className="service-section">
        <div className="service-section-heading"><span>01 / SUPPORT ROUTES</span><h2>Konuna göre destek yolu</h2></div>
        <div className="contact-route-grid">
          {channels.map((channel) => (
            <article className="contact-route" key={channel.number}>
              <span>{channel.number}</span>
              <h3>{channel.title}</h3>
              <p>{channel.body}</p>
              <Link href={channel.href}>{channel.action} <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="service-notice">
        <p className="eyebrow">ACCOUNT-BASED SUPPORT</p>
        <h2>Konuşmaların tek yerde kalsın.</h2>
        <p>Hesap içi destek talepleri, doğrulanmış oturumunla ilişkilendirilir. Kart numarası, kart güvenlik kodu, parola, tek kullanımlık kod veya gizli anahtarları hiçbir destek mesajında paylaşma. Bu sayfada henüz doğrulanmış bir telefon numarası veya e-posta adresi yayınlanmadığından üçüncü taraf iletişim bilgisi gösterilmez.</p>
        <Link href="/account">Güvenli destek alanını aç →</Link>
      </section>

      <footer className="service-footer">
        <Link href="/about">ATLASEN hakkında</Link><Link href="/help">Yardım merkezi</Link><Link href="/shipping">Teslimat</Link><Link href="/returns">İade ve değişim</Link>
      </footer>
    </main>
  );
}
