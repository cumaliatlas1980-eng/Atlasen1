'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type VerificationState = 'checking' | 'success' | 'error';

async function readMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const message = (payload as Record<string, unknown>).message;
      if (typeof message === 'string') return message;
    }
  } catch {
    // Keep a stable generic message for invalid API responses.
  }
  return response.ok
    ? 'E-posta adresin doğrulandı. Artık giriş yapabilirsin.'
    : 'Doğrulama bağlantısı geçersiz veya süresi dolmuş olabilir.';
}

export function VerifyEmailClient({ apiBase }: { apiBase: string | null }) {
  const [state, setState] = useState<VerificationState>('checking');
  const [message, setMessage] = useState('Doğrulama bağlantısı kontrol ediliyor…');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    // Keep the single-use token in the URL fragment only; remove it before any later navigation or analytics.
    window.history.replaceState(window.history.state, '', window.location.pathname);
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
      setState('error');
      setMessage('Doğrulama bağlantısı eksik veya geçersiz.');
      return;
    }
    if (!apiBase) {
      setState('error');
      setMessage('Kimlik doğrulama servisi şu anda yapılandırılmamış.');
      return;
    }

    let active = true;
    void fetch(`${apiBase}/api/v1/auth/verify-email`, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ token }),
    }).then(async (response) => {
      const nextMessage = await readMessage(response);
      if (!active) return;
      setMessage(nextMessage);
      setState(response.ok ? 'success' : 'error');
    }).catch(() => {
      if (!active) return;
      setState('error');
      setMessage('Doğrulama servisine şu anda ulaşılamıyor. Bağlantını kontrol edip yeniden deneyebilirsin.');
    });

    return () => { active = false; };
  }, [apiBase]);

  return (
    <section className="account-verification-status" aria-live="polite">
      <p className="account-eyebrow">ATLASEN / EMAIL VERIFICATION</p>
      <h1>{state === 'checking' ? 'Kontrol ediliyor.' : state === 'success' ? 'Hoş geldin.' : 'Doğrulama tamamlanamadı.'}</h1>
      <p role={state === 'error' ? 'alert' : 'status'}>{message}</p>
      <Link href="/account" className="account-button">
        {state === 'success' ? 'Hesabına giriş yap' : 'Hesap sayfasına dön'}
      </Link>
    </section>
  );
}
