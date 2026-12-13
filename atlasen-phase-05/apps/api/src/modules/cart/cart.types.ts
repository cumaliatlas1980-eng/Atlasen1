import type { Request } from 'express';

export interface GuestCartRequest extends Request {
  guestCart?: { anonymousId: string };
}
