import { describe, expect, it, afterEach } from 'vitest';
import { ServiceUnavailableException } from '@nestjs/common';
import { PaymentService } from './payment.service';

afterEach(() => {
  delete process.env.PAYMENT_PROVIDER;
  delete process.env.IYZICO_API_KEY;
  delete process.env.IYZICO_SECRET_KEY;
  delete process.env.IYZICO_BASE_URL;
  delete process.env.PAYTR_MERCHANT_ID;
});

describe('PaymentService readiness boundary', () => {
  it('returns only non-sensitive payment availability to public clients', () => {
    process.env.PAYMENT_PROVIDER = 'paytr';
    process.env.PAYTR_MERCHANT_ID = 'merchant-internal';
    const publicStatus = new PaymentService({ isConfigured: () => true } as never).getPublicReadiness();
    expect(publicStatus).toEqual({ paymentAvailable: false, checkoutEnabled: false });
    expect(JSON.stringify(publicStatus)).not.toContain('paytr');
    expect(JSON.stringify(publicStatus)).not.toContain('merchant-internal');
  });

  it('keeps payments disabled when no provider is selected', () => {
    delete process.env.PAYMENT_PROVIDER;
    const readiness = new PaymentService().getReadiness();
    expect(readiness.livePaymentsEnabled).toBe(false);
    expect(readiness.adapterImplemented).toBe(false);
  });

  it('does not infer readiness from credentials alone', () => {
    process.env.PAYMENT_PROVIDER = 'iyzico';
    process.env.IYZICO_API_KEY = 'test-key';
    process.env.IYZICO_SECRET_KEY = 'test-secret';
    process.env.IYZICO_BASE_URL = 'https://sandbox.example.invalid';
    const readiness = new PaymentService().getReadiness();
    expect(readiness.expectedEnvironmentValuesPresent).toBe(true);
    expect(readiness.adapterImplemented).toBe(false);
    expect(readiness.sandboxVerified).toBe(false);
    expect(readiness.livePaymentsEnabled).toBe(false);
  });

  it('throws a service-unavailable error instead of simulating a charge', () => {
    expect(() => new PaymentService().assertCheckoutEnabled()).toThrow(ServiceUnavailableException);
  });
});
