export interface PaymentExecutionEnvironment {
  readonly nodeEnv: string | undefined;
  readonly liveApproval: string | undefined;
}

export function isPaytrTestMode(value: string | undefined): boolean {
  return value !== '0';
}

export function canInitializeLivePayment(environment: PaymentExecutionEnvironment): boolean {
  return environment.nodeEnv === 'production' && environment.liveApproval === 'true';
}

export function canInitializePaytrPayment(
  testModeValue: string | undefined,
  environment: PaymentExecutionEnvironment,
): boolean {
  return isPaytrTestMode(testModeValue) || canInitializeLivePayment(environment);
}


/** Public readiness deliberately exposes availability only, never provider or merchant configuration. */
export function toPublicPaymentReadiness(checkoutEnabled: boolean): { paymentAvailable: boolean; checkoutEnabled: boolean } {
  const enabled = checkoutEnabled === true;
  return { paymentAvailable: enabled, checkoutEnabled: enabled };
}
