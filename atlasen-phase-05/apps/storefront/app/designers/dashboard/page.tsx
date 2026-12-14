import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicApiOrigin } from '../../../lib/public-api';
import { DesignerDashboardClient } from './designer-dashboard-client';
import styles from '../designer-pages.module.css';

export const metadata: Metadata = { title: 'Tasarımcı paneli', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function DesignerDashboardPage() {
  return (
    <main className={styles.formPage}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>ATLASEN</Link>
        <nav aria-label="Tasarımcı navigasyonu"><Link href="/designers">Tasarım & Üretim</Link><Link href="/account">Hesabım</Link></nav>
      </header>
      <section className={styles.formIntro}>
        <p className={styles.eyebrow}>DESIGNER WORKSPACE / PRIVATE</p>
        <h1>Tasarım<br /><em>alanın.</em></h1>
        <p>Yalnızca kendi profilini ve taslaklarını görürsün. Ürün performansı, fiyat teklifi, hakediş ve ödeme bölümleri doğrulanmış veriler oluştuğunda açılacaktır.</p>
      </section>
      <DesignerDashboardClient apiBase={getPublicApiOrigin()} />
      <footer className={styles.formFooter}><Link href="/designers">← Tasarım & Üretim</Link><Link href="/account">Müşteri hesabım</Link></footer>
    </main>
  );
}
