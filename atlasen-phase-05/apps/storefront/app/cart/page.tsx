import type { Metadata } from 'next';
import Link from 'next/link';
import { CartClient } from './cart-client';
import { getPublicApiOrigin } from '../../lib/public-api';
import '../products/catalog.css';
import './cart.css';

export const metadata: Metadata = { title: 'Sepet', description: 'ATLASEN alışveriş sepeti.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function CartPage() {
  return <main className="catalog-shell cart-page">
    <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><Link className="catalog-back" href="/products">← Koleksiyona dön</Link></header>
    <section className="catalog-intro cart-intro"><p className="eyebrow">ATLASEN / YOUR SELECTION</p><h1>Your<br /><i>selection.</i></h1><p>Sepetindeki ürün, fiyat ve stok bilgisi canlı olarak sunucu üzerinden kontrol edilir.</p></section>
    <CartClient apiBase={getPublicApiOrigin()} />
  </main>;
}
