import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './designer-pages.module.css';

export const metadata: Metadata = {
  title: 'Tasarım & Üretim',
  description: 'Tasarımını ATLASEN çatısı altında ürüne dönüştür. Tasarım başvurusu, üretim değerlendirmesi ve şeffaf gelir paylaşımı.',
};

const steps = [
  ['01', 'Fikrini anlat', 'Tasarımını, hikâyesini ve teknik bilgilerini mevcut ATLASEN hesabın üzerinden paylaş.'],
  ['02', 'Birlikte değerlendirelim', 'Başvuru bütünlüğü, üretilebilirlik, fikrî mülkiyet ve ticari koşullar ekip tarafından incelensin.'],
  ['03', 'Maliyeti ve teklifi netleştir', 'Üretim maliyeti, marka uygulaması, satış fiyatı ve tasarımcı payı ürün bazında yazılı teklife dönüşsün.'],
  ['04', 'Onaydan sonra üretim', 'Gerekli lisans ve sözleşmeler imzalandıktan, prototip ve kalite kontrolleri tamamlandıktan sonra ürün yayına alınsın.'],
];

export default function DesignersPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>ATLASEN</Link>
        <nav aria-label="Tasarımcı navigasyonu">
          <Link href="/products">Koleksiyon</Link>
          <Link href="/account">Hesabım</Link>
          <Link href="/designers/dashboard">Tasarımcı paneli</Link>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>ATLASEN / DESIGN & PRODUCTION</p>
          <h1>Fikrini<br /><em>ürüne dönüştür.</em></h1>
          <p className={styles.lead}>Tasarımını gönder. Üretim, marka, mağaza ve satış operasyonlarını birlikte planlayalım. Sen tasarımına odaklan; ticari koşulları şeffaf bir teklif üzerinden netleştirelim.</p>
          <div className={styles.actions}>
            <Link href="/designers/apply" className={styles.primaryButton}>Tasarımcı başvurusu <span>↗</span></Link>
            <Link href="/designers/dashboard" className={styles.secondaryLink}>Tasarımcı paneli</Link>
          </div>
          <p className={styles.finePrint}>Başvuru göndermek tasarım haklarını ATLASEN'e devretmez ve otomatik üretim/satış onayı anlamına gelmez.</p>
        </div>
        <div className={styles.heroArtwork} aria-label="ATLASEN tasarım ve üretim konsept görseli" role="img">
          <span className={styles.artLabel}>OBJECT / 001</span>
          <span className={styles.artShapeOne} />
          <span className={styles.artShapeTwo} />
          <span className={styles.artShapeThree} />
          <span className={styles.artCaption}>IDEA → FORM → OBJECT</span>
        </div>
      </section>

      <section className={styles.manifesto}>
        <p className={styles.eyebrow}>A SHARED CREATIVE ECONOMY</p>
        <h2>Yaratıcılık sende.<br /><em>Operasyon ATLASEN'de.</em></h2>
        <p>Uygun bulunan bir tasarım; teknik geliştirme, maliyetlendirme, prototip, üretim, kalite kontrol ve satış adımlarından geçebilir. Her adımın kapsamı, sorumlusu ve maliyeti önceden konuşulur.</p>
      </section>

      <section className={styles.process}>
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>HOW IT WORKS / 01—04</p>
          <h2>Fikirden<br /><em>koleksiyona.</em></h2>
        </div>
        <div className={styles.steps}>
          {steps.map(([number, title, description]) => (
            <article className={styles.step} key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.transparency}>
        <div>
          <p className={styles.eyebrow}>TRANSPARENT ECONOMICS</p>
          <h2>Rakamlar<br /><em>açık olmalı.</em></h2>
        </div>
        <div className={styles.transparencyCopy}>
          <p>Her ürün için üretim, ambalaj, kargo sübvansiyonu, ödeme maliyeti, depo/çalışan payı, gerçek reklam gideri, iade rezervi ve gelir paylaşımı ayrı gösterilmek üzere tasarlanır.</p>
          <p>Depo ve çalışan giderleri için başlangıç varsayımı toplam %5'tir; teklifin hesaplama tabanı sözleşmede belirtilir. Gerçekleşmemiş reklam gideri maliyet gibi gösterilmez. Vergi ve yasal yükümlülükler muhasebe değerlendirmesine göre netleştirilir.</p>
        </div>
      </section>

      <section className={styles.rights}>
        <p className={styles.eyebrow}>CREATOR RIGHTS / BRAND RIGHTS</p>
        <h2>Tasarımın sana ait.<br /><em>Koşullar yazılı.</em></h2>
        <div className={styles.rightsGrid}>
          <p>Tasarımın fikrî mülkiyeti, ATLASEN markası, üretim/satış lisansı ve tasarımcıya atıf birbirinden ayrı konulardır. Varsayılan yaklaşım mülkiyeti devralmak değil, tarafların yazılı olarak anlaştığı kapsamda ticari lisans oluşturmaktır.</p>
          <p>Ürün ATLASEN markasıyla sunulabilir. Tasarımcı markası veya ortak markalama seçeneği, ek uygulama maliyeti ve yazılı kullanım izni ile ayrıca değerlendirilebilir.</p>
        </div>
      </section>

      <section className={styles.cta}>
        <p className={styles.eyebrow}>YOUR NEXT STEP</p>
        <h2>Bir sonraki güçlü<br /><em>tasarım seninki olabilir.</em></h2>
        <Link href="/designers/apply" className={styles.primaryButton}>Başvuruya başla <span>↗</span></Link>
      </section>

      <footer className={styles.footer}>
        <Link href="/" className={styles.wordmark}>ATLASEN</Link>
        <span>DESIGN / DEVELOPMENT / PRODUCTION</span>
        <Link href="/help">Yardım ve destek</Link>
      </footer>
    </main>
  );
}
