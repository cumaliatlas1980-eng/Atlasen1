/** Returns a validated canonical storefront origin, or null when no public domain is configured. */
export function getStorefrontUrl(): URL | null {
  const raw = process.env.STOREFRONT_URL ?? process.env.PUBLIC_STOREFRONT_URL ?? '';
  if (!raw.trim()) return null;

  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)
      || url.username || url.password || url.search || url.hash) return null;
    if (process.env.NODE_ENV === 'production'
      && (url.protocol !== 'https:' || ['localhost', '127.0.0.1'].includes(url.hostname))) return null;
    return new URL(url.origin);
  } catch {
    return null;
  }
}
