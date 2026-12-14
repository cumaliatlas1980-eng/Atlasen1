import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicApiOrigin } from '../../../lib/public-api';
import { ResetPasswordClient } from './reset-password-client';
import '../account.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Yeni şifre', robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <main className="account-shell">
      <header className="account-header">
        <Link className="account-wordmark" href="/">ATLASEN</Link>
        <Link className="account-back" href="/account">← Hesabım</Link>
      </header>
      <ResetPasswordClient apiBase={getPublicApiOrigin()} />
    </main>
  );
}
