/* eslint-disable @next/next/no-img-element -- local, first-party SVG assets are served from the storefront origin. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { collection001Concepts } from '../lib/collection-001';
import { getProducts } from '../lib/catalog';
import { formatMoneyMinor } from '../lib/format-money';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'ATLASEN — Contemporary Fashion House',
  description: 'Contemporary Classic × Luxury Streetwear × Wearable Art. ATLASEN Collection 001.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ATLASEN — Form Follows Attitude',
    description: 'Çağdaş klasik, lüks sokak giyimi ve giyilebilir sanat.',
    url: '/',
  },
};

const categories = [
  { title: 'Kadın', subtitle: 'CONTEMPORARY TAILORING', href: '/products?category=women', image: '/collection-001/sculpted-tailoring-blazer.svg', alt: 'ATLASEN kadın çağdaş terzilik konsepti' },
  { title: 'Erkek', subtitle: 'MODERN EVERYDAY FORM', href: '/products?category=men', image: '/collection-001/menswear-overshirt.svg', alt: 'ATLASEN erkek modern overshirt konsepti' },
  { title: 'Unisex', subtitle: 'SIGNATURE STREETWEAR', href: '/products?category=unisex', image: '/collection-001/anatomical-heart-hoodie.svg', alt: 'ATLASEN unisex Anatomical Heart hoodie konsepti' },
];

const imageByCode: Record<string, string> = {
  'AT-001-U': '/collection-001/anatomical-heart-hoodie.svg',
  'AT-002-U': '/collection-001/star-map-heavy-tee.svg',
  'AT-003-U': '/collection-001/architectural-panel-trouser.svg',
  'AT-004-W': '/collection-001/sculpted-tailoring-blazer.svg',
  'AT-005-M': '/collection-001/menswear-overshirt.svg',
};

export default async function HomePage() {
  let liveProducts: Awaited<ReturnType<typeof getProducts>>['products'] = [];
  try {
    const catalog = await getProducts({ page: 1, pageSize: 8, sort: 'newest' });
    if (catalog.status === 'ok') liveProducts = catalog.products;
  } catch {
    // The editorial concept catalogue remains available when the live catalogue is offline.
  }

  return (
    <main className="shop-home">
      <div className="shop-announcement">
        <span>ATLASEN / INDEPENDENT FASHION HOUSE</span>
        <span>COLLECTION 001 — THE ART OF CONTRAST</span>
        <Link href="/about">Our point of view <span aria-hidden="true">↗</span></Link>
      </div>

      <header className="shop-header">
        <Link className="shop-wordmark" href="/" aria-label="ATLASEN ana sayfa">ATLASEN<span>®</span></Link>
        <nav className="shop-primary-nav" aria-label="Mağaza kategorileri">
          <Link href="/products">Yeni</Link>
          <Link href="/products?category=women">Kadın</Link>
          <Link href="/products?category=men">Erkek</Link>
          <Link href="/products?category=unisex">Unisex</Link>
          <Link href="/about">Marka</Link>
        </nav>
        <div className="shop-actions">
          <Link href="/products" aria-label="Ürün ara">Ara</Link>
          <Link href="/wishlist" aria-label="Favoriler">Favoriler</Link>
          <Link href="/account" aria-label="Hesabım">Hesap</Link>
          <Link href="/cart" aria-label="Sepet">Çanta</Link>
        </div>
        <details className="shop-mobile-menu">
          <summary aria-label="Menüyü aç veya kapat"><span>MENÜ</span><span aria-hidden="true">＋</span></summary>
          <nav aria-label="Mobil mağaza kategorileri">
            <Link href="/products">Yeni gelenler</Link>
            <Link href="/products?category=women">Kadın</Link>
            <Link href="/products?category=men">Erkek</Link>
            <Link href="/products?category=unisex">Unisex</Link>
            <Link href="/about">ATLASEN hakkında</Link>
            <Link href="/wishlist">Favoriler</Link>
            <Link href="/account">Hesabım</Link>
            <Link href="/cart">Sepet</Link>
          </nav>
        </details>
      </header>

      <section className="shop-hero" aria-labelledby="shop-hero-title">
        <img className="shop-hero-image" src="/collection-001/hero-editorial.svg" alt="ATLASEN Collection 001 için iki modelin yer aldığı mimari moda kampanyası konsepti" fetchPriority="high" width="1800" height="1200" />
        <div className="shop-hero-overlay" />
        <div className="shop-hero-content">
          <p className="shop-eyebrow">COLLECTION 001 / DESIGNED IN TÜRKİYE</p>
          <h1 id="shop-hero-title">Form follows<br /><i>attitude.</i></h1>
          <p>Contemporary Classic × Luxury Streetwear × Wearable Art.</p>
          <div className="shop-hero-actions">
            <Link href="/products" className="shop-button shop-button-dark">Koleksiyonu keşfet <span aria-hidden="true">↗</span></Link>
            <Link href="/about" className="shop-text-link">ATLASEN’in dünyası</Link>
          </div>
        </div>
        <div className="shop-hero-index"><span>ATLASEN / 001</span><span>FORM · MATERIAL · CHARACTER</span></div>
      </section>

      <section className="shop-category-section" aria-labelledby="shop-category-title">
        <div className="shop-section-topline"><span>SHOP BY CATEGORY</span><span>01 / THE WARDROBE</span></div>
        <div className="shop-section-heading">
          <h2 id="shop-category-title">Kendi formunu<br /><i>bul.</i></h2>
          <p>Farklı karakterler, aynı tasarım disiplini. Kadın, erkek ve unisex koleksiyonlarını keşfet.</p>
        </div>
        <div className="shop-category-grid">
          {categories.map((category, index) => (
            <Link className="shop-category-card" href={category.href} key={category.title}>
              <div className="shop-category-image">
                <img src={category.image} alt={category.alt} width="900" height="1125" loading="lazy" decoding="async" />
                <span>0{index + 1} / ATLASEN</span>
                <b aria-hidden="true">↗</b>
              </div>
              <div className="shop-category-meta"><h3>{category.title}</h3><span>{category.subtitle}</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="shop-product-section" aria-labelledby="shop-product-title">
        <div className="shop-section-topline"><span>THE FIRST EDITION</span><span>02 / COLLECTION 001</span></div>
        <div className="shop-section-heading shop-product-heading">
          <h2 id="shop-product-title">İlk seçki.</h2>
          <Link href="/products" className="shop-inline-link">Tüm tasarımları gör <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="shop-product-grid">
          {liveProducts.length > 0 ? liveProducts.slice(0, 8).map((product) => {
            const variant = product.variants.find((item) => item.price !== null);
            const price = variant?.price;
            return (
              <article className="shop-product-card" key={product.id}>
                <Link href={`/products/${encodeURIComponent(product.slug)}`}>
                  <div className="shop-product-image">
                    {product.media[0]?.imageUrl
                      ? <img src={product.media[0].imageUrl} alt={product.media[0].altText ?? product.name} width="900" height="1125" loading="lazy" decoding="async" />
                      : <img src="/collection-001/object-study.svg" alt="" width="900" height="1125" loading="lazy" decoding="async" />}
                  </div>
                  <div className="shop-product-meta"><h3>{product.name}</h3><span>{price ? formatMoneyMinor(price.amountMinor, price.currency, 'tr-TR') : 'Fiyat açıklanacak'}</span></div>
                  <p className="shop-product-state">ATLASEN / RELEASED PIECE</p>
                </Link>
              </article>
            );
          }) : collection001Concepts.map((piece) => (
            <article className="shop-product-card" key={piece.code}>
              <Link href={`/products?category=${piece.audience === 'WOMENSWEAR' ? 'women' : piece.audience === 'MENSWEAR' ? 'men' : 'unisex'}`}>
                <div className="shop-product-image">
                  <img src={imageByCode[piece.code] ?? '/collection-001/object-study.svg'} alt={piece.alt} width="900" height="1125" loading="lazy" decoding="async" />
                  <span className="shop-concept-pill">DESIGN CONCEPT</span>
                </div>
                <div className="shop-product-meta"><h3>{piece.name}</h3><span>{piece.target}</span></div>
                <p className="shop-product-state">DEVELOPMENT / 001 · {piece.code}</p>
              </Link>
            </article>
          ))}
        </div>
        {!liveProducts.length && <p className="shop-concept-disclaimer">Bu seçki ürün geliştirme konseptlerinden oluşur; satışa açık stok, kesin materyal veya fiyat beyanı değildir.</p>}
      </section>

      <section className="shop-signature-banner" aria-labelledby="shop-signature-title">
        <div className="shop-signature-art"><img src="/collection-001/anatomical-heart-hoodie.svg" alt="Anatomical Heart Zip Hoodie tasarım konsepti" width="900" height="1125" loading="lazy" /></div>
        <div className="shop-signature-copy">
          <p className="shop-eyebrow">SIGNATURE / THE ART OF CONTRAST</p>
          <h2 id="shop-signature-title">Detayda<br /><i>karakter.</i></h2>
          <p>Uzaktan sade. Yakından özgün. Giyildiğinde rahat. ATLASEN’in tasarım dili, formu ve işçiliği aynı çizgide buluşturur.</p>
          <Link href="/products?category=unisex" className="shop-button shop-button-light">İmza tasarımları keşfet <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="shop-brand-note">
        <p className="shop-eyebrow">ATLASEN / OUR DESIGN LANGUAGE</p>
        <h2>Contemporary Classic<br /><i>meets</i> Luxury Streetwear.</h2>
        <div><p>Giyilebilir konfor, mimari detaylar ve zamansız estetik. Her parçanın bir tasarım gerekçesi, her koleksiyonun kendine özgü bir karakteri var.</p><Link href="/about" className="shop-inline-link">Marka hikâyesi <span aria-hidden="true">↗</span></Link></div>
      </section>

      <footer className="shop-footer">
        <div className="shop-footer-main"><Link className="shop-wordmark" href="/">ATLASEN</Link><p>Independent by design.<br />Designed in Türkiye.</p></div>
        <div className="shop-footer-column"><span>DISCOVER</span><Link href="/products">Koleksiyon</Link><Link href="/products?category=women">Kadın</Link><Link href="/products?category=men">Erkek</Link><Link href="/products?category=unisex">Unisex</Link><Link href="/about">Marka</Link></div>
        <div className="shop-footer-column"><span>CLIENT CARE</span><Link href="/shipping">Kargo</Link><Link href="/returns">İade</Link><Link href="/help">Yardım</Link><Link href="/contact">İletişim</Link><Link href="/privacy">Gizlilik</Link></div>
        <div className="shop-footer-bottom"><span>© ATLASEN 2026</span><span>FORM FOLLOWS ATTITUDE</span><button type="button" className="shop-footer-cookie" onClick={() => window.dispatchEvent(new CustomEvent('atlasen:open-cookie-preferences'))}>Çerez tercihleri</button></div>
      </footer>
    </main>
  );
}
