import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ATLASEN — Form, material, meaning',
  description: 'Türkiye’den doğan bağımsız tasarım yaklaşımı; form, materyal ve gündelik kullanım üzerine.',
  alternates: { canonical: '/' },
  openGraph: { title: 'ATLASEN — Form, material, meaning', description: 'Türkiye’den doğan bağımsız tasarım yaklaşımı.', url: '/' },
};

const principles = [
  { index: '01', title: 'Form', copy: 'Oran, siluet ve mimari düşüncenin gündelik hayattaki karşılığı.' },
  { index: '02', title: 'Material', copy: 'Dokunma hissi, yüzey, ağırlık ve uzun süreli kullanım için seçilmiş malzemeler.' },
  { index: '03', title: 'Meaning', copy: 'Her parçanın tasarım kararını ve üretim yaklaşımını görünür kılan bir anlatı.' },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <div className="utility-strip"><span>INDEPENDENT DESIGN · TÜRKİYE</span><span>OBJECTS FOR EVERYDAY LIFE</span></div>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="ATLASEN ana sayfa">ATLASEN<span>®</span></Link>
        <nav aria-label="Ana navigasyon" className="primary-nav">
          <Link href="/products">Shop</Link><Link href="/about">About</Link><a href="#point-of-view">Point of view</a><a href="#journal">Journal</a>
        </nav>
        <div className="header-actions"><Link href="/products">Discover</Link><Link href="/fit-guide">Fit</Link><Link href="/cart" aria-label="Sepet">Cart</Link><Link href="/account" aria-label="Hesap">Account</Link></div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">A STUDY IN FORM / 001</p>
          <h1 id="hero-title">Form<br /><em>with</em> intention.</h1>
          <p className="hero-description">Mimari düşünce. Çağdaş ifade. Uzun süreli karakter. ATLASEN, giyilebilir tasarımı bir bakış açısı olarak ele alır.</p>
          <Link className="underlined-link" href="/products">Koleksiyonu keşfet <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-art" aria-label="ATLASEN için soyut mimari form kompozisyonu" role="img">
          <div className="art-frame"><div className="art-plane art-plane-a" /><div className="art-plane art-plane-b" /><div className="art-column" /><div className="art-orbit" /><span className="art-coordinate">37° 00′ N / 35° 19′ E</span><span className="art-caption">STUDY Nº 01 — VOLUME / LIGHT / BALANCE</span></div>
        </div>
        <span className="hero-index">01 — 03 / ATLASEN</span>
      </section>

      <section className="manifesto" id="point-of-view">
        <div className="section-label"><span>THE ATLASEN POINT OF VIEW</span><span>01 / PHILOSOPHY</span></div>
        <div className="manifesto-grid"><h2>Designed to<br /><i>stay relevant.</i></h2><div className="manifesto-copy"><p>Trendlerin hızından bağımsız, biçim ve işlev arasında kendi dengesini arayan parçalar.</p><p>ATLASEN'in yaklaşımı; tasarım, malzeme, üretim ve deneyimi tek bir bütün olarak ele alır. Her ürün, yalnızca nasıl göründüğüyle değil, nasıl üretildiği ve nasıl yaşlandığıyla da anlam kazanır.</p></div></div>
      </section>

      <section className="principles" aria-label="Tasarım ilkeleri">
        {principles.map((item) => <article className="principle" key={item.index}><span>{item.index}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}
      </section>

      <section className="journal-band" id="journal"><div><p className="eyebrow">OBJECT · MATERIAL · FORM</p><h2>More than an object.<br /><i>A point of view.</i></h2></div><p>Journal, üretim yaklaşımı ve koleksiyon hikâyeleri için editoryal bir alan.</p></section>

      <footer className="site-footer"><Link className="footer-wordmark" href="/">ATLASEN</Link><div><span>Independent by design</span><span>Türkiye · 2026</span></div><nav aria-label="Alt navigasyon"><Link href="/about">About ATLASEN</Link><Link href="/contact">Contact</Link><Link href="/products">Shop</Link><Link href="/fit-guide">Fit guide</Link><Link href="/care">Care</Link><Link href="/shipping">Shipping</Link><Link href="/returns">Returns</Link><Link href="/help">Help</Link><Link href="/privacy">Privacy</Link></nav></footer>
    </main>
  );
}
