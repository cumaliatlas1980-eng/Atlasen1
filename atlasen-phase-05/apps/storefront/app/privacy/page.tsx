import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Gizlilik', robots: { index: false, follow: false } };
export default function PrivacyPage() { return <main className="catalog-shell"><header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><Link className="catalog-back" href="/">← Ana sayfa</Link></header><section className="catalog-state"><span className="state-index">PRIVACY / LEGAL REVIEW</span><h2>Gizlilik metinleri henüz yayımlanmadı.</h2><p>KVKK aydınlatma metni, veri işleme amaçları, saklama süreleri, veri işleyenler ve ilgili kişi başvuru kanalları hukuki inceleme sonrası yayımlanacaktır. Bu sayfa henüz hukuki bildirim yerine geçmez.</p></section></main>; }
