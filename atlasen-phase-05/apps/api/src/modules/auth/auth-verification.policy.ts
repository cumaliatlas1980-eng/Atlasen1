import { createHash, randomBytes } from 'node:crypto';

export const EMAIL_VERIFICATION_TTL_MS = 30 * 60 * 1_000;
export const EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60 * 1_000;

export type EmailVerificationToken = {
  token: string;
  tokenHash: string;
  expiresAt: Date;
};

export function createEmailVerificationToken(now = new Date()): EmailVerificationToken {
  const token = randomBytes(32).toString('base64url');
  return {
    token,
    tokenHash: hashEmailVerificationToken(token),
    expiresAt: new Date(now.getTime() + EMAIL_VERIFICATION_TTL_MS),
  };
}

export function hashEmailVerificationToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function isValidEmailVerificationToken(token: unknown): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function isVerificationResendAllowed(sentAt: Date | null, now = new Date()): boolean {
  return !sentAt || now.getTime() - sentAt.getTime() >= EMAIL_VERIFICATION_RESEND_COOLDOWN_MS;
}

export function normalizeCustomerEmail(email: string): string {
  return email.normalize('NFKC').trim().toLowerCase();
}

export const PASSWORD_RESET_TTL_MS = 30 * 60 * 1_000;

export function createPasswordResetToken(now = new Date()): EmailVerificationToken {
  const token = randomBytes(32).toString('base64url');
  return {
    token,
    tokenHash: hashEmailVerificationToken(token),
    expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
  };
}
