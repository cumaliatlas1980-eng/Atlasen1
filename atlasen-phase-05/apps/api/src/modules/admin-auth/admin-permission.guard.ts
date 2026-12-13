import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { hasAllAdminPermissions, hasFreshStepUpMfa, isValidAdminPermissionIdentifier, requiresStepUpMfa } from './admin-access.policy';
import { ADMIN_PERMISSIONS_METADATA } from './admin-permissions.decorator';
import type { AdminAuthenticatedRequest } from './admin-auth.types';

@Injectable()
export class AdminPermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(ADMIN_PERMISSIONS_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<AdminAuthenticatedRequest>();
    const granted = request.adminAuth?.permissions ?? [];
    if (!required || required.length === 0 || required.some((permission) => !isValidAdminPermissionIdentifier(permission))) {
      throw new ForbiddenException('This administrator route has no valid explicit permission policy');
    }
    if (!request.adminAuth || !hasAllAdminPermissions(granted, required)) {
      throw new ForbiddenException('Administrator permission denied');
    }
    if (requiresStepUpMfa(required) && !hasFreshStepUpMfa(request.adminAuth.mfaVerifiedAt)) {
      throw new ForbiddenException('A fresh step-up MFA challenge is required for this sensitive action');
    }
    return true;
  }
}
