export type PublicWishlistItem = {
  id: string;
  variantId: string;
  createdAt: string;
  sku: string;
  options: unknown;
  product: { slug: string; name: string; shortDescription: string | null };
  price: { amountMinor: string; currency: string } | null;
};

export function isPublicWishlistItem(value: unknown): value is PublicWishlistItem {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.variantId !== 'string' || typeof item.createdAt !== 'string'
    || !Number.isFinite(Date.parse(item.createdAt)) || typeof item.sku !== 'string'
    || item.sku.length > 100) return false;
  if (!item.product || typeof item.product !== 'object' || Array.isArray(item.product)) return false;
  const product = item.product as Record<string, unknown>;
  if (typeof product.slug !== 'string' || typeof product.name !== 'string'
    || !(typeof product.shortDescription === 'string' || product.shortDescription === null)) return false;
  if (item.price !== null) {
    if (!item.price || typeof item.price !== 'object' || Array.isArray(item.price)) return false;
    const price = item.price as Record<string, unknown>;
    if (typeof price.amountMinor !== 'string' || !/^\d{1,30}$/.test(price.amountMinor)
      || typeof price.currency !== 'string' || !/^[A-Z]{3}$/.test(price.currency)) return false;
  }
  return true;
}

export function parsePublicWishlist(value: unknown): PublicWishlistItem[] | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.items) || record.items.length > 100 || !record.items.every(isPublicWishlistItem)) return null;
  return record.items;
}
