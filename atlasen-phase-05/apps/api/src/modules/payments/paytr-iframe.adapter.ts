import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { isIP } from 'node:net';
import { createPaytrIframeSignature } from './paytr-crypto.cjs';
import { canInitializeLivePayment, isPaytrTestMode } from './payment-policy';

export interface PaytrBasketLine {
  readonly name: string;
  readonly unitAmountMinor: bigint;
  readonly quantity: number;
}

export interface CreatePaytrIframeInput {
  readonly orderNumber: string;
  readonly userIp: string;
  readonly email: string;
  readonly fullName: string;
  readonly address: string;
  readonly phone: string;
  readonly amountMinor: bigint;
  readonly currency: 'TRY';
  readonly items: readonly PaytrBasketLine[];
}

interface PaytrTokenResponse {
  status?: unknown;
  token?: unknown;
}

@Injectable()
export class PaytrIFrameAdapter {
  isConfigured(): boolean {
    return Boolean(
      process.env.PAYTR_MERCHANT_ID?.trim()
      && process.env.PAYTR_MERCHANT_KEY?.trim()
      && process.env.PAYTR_MERCHANT_SALT?.trim(),
    );
  }

  private getConfig() {
    const merchantId = process.env.PAYTR_MERCHANT_ID?.trim();
    const merchantKey = process.env.PAYTR_MERCHANT_KEY?.trim();
    const merchantSalt = process.env.PAYTR_MERCHANT_SALT?.trim();
    if (!merchantId || !merchantKey || !merchantSalt) {
      throw new ServiceUnavailableException('PayTR merchant configuration is incomplete');
    }
    if (!/^[0-9]{1,20}$/.test(merchantId) || merchantKey.length < 8 || merchantSalt.length < 8) {
      throw new ServiceUnavailableException('PayTR merchant configuration is invalid');
    }
    return { merchantId, merchantKey, merchantSalt };
  }

  private formatTry(minor: bigint): string {
    if (minor < 0n) throw new Error('Amount cannot be negative');
    const whole = minor / 100n;
    const fraction = (minor % 100n).toString().padStart(2, '0');
    return `${whole}.${fraction}`;
  }

