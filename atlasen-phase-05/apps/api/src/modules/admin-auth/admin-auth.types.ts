import type { Request } from 'express';

export interface AdminAuthenticatedActor {
  userId: string;
  adminUserId: string;
  sessionId: string;
  email: string;
  roleCodes: string[];
  permissions: string[];
  mfaVerifiedAt: Date;
}

export type AdminAuthenticatedRequest = Request & { adminAuth?: AdminAuthenticatedActor };
