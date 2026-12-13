import type { CurrencyCode, Money } from './money';

export type PaymentLifecycle =
  | 'created' | 'requires_action' | 'processing' | 'authorized'
  | 'captured' | 'failed' | 'cancelled' | 'partially_refunded' | 'refunded';

export interface PaymentIntentRequest {
  readonly orderId: string;
  readonly amount: Money;
  readonly currency: CurrencyCode;
  readonly idempotencyKey: string;
  readonly returnUrl: string;
}

export interface PaymentIntentResult {
  readonly provider: string;
  readonly providerReference: string;
  readonly status: PaymentLifecycle;
  readonly redirectUrl?: string;
}

/** Adapter contract only. Provider-specific authentication, webhook signatures and error maps belong in each adapter. */
export interface PaymentProviderPort {
  readonly providerCode: string;
  createIntent(input: PaymentIntentRequest): Promise<PaymentIntentResult>;
  refund(input: { readonly providerReference: string; readonly amount: Money; readonly idempotencyKey: string }): Promise<{ readonly providerRefundReference: string; readonly status: 'processing' | 'refunded' }>;
}
