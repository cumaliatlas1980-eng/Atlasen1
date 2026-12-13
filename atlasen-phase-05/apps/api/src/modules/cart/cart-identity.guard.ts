import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Response } from 'express';
import type { GuestCartRequest } from './cart.types';
import { readGuestCartToken, serializeGuestCartCookie, hashGuestCartToken } from './cart-cookie';

@Injectable()
export class GuestCartIdentityGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest<GuestCartRequest>();
    const response = http.getResponse<Response>();
    let token = readGuestCartToken(request.headers.cookie);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Pragma', 'no-cache');

    if (!token) {
      token = randomBytes(32).toString('base64url');
      response.setHeader('Set-Cookie', serializeGuestCartCookie(token, process.env.NODE_ENV === 'production'));
    }

    request.guestCart = { anonymousId: hashGuestCartToken(token) };
    return true;
  }
}
