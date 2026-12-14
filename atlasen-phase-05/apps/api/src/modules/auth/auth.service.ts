import { createHash, createHmac, randomBytes } from 'node:crypto';
import { BadRequestException, ForbiddenException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { AtlasenDatabase } from '@atlasen/database';
import type { Request } from 'express';
import { SESSION_TTL_SECONDS } from './auth.cookies';
import type { AuthenticatedActor } from './auth.types';
import type { LoginDto, PasswordResetDto, RegisterCustomerDto } from './auth.dto';
import { AuthEmailService } from './auth-email.service';
import {
  createEmailVerificationToken,
  createPasswordResetToken,
  hashEmailVerificationToken,
  isValidEmailVerificationToken,
  isVerificationResendAllowed,
  normalizeCustomerEmail,
} from './auth-verification.policy';

// Keep the password-hash cost bounded even if a stored PHC string is malformed or tampered with.
const ARGON2ID_OPTIONS = { type: argon2.argon2id, memoryCost: 65_536, timeCost: 3, parallelism: 1, hashLength: 32, saltLength: 16 } as const;

function isSupportedArgon2idHash(hash: string): boolean {
  const match = hash.match(/^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/);
  if (!match) return false;
  const [, memoryRaw, timeRaw, parallelismRaw, salt, digest] = match;
  if (!memoryRaw || !timeRaw || !parallelismRaw || !salt || !digest) return false;
  const memoryCost = Number(memoryRaw);
  const timeCost = Number(timeRaw);
  const parallelism = Number(parallelismRaw);
  const saltBytes = Buffer.from(salt, 'base64').byteLength;
  const hashBytes = Buffer.from(digest, 'base64').byteLength;
  return memoryCost >= 19_456 && memoryCost <= 131_072
    && timeCost >= 2 && timeCost <= 5
    && parallelism >= 1 && parallelism <= 4
    && saltBytes >= 16 && hashBytes >= 32;
}

@Injectable()
export class AuthService {
  private dummyHashPromise: Promise<string> | null = null;

  constructor(private readonly database: AtlasenDatabase, private readonly authEmail: AuthEmailService) {}

  private getDummyHash(): Promise<string> {
    this.dummyHashPromise ??= argon2.hash(randomBytes(32).toString('base64url'), ARGON2ID_OPTIONS);
    return this.dummyHashPromise;
  }

  private readonly genericVerificationMessage = 'Hesabın doğrulanması için uygunsa e-posta adresine bir bağlantı gönderilecektir.';

  private isUniqueConflict(error: unknown): boolean {
    return !!error && typeof error === 'object' && 'code' in error && error.code === 'P2002';
  }

  private ensureEmailDeliveryConfigured(): void {
    if (!this.authEmail.isConfigured()) {
      throw new ServiceUnavailableException('Yeni üyelik için e-posta doğrulama servisi henüz yapılandırılmadı');
    }
  }

  async register(input: RegisterCustomerDto) {
    this.ensureEmailDeliveryConfigured();
    const email = normalizeCustomerEmail(input.email);
    const firstName = input.firstName.normalize('NFKC').trim();
    const lastName = input.lastName.normalize('NFKC').trim();
    if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
      throw new BadRequestException('Ad ve soyad alanlarını kontrol et');
    }

    const existing = await this.database.user.findUnique({
      where: { email },
      select: { id: true, status: true },
    });
    if (existing) {
      if (existing.status === 'PENDING') {
        await this.resendVerification(email).catch(() => undefined);
      }
      return { message: this.genericVerificationMessage };
    }

    const passwordHash = await argon2.hash(input.password, ARGON2ID_OPTIONS);
    const verification = createEmailVerificationToken();
    let user: { id: string };
    try {
      user = await this.database.user.create({
        data: {
          email,
          passwordHash,
          status: 'PENDING',
          emailVerificationTokenHash: verification.tokenHash,
          emailVerificationExpiresAt: verification.expiresAt,
          emailVerificationSentAt: new Date(),
          customer: { create: { email, firstName, lastName } },
        },
        select: { id: true },
      });
    } catch (error) {
      if (this.isUniqueConflict(error)) return { message: this.genericVerificationMessage };
      throw error;
    }

    try {
      await this.authEmail.sendVerification(email, firstName, verification.token, verification.tokenHash);
    } catch {
      await this.database.user.updateMany({
        where: { id: user.id, emailVerificationTokenHash: verification.tokenHash },
        data: { emailVerificationSentAt: new Date(0) },
      }).catch(() => undefined);
      return { message: this.genericVerificationMessage };
    }

    return { message: this.genericVerificationMessage };
  }

  async verifyEmail(token: string) {
    if (!isValidEmailVerificationToken(token)) {
      throw new BadRequestException('Doğrulama bağlantısı geçersiz veya süresi dolmuş');
    }
    const now = new Date();
    const tokenHash = hashEmailVerificationToken(token);
    const result = await this.database.user.updateMany({
      where: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: { gt: now },
        emailVerifiedAt: null,
        status: 'PENDING',
      },
      data: {
        status: 'ACTIVE',
        emailVerifiedAt: now,
        emailVerificationTokenHash: null,
        emailVerificationExpiresAt: null,
        emailVerificationSentAt: null,
      },
    });
    if (result.count !== 1) {
      throw new BadRequestException('Doğrulama bağlantısı geçersiz, daha önce kullanılmış veya süresi dolmuş');
    }
    return { message: 'E-posta adresin doğrulandı. Artık ATLASEN hesabına giriş yapabilirsin.' };
  }

  async resendVerification(rawEmail: string) {
    this.ensureEmailDeliveryConfigured();
    const email = normalizeCustomerEmail(rawEmail);
    const user = await this.database.user.findUnique({
      where: { email },
      select: {
        id: true,
        status: true,
        emailVerifiedAt: true,
        emailVerificationSentAt: true,
        customer: { select: { firstName: true } },
      },
    });
    if (!user || user.status !== 'PENDING' || user.emailVerifiedAt || !user.customer) {
      return { message: this.genericVerificationMessage };
    }
    const now = new Date();
    if (!isVerificationResendAllowed(user.emailVerificationSentAt, now)) {
      return { message: this.genericVerificationMessage };
    }

    const verification = createEmailVerificationToken(now);
    const updated = await this.database.user.updateMany({
      where: { id: user.id, status: 'PENDING', emailVerifiedAt: null },
      data: {
        emailVerificationTokenHash: verification.tokenHash,
        emailVerificationExpiresAt: verification.expiresAt,
        emailVerificationSentAt: now,
      },
    });
    if (updated.count !== 1) return { message: this.genericVerificationMessage };

    try {
      await this.authEmail.sendVerification(email, user.customer.firstName ?? '', verification.token, verification.tokenHash);
    } catch {
      await this.database.user.updateMany({
        where: { id: user.id, emailVerificationTokenHash: verification.tokenHash },
        data: { emailVerificationSentAt: new Date(0) },
      }).catch(() => undefined);
      return { message: this.genericVerificationMessage };
    }

    return { message: this.genericVerificationMessage };
  }


  async requestPasswordReset(rawEmail: string) {
    this.ensureEmailDeliveryConfigured();
    const email = normalizeCustomerEmail(rawEmail);
    const user = await this.database.user.findUnique({
      where: { email },
      select: {
        id: true,
        status: true,
        emailVerifiedAt: true,
        passwordResetSentAt: true,
        customer: { select: { firstName: true } },
        adminProfile: { select: { id: true } },
      },
    });
    if (!user || user.status !== 'ACTIVE' || !user.emailVerifiedAt || !user.customer || user.adminProfile) {
      return { message: 'E-posta adresin sistemde kayıtlıysa ve uygunsa şifre sıfırlama bağlantısı gönderilecektir.' };
    }

    const now = new Date();
    if (!isVerificationResendAllowed(user.passwordResetSentAt, now)) {
      return { message: 'E-posta adresin sistemde kayıtlıysa ve uygunsa şifre sıfırlama bağlantısı gönderilecektir.' };
    }

    const reset = createPasswordResetToken(now);
    const updated = await this.database.user.updateMany({
      where: {
        id: user.id,
        status: 'ACTIVE',
        emailVerifiedAt: { not: null },
        passwordResetSentAt: user.passwordResetSentAt,
      },
      data: {
        passwordResetTokenHash: reset.tokenHash,
        passwordResetExpiresAt: reset.expiresAt,
        passwordResetSentAt: now,
      },
    });
    if (updated.count !== 1) {
      return { message: 'E-posta adresin sistemde kayıtlıysa ve uygunsa şifre sıfırlama bağlantısı gönderilecektir.' };
    }

    try {
      await this.authEmail.sendPasswordReset(email, user.customer.firstName ?? '', reset.token, reset.tokenHash);
    } catch {
      await this.database.user.updateMany({
        where: { id: user.id, passwordResetTokenHash: reset.tokenHash },
        data: { passwordResetSentAt: new Date(0) },
      }).catch(() => undefined);
    }
    return { message: 'E-posta adresin sistemde kayıtlıysa ve uygunsa şifre sıfırlama bağlantısı gönderilecektir.' };
  }

  async resetPassword(input: PasswordResetDto) {
    if (!isValidEmailVerificationToken(input.token)) {
      throw new BadRequestException('Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş');
    }
    const now = new Date();
    const tokenHash = hashEmailVerificationToken(input.token);
    const user = await this.database.user.findFirst({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { gt: now },
        status: 'ACTIVE',
        emailVerifiedAt: { not: null },
      },
      select: {
        id: true,
        customer: { select: { id: true } },
        adminProfile: { select: { id: true } },
      },
    });
    if (!user || !user.customer || user.adminProfile) {
      throw new BadRequestException('Şifre sıfırlama bağlantısı geçersiz, daha önce kullanılmış veya süresi dolmuş');
    }

    const passwordHash = await argon2.hash(input.password, ARGON2ID_OPTIONS);
    await this.database.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: {
          id: user.id,
          passwordResetTokenHash: tokenHash,
          passwordResetExpiresAt: { gt: now },
          status: 'ACTIVE',
          emailVerifiedAt: { not: null },
        },
        data: {
          passwordHash,
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
          passwordResetSentAt: null,
        },
      });
      if (updated.count !== 1) {
        throw new BadRequestException('Şifre sıfırlama bağlantısı geçersiz, daha önce kullanılmış veya süresi dolmuş');
      }
      await tx.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
    });

    return { message: 'Şifren güncellendi. Güvenlik için tüm oturumların kapatıldı; yeni şifrenle giriş yapabilirsin.' };
  }

  async login(input: LoginDto, request: Request): Promise<{ token: string; actor: AuthenticatedActor }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.database.user.findUnique({
      where: { email },
      include: { customer: true, adminProfile: true },
    });

    const storedHash = user?.passwordHash;
    const candidateHash = storedHash && isSupportedArgon2idHash(storedHash)
      ? storedHash
      : await this.getDummyHash();
    const passwordMatches = await argon2.verify(candidateHash, input.password).catch(() => false);

    if (!user || !passwordMatches || user.status !== 'ACTIVE' || !user.emailVerifiedAt || !user.customer) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    if (user.adminProfile) {
      // Admin access is intentionally blocked until a separate MFA-enforced admin flow exists.
      throw new ForbiddenException('Administrator authentication is not enabled on the customer endpoint');
    }
    if (user.mfaEnabled) {
      // Never silently bypass a second factor while its challenge/recovery flow is not implemented.
      throw new ForbiddenException('Additional authentication is required; this account cannot use password-only sign-in');
    }

    const sessionSecret = process.env.SESSION_SECRET ?? '';
    if (Buffer.byteLength(sessionSecret, 'utf8') < 32 || /^(replace|change|example)[-_ ]/i.test(sessionSecret)) {
      throw new ServiceUnavailableException('Session security is not configured; contact the site operator');
    }

    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const ip = request.ip ?? 'unknown';
    const ipHash = createHmac('sha256', sessionSecret).update(ip).digest('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1_000);

    const session = await this.database.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        userAgent: (request.headers['user-agent'] ?? '').slice(0, 512) || null,
        ipHash,
      },
    });

    return {
      token,
      actor: {
        userId: user.id,
        customerId: user.customer.id,
        sessionId: session.id,
        email: user.email,
        firstName: user.customer.firstName,
        lastName: user.customer.lastName,
      },
    };
  }

  async listSessions(userId: string, currentSessionId: string) {
    const sessions = await this.database.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userAgent: true, createdAt: true, lastSeenAt: true, expiresAt: true },
      orderBy: [{ lastSeenAt: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    });
    return sessions.map((session) => ({ ...session, isCurrent: session.id === currentSessionId }));
  }

  async revokeOwnedSession(userId: string, sessionId: string): Promise<boolean> {
    const result = await this.database.session.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count === 1;
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.database.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.database.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
