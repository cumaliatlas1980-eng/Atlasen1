import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service';
import type { AtlasenDatabase } from '@atlasen/database';

vi.mock('argon2', () => ({
  argon2id: 2,
  hash: vi.fn().mockResolvedValue('$argon2id$test-dummy-hash'),
  verify: vi.fn(),
}));

const mockedVerify = vi.mocked(argon2.verify);

function makeUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 'a2c44a38-12ba-4f99-9603-f3010d573812',
    email: 'customer@example.test',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=1$YWJjZGVmZ2hpamtsbW5vcA$YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg',
    status: 'ACTIVE',
    emailVerifiedAt: new Date('2026-01-01T00:00:00.000Z'),
    mfaEnabled: false,
    customer: { id: '4d155aef-57e4-44da-8cfd-e7de5a146aa1', firstName: 'Atlas', lastName: 'Customer' },
    adminProfile: null,
    ...overrides,
  };
}

function makeService(user: unknown, sessions: unknown[] = []) {
  const database = {
    user: { findUnique: vi.fn().mockResolvedValue(user) },
    session: {
      create: vi.fn().mockResolvedValue({ id: '2e3336b0-3a1e-4637-99a2-6ccf34b93e22' }),
      findMany: vi.fn().mockResolvedValue(sessions),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
  } as unknown as AtlasenDatabase;
  return { service: new AuthService(database), database };
}

const request = {
  ip: '203.0.113.7',
  headers: { 'user-agent': 'ATLASEN test client' },
} as never;

const login = { email: ' CUSTOMER@EXAMPLE.TEST ', password: 'correct horse battery staple' };

afterEach(() => {
  delete process.env.SESSION_SECRET;
  vi.clearAllMocks();
});

describe('AuthService customer password session boundary', () => {
  it('normalizes email and stores only a hash of the opaque session token', async () => {
    process.env.SESSION_SECRET = 'a'.repeat(48);
    mockedVerify.mockResolvedValue(true);
    const { service, database } = makeService(makeUser());

    const result = await service.login(login, request);
    const createArgs = (database.session.create as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
    const { createHash } = await import('node:crypto');

    expect((database.user.findUnique as unknown as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith(expect.objectContaining({ where: { email: 'customer@example.test' } }));
    expect(result.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(createArgs.data.tokenHash).toBe(createHash('sha256').update(result.token).digest('hex'));
    expect(createArgs.data.tokenHash).not.toBe(result.token);
    expect(createArgs.data.ipHash).toMatch(/^[a-f0-9]{64}$/);
    expect(result.actor.email).toBe('customer@example.test');
  });

  it('performs a dummy Argon2 verification when the account does not exist', async () => {
    mockedVerify.mockResolvedValue(false);
    const { service } = makeService(null);
    await expect(service.login(login, request)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockedVerify).toHaveBeenCalledWith(expect.stringMatching(/^\$argon2id\$/), login.password);
  });

  it('does not trust a PHC string with attacker-controlled excessive parameters', async () => {
    mockedVerify.mockResolvedValue(false);
    const maliciousHash = '$argon2id$v=19$m=999999999,t=3,p=1$YWJjZGVmZ2hpamtsbW5vcA$YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg';
    const { service } = makeService(makeUser({ passwordHash: maliciousHash }));
    await expect(service.login(login, request)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(argon2.hash).toHaveBeenCalledOnce();
    expect(mockedVerify).toHaveBeenCalledWith('$argon2id$test-dummy-hash', login.password);
    expect(mockedVerify).not.toHaveBeenCalledWith(maliciousHash, login.password);
  });

  it('rejects unverified customer accounts even when the password matches', async () => {
    mockedVerify.mockResolvedValue(true);
    const { service } = makeService(makeUser({ emailVerifiedAt: null }));
    await expect(service.login(login, request)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects administrator identities from the customer login flow', async () => {
    mockedVerify.mockResolvedValue(true);
    const { service } = makeService(makeUser({ adminProfile: { id: 'admin' } }));
    await expect(service.login(login, request)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('does not bypass MFA-enabled accounts', async () => {
    mockedVerify.mockResolvedValue(true);
    const { service } = makeService(makeUser({ mfaEnabled: true }));
    await expect(service.login(login, request)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('fails closed when the session HMAC secret is absent or a placeholder', async () => {
    mockedVerify.mockResolvedValue(true);
    const { service } = makeService(makeUser());
    process.env.SESSION_SECRET = 'replace-with-at-least-32-random-bytes-before-use';
    await expect(service.login(login, request)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('lists only active sessions for the account and marks the current one', async () => {
    const sessions = [{
      id: '2e3336b0-3a1e-4637-99a2-6ccf34b93e22',
      userAgent: 'Test browser',
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
      lastSeenAt: new Date('2026-12-12T00:00:00.000Z'),
      expiresAt: new Date('2026-12-19T00:00:00.000Z'),
    }];
    const { service, database } = makeService(null, sessions);
    const result = await service.listSessions('user-1', sessions[0]!.id);
    expect(database.session.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: 'user-1', revokedAt: null, expiresAt: { gt: expect.any(Date) } },
      take: 20,
    }));
    expect(result[0]?.isCurrent).toBe(true);
    expect(result[0]).not.toHaveProperty('ipHash');
  });

  it('revokes a session only when it belongs to the authenticated user', async () => {
    const { service, database } = makeService(null);
    const revoked = await service.revokeOwnedSession('owner-1', 'session-1');
    expect(revoked).toBe(true);
    expect(database.session.updateMany).toHaveBeenCalledWith({
      where: { id: 'session-1', userId: 'owner-1', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
