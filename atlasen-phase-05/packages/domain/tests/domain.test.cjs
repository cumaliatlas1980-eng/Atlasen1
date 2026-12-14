const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../dist/index.js');

const TRY = domain.currencyCode('TRY');
const TL = (minor) => domain.money(BigInt(minor), TRY);

test('money refuses mixed-currency arithmetic', () => {
  assert.throws(() => domain.addMoney(TL(100), domain.money(100n, domain.currencyCode('USD'))), /Currency mismatch/);
});

test('inventory availability excludes reserved and quarantined units', () => {
  assert.equal(domain.availableStock({ onHand: 12, reserved: 3, quarantined: 2 }), 7);
});

test('pricing rounds percentage discounts down in minor units', () => {
  const result = domain.percentageDiscount(TL(1_999), 1_000);
  assert.equal(result.amount.amountMinor, 199n);
});

test('checkout quote balances components in one currency', () => {
  const result = domain.quoteCheckout({
    lines: [{ unitPrice: TL(10_000), quantity: 2 }],
    discountBps: 1_000,
    shipping: TL(500),
    tax: TL(0),
  });
  assert.deepEqual(result, {
    currency: 'TRY', subtotalMinor: 20_000n, discountMinor: 2_000n,
    shippingMinor: 500n, taxMinor: 0n, totalMinor: 18_500n,
  });
});

test('referral prevents self-referrals and keeps the stacking policy explicit', () => {
  const campaign = {
    friendDiscountBps: 1_000, atlasenContributionBps: 500, maxUsesPerCode: 3,
    startsAt: new Date('2026-01-01T00:00:00Z'), endsAt: new Date('2027-01-01T00:00:00Z'),
    minimumOrderMinor: 1_000n, currency: 'TRY', stackable: false,
  };
  const result = domain.validateReferral(campaign, {
    now: new Date('2026-12-12T00:00:00Z'), orderAmountMinor: 2_000n,
    currency: 'TRY', usesSoFar: 0, isFirstQualifyingOrder: true,
    isSelfReferral: true, isCancelledOrRefunded: false,
  });
  assert.deepEqual(result, { eligible: false, reason: 'self-referral' });
});

test('referral adds the base friend discount and ATLASEN benefit to the specified total', () => {
  const common = {
    startsAt: new Date('2026-01-01T00:00:00Z'), endsAt: new Date('2027-01-01T00:00:00Z'),
    minimumOrderMinor: 1_000n, currency: 'TRY', maxUsesPerCode: 3, stackable: false,
  };
  const input = {
    now: new Date('2026-12-12T00:00:00Z'), orderAmountMinor: 2_000n,
    currency: 'TRY', usesSoFar: 0, isFirstQualifyingOrder: true,
    isSelfReferral: false, isCancelledOrRefunded: false,
  };
  const campaignA = domain.validateReferral({ ...common, friendDiscountBps: 1_000, atlasenContributionBps: 500 }, input);
  const campaignB = domain.validateReferral({ ...common, friendDiscountBps: 1_500, atlasenContributionBps: 500 }, input);
  assert.equal(campaignA.totalBenefitBps, 1_500);
  assert.equal(campaignB.totalBenefitBps, 2_000);
});

test('inventory rejects an impossible over-reserved balance', () => {
  assert.throws(() => domain.availableStock({ onHand: 2, reserved: 2, quarantined: 1 }), /invariant violated/);
});

test('fixed discount is capped at the order subtotal', () => {
  const discount = domain.fixedDiscount(TL(500), TL(900));
  assert.equal(discount.amount.amountMinor, 500n);
});

test('checkout refuses mixed currencies', () => {
  assert.throws(() => domain.quoteCheckout({
    lines: [{ unitPrice: TL(500), quantity: 1 }],
    discountBps: 0,
    shipping: domain.money(10n, domain.currencyCode('USD')),
    tax: TL(0),
  }), /same currency/);
});

test('order lifecycle permits only forward transitions', () => {
  assert.equal(domain.canTransitionOrder('PENDING', 'AWAITING_PAYMENT'), true);
  assert.equal(domain.canTransitionOrder('AWAITING_PAYMENT', 'PAID'), true);
  assert.equal(domain.canTransitionOrder('SHIPPED', 'IN_TRANSIT'), true);
  assert.equal(domain.canTransitionOrder('DELIVERED', 'PROCESSING'), false);
});

