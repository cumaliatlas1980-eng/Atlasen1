'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { formatMoneyMinor } from '../../lib/format-money';
import { parsePublicWishlist } from '../../lib/wishlist';
import posthog from 'posthog-js';

type Variant = {
  id: string;
  sku: string;
  options: unknown;
  available: boolean;
  price: { amountMinor: string; currency: string } | null;
};

type ApparelOptions = { size: string; color: string };

function readApparelOptions(options: unknown): ApparelOptions | null {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return null;
  const entries = Object.entries(options as Record<string, unknown>);
  if (entries.length !== 2) return null;

  const normalized = new Map(entries.map(([key, value]) => [key.trim().toLowerCase(), value]));
  const size = normalized.get('size');
  const color = normalized.get('color');
  if ((typeof size !== 'string' && typeof size !== 'number')
    || (typeof color !== 'string' && typeof color !== 'number')) return null;

  const sizeValue = String(size).trim();
  const colorValue = String(color).trim();
  if (!sizeValue || !colorValue || sizeValue.length > 48 || colorValue.length > 48) return null;
  return { size: sizeValue, color: colorValue };
}

function optionLabel(options: unknown): string {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return 'Standart';
  const entries = Object.entries(options as Record<string, unknown>)
    .filter(([key, value]) => /^[a-zA-Z0-9 _-]{1,32}$/.test(key)
      && (typeof value === 'string' || typeof value === 'number')
      && String(value).length <= 48)
    .slice(0, 5);
  const labels: Record<string, string> = { size: 'Beden', color: 'Renk', length: 'Boy', material: 'Materyal', fit: 'Kalıp' };
  return entries.length
    ? entries.map(([key, value]) => `${labels[key.toLowerCase()] ?? key}: ${String(value)}`).join(' · ')
    : 'Standart';
}

function uniqueValues(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true, sensitivity: 'base' }));
}

function uniqueSizes(values: string[]): string[] {
  const order = ['XXS', '2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', 'XXL', '3XL', 'XXXL', '4XL', '5XL'];
  return [...new Set(values)].sort((left, right) => {
    const leftRank = order.indexOf(left.toUpperCase());
    const rightRank = order.indexOf(right.toUpperCase());
    if (leftRank >= 0 || rightRank >= 0) {
      if (leftRank < 0) return 1;
      if (rightRank < 0) return -1;
      return leftRank - rightRank;
    }
    const leftNumeric = /^\d+(?:\.\d+)?$/.test(left);
    const rightNumeric = /^\d+(?:\.\d+)?$/.test(right);
    if (leftNumeric && rightNumeric) return Number(left) - Number(right);
    return left.localeCompare(right, 'tr', { numeric: true, sensitivity: 'base' });
  });
}

