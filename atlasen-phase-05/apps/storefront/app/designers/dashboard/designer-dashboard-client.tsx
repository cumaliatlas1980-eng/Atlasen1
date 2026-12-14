'use client';

import { useCallback, useEffect, useState } from 'react';
import styles from '../designer-pages.module.css';

type Profile = { id: string; handle: string; displayName: string; status: string; applicationReviewNote?: string | null };
type Submission = { id: string; submissionNumber: string; title: string; status: string; aiReviewStatus: string; createdAt: string; assets?: Array<{ id: string; originalFilename: string; contentType: string; sizeBytes: string; scanStatus: string; createdAt: string }> };

async function readObject(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch { return {}; }
}
function unwrap<T>(payload: Record<string, unknown>, key: string): T {
  return (payload[key] ?? payload.data ?? payload) as T;
}
function toMinorUnits(value: string): string | null {
  const normalized = value.trim().replace(',', '.');
  if (!normalized) return null;
  if (!/^(0|[1-9]\d{0,8})(?:\.\d{1,2})?$/.test(normalized)) throw new Error('Fiyatı 1250 veya 1250,50 gibi gir.');
  const parts = normalized.split('.');
  const whole = parts[0] ?? '';
  const fraction = parts[1] ?? '';
  if (!whole) throw new Error('Fiyat tutarı okunamadı.');
  const minor = BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2));
  if (minor <= 0n) throw new Error('Önerilen fiyat sıfırdan büyük olmalı.');
  return minor.toString();
}
const statusText: Record<string, string> = {
  DRAFT: 'Taslak',
  SUBMITTED: 'İnceleme kuyruğunda',
  AI_REVIEW: 'Ön incelemede',
  MANUAL_REVIEW: 'Yönetici inceliyor',
  CHANGES_REQUESTED: 'Düzenleme istendi',
  APPROVED: 'Onaylandı',
  REJECTED: 'Reddedildi',
  WITHDRAWN: 'Geri çekildi',
};

