'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type TokenState = 'checking' | 'ready' | 'invalid' | 'success';

async function readMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const message = (payload as Record<string, unknown>).message;
      if (typeof message === 'string') return message;
    }
  } catch {
    // Use the generic response below.
  }
  return response.ok
    ? 'Şifren güncellendi. Yeni şifrenle giriş yapabilirsin.'
    : 'Bağlantı geçersiz veya süresi dolmuş olabilir.';
}

export function ResetPasswordClient({ apiBase }: { apiBase: string | null }) {
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<TokenState>('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('Şifre sıfırlama bağlantısı kontrol ediliyor…');
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const fragment = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    window.history.replaceState(window.history.state, '', window.location.pathname);
    if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) {
      setState('invalid');
      setMessage('Şifre sıfırlama bağlantısı eksik veya geçersiz.');
      return;
    }
    setToken(fragment);
    setState('ready');
    setMessage('Yeni şifren en az 12 karakter olmalı.');
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBase || !token || busy) {
      setMessage('Şifre sıfırlama servisi şu anda yapılandırılmamış.');
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setMessage('Şifren 12 ile 128 karakter arasında olmalı.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('Şifre ve şifre tekrarı eşleşmiyor.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/password-reset`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const nextMessage = await readMessage(response);
      setMessage(nextMessage);
      setState(response.ok ? 'success' : 'invalid');
      if (response.ok) {
        setPassword('');
        setConfirmPassword('');
        setToken(null);
      }
    } catch {
      setMessage('Şifre sıfırlama servisine şu anda ulaşılamıyor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-verification-status">
      <p className="account-eyebrow">ATLASEN / PASSWORD RESET</p>
      <h1>{state === 'success' ? 'Şifren yenilendi.' : 'Yeni şifreni belirle.'}</h1>
      {state === 'ready' ? <form className="account-form" onSubmit={submit}>
        <label htmlFor="new-password">Yeni şifre</label>
        <input id="new-password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} />
        <label htmlFor="new-password-confirm">Yeni şifre tekrarı</label>
        <input id="new-password-confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        <p role="status">{message}</p>
        <button className="account-button" type="submit" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Şifremi güncelle'}</button>
      </form> : <p role={state === 'invalid' ? 'alert' : 'status'}>{message}</p>}
      {state === 'success' || state === 'invalid' ? <Link href="/account" className="account-button">Hesabına dön</Link> : null}
    </section>
  );
}
