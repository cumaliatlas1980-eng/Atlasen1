'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="tr"><body><main style={{ maxWidth: 720, margin: '12vh auto', padding: 24, fontFamily: 'system-ui, sans-serif', color: '#20211f' }}><p>ATLASEN / SYSTEM RECOVERY</p><h1>Sayfa şu anda açılamıyor.</h1><p>Güvenliğin için teknik hata ayrıntıları gösterilmiyor. Yeniden deneyebilirsin.</p><button type="button" onClick={() => reset()}>Yeniden dene</button></main></body></html>;
}
