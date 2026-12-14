'use client';

import { useState } from 'react';

async function readMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const message = (payload as Record<string, unknown>).message;
      if (typeof message === 'string') return message;
    }
  } catch {
    // Use the generic response text below.
  }
  return response.ok
    ? 'E-posta adresin sistemde kayıtlıysa ve uygunsa şifre sıfırlama bağlantısı gönderilecektir.'
    : 'Şifre sıfırlama isteği şu anda işlenemiyor.';
}

export function ForgotPasswordClient({ apiBase }: { apiBase: string | null }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBase || busy) {
      setMessage('Şifre sıfırlama servisi şu anda yapılandırılmamış.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/password-reset-request`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ email }),
      });
      setMessage(await readMessage(response));
      setSubmitted(response.ok);
    } catch {
      setMessage('Şifre sıfırlama servisine şu anda ulaşılamıyor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-verification-status">
      <p className="account-eyebrow">ATLASEN / ACCOUNT RECOVERY</p>
      <h1>Şifreni yenile.</h1>
      <p>E-posta adresini gir. Hesabın uygunsa tek kullanımlık sıfırlama bağlantısını göndeririz.</p>
      <form className="account-form" onSubmit={submit}>
        <label htmlFor="reset-request-email">E-posta adresi</label>
        <input id="reset-request-email" type="email" autoComplete="email" maxLength={320} required value={email} onChange={(event) => setEmail(event.target.value)} />
        {message ? <p className="account-message" role="status">{message}</p> : null}
        <button type="submit" className="account-button" disabled={busy || submitted}>
          {busy ? 'Gönderiliyor…' : submitted ? 'İstek alındı' : 'Sıfırlama bağlantısı iste'}
        </button>
      </form>
    </section>
  );
}
