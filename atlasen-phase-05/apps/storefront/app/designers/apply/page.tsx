import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicApiOrigin } from '../../../lib/public-api';
import { DesignerApplyClient } from './designer-apply-client';
import styles from '../designer-pages.module.css';

export const metadata: Metadata = { title: 'Tasarımcı başvurusu', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function DesignerApplyPage() {
  return (
    <main className={styles.formPage}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>ATLASEN</Link>
        <nav aria-label="Tasarımcı navigasyonu"><Link href="/designers">Tasarım & Üretim</Link><Link href="/account">Hesabım</Link></nav>
      </header>
      <section className={styles.formIntro}>
        <p className={styles.eyebrow}>DESIGNER APPLICATION / 01</p>
        <h1>Yaratıcı<br /><em>profilini oluştur.</em></h1>
        <p>Başvuru için mevcut ATLASEN müşteri hesabınla giriş yap. Telefon numarası zorunlu değildir; banka veya kimlik bilgisi bu aşamada istenmez.</p>
      </section>
      <DesignerApplyClient apiBase={getPublicApiOrigin()} />
      <footer className={styles.formFooter}><Link href="/designers">← Süreci incele</Link><Link href="/account">Hesabım / Giriş</Link></footer>
    </main>
  );
}
