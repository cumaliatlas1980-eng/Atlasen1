export type CheckoutCapability = 'catalog' | 'inventory' | 'shipping' | 'tax' | 'payment';

export interface CheckoutCapabilities {
  readonly catalog: boolean;
  readonly inventory: boolean;
  readonly shipping: boolean;
  readonly tax: boolean;
  readonly payment: boolean;
}

export interface CheckoutReadiness {
  readonly canPlaceOrder: boolean;
  readonly capabilities: CheckoutCapabilities;
  readonly blockers: readonly CheckoutCapability[];
}

export function evaluateCheckoutReadiness(capabilities: CheckoutCapabilities): CheckoutReadiness {
  const blockers = (Object.keys(capabilities) as CheckoutCapability[]).filter((key) => capabilities[key] !== true);
  return {
    canPlaceOrder: blockers.length === 0,
    capabilities: { ...capabilities },
    blockers,
  };
}
