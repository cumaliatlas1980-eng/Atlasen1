import { createHash, createHmac, randomBytes } from 'node:crypto';
import { ForbiddenException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { AtlasenDatabase } from '@atlasen/database';
import type { Request } from 'express';
import { SESSION_TTL_SECONDS } from './auth.cookies';
import type { AuthenticatedActor } from './auth.types';
import type { LoginDto } from './auth.dto';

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

  constructor(private readonly database: AtlasenDatabase) {}

  private getDummyHash(): Promise<string> {
    this.dummyHashPromise ??= argon2.hash(randomBytes(32).toString('base64url'), ARGON2ID_OPTIONS);
    return this.dummyHashPromise;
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