async function readPayload(response: Response): Promise<Record<string, unknown>> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 500_000) return {};
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > 500_000) return {};
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function AddToCart({ apiBase, variants }: { apiBase: string | null; variants: Variant[] }) {
  const initialVariant = variants.find((variant) => variant.price !== null && variant.available)
    ?? variants.find((variant) => variant.price !== null)
    ?? variants[0];
  const initialApparel = readApparelOptions(initialVariant?.options);
  const [variantId, setVariantId] = useState(initialVariant?.id ?? '');
  const [selectedSize, setSelectedSize] = useState(initialApparel?.size ?? '');
  const [selectedColor, setSelectedColor] = useState(initialApparel?.color ?? '');
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState('');

  const apparelVariants = useMemo(
    () => variants.map((variant) => ({ variant, apparel: readApparelOptions(variant.options) })),
    [variants],
  );
  const isSizeColorProduct = variants.length > 0 && apparelVariants.every((item) => item.apparel !== null);
  const sizes = useMemo(
    () => uniqueSizes(apparelVariants.flatMap((item) => item.apparel ? [item.apparel.size] : [])),
    [apparelVariants],
  );
  const colors = useMemo(
    () => uniqueValues(apparelVariants.flatMap((item) => item.apparel ? [item.apparel.color] : [])),
    [apparelVariants],
  );

  const availableColors = useMemo(
    () => isSizeColorProduct
      ? uniqueValues(apparelVariants.flatMap((item) => item.apparel?.size === selectedSize && item.apparel.color ? [item.apparel.color] : []))
      : [],
    [apparelVariants, isSizeColorProduct, selectedSize],
  );
  const availableSizes = useMemo(
    () => isSizeColorProduct
      ? uniqueSizes(apparelVariants.flatMap((item) => item.apparel?.color === selectedColor && item.apparel.size ? [item.apparel.size] : []))
      : [],
    [apparelVariants, isSizeColorProduct, selectedColor],
  );

  const selected = isSizeColorProduct
    ? apparelVariants.find((item) => item.apparel?.size === selectedSize && item.apparel?.color === selectedColor)?.variant
      ?? variants.find((variant) => variant.id === variantId)
      ?? variants[0]
    : variants.find((variant) => variant.id === variantId) ?? variants[0];
  const selectedIsWishlisted = !!selected && wishlistIds.includes(selected.id);

  useEffect(() => {
    if (!apiBase) return;
    let active = true;
    void fetch(`${apiBase}/api/v1/wishlist`, { credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) return null;
        const payload = await readPayload(response);
        return parsePublicWishlist(payload);
      })
      .then((items) => { if (active && items) setWishlistIds(items.map((item) => item.variantId)); })
      .catch(() => { /* Wishlist is optional until a signed-in customer opens the action. */ });
    return () => { active = false; };
  }, [apiBase]);

  function selectSize(size: string) {
    const matching = apparelVariants.filter((item) => item.apparel?.size === size);
    const next = matching.find((item) => item.apparel?.color === selectedColor)
      ?? matching.find((item) => item.variant.price !== null && item.variant.available)
      ?? matching.find((item) => item.variant.price !== null)
      ?? matching[0];
    setSelectedSize(size);
    if (next?.apparel) {
      setSelectedColor(next.apparel.color);
      setVariantId(next.variant.id);
    }
    setMessage('');
    setAdded(false);
    setWishlistMessage('');
  }

  function selectColor(color: string) {
    const matching = apparelVariants.filter((item) => item.apparel?.color === color);
    const next = matching.find((item) => item.apparel?.size === selectedSize)
      ?? matching.find((item) => item.variant.price !== null)
      ?? matching[0];
    setSelectedColor(color);
    if (next?.apparel) {
      setSelectedSize(next.apparel.size);
      setVariantId(next.variant.id);
    }
    setMessage('');
    setAdded(false);
    setWishlistMessage('');
  }

  async function add() {
    if (!apiBase || !selected || !selected.price || busy) return;
    setBusy(true);
    setMessage('');
    setAdded(false);
    try {
      const response = await fetch(`${apiBase}/api/v1/cart/items/${encodeURIComponent(selected.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ quantity }),
        cache: 'no-store',
      });
      const payload = await readPayload(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Ürün sepete eklenemedi. Stok ve fiyatı tekrar kontrol et.');
        return;
      }
      setAdded(true);
      if (posthog.has_opted_in_capturing()) {
        posthog.capture('cart_item_added', {
          variant_id: selected.id,
          sku: selected.sku,
          quantity,
          currency: selected.price.currency,
        });
      }
      setMessage('Ürün sepetine eklendi. Stok henüz rezerve edilmedi; checkout sırasında yeniden doğrulanacak.');
    } catch {
      setMessage('Sepet servisine ulaşılamıyor. Lütfen tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleWishlist() {
    if (!apiBase || !selected || wishlistBusy) return;
    setWishlistBusy(true);
    setWishlistMessage('');
    const removing = selectedIsWishlisted;
    try {
      const response = await fetch(`${apiBase}/api/v1/wishlist/items/${encodeURIComponent(selected.id)}`, {
        method: removing ? 'DELETE' : 'PUT',
        credentials: 'include',
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      const payload = await readPayload(response);
      if (response.status === 401 || response.status === 403) {
        setWishlistMessage('Favori listeni kullanmak için müşteri hesabına giriş yap.');
        return;
      }
      if (!response.ok) {
        setWishlistMessage(typeof payload.message === 'string' ? payload.message : 'Favori işlemi tamamlanamadı.');
        return;
      }
      setWishlistIds((previous) => removing
        ? previous.filter((id) => id !== selected.id)
        : previous.includes(selected.id) ? previous : [...previous, selected.id]);
      if (posthog.has_opted_in_capturing()) {
        posthog.capture(removing ? 'wishlist_item_removed' : 'wishlist_item_added', {
          variant_id: selected.id,
          sku: selected.sku,
        });
      }
      setWishlistMessage(removing ? 'Ürün favorilerinden çıkarıldı.' : 'Ürün favorilerine eklendi.');
    } catch {
      setWishlistMessage('Favori servisine şu anda ulaşılamıyor.');
    } finally {
      setWishlistBusy(false);
    }
  }

  if (!variants.length) {
    return <div className="cart-action-state" role="status">Bu ürün için etkin varyant bulunmuyor; satın alma ve favori işlemleri etkin değil.</div>;
  }

  return (
    <div className="add-to-cart" aria-live="polite">
      {isSizeColorProduct ? (
        <div className="product-variant-dimensions">
          {sizes.length > 1 ? <label className="cart-field">
            <span>Beden</span>
            <select value={selectedSize} onChange={(event: ChangeEvent<HTMLSelectElement>) => selectSize(event.target.value)} disabled={busy || wishlistBusy}>
              {availableSizes.map((size) => {
                const sellable = apparelVariants.some((item) =>
                  item.apparel?.size === size
                  && item.apparel.color === selectedColor
                  && item.variant.available
                  && item.variant.price !== null);
                return <option key={size} value={size} disabled={!sellable}>{size}{sellable ? '' : ' — stokta yok'}</option>;
              })}
            </select>
          </label> : <p className="cart-variant-fact">Beden: {selectedSize || sizes[0]}</p>}
          {colors.length > 1 ? <label className="cart-field">
            <span>Renk</span>
            <select value={selectedColor} onChange={(event: ChangeEvent<HTMLSelectElement>) => selectColor(event.target.value)} disabled={busy || wishlistBusy}>
              {availableColors.map((color) => {
                const sellable = apparelVariants.some((item) =>
                  item.apparel?.color === color
                  && item.apparel.size === selectedSize
                  && item.variant.available
                  && item.variant.price !== null);
                return <option key={color} value={color} disabled={!sellable}>{color}{sellable ? '' : ' — stokta yok'}</option>;
              })}
            </select>
          </label> : <p className="cart-variant-fact">Renk: {selectedColor || colors[0]}</p>}
        </div>
      ) : variants.length > 1 ? <label className="cart-field">
        <span>Varyant</span>
        <select value={selected?.id ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setVariantId(event.target.value); setMessage(''); setAdded(false); setWishlistMessage(''); }} disabled={busy || wishlistBusy}>
          {variants.map((variant) => <option key={variant.id} value={variant.id} disabled={!variant.available || !variant.price}>{optionLabel(variant.options)}{!variant.price ? ' — fiyat yok' : !variant.available ? ' — stokta yok' : ''}</option>)}
        </select>
      </label> : <p className="cart-variant-label">{optionLabel(selected?.options)}</p>}
      <label className="cart-field cart-quantity-field">
        <span>Adet</span>
        <select value={quantity} onChange={(event: ChangeEvent<HTMLSelectElement>) => setQuantity(Number(event.target.value))} disabled={busy || !selected?.price || !selected?.available}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {selected?.price ? <p className="cart-unit-price">{formatMoneyMinor(selected.price.amountMinor, selected.price.currency, 'tr-TR')} / adet</p>
        : <p className="cart-message">Bu varyant için Türkiye pazarında aktif fiyat yok; satın alma etkin değil.</p>}
      {selected?.price && !selected.available
        ? <p className="cart-message" role="status">Bu beden ve renk şu anda satılabilir stokta değil. Stok adedi gösterilmez; yeniden stok kontrolü sunucuda yapılır.</p>
        : null}
      <button type="button" className="cart-primary-button" onClick={add} disabled={busy || !apiBase || !selected?.price || !selected?.available}>
        {busy ? 'Sepete ekleniyor…' : selected?.price && !selected.available ? 'Stokta yok' : 'Sepete ekle'}
      </button>
      {message ? <p className={added ? 'cart-message cart-message-success' : 'cart-message'} role="status">{message}</p> : null}
      {added ? <a className="cart-text-link" href="/cart">Sepeti görüntüle →</a> : null}
      <button type="button" className="wishlist-toggle-button" onClick={toggleWishlist} disabled={wishlistBusy || !apiBase} aria-pressed={selectedIsWishlisted}>
        {wishlistBusy ? 'İşleniyor…' : selectedIsWishlisted ? '♥ Favorilerden çıkar' : '♡ Favorilere ekle'}
      </button>
      {wishlistMessage ? <p className="cart-message" role="status">{wishlistMessage} {wishlistMessage.includes('giriş yap') ? <a href="/account">Hesaba git</a> : null}</p> : null}
      {!apiBase ? <p className="cart-message" role="alert">Sepet ve favori API adresi güvenli şekilde yapılandırılmamış.</p> : null}
    </div>
  );
}
