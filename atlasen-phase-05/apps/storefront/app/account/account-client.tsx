'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import posthog from 'posthog-js';
import { AccountResources } from './account-resources';
import { AccountSessions } from './account-sessions';
import { AccountWishlist } from './account-wishlist';
import { AccountReturns } from './account-returns';
import { AccountSupport } from './account-support';
import { AccountReviews } from './account-reviews';
import { AccountMembership } from './account-membership';

type User = { id: string; customerId: string; email: string; firstName: string | null; lastName: string | null };

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function AccountClient({ apiBase }: { apiBase: string | null }) {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [registerMode, setRegisterMode] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(apiBase ? '' : 'Kimlik doğrulama servisi yapılandırılmamış.');

  const refreshSession = useCallback(async () => {
    if (!apiBase) { setBusy(false); setUser(null); return; }
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/me`, { credentials: 'include', cache: 'no-store' });
      const payload = await readJson(response);
      const account = payload.user as User | undefined;
      setUser(response.ok && account && typeof account.email === 'string' ? account : null);
      if (response.ok && account && typeof account.id === 'string' && posthog.has_opted_in_capturing()) {
        posthog.identify(account.id);
      }
    } catch {
      setUser(null);
      setMessage('Kimlik doğrulama servisine şu anda ulaşılamıyor.');
    } finally {
      setBusy(false);
    }
  }, [apiBase]);

  useEffect(() => { void refreshSession(); }, [refreshSession]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    if (!apiBase) { setMessage('Kimlik doğrulama servisi yapılandırılmamış.'); setSubmitting(false); return; }
    if (registerMode && password !== confirmPassword) {
      setMessage('Şifre ve şifre tekrarı eşleşmiyor.');
      setSubmitting(false);
      return;
    }
    try {
      const endpoint = registerMode ? 'register' : 'login';
      const body = registerMode
        ? { email, password, firstName, lastName }
        : { email, password };
      const response = await fetch(`${apiBase}/api/v1/auth/${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : registerMode ? 'Üyelik oluşturulamadı.' : 'Giriş yapılamadı. Bilgilerini kontrol et.');
        return;
      }
      if (registerMode) {
        setPassword('');
        setConfirmPassword('');
        setCanResend(true);
        setMessage(typeof payload.message === 'string'
          ? payload.message
          : 'Doğrulama e-postası gönderildiyse gelen kutunu kontrol et.');
        return;
      }
      setPassword('');
      await refreshSession();
    } catch {
      setMessage('Kimlik doğrulama servisine şu anda ulaşılamıyor.');
    } finally {
      setSubmitting(false);
    }
  }

  async function resendVerification() {
    if (!apiBase || !email.trim() || submitting) return;
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/resend-verification`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Doğrulama e-postası yeniden gönderilemedi.');
        return;
      }
      setMessage(typeof payload.message === 'string' ? payload.message : 'Uygunsa yeni doğrulama bağlantısı gönderilecektir.');
    } catch {
      setMessage('Doğrulama servisine şu anda ulaşılamıyor.');
    } finally {
      setSubmitting(false);
    }
  }

  function toggleRegisterMode(next: boolean) {
    setRegisterMode(next);
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setCanResend(false);
    setMessage('');
  }

  async function logout() {
    setSubmitting(true);
    setMessage('');
    if (!apiBase) { setMessage('Kimlik doğrulama servisi yapılandırılmamış.'); setSubmitting(false); return; }
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/logout`, {
        method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: '{}',
      });
      if (!response.ok) setMessage('Oturum kapatılamadı.');
      else posthog.reset();
      await refreshSession();
    } catch {
      setMessage('Oturum servisine şu anda ulaşılamıyor.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="account-panel" aria-live="polite">
      {busy ? <p>Oturum kontrol ediliyor…</p> : user ? (
        <div className="account-signed-in">
          <p className="account-eyebrow">CUSTOMER ACCOUNT</p>
          <h2>Hoş geldin{user.firstName ? `, ${user.firstName}` : ''}.</h2>
          <p>{user.email}</p>
          <button type="button" className="account-button account-button-secondary" onClick={logout} disabled={submitting}>
            {submitting ? 'İşleniyor…' : 'Güvenli çıkış yap'}
          </button>
          <AccountResources apiBase={apiBase} />
          <AccountWishlist apiBase={apiBase} />
          <AccountReturns apiBase={apiBase} />
          <AccountSupport apiBase={apiBase} />
          <AccountReviews apiBase={apiBase} />
          <AccountMembership apiBase={apiBase} />
          <AccountSessions apiBase={apiBase} />
        </div>
      ) : (
        <form className="account-form" onSubmit={submit}>
          <p className="account-eyebrow">{registerMode ? 'BECOME PART OF ATLASEN' : 'CUSTOMER ACCESS'}</p>
          <h2>{registerMode ? 'ATLASEN hesabını oluştur.' : 'Üyeliğine giriş yap.'}</h2>
          <p className="account-intro">{registerMode
            ? 'Siparişlerini ve kişisel marka deneyimini tek yerde yönetmek için müşteri hesabını oluştur. Giriş yapmadan önce e-posta adresini doğrulaman gerekir.'
            : 'Yalnızca aktif ve e-posta adresi doğrulanmış müşteri hesapları giriş yapabilir.'}</p>
          {registerMode ? <>
            <label htmlFor="account-first-name">Ad</label>
            <input id="account-first-name" type="text" autoComplete="given-name" maxLength={100} required value={firstName} onChange={(event: ChangeEvent<HTMLInputElement>) => setFirstName(event.target.value)} />
            <label htmlFor="account-last-name">Soyad</label>
            <input id="account-last-name" type="text" autoComplete="family-name" maxLength={100} required value={lastName} onChange={(event: ChangeEvent<HTMLInputElement>) => setLastName(event.target.value)} />
          </> : null}
          <label htmlFor="account-email">E-posta adresi</label>
          <input id="account-email" type="email" autoComplete="email" maxLength={320} required value={email} onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)} />
          <label htmlFor="account-password">Şifre</label>
          <input id="account-password" type="password" autoComplete={registerMode ? 'new-password' : 'current-password'} minLength={registerMode ? 12 : 1} maxLength={128} required value={password} onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)} />
          {registerMode ? <>
            <label htmlFor="account-password-confirm">Şifre tekrarı</label>
            <input id="account-password-confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event: ChangeEvent<HTMLInputElement>) => setConfirmPassword(event.target.value)} />
          </> : null}
          {message ? <p className="account-message" role="alert">{message}</p> : null}
          <button type="submit" className="account-button" disabled={submitting}>
            {submitting ? 'İşleniyor…' : registerMode ? 'Üyeliği oluştur' : 'Giriş yap'}
          </button>
          <button type="button" className="account-mode-toggle" onClick={() => toggleRegisterMode(!registerMode)} disabled={submitting}>
            {registerMode ? 'Zaten hesabın var mı? Giriş yap.' : 'Yeni misin? ATLASEN hesabı oluştur.'}
          </button>
          {!registerMode ? <Link className="account-mode-toggle" href="/account/forgot-password">Şifremi unuttum</Link> : null}
          {registerMode && canResend ? <button type="button" className="account-resend-button" onClick={() => void resendVerification()} disabled={submitting}>
            Doğrulama e-postasını yeniden gönder
          </button> : null}
          <p className="account-note">{registerMode
            ? 'Şifren Argon2id ile korunur. Doğrulama bağlantısı 30 dakika geçerlidir ve yalnızca bir kez kullanılabilir.'
            : 'Hesabına giriş yapmak için e-posta doğrulamasının tamamlanmış olması gerekir.'}</p>
        </form>
      )}
    </section>
  );
}