export function DesignerDashboardClient({ apiBase }: { apiBase: string | null }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingSubmissionId, setUploadingSubmissionId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [categoryCode, setCategoryCode] = useState('apparel');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const refresh = useCallback(async () => {
    if (!apiBase) { setAuthenticated(false); setMessage('API bağlantısı yapılandırılmamış.'); setLoading(false); return; }
    try {
      const session = await fetch(`${apiBase}/api/v1/auth/me`, { credentials: 'include', cache: 'no-store' });
      const sessionPayload = await readObject(session);
      setAuthenticated(session.ok && Boolean(sessionPayload.user));
      if (!session.ok) return;
      const profileResponse = await fetch(`${apiBase}/api/v1/designers/me/profile`, { credentials: 'include', cache: 'no-store' });
      if (!profileResponse.ok) {
        const payload = await readObject(profileResponse);
        setMessage(typeof payload.message === 'string' ? payload.message : 'Tasarımcı profilin bulunamadı.');
        return;
      }
      const profilePayload = await readObject(profileResponse);
      const currentProfile = unwrap<Profile>(profilePayload, 'profile');
      if (!currentProfile || typeof currentProfile.id !== 'string') throw new Error('Profil verisi okunamadı.');
      setProfile(currentProfile);

      const listResponse = await fetch(`${apiBase}/api/v1/designers/me/submissions`, { credentials: 'include', cache: 'no-store' });
      if (!listResponse.ok) {
        const payload = await readObject(listResponse);
        setMessage(typeof payload.message === 'string' ? payload.message : 'Tasarım taslakları okunamadı.');
        return;
      }
      let listValue: unknown;
      try { listValue = await listResponse.json(); } catch { listValue = []; }
      setSubmissions(Array.isArray(listValue) ? listValue as Submission[] : []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Bağlantı kurulamadı.');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function uploadAsset(event: React.FormEvent<HTMLFormElement>, submissionId: string) {
    event.preventDefault();
    if (!apiBase || uploadingSubmissionId) return;
    const formElement = event.currentTarget;
    const fileInput = formElement.querySelector<HTMLInputElement>('input[type="file"]');
    const file = fileInput?.files?.[0];
    if (!file) { setMessage('Önce bir görsel dosyası seç.'); return; }
    if (file.size > 10 * 1024 * 1024) { setMessage('Dosya en fazla 10 MB olabilir.'); return; }

    const body = new FormData();
    body.append('file', file);
    setUploadingSubmissionId(submissionId);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/designers/me/submissions/${encodeURIComponent(submissionId)}/assets`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        body,
      });
      const payload = await readObject(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Dosya güvenli depoya yüklenemedi.');
        return;
      }
      if (fileInput) fileInput.value = '';
      setMessage('Dosya özel depoya alındı. Güvenlik taraması tamamlanana kadar karantinada kalır ve incelemeye gönderilemez.');
      await refresh();
    } catch {
      setMessage('Dosya yükleme servisine şu anda ulaşılamıyor.');
    } finally {
      setUploadingSubmissionId(null);
    }
  }


  async function createDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBase) return;
    setSaving(true);
    setMessage('');
    try {
      const proposedPriceMinor = toMinorUnits(price);
      const response = await fetch(`${apiBase}/api/v1/designers/me/submissions`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title,
          categoryCode,
          shortDescription,
          description,
          ...(proposedPriceMinor ? { proposedPriceMinor, proposedCurrency: 'TRY' } : {}),
        }),
      });
      const payload = await readObject(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Taslak oluşturulamadı.');
        return;
      }
      setTitle('');
      setShortDescription('');
      setDescription('');
      setPrice('');
      setMessage('Tasarım taslağın oluşturuldu.');
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Taslak oluşturulamadı.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section className={styles.formCard}>Panel yükleniyor…</section>;
  if (!authenticated) return (
    <section className={styles.formCard}>
      <p className={styles.statusLabel}>PRIVATE WORKSPACE</p>
      <h2>Giriş gerekli.</h2>
      <p>Tasarımcı paneli, doğrulanmış ATLASEN hesabınla çalışır.</p>
      <a className={styles.formButton} href="/account">Hesabıma git / Giriş yap</a>
    </section>
  );
  if (!profile) return (
    <section className={styles.formCard}>
      <p className={styles.statusLabel}>DESIGNER PROFILE</p>
      <h2>Önce tasarımcı başvurusu oluştur.</h2>
      <p>{message || 'Henüz tasarımcı profili oluşturulmamış.'}</p>
      <a className={styles.formButton} href="/designers/apply">Tasarımcı başvurusu</a>
    </section>
  );

  return (
    <div className={styles.dashboard}>
      <section className={styles.profileBanner}>
        <div><p className={styles.statusLabel}>DESIGNER PROFILE</p><h2>{profile.displayName}</h2><p>@{profile.handle}</p></div>
        <span className={styles.statusPill}>{profile.status === 'PENDING' ? 'Başvuru incelemede' : profile.status}</span>
        {profile.applicationReviewNote ? <p className={styles.formMessage}>Yönetici notu: {profile.applicationReviewNote}</p> : null}
      </section>

      <section className={styles.dashboardSection}>
        <div className={styles.dashboardHeading}><div><p className={styles.eyebrow}>YOUR SUBMISSIONS</p><h2>Tasarım taslakların</h2></div><span>{submissions.length} kayıt</span></div>
        {submissions.length ? (
          <div className={styles.submissionList}>
            {submissions.map((item) => (
              <article className={styles.submissionRow} key={item.id}>
                <div><strong>{item.title}</strong><small>{item.submissionNumber}</small></div>
                <span className={styles.statusPill}>{statusText[item.status] ?? item.status}</span>
                <div className={styles.assetWorkspace}>
                  <div className={styles.assetHeader}><strong>Dosyalar</strong><span>{item.assets?.length ?? 0} / 10</span></div>
                  {item.assets?.length ? <ul className={styles.assetList}>{item.assets.map((asset) => (
                    <li key={asset.id}>
                      <span>{asset.originalFilename}</span>
                      <small className={styles.assetPending}>{asset.scanStatus === 'CLEAN' ? 'Güvenlik kontrolü temiz' : asset.scanStatus === 'QUARANTINED' ? 'Karantinada' : asset.scanStatus === 'REJECTED' ? 'Reddedildi' : 'Güvenlik taraması bekliyor'}</small>
                    </li>
                  ))}</ul> : <p className={styles.assetEmpty}>Henüz görsel eklenmedi.</p>}
                  {['DRAFT', 'CHANGES_REQUESTED'].includes(item.status) ? <form className={styles.assetUploadForm} onSubmit={(event) => void uploadAsset(event, item.id)}>
                    <label>JPG, PNG veya WebP görseli (en fazla 10 MB)<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required disabled={uploadingSubmissionId !== null} /></label>
                    <button className={styles.formButton} type="submit" disabled={uploadingSubmissionId !== null || !apiBase}>{uploadingSubmissionId === item.id ? 'Yükleniyor…' : 'Özel depoya yükle'}</button>
                  </form> : null}
                </div>
              </article>
            ))}
          </div>
        ) : <p className={styles.emptyState}>Henüz tasarım taslağın yok. İlk fikrini aşağıdan kaydedebilirsin.</p>}
      </section>

      <section className={styles.dashboardSection}>
        <div className={styles.dashboardHeading}><div><p className={styles.eyebrow}>NEW IDEA</p><h2>Yeni taslak oluştur</h2></div><span>01 / DRAFT</span></div>
        <form className={styles.formCard} onSubmit={createDraft}>
          <div className={styles.formGrid}>
            <label>Tasarım adı<input required minLength={3} maxLength={180} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
            <label>Kategori kodu<input required maxLength={80} value={categoryCode} onChange={(event) => setCategoryCode(event.target.value)} /></label>
            <label className={styles.wideField}>Kısa açıklama<input required minLength={10} maxLength={500} value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} /></label>
            <label className={styles.wideField}>Tasarım açıklaması<textarea required minLength={30} maxLength={10000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
            <label>Önerilen satış fiyatı (₺)<input inputMode="decimal" maxLength={12} value={price} onChange={(event) => setPrice(event.target.value)} placeholder="İsteğe bağlı, ör. 1250,00" /></label>
          </div>
          {message ? <p className={styles.formMessage} role="status">{message}</p> : null}
          <button className={styles.formButton} type="submit" disabled={saving}>{saving ? 'Kaydediliyor…' : 'Taslağı kaydet'}</button>
          <p className={styles.formDisclaimer}>Görseller özel depoya yüklenir ve doğrulanmış güvenlik taraması tamamlanana kadar karantinada tutulur. PENDING dosyalar incelemeye gönderilemez; tarama servisi bağlanmadan hiçbir dosya CLEAN olarak işaretlenmez.</p>
        </form>
      </section>
    </div>
  );
}
