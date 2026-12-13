import { createHash } from 'node:crypto';

export const CART_COOKIE_NAME = 'atlasen_cart';
export const CART_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 30;

export function readGuestCartToken(header: string | undefined): string | null {
  if (!header || header.length > 8_192) return null;
  const matches: string[] = [];
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 1 || part.slice(0, separator).trim() !== CART_COOKIE_NAME) continue;
    matches.push(part.slice(separator + 1).trim());
  }
  if (matches.length !== 1) return null;
  const token = matches[0];
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

export function hashGuestCartToken(token: string): string {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Invalid guest cart token');
  return createHash('sha256').update(token).digest('hex');
}

export function serializeGuestCartCookie(token: string, production: boolean): string {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Invalid guest cart token');
  const attributes = [
    `${CART_COOKIE_NAME}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${CART_COOKIE_TTL_SECONDS}`,
  ];
  if (production) attributes.push('Secure');
  return attributes.join('; ');
}