  private normalizeText(value: string, maxLength: number): string {
    const normalized = value.normalize('NFKC').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!normalized || normalized.length > maxLength) throw new Error('PayTR customer or basket text is invalid');
    return normalized;
  }

  private validateInput(input: CreatePaytrIframeInput): void {
    if (!/^[A-Za-z0-9]{1,64}$/.test(input.orderNumber)) throw new Error('PayTR order number must be alphanumeric and no longer than 64 characters');
    if (isIP(input.userIp) === 0 || input.userIp.length > 39) throw new Error('A validated customer IP address is required by PayTR');
    if (!/^[\x21-\x7E]{3,100}$/.test(input.email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) {
      throw new Error('PayTR requires an ASCII email address of at most 100 characters');
    }
    if (input.currency !== 'TRY') throw new Error('PayTR checkout is restricted to TRY until the merchant account has written currency approval');
    if (input.amountMinor <= 0n || input.amountMinor > 9_999_999_999_999n) throw new Error('Payment amount is outside the supported range');
    if (input.items.length < 1 || input.items.length > 50) throw new Error('PayTR basket must contain between 1 and 50 lines');
    for (const item of input.items) {
      this.normalizeText(item.name, 200);
      if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) throw new Error('Invalid PayTR basket quantity');
      if (item.unitAmountMinor <= 0n) throw new Error('PayTR basket item amount must be positive');
    }
    this.normalizeText(input.fullName, 60);
    this.normalizeText(input.address, 400);
    this.normalizeText(input.phone, 20);
  }

  async createIframe(input: CreatePaytrIframeInput): Promise<{ iframeUrl: string; testMode: boolean }> {
    this.validateInput(input);
    const config = this.getConfig();
    const testMode = isPaytrTestMode(process.env.PAYTR_TEST_MODE);
    if (!testMode && !canInitializeLivePayment({ nodeEnv: process.env.NODE_ENV, liveApproval: process.env.PAYMENT_LIVE_APPROVED })) {
      throw new ServiceUnavailableException('Live PayTR token creation is blocked unless production mode and explicit PAYMENT_LIVE_APPROVED=true are both configured after formal sign-off');
    }

    const userBasket = Buffer.from(JSON.stringify(input.items.map((item) => [
      this.normalizeText(item.name, 200),
      this.formatTry(item.unitAmountMinor),
      item.quantity,
    ])), 'utf8').toString('base64');
    const paymentAmount = input.amountMinor.toString();
    const currency = 'TL';
    const noInstallment = '1';
    const maxInstallment = '0';
    const testModeValue = testMode ? '1' : '0';
    const merchantOid = input.orderNumber;
    const signature = createPaytrIframeSignature({
      merchantId: config.merchantId,
      userIp: input.userIp,
      merchantOid,
      email: input.email,
      paymentAmount,
      userBasket,
      noInstallment,
      maxInstallment,
      currency,
      testMode: testModeValue,
    }, config.merchantKey, config.merchantSalt);

    const appUrlRaw = process.env.PUBLIC_STOREFRONT_URL?.trim();
    if (!appUrlRaw) throw new ServiceUnavailableException('PUBLIC_STOREFRONT_URL must be configured before payment is initialized');
    let appUrl: URL;
    try { appUrl = new URL(appUrlRaw); } catch { throw new ServiceUnavailableException('PUBLIC_STOREFRONT_URL is invalid'); }
    if (!['https:', 'http:'].includes(appUrl.protocol) || appUrl.username || appUrl.password || appUrl.search || appUrl.hash
      || (process.env.NODE_ENV === 'production' && appUrl.protocol !== 'https:')) {
      throw new ServiceUnavailableException('PUBLIC_STOREFRONT_URL must be a clean HTTPS origin in production');
    }

    const form = new URLSearchParams({
      merchant_id: config.merchantId,
      user_ip: input.userIp,
      merchant_oid: merchantOid,
      email: input.email,
      payment_amount: paymentAmount,
      paytr_token: signature,
      user_basket: userBasket,
      debug_on: testMode ? '1' : '0',
      no_installment: noInstallment,
      max_installment: maxInstallment,
      user_name: this.normalizeText(input.fullName, 60),
      user_address: this.normalizeText(input.address, 400),
      user_phone: this.normalizeText(input.phone, 20),
      merchant_ok_url: new URL(`/payment/result?order=${encodeURIComponent(merchantOid)}`, appUrl).toString(),
      merchant_fail_url: new URL(`/payment/result?order=${encodeURIComponent(merchantOid)}&result=failed`, appUrl).toString(),
      timeout_limit: '20',
      currency,
      test_mode: testModeValue,
      lang: 'tr',
    });

    let response: Response;
    try {
      response = await fetch('https://www.paytr.com/odeme/api/get-token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
        redirect: 'error',
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new ServiceUnavailableException('PayTR token service could not be reached; payment state must be reconciled before retrying');
    }

    if (!response.ok) throw new ServiceUnavailableException(`PayTR token service returned HTTP ${response.status}`);
    const body = await response.text();
    if (body.length > 4_096) throw new ServiceUnavailableException('PayTR returned an unexpectedly large response');
    let parsed: PaytrTokenResponse;
    try { parsed = JSON.parse(body) as PaytrTokenResponse; } catch { throw new ServiceUnavailableException('PayTR returned an invalid response'); }
    if (parsed.status !== 'success' || typeof parsed.token !== 'string' || !/^[A-Za-z0-9_-]{20,160}$/.test(parsed.token)) {
      throw new ServiceUnavailableException('PayTR could not initialize the hosted payment form');
    }

    return {
      iframeUrl: `https://www.paytr.com/odeme/guvenli/${encodeURIComponent(parsed.token)}`,
      testMode,
    };
  }
}
