import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

function originFrom(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:')) return null;
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function originsFrom(values: Array<string | undefined>): string[] {
  return [...new Set(values.flatMap((value) =>
    (value ?? '').split(',').map((item) => originFrom(item.trim())).filter((item): item is string => item !== null),
  ))];
}

export function proxy(request: NextRequest) {
  const nonce = randomBytes(18).toString('base64');
  const mediaOrigins = originsFrom([process.env.CDN_URL, process.env.MEDIA_CDN_ORIGINS]);
  const connectOrigins = originsFrom([process.env.PUBLIC_API_URL, process.env.NEXT_PUBLIC_POSTHOG_HOST]);
  const mediaSourceList = mediaOrigins.length ? ` ${mediaOrigins.join(' ')}` : '';
  const connectSourceList = connectOrigins.length ? ` ${connectOrigins.join(' ')}` : '';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data: blob:${mediaSourceList}`,
    "font-src 'self' data:",
    `connect-src 'self'${connectSourceList}`,
    `media-src 'self' blob:${mediaSourceList}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'no-referrer');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|site.webmanifest).*)'],
};
