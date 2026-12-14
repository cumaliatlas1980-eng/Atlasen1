import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicApiOrigin } from '../../../lib/public-api';
import { VerifyEmailClient } from './verify-email-client';
import '../account.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'E-posta doğrulama',
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <main className="account-shell">
      <header className="account-header">
        <Link className="account-wordmark" href="/">ATLASEN</Link>
        <Link className="account-back" href="/account">← Hesabım</Link>
      </header>
      <VerifyEmailClient apiBase={getPublicApiOrigin()} />
    </main>
  );
}