test('order lifecycle does not permit terminal cancellation or refund reversal', () => {
  assert.equal(domain.canTransitionOrder('CANCELLED', 'AWAITING_PAYMENT'), false);
  assert.equal(domain.canTransitionOrder('REFUNDED', 'PAID'), false);
  assert.equal(domain.isTerminalOrderStatus('CANCELLED'), false);
  assert.equal(domain.canTransitionOrder('CANCELLED', 'REFUND_PENDING'), true);
  assert.equal(domain.isTerminalOrderStatus('REFUNDED'), true);
});

test('order lifecycle describes invalid same-state transitions', () => {
  assert.deepEqual(domain.decideOrderTransition('PAID', 'PAID'), {
    allowed: false, from: 'PAID', to: 'PAID', reason: 'same-state',
  });
  assert.throws(() => domain.assertOrderTransition('DELIVERED', 'PAID'), /not allowed/);
});

test('checkout readiness refuses order placement when any capability is missing', () => {
  const result = domain.evaluateCheckoutReadiness({
    catalog: true, inventory: true, shipping: true, tax: false, payment: true,
  });
  assert.equal(result.canPlaceOrder, false);
  assert.deepEqual(result.blockers, ['tax']);
});

test('checkout readiness opens only when every required capability is true', () => {
  const result = domain.evaluateCheckoutReadiness({
    catalog: true, inventory: true, shipping: true, tax: true, payment: true,
  });
  assert.equal(result.canPlaceOrder, true);
  assert.deepEqual(result.blockers, []);
});

const { resolveShippingRate, calculateTaxBreakdown, MarketRuleError } = require('../dist/market-shipping-tax.js');

test('shipping selects the most specific matching regional rate', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null,
    currency: 'TRY', taxClassCode: 'SHIPPING', feeMinor: 12000n, freeShippingThresholdMinor: null,
    minimumSubtotalMinor: 0n, maximumSubtotalMinor: null, priority: 10,
    active: true, validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  const rules = [
    { ...base, id: 'country' },
    { ...base, id: 'region', regionCode: 'IST', feeMinor: 5000n },
  ];
  const result = resolveShippingRate(rules, { marketCode: 'TR', countryCode: 'TR', regionCode: 'IST' }, 'TRY', 50000n, now);
  assert.equal(result.rule.id, 'region');
  assert.equal(result.shippingMinor, 5000n);
});

test('shipping applies a configured free-shipping threshold', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const rate = {
    id: 'standard', marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null,
    currency: 'TRY', taxClassCode: 'SHIPPING', feeMinor: 15000n, freeShippingThresholdMinor: 100000n,
    minimumSubtotalMinor: 0n, maximumSubtotalMinor: null, priority: 1,
    active: true, validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  assert.equal(resolveShippingRate([rate], { marketCode: 'TR', countryCode: 'TR' }, 'TRY', 100000n, now).shippingMinor, 0n);
});

test('shipping refuses ambiguous equal-specificity rules', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null,
    currency: 'TRY', taxClassCode: 'SHIPPING', feeMinor: 1000n, freeShippingThresholdMinor: null,
    minimumSubtotalMinor: 0n, maximumSubtotalMinor: null, priority: 5,
    active: true, validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  assert.throws(() => resolveShippingRate([{ ...base, id: 'a' }, { ...base, id: 'b' }], { marketCode: 'TR', countryCode: 'TR' }, 'TRY', 5000n, now), (error) => error instanceof MarketRuleError && error.code === 'AMBIGUOUS_RULE');
});

test('tax calculation separates tax-inclusive and tax-exclusive values', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null,
    rateBasisPoints: 2000, priority: 1, active: true,
    validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  const result = calculateTaxBreakdown([
    { ...base, id: 'inclusive', taxClassCode: 'APPAREL-IN', inclusive: true },
    { ...base, id: 'exclusive', taxClassCode: 'SHIP', inclusive: false },
  ], { marketCode: 'TR', countryCode: 'TR' }, [
    { reference: 'line-1', taxClassCode: 'APPAREL-IN', amountMinor: 12000n },
    { reference: 'shipping', taxClassCode: 'SHIP', amountMinor: 10000n },
  ], now);
  assert.equal(result.lines[0].taxMinor, 2000n);
  assert.equal(result.lines[1].taxMinor, 2000n);
  assert.equal(result.taxMinor, 4000n);
  assert.equal(result.additionalTaxMinor, 2000n);
});

