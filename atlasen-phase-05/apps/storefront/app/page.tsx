import type { Metadata } from 'next';
import Link from 'next/link';
import { getProducts } from '../lib/catalog';
import { designConcepts } from '../lib/concepts';
import { formatMoneyMinor } from '../lib/format-money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ATLASEN — Form, materyal, karakter',
  description: 'Türkiye’den doğan ATLASEN; çağdaş klasik, lüks sokak giyimi ve mimari tasarım anlayışını gündelik parçalarla buluşturur.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ATLASEN — Form, materyal, karakter',
    description: 'Mimari formdan ilham alan, gündelik hayata uyarlanan çağdaş giyim.',
    url: '/',
    images: [{ url: 'https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ATLASEN — Form, materyal, karakter',
    description: 'Mimari formdan ilham alan, gündelik hayata uyarlanan çağdaş giyim.',
    images: ['https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg'],
  },
};

const principles = [
  { index: '01', title: 'Form', copy: 'Dengeli oranlar, güçlü siluetler ve hareket özgürlüğü. Tasarım yalnızca görünüş değil, kullanım biçimidir.' },
  { index: '02', title: 'Materyal', copy: 'Doku, ağırlık ve katman. Her kumaş seçimi hissiyat, dayanım ve mevsim geçişleriyle birlikte düşünülür.' },
  { index: '03', title: 'Karakter', copy: 'Kısa ömürlü trendlerin ötesinde; tek başına da, bir setin parçası olarak da güçlü duran tasarımlar.' },
];

const directions = [
  { number: '01', title: 'Kadın', copy: 'Çağdaş terzilik, rahat oranlar ve mimari dikiş çizgileri.', tone: 'sand', image: 'https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg', imageAlt: 'ATLASEN kadın koleksiyonu için espresso blazer ve taş tonlu geniş paça pantolon konsepti', tag: 'WOMEN / SILHOUETTE STUDY', href: '/products?category=women' },
  { number: '02', title: 'Unisex', copy: 'Katmanlı günlük formlar ve güçlü, dengeli siluetler.', tone: 'sage', image: 'https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg', imageAlt: 'ATLASEN unisex koleksiyonu için zeytin overshirt ve geniş paça pantolon konsepti', tag: 'UNISEX / EVERYDAY LAYER', href: '/products?category=unisex' },
  { number: '03', title: 'Signature', copy: 'Anatomik detaylar ve yakından keşfedilen özel işçilik.', tone: 'blue', image: 'https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg', imageAlt: 'ATLASEN Anatomical Heart fermuarlı hoodie tasarım konsepti', tag: 'SIGNATURE / DESIGN CONCEPT', href: '/concepts/anatomical-heart-zip-hoodie' },
];

