import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicApiOrigin } from '../../lib/public-api';
import { CheckoutClient } from './checkout-client';
import '../products/catalog.css';
import './checkout.css';

export const metadata: Metadata = { title: 'Checkout', description: 'ATLASEN sipariş ön kontrolü ve ödeme hazırlığı.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  return <main className="catalog-shell checkout-page">
    <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><Link className="catalog-back" href="/cart">← Sepete dön</Link></header>
    <section className="catalog-intro checkout-intro"><p className="eyebrow">ATLASEN / SECURE CHECKOUT</p><h1>Before<br /><i>completion.</i></h1><p>Sipariş oluşturulmadan önce ürün, fiyat, stok, kargo, vergi ve ödeme uygunluğu ayrı ayrı doğrulanır.</p></section>
    <CheckoutClient apiBase={getPublicApiOrigin()} />
  </main>;
}
