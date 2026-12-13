export type PublicWishlistOptions = Record<string, string | number>;

export function sanitizeWishlistOptions(value: unknown): PublicWishlistOptions {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  const safe: PublicWishlistOptions = Object.create(null) as PublicWishlistOptions;
  let accepted = 0;
  for (const [rawKey, rawValue] of Object.entries(source)) {
    if (accepted >= 10) break;
    const key = rawKey.normalize('NFKC').trim();
    if (!/^[\p{L}\p{N} _-]{1,32}$/u.test(key)) continue;
    if (typeof rawValue === 'string') {
      const text = rawValue.normalize('NFC').trim();
      if (!text || text.length > 64) continue;
      safe[key] = text;
      accepted += 1;
      continue;
    }
    if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      safe[key] = rawValue;
      accepted += 1;
    }
  }
  return safe;
}
