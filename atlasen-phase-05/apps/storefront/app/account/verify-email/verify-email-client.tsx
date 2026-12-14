'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type VerificationState = 'checking' | 'success' | 'error';
type VerificationResult = { state: 'success' | 'error'; message: string };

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
  const tokenRef = useRef<string | null | undefined>(undefined);
  const requestRef = useRef<Promise<VerificationResult> | null>(null);

  useEffect(() => {
    if (tokenRef.current === undefined) {
      const fragment = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
      // Keep the single-use token in the URL fragment only; remove it before any later navigation or analytics.
      window.history.replaceState(window.history.state, '', window.location.pathname);
      tokenRef.current = /^[A-Za-z0-9_-]{43}$/.test(fragment) ? fragment : null;
    }

    const token = tokenRef.current;
    if (!token) {
      setState('error');
      setMessage('Doğrulama bağlantısı eksik veya geçersiz.');
      return;
    }
    if (!apiBase) {
      setState('error');
      setMessage('Kimlik doğrulama servisi şu anda yapılandırılmamış.');
      return;
    }

    // Reuse the same request across React Strict Mode's setup/cleanup replay.
    requestRef.current ??= fetch(`${apiBase}/api/v1/auth/verify-email`, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ token }),
    }).then(async (response) => ({
      state: response.ok ? 'success' as const : 'error' as const,
      message: await readMessage(response),
    })).catch(() => ({
      state: 'error' as const,
      message: 'Doğrulama servisine şu anda ulaşılamıyor. Bağlantını kontrol edip yeniden deneyebilirsin.',
    }));

    let active = true;
    void requestRef.current.then((result) => {
      if (!active) return;
      setMessage(result.message);
      setState(result.state);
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
