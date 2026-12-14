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

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export default async function VerifyEmailPage({ searchParams }: Props) {
  const params = await searchParams;
  const token = typeof params.token === 'string' ? params.token : null;
  return (
    <main className="account-shell">
      <header className="account-header">
        <Link className="account-wordmark" href="/">ATLASEN</Link>
        <Link className="account-back" href="/account">← Hesabım</Link>
      </header>
      <VerifyEmailClient apiBase={getPublicApiOrigin()} token={token} />
    </main>
  );
}
