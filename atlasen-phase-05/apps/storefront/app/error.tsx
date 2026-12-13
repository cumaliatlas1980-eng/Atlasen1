'use client';

import Link from 'next/link';
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="catalog-shell service-error"><p className="eyebrow">SYSTEM / RECOVERY</p><h1>Bir şeyler<br /><i>ters gitti.</i></h1><p>İstek tamamlanamadı. Güvenliğin için teknik hata ayrıntılarını bu ekranda göstermiyoruz. Yeniden deneyebilir veya ana sayfaya dönebilirsin.</p><div><button type="button" onClick={() => reset()}>Yeniden dene</button><Link href="/">Ana sayfaya dön</Link></div></main>;
}