export default async function HomePage() {
  const catalog = await getProducts({ page: 1, pageSize: 4, sort: 'newest' });
  const catalogAvailable = catalog.status === 'ok';
  const featured = catalogAvailable ? catalog.products.slice(0, 4) : [];

  return (
    <main className="site-shell">
      <div className="utility-strip"><span>INDEPENDENT DESIGN · TÜRKİYE</span><span>FORM / MATERIAL / EVERYDAY LIFE</span></div>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="ATLASEN ana sayfa">ATLASEN<span>®</span></Link>
        <nav aria-label="Ana navigasyon" className="primary-nav">
          <Link href="/products?sort=newest">Yeni gelenler</Link><Link href="/products?category=women">Kadın</Link><Link href="/products?category=unisex">Unisex</Link><Link href="/products">Koleksiyon</Link><Link href="/designers">Tasarım & üretim</Link><Link href="/about">Marka</Link>
        </nav>
        <div className="header-actions"><Link href="/products">Keşfet</Link><Link href="/fit-guide">Kalıp</Link><Link href="/cart" aria-label="Sepet">Sepet</Link><Link href="/account" aria-label="Hesap">Hesap</Link></div>
        <details className="mobile-menu"><summary aria-label="Menüyü aç">Menü <span aria-hidden="true">＋</span></summary><nav aria-label="Mobil navigasyon"><Link href="/products?sort=newest">Yeni gelenler</Link><Link href="/products?category=women">Kadın</Link><Link href="/products?category=unisex">Unisex</Link><Link href="/products">Koleksiyon</Link><Link href="/designers">Tasarımcı ol</Link><Link href="/about">Marka hakkında</Link><Link href="/fit-guide">Beden ve kalıp</Link><Link href="/contact">İletişim</Link><Link href="/help">Yardım merkezi</Link><Link href="/account">Hesabım</Link></nav></details>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">COLLECTION 001 / DESIGNED IN TÜRKİYE</p>
          <h1 id="hero-title">Giyilebilir<br /><em>bir</em> duruş.</h1>
          <p className="hero-description">Çağdaş klasik ile lüks sokak giyiminin kesişimi. Mimari çizgiler, dengeli renkler ve her gün yeniden giyilmek için tasarlanan parçalar.</p>
          <div className="hero-actions">
            <Link className="underlined-link" href="/products">Mağazayı keşfet <span aria-hidden="true">↗</span></Link>
            <Link className="quiet-link" href="/about">ATLASEN'in hikâyesi</Link>
          </div>
          <div className="hero-color-note"><span>COLOR STUDY / 001</span><div className="hero-swatches" aria-label="Krem, adaçayı yeşili, derin mavi ve toprak tonları"><i className="swatch-cream" /><i className="swatch-sage" /><i className="swatch-blue" /><i className="swatch-clay" /></div></div>
        </div>
        <div className="hero-art">
          
          <img
            className="hero-art-image"
            src="https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg"
            alt="ATLASEN'in krem, adaçayı ve mavi tonlarında mimari moda editoryal kampanya konsepti"
            fetchPriority="high"
            decoding="async"
          />
          <span className="hero-art-shade" aria-hidden="true" />
          <span className="hero-index">01 — 04 / ATLASEN</span>
          <span className="hero-side-note">FORM FOLLOWS FEELING</span>
          <span className="hero-art-caption">EDITORIAL STUDY / 001</span>
        </div>
      </section>

      <section className="featured-section concept-showcase" aria-labelledby="featured-title">
        <div className="section-label"><span>THE FIRST EDITION</span><span>02 / SELECTED PIECES</span></div>
        <div className="featured-heading"><h2 id="featured-title">Seçili<br /><i>parçalar.</i></h2><Link className="underlined-link" href="/products">Mağazayı keşfet <span aria-hidden="true">↗</span></Link></div>
        {featured.length > 0 ? <div className="featured-grid">
          {featured.map((product, index) => {
            const variant = product.variants.find((item) => item.price !== null);
            const price = variant?.price;
            return <article className="featured-card" key={product.id}>
              <Link href={`/products/${encodeURIComponent(product.slug)}`} className="featured-card-link">
                <div className="featured-art">{product.media[0]?.imageUrl ? <img src={product.media[0].imageUrl} alt={product.media[0].altText ?? product.name} loading="lazy" decoding="async" /> : <div className={`featured-placeholder featured-placeholder-${index % 4}`}><span>ATLASEN / OBJECT STUDY</span><strong>{product.name.slice(0, 1).toUpperCase()}</strong></div>}</div>
                <div className="featured-meta"><h3>{product.name}</h3><span>{price ? formatMoneyMinor(price.amountMinor, price.currency, 'tr-TR') : 'Fiyat bilgisi yok'}</span></div>
                {product.shortDescription ? <p>{product.shortDescription}</p> : null}
              </Link>
            </article>;
          })}
        </div> : <>
          <div className="featured-empty"><span className="eyebrow">DESIGN ARCHIVE / NOT FOR SALE</span><h3>İlk koleksiyon hazırlanıyor.</h3><p>{catalogAvailable ? 'Henüz satışa açılmış, fiyatı ve stoğu doğrulanmış ürün bulunmuyor. Aşağıdaki görseller ATLASEN tasarım konseptleridir; sipariş veya stok anlamına gelmez.' : 'Canlı katalog servisine şu anda ulaşılamıyor. Mağaza verisi doğrulanana kadar satış ürünü veya sahte stok göstermiyoruz; aşağıda yalnızca tasarım konseptleri yer alıyor.'}</p></div>
          <div className="concept-preview-grid">
            {designConcepts.map((item) => <article className="concept-preview-card" key={item.slug}>
              <Link href={`/concepts/${encodeURIComponent(item.slug)}`}>
                <div className="concept-preview-media"><img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" /><span>DESIGN STUDY / NOT FOR SALE</span></div>
                <div className="concept-preview-copy"><small>{item.category} / {item.code}</small><div><h3>{item.name}</h3><span aria-hidden="true">↗</span></div><p>{item.summary}</p></div>
              </Link>
            </article>)}
          </div>
        </>}
      </section>

      <section className="direction-section" aria-labelledby="direction-title">
        <div className="section-label"><span>THE ATLASEN WARDROBE</span><span>03 / DESIGN DIRECTIONS</span></div>
        <div className="direction-heading"><h2 id="direction-title">Farklı formlar.<br /><i>Aynı karakter.</i></h2><p>Kadın, unisex ve imza tasarım yönleri. Görseller tasarım araştırmasıdır; satıştaki ürün veya doğrulanmış üretim örneği değildir.</p></div>
        <div className="direction-grid">
          {directions.map((item) => <Link className={`direction-card direction-${item.tone} direction-garment-${item.number}`} href={item.href} key={item.number}>
            <span className="direction-number">{item.number} / ATLASEN</span>
            <div className="direction-visual"><img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" /><span className="direction-image-tag">{item.tag}</span></div>
            <div className="direction-card-copy"><div><h3>{item.title}</h3><p>{item.copy}</p></div><span aria-hidden="true">↗</span></div>
          </Link>)}
        </div>
      </section>

      <section className="collection-intro" aria-label="Koleksiyon yaklaşımı">
        <p className="eyebrow">NOT JUST AN OUTFIT / A COMPLETE POINT OF VIEW</p>
        <h2>Birlikte güçlü.<br /><i>Tek başına da tamam.</i></h2>
        <p>Parçalar bir araya geldiğinde dengeli bir bütün oluşturur; ayrı ayrı kullanıldığında da kendi karakterini korur. Katmanlı, rahat ve dört mevsime uyarlanabilir bir gardırop fikri.</p>
      </section>

      <section className="material-study" aria-labelledby="material-study-title">
        <div className="material-study-copy">
          <p className="eyebrow">MATERIAL RESEARCH / 001</p>
          <h2 id="material-study-title">Yakından bak.<br /><i>Farkı hisset.</i></h2>
          <p>Renk, doku ve dikiş; tasarımın yalnızca görünen yüzü değil, kullanım hissinin de parçası. ATLASEN'in görsel dili malzemeye, ölçülü detaylara ve zamansız forma odaklanır.</p>
          <span className="material-study-note">CONCEPTUAL MATERIAL STUDY · NOT A PRODUCT LISTING</span>
        </div>
        <figure className="material-study-figure">
          <img src="https://cdn.creativeclaw.co/u/f54c0952/images/3b7654e2-f6be-4972-81c3-41f00f146148.jpg" alt="ATLASEN için krem, adaçayı ve mavi tonlarda katmanlı kumaş, dikiş ve metal aksesuar konsept çalışması" loading="lazy" decoding="async" />
          <figcaption><span>TEXTURE / CONSTRUCTION / TONE</span><span>STUDY Nº 002</span></figcaption>
        </figure>
      </section>

      <section className="editorial-lookbook" aria-labelledby="editorial-lookbook-title">
        <div className="editorial-lookbook-heading">
          <div><p className="eyebrow">ATLASEN / VISUAL RESEARCH</p><h2 id="editorial-lookbook-title">Farklı formlar.<br /><i>Aynı karakter.</i></h2></div>
          <p>Kadın ve unisex siluetleri, materyal araştırması ve mimari detaylar. Bunlar koleksiyon ürünü değil; markanın tasarım yönünü anlatan editoryal konsept çalışmalarıdır.</p>
        </div>
        <div className="editorial-lookbook-grid">
          <figure className="editorial-lookbook-card editorial-lookbook-women">
            <img src="https://cdn.creativeclaw.co/u/f54c0952/images/18a9d349-a49b-4bd1-a50b-a919ae2bacc8.jpg" alt="ATLASEN kadın giyim için krem ceket ve mavi pantolonla hazırlanmış editoryal stil konsepti" loading="lazy" decoding="async" />
            <figcaption><span>01 / WOMEN · SILHOUETTE STUDY</span><strong>Kadın formu</strong><small>KONSEPT ÇALIŞMASI · SATIŞTA DEĞİL</small></figcaption>
          </figure>
          <figure className="editorial-lookbook-card editorial-lookbook-unisex">
            <img src="https://cdn.creativeclaw.co/u/f54c0952/images/88e2f4e7-4790-4c75-8ca3-1903efa5998b.jpg" alt="ATLASEN unisex giyim için adaçayı yeşili katmanlı üst ve toprak tonlu pantolonla hazırlanmış editoryal stil konsepti" loading="lazy" decoding="async" />
            <figcaption><span>02 / UNISEX · EVERYDAY LAYER</span><strong>Ortak siluet</strong><small>KONSEPT ÇALIŞMASI · SATIŞTA DEĞİL</small></figcaption>
          </figure>
          <figure className="editorial-lookbook-card editorial-lookbook-detail">
            <img src="https://cdn.creativeclaw.co/u/f54c0952/images/57f72a79-91d2-4d25-85bd-37aac33716fe.jpg" alt="ATLASEN için krem, adaçayı ve mavi kumaş katmanlarında dikiş ve konstrüksiyon detayı konsepti" loading="lazy" decoding="async" />
            <figcaption><span>03 / MATERIAL · CONSTRUCTION</span><strong>Yakın plan detay</strong><small>KONSEPT ÇALIŞMASI · ÜRETİM ONAYI DEĞİL</small></figcaption>
          </figure>
        </div>
      </section>

      

      

      <section className="manifesto" id="point-of-view">
        <div className="section-label"><span>THE ATLASEN POINT OF VIEW</span><span>04 / PHILOSOPHY</span></div>
        <div className="manifesto-grid"><h2>Bugün için tasarla.<br /><i>Zamana bırak.</i></h2><div className="manifesto-copy"><p>Trendlerin hızından bağımsız, biçim ve işlev arasında kendi dengesini arayan parçalar.</p><p>ATLASEN'in yaklaşımı; tasarım, malzeme, üretim ve deneyimi tek bir bütün olarak ele alır. Her ürün, yalnızca nasıl göründüğüyle değil, nasıl üretildiği ve nasıl yaşlandığıyla da anlam kazanır.</p><Link className="text-arrow-link" href="/about">Tasarım yaklaşımımız <span aria-hidden="true">↗</span></Link></div></div>
      </section>

      <section className="principles" aria-label="Tasarım ilkeleri">
        {principles.map((item) => <article className="principle" key={item.index}><span>{item.index}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}
      </section>

      <section className="journal-band" id="journal"><div><p className="eyebrow">OBJECT · MATERIAL · FORM</p><h2>Bir üründen fazlası.<br /><i>Bir bakış açısı.</i></h2></div><div className="journal-copy"><p>ATLASEN; tasarım kararlarını, materyal araştırmasını ve gündelik kullanım kültürünü bir araya getiren bağımsız bir marka yaklaşımıdır.</p><Link href="/about">Markayı tanı <span aria-hidden="true">↗</span></Link></div></section>

      <footer className="site-footer"><Link className="footer-wordmark" href="/">ATLASEN</Link><div><span>Independent by design</span><span>Türkiye · 2026</span></div><nav aria-label="Alt navigasyon"><Link href="/about">Marka</Link><Link href="/contact">İletişim</Link><Link href="/products">Koleksiyon</Link><Link href="/fit-guide">Beden rehberi</Link><Link href="/care">Bakım</Link><Link href="/shipping">Kargo</Link><Link href="/returns">İade</Link><Link href="/help">Yardım</Link><Link href="/privacy">Gizlilik</Link><Link href="/designers">Tasarım & üretim</Link></nav></footer>
    </main>
  );
}
