import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AtlasenDatabase } from '@atlasen/database';
import { readSessionCookie } from './auth.cookies';
import type { AuthenticatedRequest } from './auth.types';
import { preventSensitiveResponseCaching } from './private-response';

@Injectable()
export class CustomerSessionGuard implements CanActivate {
  constructor(private readonly database: AtlasenDatabase) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    preventSensitiveResponseCaching(http.getResponse());
    const request = http.getRequest<AuthenticatedRequest>();
    const token = readSessionCookie(request.headers.cookie);
    if (!token) throw new UnauthorizedException('Authentication required');

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const session = await this.database.session.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: { include: { customer: true, adminProfile: true } } },
    });

    if (!session || session.user.status !== 'ACTIVE' || !session.user.emailVerifiedAt
      || !session.user.customer || session.user.adminProfile || session.user.mfaEnabled) {
      if (session) {
        await this.database.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
      }
      throw new UnauthorizedException('Authentication required');
    }

    request.auth = {
      userId: session.user.id,
      customerId: session.user.customer.id,
      sessionId: session.id,
      email: session.user.email,
      firstName: session.user.customer.firstName,
      lastName: session.user.customer.lastName,
    };

    // Avoid writing on every request; keep the activity marker coarse-grained.
    if (Date.now() - session.lastSeenAt.getTime() > 5 * 60 * 1_000) {
      await this.database.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } });
    }
    return true;
  }
}