test('tax calculation refuses to invent missing class rules', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  assert.throws(() => calculateTaxBreakdown([], { marketCode: 'TR', countryCode: 'TR' }, [
    { reference: 'line-1', taxClassCode: 'STANDARD', amountMinor: 10000n },
  ], now), (error) => error instanceof MarketRuleError && error.code === 'NO_MATCHING_RULE');
});

test('tax calculation refuses overlapping rules with equal priority and specificity', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null,
    taxClassCode: 'STANDARD', rateBasisPoints: 2000, inclusive: true, priority: 1,
    active: true, validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  assert.throws(() => calculateTaxBreakdown([{ ...base, id: 'a' }, { ...base, id: 'b' }],
    { marketCode: 'TR', countryCode: 'TR' }, [{ reference: 'line-1', taxClassCode: 'STANDARD', amountMinor: 10000n }], now),
    (error) => error instanceof MarketRuleError && error.code === 'AMBIGUOUS_RULE');
});

test('shipping selects the longest matching postal prefix over a broader prefix', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, currency: 'TRY', taxClassCode: 'SHIPPING',
    feeMinor: 9000n, freeShippingThresholdMinor: null, minimumSubtotalMinor: 0n,
    maximumSubtotalMinor: null, priority: 10, active: true,
    validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  const result = resolveShippingRate([
    { ...base, id: 'prefix-34', postalCodePrefix: '34', feeMinor: 7000n },
    { ...base, id: 'prefix-340', postalCodePrefix: '340', feeMinor: 3000n },
  ], { marketCode: 'TR', countryCode: 'TR', postalCode: '34010' }, 'TRY', 50000n, now);
  assert.equal(result.rule.id, 'prefix-340');
  assert.equal(result.shippingMinor, 3000n);
});

test('shipping picks the only subtotal-compatible tier before resolving priority', () => {
  const now = new Date('2026-12-12T00:00:00.000Z');
  const base = {
    marketCode: 'TR', countryCode: 'TR', regionCode: null, postalCodePrefix: null, currency: 'TRY',
    taxClassCode: 'SHIPPING', freeShippingThresholdMinor: null,
    priority: 10, active: true, validFrom: new Date('2026-01-01T00:00:00.000Z'), validUntil: null,
  };
  const result = resolveShippingRate([
    { ...base, id: 'small-cart', feeMinor: 12000n, minimumSubtotalMinor: 0n, maximumSubtotalMinor: 49999n },
    { ...base, id: 'large-cart', feeMinor: 5000n, minimumSubtotalMinor: 50000n, maximumSubtotalMinor: null },
  ], { marketCode: 'TR', countryCode: 'TR' }, 'TRY', 50000n, now);
  assert.equal(result.rule.id, 'large-cart');
});

test('multi-warehouse allocation splits a request by configured priority', () => {
  const allocations = domain.allocateAcrossWarehouses([
    { warehouseId: 'w-b', warehouseCode: 'B', countryCode: 'TR', priority: 20, onHand: 8, reserved: 3, quarantined: 0 },
    { warehouseId: 'w-a', warehouseCode: 'A', countryCode: 'TR', priority: 10, onHand: 4, reserved: 1, quarantined: 1 },
  ], 'TR', 7);
  assert.deepEqual(allocations, [
    { warehouseId: 'w-a', warehouseCode: 'A', quantity: 2 },
    { warehouseId: 'w-b', warehouseCode: 'B', quantity: 5 },
  ]);
});

test('multi-warehouse allocation is all-or-nothing when aggregate stock is insufficient', () => {
  assert.throws(() => domain.allocateAcrossWarehouses([
    { warehouseId: 'w-a', warehouseCode: 'A', countryCode: 'TR', priority: 1, onHand: 5, reserved: 2, quarantined: 1 },
  ], 'TR', 3), (error) => error instanceof domain.InventoryAllocationError && error.code === 'INSUFFICIENT_STOCK');
});

