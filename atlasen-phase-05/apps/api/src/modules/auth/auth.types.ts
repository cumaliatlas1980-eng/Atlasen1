import type { Request } from 'express';

export interface AuthenticatedActor {
  userId: string;
  customerId: string;
  sessionId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export type AuthenticatedRequest = Request & { auth?: AuthenticatedActor };
