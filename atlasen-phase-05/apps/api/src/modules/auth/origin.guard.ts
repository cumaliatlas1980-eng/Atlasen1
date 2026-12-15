import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { isTrustedOrigin } from './origin.policy';

@Injectable()
export class SameOriginMutationGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!isTrustedOrigin(request.headers.origin)) {
      throw new ForbiddenException('A trusted browser origin is required for this operation');
    }
    return true;
  }
}
