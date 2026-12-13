import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

export const CONSENT_COOKIE_NAME = 'atlasen_consent_id';
export const CONSENT_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 180;
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function readConsentSubject(header: string | undefined): string | null {
  if (!header || header.length > 8_192) return null;
  const matches: string[] = [];
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 1 || part.slice(0, separator).trim() !== CONSENT_COOKIE_NAME) continue;
    matches.push(part.slice(separator + 1).trim());
  }
  if (matches.length !== 1) return null;
  const subject = matches[0];
  return typeof subject === 'string' && UUID_V4_PATTERN.test(subject) ? subject : null;
}

export function ensureConsentSubject(request: Request, response: Response): string {
  const existing = readConsentSubject(request.headers.cookie);
  if (existing) return existing;
  const subject = randomUUID();
  const attributes = [
    `${CONSENT_COOKIE_NAME}=${subject}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${CONSENT_COOKIE_TTL_SECONDS}`,
  ];
  if (process.env.NODE_ENV === 'production') attributes.push('Secure');
  response.setHeader('Set-Cookie', attributes.join('; '));
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Pragma', 'no-cache');
  return subject;
}

export function setConsentNoStore(response: Response): void {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Pragma', 'no-cache');
}
