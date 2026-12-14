import type { PublicProduct } from './catalog';

type StructuredOffer = {
  '@type': 'Offer';
  priceCurrency: string;
  price: string;
  availability: 'https://schema.org/InStock' | 'https://schema.org/OutOfStock';
  itemCondition: 'https://schema.org/NewCondition';
  url: string;
};

function toMajorCurrencyUnit(amountMinor: string): string {
  if (!/^\\d{1,30}$/.test(amountMinor)) throw new Error('Invalid minor-unit amount');
  const amount = BigInt(amountMinor);
  const major = (amount / 100n).toString();
  const minor = (amount % 100n).toString().padStart(2, '0');
  return `${major}.${minor}`;
}

function isCanonicalUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.username || url.password || url.search || url.hash) return false;
    if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') return false;
    return url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:');
  } catch {
    return false;
  }
}

/**
 * Build Product JSON-LD only from published catalog data. Empty prices do not
 * produce offers, and stock is exposed as a boolean availability signal only.
 */
export function buildProductStructuredData(product: PublicProduct, canonicalUrl: string): Record<string, unknown> | null {
  if (!isCanonicalUrl(canonicalUrl)) return null;

  const images = [...new Set(product.media
    .map((media) => media.imageUrl)
    .filter((value): value is string => typeof value === 'string' && value.length <= 2_048))]
    .slice(0, 20);

  const offers: StructuredOffer[] = product.variants
    .filter((variant) => variant.price !== null)
    .slice(0, 100)
    .map((variant) => ({
      '@type': 'Offer',
      priceCurrency: variant.price!.currency,
      price: toMajorCurrencyUnit(variant.price!.amountMinor),
      availability: variant.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: canonicalUrl,
    }));

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.shortDescription || product.description
      ? { description: product.shortDescription ?? product.description }
      : {}),
    brand: { '@type': 'Brand', name: 'ATLASEN' },
    ...(images.length > 0 ? { image: images } : {}),
    ...(product.variants.length === 1 ? { sku: product.variants[0].sku } : {}),
    ...(offers.length > 0 ? { offers: offers.length === 1 ? offers[0] : offers } : {}),
  };
}

/** Escape HTML-significant characters before placing JSON in a script element. */
export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/[<>&\\u2028\\u2029]/g, (character) => {
    const escapes: Record<string, string> = {
      '<': '\\u003c',
      '>': '\\u003e',
      '&': '\\u0026',
      '\\u2028': '\\u2028',
      '\\u2029': '\\u2029',
    };
    return escapes[character] ?? character;
  });
}
