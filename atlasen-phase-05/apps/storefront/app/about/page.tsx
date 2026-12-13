import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ATLASEN hakkında',
  description: 'ATLASEN tasarım yaklaşımı: form, materyal ve gündelik kullanım arasında dengeli, bilinçli bir ilişki.',
  alternates: { canonical: '/about' },
};

const principles = [
  { number: '01', title: 'Form', copy: 'Oran, siluet ve hacim; yalnızca görünüş için değil, hareket ve kullanım deneyimi için düşünülür.' },
  { number: '02', title: 'Materyal', copy: 'Doku, ağırlık, dayanım ve bakım ihtiyacı ürünün nasıl hissedildiği kadar nasıl yaşlanacağını da belirler.' },
  { number: '03', title: 'Anlam', copy: 'Bir parçanın tasarım kararı, kullanım amacı ve doğrulanmış ürün bilgisi birbiriyle tutarlı olmalıdır.' },
];

export default function AboutPage() {
  return (
    <main className="catalog-shell service-page about-page">
      <header className="catalog-header">
        <Link className="catalog-wordmark" href="/">ATLASEN</Link>
        <nav className="service-header-nav" aria-label="Sayfa navigasyonu">
          <Link className="catalog-back" href="/products">Koleksiyon</Link>
          <Link className="catalog-back" href="/contact">İletişim</Link>
          <Link className="catalog-back" href="/">Ana sayfa</Link>
        </nav>
      </header>

      <section className="service-hero">
        <p className="eyebrow">THE ATLASEN POINT OF VIEW / EST. AS A DESIGN PRACTICE</p>
        <h1>Formun ardında<br /><i>bir düşünce var.</i></h1>
        <p>ATLASEN; mimari düşünce, çağdaş ifade ve gündelik kullanım arasındaki ilişkiyi araştıran bağımsız bir tasarım yaklaşımıdır. Bizim için bir parçanın karakteri, yalnızca ilk bakışta nasıl göründüğüyle değil; nasıl hissettirdiği, nasıl kullanıldığı ve zaman içinde nasıl karşılık bulduğuyla şekillenir.</p>
        <div className="service-hero-actions">
          <Link className="service-primary-link" href="/products">Koleksiyonu keşfet <span aria-hidden="true">↗</span></Link>
          <Link className="service-secondary-link" href="/fit-guide">Beden ve kalıp rehberi</Link>
        </div>
      </section>

      <section className="service-section">
        <div className="service-section-heading"><span>01 / DESIGN PRINCIPLES</span><h2>Tasarım yaklaşımı</h2></div>
        <div className="about-principles">
          {principles.map((principle) => (
            <article className="about-principle" key={principle.number}>
              <span>{principle.number}</span>
              <h3>{principle.title}</h3>
              <p>{principle.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="service-section">
        <div className="service-section-heading"><span>02 / THE ATLASEN WARDROBE</span><h2>Üç dil, tek bir gardırop.</h2></div>
        <div className="service-info-grid">
          <article><h3>Çağdaş klasik</h3><p>Klasik giyimin oran ve denge anlayışı; güncel kalıplar, sade çizgiler ve kolay kombinlenen parçalarla yeniden yorumlanır.</p></article>
          <article><h3>Lüks sokak giyimi</h3><p>Sokak giyiminin rahatlığı ve hareket özgürlüğü, daha rafine siluetler ve materyal kararlarıyla bir araya gelir.</p></article>
          <article><h3>Katmanlı kullanım</h3><p>Hoodie, tişört ve pantolon gibi parçalar birlikte bir set oluştururken tek başına da gardıropta yer bulacak şekilde düşünülür.</p></article>
          <article><h3>Dengeli renk</h3><p>Krem, yeşil, mavi ve toprak tonları; ana parçalar arasında uyum kuran, sezonlar boyunca birlikte kullanılabilen bir palet oluşturur.</p></article>
        </div>
      </section>

      <section className="service-section service-section-tinted">
        <div className="service-section-heading"><span>03 / PRODUCT CLARITY</span><h2>İyi deneyim, doğru bilgiyle başlar.</h2></div>
        <div className="service-info-grid">
          <article><h3>Ürünü tanı</h3><p>Ürün sayfalarında yer alan materyal, ölçü, kalıp ve bakım bilgilerini satın alma kararından önce incele. Doğrulanmamış ölçü veya teknik özellik yayınlanmaz.</p><Link href="/fit-guide">Beden rehberini incele →</Link></article>
          <article><h3>Uzun süreli kullanım</h3><p>Ürünün kendi bakım etiketi ve doğrulanmış bakım talimatı önceliklidir. Genel öneriler hiçbir zaman ürün etiketinin yerine geçmez.</p><Link href="/care">Bakım rehberini incele →</Link></article>
          <article><h3>Şeffaf satış sonrası</h3><p>Gönderi hareketleri, iade talebi ve doğrulanmış operasyon adımları tamamlanmadan tamamlanmış gibi gösterilmez.</p><Link href="/returns">İade sürecini incele →</Link></article>
          <article><h3>İhtiyaç duyduğunda destek</h3><p>Siparişin veya ürününle ilgili konuları hesap içinden destek kaydı açarak takip edebilirsin. Gizli ödeme ve doğrulama bilgilerini mesajla paylaşma.</p><Link href="/contact">İletişim ve destek →</Link></article>
        </div>
      </section>

      <section className="service-notice">
        <p className="eyebrow">A NOTE ON TRANSPARENCY</p>
        <h2>İddialar değil, doğrulanabilir bilgi.</h2>
        <p>Üretim yeri, sürdürülebilirlik, sertifika, materyal bileşimi ve ürün performansı gibi bilgiler yalnızca doğrulanmış kayıtlarla desteklendiğinde paylaşılmalıdır. Bu sayfa belirli bir sertifika, fabrika, üretim kapasitesi veya tedarik zinciri iddiasında bulunmaz.</p>
        <Link href="/help">Yardım merkezini ziyaret et →</Link>
      </section>

      <footer className="service-footer">
        <Link href="/products">Koleksiyon</Link><Link href="/help">Yardım merkezi</Link><Link href="/contact">İletişim</Link><Link href="/privacy">Gizlilik</Link>
      </footer>
    </main>
  );
}