test('multi-warehouse allocation ignores warehouses outside destination country', () => {
  const allocations = domain.allocateAcrossWarehouses([
    { warehouseId: 'w-us', warehouseCode: 'US1', countryCode: 'US', priority: 1, onHand: 100, reserved: 0, quarantined: 0 },
    { warehouseId: 'w-tr', warehouseCode: 'TR1', countryCode: 'TR', priority: 10, onHand: 3, reserved: 0, quarantined: 0 },
  ], 'TR', 2);
  assert.deepEqual(allocations, [{ warehouseId: 'w-tr', warehouseCode: 'TR1', quantity: 2 }]);
});

test('multi-warehouse allocation uses stable warehouse code tie-breaker', () => {
  const allocations = domain.allocateAcrossWarehouses([
    { warehouseId: 'w-z', warehouseCode: 'Z', countryCode: 'TR', priority: 1, onHand: 2, reserved: 0, quarantined: 0 },
    { warehouseId: 'w-a', warehouseCode: 'A', countryCode: 'TR', priority: 1, onHand: 2, reserved: 0, quarantined: 0 },
  ], 'TR', 2);
  assert.equal(allocations[0].warehouseId, 'w-a');
});

test('multi-warehouse allocation rejects inconsistent balances', () => {
  assert.throws(() => domain.allocateAcrossWarehouses([
    { warehouseId: 'w-a', warehouseCode: 'A', countryCode: 'TR', priority: 1, onHand: 2, reserved: 2, quarantined: 1 },
  ], 'TR', 1), (error) => error instanceof domain.InventoryAllocationError && error.code === 'INVALID_BALANCE');
});


const designerBase = {
  currency: TRY,
  merchandiseGrossMinor: 100_000n,
  merchandiseTaxMinor: 0n,
  customerShippingGrossMinor: 10_000n,
  shippingTaxMinor: 0n,
  shippingCostMinor: 20_000n,
  productionCostMinor: 30_000n,
  packagingCostMinor: 0n,
  paymentFeeBaseMinor: 110_000n,
  paymentFeeBps: 200,
  paymentFixedFeeMinor: 0n,
  warehouseStaffBps: 500,
  returnReserveBps: 300,
  actualAdSpendMinor: 5_000n,
  otherActualCostsMinor: 5_000n,
};

test('designer pricing excludes tax, avoids double-deducting customer-paid shipping and separates reserve from actual costs', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    merchandiseGrossMinor: 112_000n,
    merchandiseTaxMinor: 12_000n,
    customerShippingGrossMinor: 11_000n,
    shippingTaxMinor: 1_000n,
    paymentFeeBaseMinor: 123_000n,
    shareModel: { type: 'SALES_COMMISSION', atlasenCommissionBps: 1_000 },
  });
  assert.equal(result.netMerchandiseRevenue.amountMinor, 100_000n);
  assert.equal(result.netShippingRevenue.amountMinor, 10_000n);
  assert.equal(result.totalNetRevenue.amountMinor, 110_000n);
  assert.equal(result.shippingSubsidy.amountMinor, 10_000n);
  assert.equal(result.warehouseAndStaffCost.amountMinor, 5_000n);
  assert.equal(result.returnReserveHeld.amountMinor, 3_000n);
  assert.equal(result.paymentProcessingFeeEstimate.amountMinor, 2_460n);
  assert.equal(result.designerEarning.amountMinor, 39_540n);
  assert.equal(result.atlasenNetAllocation.amountMinor, 10_000n);
});

test('designer pricing defaults warehouse and staff allocation to five percent of net merchandise revenue', () => {
  const { warehouseAndStaffCost } = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    warehouseStaffBps: undefined,
    returnReserveBps: 0,
    actualAdSpendMinor: 0n,
    otherActualCostsMinor: 0n,
    shareModel: { type: 'NET_REVENUE_SHARE', designerShareBps: 5_000 },
  });
  assert.equal(warehouseAndStaffCost.amountMinor, 5_000n);
});

