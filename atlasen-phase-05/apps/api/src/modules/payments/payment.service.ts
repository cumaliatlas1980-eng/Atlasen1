import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PaytrIFrameAdapter, type CreatePaytrIframeInput } from './paytr-iframe.adapter';
import { canInitializeLivePayment, toPublicPaymentReadiness } from './payment-policy';

@Injectable()
export class PaymentService {
  constructor(private readonly paytr: PaytrIFrameAdapter) {}

  getPublicReadiness() {
    // Public clients must not learn which merchant provider, environment or credentials are configured.
    // Only the effective availability decision is exposed.
    return toPublicPaymentReadiness(this.getReadiness().checkoutEnabled);
  }

  getReadiness() {
    const provider = (process.env.PAYMENT_PROVIDER ?? 'disabled').toLowerCase();
    const providerSelected = provider !== 'disabled' && provider !== 'mock';
    const adapterImplemented = provider === 'paytr';
    const requiredKeys: Record<string, string[]> = {
      iyzico: ['IYZICO_API_KEY', 'IYZICO_SECRET_KEY', 'IYZICO_BASE_URL'],
      paytr: ['PAYTR_MERCHANT_ID', 'PAYTR_MERCHANT_KEY', 'PAYTR_MERCHANT_SALT'],
    };
    const expectedKeys = requiredKeys[provider] ?? [];
    const environmentValuesPresent = expectedKeys.length > 0
      && expectedKeys.every((key) => Boolean(process.env[key]?.trim()));
    const paytrConfigured = provider === 'paytr' && this.paytr.isConfigured();

    return {
      providerSelected,
      provider: providerSelected ? provider : null,
      expectedEnvironmentValuesPresent: environmentValuesPresent,
      adapterImplemented,
      adapterConfigured: provider === 'paytr' ? paytrConfigured : false,
      sandboxMode: provider === 'paytr' ? process.env.PAYTR_TEST_MODE !== '0' : false,
      sandboxVerified: false,
      liveApprovalConfigured: canInitializeLivePayment({ nodeEnv: process.env.NODE_ENV, liveApproval: process.env.PAYMENT_LIVE_APPROVED }),
      webhookVerificationEnabled: provider === 'paytr' && paytrConfigured,
      livePaymentsEnabled: false,
      checkoutEnabled: false,
      environment: process.env.NODE_ENV ?? 'development',
      note: provider === 'paytr' && paytrConfigured
        ? 'PayTR iFrame token adapter and signed notification processor are implemented. Merchant sandbox execution, database migration, reconciliation and formal approval are still required; checkout remains disabled.'
        : providerSelected
          ? 'A provider is selected, but a complete verified merchant setup is not active. Checkout remains disabled.'
          : 'No live payment provider is selected. Checkout remains disabled.',
    } as const;
  }

  async createPaytrHostedForm(input: CreatePaytrIframeInput) {
    if ((process.env.PAYMENT_PROVIDER ?? '').toLowerCase() !== 'paytr') {
      throw new ServiceUnavailableException('PayTR is not the selected payment provider');
    }
    return this.paytr.createIframe(input);
  }

  assertCheckoutEnabled(): never {
    throw new ServiceUnavailableException({
      code: 'PAYMENT_PROVIDER_NOT_READY',
      message: 'Payment is unavailable until merchant sandbox verification, signed callback tests, reconciliation, tax/shipping configuration and production approval are completed.',
    });
  }
}
