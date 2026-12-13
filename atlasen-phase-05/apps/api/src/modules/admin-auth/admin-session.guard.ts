import { createHash } from 'node:crypto';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AtlasenDatabase } from '@atlasen/database';
import { readSessionCookie } from '../auth/auth.cookies';
import { isTrustedAdminSession } from './admin-access.policy';
import type { AdminAuthenticatedRequest } from './admin-auth.types';
import { preventSensitiveResponseCaching } from '../auth/private-response';

@Injectable()
export class AdminSessionGuard implements CanActivate {
  constructor(private readonly database: AtlasenDatabase) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    preventSensitiveResponseCaching(http.getResponse());
    const request = http.getRequest<AdminAuthenticatedRequest>();
    const token = readSessionCookie(request.headers.cookie);
    if (!token) throw new UnauthorizedException('Administrator authentication required');

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const session = await this.database.session.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: {
        user: {
          include: {
            customer: { select: { id: true } },
            adminProfile: {
              include: {
                roles: { include: { role: { include: { permissions: { select: { permission: true } } } } } },
              },
            },
          },
        },
      },
    });

    if (!session || !session.user.adminProfile) throw new UnauthorizedException('Administrator authentication required');
    const profile = session.user.adminProfile;
    const trusted = isTrustedAdminSession({
      userStatus: session.user.status,
      emailVerifiedAt: session.user.emailVerifiedAt,
      hasCustomerProfile: Boolean(session.user.customer),
      adminStatus: profile.status,
      mfaEnabled: session.user.mfaEnabled,
      mfaEnrolledAt: profile.mfaEnrolledAt,
      mfaVerifiedAt: session.mfaVerifiedAt,
    });

    if (!trusted) {
      await this.database.session.updateMany({ where: { id: session.id, revokedAt: null }, data: { revokedAt: new Date() } });
      throw new UnauthorizedException('A recent verified administrator MFA session is required');
    }

    const roleCodes = profile.roles.map((assignment) => assignment.role.code);
    const permissions = [...new Set(profile.roles.flatMap((assignment) => assignment.role.permissions.map((item) => item.permission)))];
    request.adminAuth = {
      userId: session.user.id,
      adminUserId: profile.id,
      sessionId: session.id,
      email: session.user.email,
      roleCodes,
      permissions,
      mfaVerifiedAt: session.mfaVerifiedAt!,
    };
    return true;
  }
}
