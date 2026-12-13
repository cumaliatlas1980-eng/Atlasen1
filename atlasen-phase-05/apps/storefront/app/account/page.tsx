import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountClient } from './account-client';
import { getPublicApiOrigin } from '../../lib/public-api';
import './account.css';

export const metadata: Metadata = { title: 'Hesabım', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function AccountPage() {
  return (
    <main className="account-shell">
      <header className="account-header">
        <Link className="account-wordmark" href="/">ATLASEN</Link>
        <Link className="account-back" href="/">← Ana sayfa</Link>
      </header>
      <div className="account-layout">
        <div className="account-editorial">
          <p className="account-eyebrow">THE ATLASEN EXPERIENCE</p>
          <h1>Designed to<br /><em>belong.</em></h1>
          <p>Özel koleksiyonlar, sipariş geçmişin ve sana ait marka deneyimi tek bir yerde.</p>
        </div>
        <AccountClient apiBase={getPublicApiOrigin()} />
      </div>
    </main>
  );
}
