export interface PaytrIframeSignatureInput {
  merchantId: string;
  userIp: string;
  merchantOid: string;
  email: string;
  paymentAmount: string;
  userBasket: string;
  noInstallment: string;
  maxInstallment: string;
  currency: string;
  testMode: string;
}

export interface PaytrNotificationSignatureInput {
  merchantOid: string;
  status: 'success' | 'failed';
  totalAmount: string;
}

export function createPaytrIframeSignature(input: PaytrIframeSignatureInput, merchantKey: string, merchantSalt: string): string;
export function createPaytrNotificationSignature(input: PaytrNotificationSignatureInput, merchantKey: string, merchantSalt: string): string;
export function constantTimeBase64Equal(expected: string, supplied: string): boolean;