test('designer pricing supports net distributable revenue share', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    shareModel: { type: 'NET_REVENUE_SHARE', designerShareBps: 6_000 },
  });
  assert.equal(result.distributableBeforeRevenueShare.amountMinor, 49_800n);
  assert.equal(result.designerEarning.amountMinor, 29_880n);
  assert.equal(result.atlasenNetAllocation.amountMinor, 19_920n);
});

test('fixed designer royalty remains payable under the agreed model and exposes an ATLASEN loss', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    shareModel: { type: 'FIXED_ROYALTY', fixedRoyaltyMinor: 60_000n },
  });
  assert.equal(result.designerEarning.amountMinor, 60_000n);
  assert.equal(result.atlasenNetAllocation.amountMinor, -10_200n);
  assert.equal(result.atlasenLoss.amountMinor, 10_200n);
  assert.equal(result.atlasenProfit.amountMinor, 0n);
});

test('designer pricing supports a per-sale license fee plus a revenue royalty', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    shareModel: { type: 'LICENSE_PLUS_ROYALTY', perSaleLicenseMinor: 1_000n, royaltyBps: 500 },
  });
  assert.equal(result.designerEarning.amountMinor, 6_000n);
});

test('designer pricing supports a fixed amount plus a custom revenue share', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    shareModel: { type: 'CUSTOM', fixedDesignerMinor: 1_000n, designerShareBps: 5_000 },
  });
  assert.equal(result.designerEarning.amountMinor, 25_900n);
});

test('designer pricing rounds estimated expense allocations up and variable shares down', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    merchandiseGrossMinor: 101n,
    customerShippingGrossMinor: 0n,
    shippingCostMinor: 0n,
    productionCostMinor: 0n,
    paymentFeeBaseMinor: 0n,
    paymentFeeBps: 0,
    warehouseStaffBps: 500,
    returnReserveBps: 500,
    actualAdSpendMinor: 0n,
    otherActualCostsMinor: 0n,
    shareModel: { type: 'NET_REVENUE_SHARE', designerShareBps: 5_000 },
  });
  assert.equal(result.warehouseAndStaffCost.amountMinor, 1n);
  assert.equal(result.returnReserveHeld.amountMinor, 1n);
  assert.equal(result.distributableBeforeRevenueShare.amountMinor, 99n);
  assert.equal(result.designerEarning.amountMinor, 49n);
});

test('designer pricing does not charge shipping subsidy when customer net shipping covers carrier cost', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    customerShippingGrossMinor: 20_000n,
    shippingCostMinor: 20_000n,
    shippingTaxMinor: 0n,
    returnReserveBps: 0,
    actualAdSpendMinor: 0n,
    otherActualCostsMinor: 0n,
    shareModel: { type: 'NET_REVENUE_SHARE', designerShareBps: 5_000 },
  });
  assert.equal(result.shippingSubsidy.amountMinor, 0n);
});

test('designer pricing never returns negative designer earnings for percentage share models', () => {
  const result = domain.calculateDesignerUnitEconomics({
    ...designerBase,
    productionCostMinor: 200_000n,
    shareModel: { type: 'NET_REVENUE_SHARE', designerShareBps: 5_000 },
  });
  assert.equal(result.designerEarning.amountMinor, 0n);
  assert.ok(result.atlasenLoss.amountMinor > 0n);
});

test('designer pricing validates taxes, negative costs and basis-point rates', () => {
  assert.throws(() => domain.calculateDesignerUnitEconomics({
    ...designerBase,
    merchandiseTaxMinor: 100_001n,
    shareModel: { type: 'SALES_COMMISSION', atlasenCommissionBps: 1_000 },
  }), /Merchandise tax cannot exceed/);
  assert.throws(() => domain.calculateDesignerUnitEconomics({
    ...designerBase,
    productionCostMinor: -1n,
    shareModel: { type: 'SALES_COMMISSION', atlasenCommissionBps: 1_000 },
  }), /productionCostMinor cannot be negative/);
  assert.throws(() => domain.calculateDesignerUnitEconomics({
    ...designerBase,
    shareModel: { type: 'SALES_COMMISSION', atlasenCommissionBps: 10_001 },
  }), /between 0 and 10,000/);
});
