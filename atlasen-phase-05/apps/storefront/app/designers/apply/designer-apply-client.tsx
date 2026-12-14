'use client';

import { useCallback, useEffect, useState } from 'react';
import styles from '../designer-pages.module.css';

type Profile = {
  id: string;
  handle: string;
  displayName: string;
  brandName: string | null;
  status: string;
  applicationReviewNote?: string | null;
  reviewedAt?: string | null;
};

async function readObject(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

function messageFrom(payload: Record<string, unknown>, fallback: string): string {
  const value = payload.message;
  return typeof value === 'string' ? value.slice(0, 500) : fallback;
}

export function DesignerApplyClient({ apiBase }: { apiBase: string | null }) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [specialties, setSpecialties] = useState('');

  const refresh = useCallback(async () => {
    if (!apiBase) {
      setAuthenticated(false);
      setMessage('API bağlantısı yapılandırılmamış.');
      setLoading(false);
      return;
    }
    try {
      const sessionResponse = await fetch(`${apiBase}/api/v1/auth/me`, { credentials: 'include', cache: 'no-store' });
      const session = await readObject(sessionResponse);
      setAuthenticated(sessionResponse.ok && Boolean(session.user));
      if (!sessionResponse.ok) return;

      const response = await fetch(`${apiBase}/api/v1/designers/me/profile`, { credentials: 'include', cache: 'no-store' });
      if (response.status === 404) return;
      if (!response.ok) {
        const payload = await readObject(response);
        setMessage(messageFrom(payload, 'Tasarımcı profili okunamadı.'));
        return;
      }
      const payload = await readObject(response);
      const value = (payload.profile ?? payload.data ?? payload) as Profile;
      if (value && typeof value.id === 'string') setProfile(value);
    } catch {
      setMessage('Bağlantı kurulamadı. Lütfen tekrar dene.');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBase) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/designers/me/profile`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          handle,
          displayName,
          ...(brandName.trim() ? { brandName } : {}),
          ...(city.trim() ? { city } : {}),
          ...(bio.trim() ? { bio } : {}),
          ...(portfolioUrl.trim() ? { portfolioUrl } : {}),
          ...(instagramUrl.trim() ? { instagramUrl } : {}),
          specialties: specialties.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 12),
        }),
      });
      const payload = await readObject(response);
      if (!response.ok) {
        setMessage(messageFrom(payload, 'Başvuru kaydedilemedi.'));
        return;
      }
      const value = (payload.profile ?? payload.data ?? payload) as Profile;
      setProfile(value);
      setMessage('Başvurun alındı. Durumun yönetici incelemesi için beklemede.');
    } catch {
      setMessage('Bağlantı kurulamadı. Lütfen tekrar dene.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section className={styles.formCard} aria-live="polite"><p>Hesap bilgilerin kontrol ediliyor…</p></section>;
  if (!authenticated) return (
    <section className={styles.formCard}>
      <p className={styles.statusLabel}>ACCOUNT REQUIRED</p>
      <h2>Önce hesabına giriş yap.</h2>
      <p>Tasarımcı profili mevcut ATLASEN müşteri hesabına bağlanır. Yeni bir parola veya ayrı kimlik sistemi oluşturulmaz.</p>
      <a className={styles.formButton} href="/account">Hesabıma git / Giriş yap</a>
      {message ? <p className={styles.formMessage} role="alert">{message}</p> : null}
    </section>
  );
  if (profile) return (
    <section className={styles.formCard} aria-live="polite">
      <p className={styles.statusLabel}>APPLICATION RECEIVED</p>
      <h2>Profilin oluşturuldu.</h2>
      <p><strong>{profile.displayName}</strong> · @{profile.handle}</p>
      <p className={styles.statusPill}>{profile.status === 'PENDING' ? 'Yönetici incelemesi bekleniyor' : profile.status}</p>
      {profile.applicationReviewNote ? <p className={styles.formMessage}>Yönetici notu: {profile.applicationReviewNote}</p> : null}
      <p>Başvuru kabulü ve tasarım gönderme yetkisi ayrı yönetici kontrolüne tabidir.</p>
      <a className={styles.formButton} href="/designers/dashboard">Tasarımcı paneline git</a>
      {message ? <p className={styles.formMessage} role="status">{message}</p> : null}
    </section>
  );

  return (
    <form className={styles.formCard} onSubmit={submit}>
      <div className={styles.formGrid}>
        <label>Kullanıcı adı
          <input required minLength={3} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,39}" value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="ör. atlas.studio yerine atlas_studio" />
          <small>3–40 karakter; harf, rakam, alt çizgi ve tire.</small>
        </label>
        <label>Görünen ad
          <input required minLength={2} maxLength={120} value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Adın veya yaratıcı adın" />
        </label>
        <label>Marka adı <span>(isteğe bağlı)</span>
          <input maxLength={120} value={brandName} onChange={(event) => setBrandName(event.target.value)} placeholder="Varsa kendi markan" />
        </label>
        <label>Şehir <span>(isteğe bağlı)</span>
          <input maxLength={120} value={city} onChange={(event) => setCity(event.target.value)} placeholder="İstanbul" />
        </label>
        <label className={styles.wideField}>Kısa biyografi <span>(isteğe bağlı)</span>
          <textarea maxLength={1500} rows={4} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Tasarım yaklaşımını ve ilgi alanlarını anlat." />
        </label>
        <label>Portföy bağlantısı <span>(isteğe bağlı)</span>
          <input type="url" maxLength={512} value={portfolioUrl} onChange={(event) => setPortfolioUrl(event.target.value)} placeholder="https://..." />
        </label>
        <label>Instagram bağlantısı <span>(isteğe bağlı)</span>
          <input type="url" maxLength={512} value={instagramUrl} onChange={(event) => setInstagramUrl(event.target.value)} placeholder="https://instagram.com/..." />
        </label>
        <label className={styles.wideField}>Uzmanlık alanları <span>(virgülle ayır, en fazla 12)</span>
          <input maxLength={600} value={specialties} onChange={(event) => setSpecialties(event.target.value)} placeholder="Streetwear, outerwear, illustration" />
        </label>
      </div>
      {message ? <p className={styles.formMessage} role="alert">{message}</p> : null}
      <button className={styles.formButton} type="submit" disabled={saving}>{saving ? 'Kaydediliyor…' : 'Tasarımcı başvurusunu oluştur'}</button>
      <p className={styles.formDisclaimer}>Bu başvuru tasarım sahipliğini devretmez, lisans oluşturmaz veya üretim onayı vermez. Ticari kullanım koşulları ayrı yazılı sözleşmeyle belirlenir.</p>
    </form>
  );
}
