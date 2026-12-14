import { currencyCode, money, type CurrencyCode, type Money } from './money';

export const DEFAULT_WAREHOUSE_AND_STAFF_BPS = 500;
export const MAX_BASIS_POINTS = 10_000;

export type DesignerRevenueShareModel =
  | { readonly type: 'SALES_COMMISSION'; readonly atlasenCommissionBps: number }
  | { readonly type: 'NET_REVENUE_SHARE'; readonly designerShareBps: number }
  | { readonly type: 'FIXED_ROYALTY'; readonly fixedRoyaltyMinor: bigint }
  | { readonly type: 'LICENSE_PLUS_ROYALTY'; readonly perSaleLicenseMinor: bigint; readonly royaltyBps: number }
  | { readonly type: 'CUSTOM'; readonly fixedDesignerMinor: bigint; readonly designerShareBps: number };

export interface DesignerUnitEconomicsInput {
  readonly currency: CurrencyCode;
  /** Consumer-facing merchandise amount; any embedded sales tax is removed below. */
  readonly merchandiseGrossMinor: bigint;
  readonly merchandiseTaxMinor: bigint;
  /** Shipping amount collected from the customer, including any shipping tax. */
  readonly customerShippingGrossMinor: bigint;
  readonly shippingTaxMinor: bigint;
  /** Actual/quoted carrier cost for this unit. Only the unfunded portion is a brand cost. */
  readonly shippingCostMinor: bigint;
  readonly productionCostMinor: bigint;
  readonly packagingCostMinor: bigint;
  /** The actual amount on which the selected payment provider charges its fee. */
  readonly paymentFeeBaseMinor: bigint;
  readonly paymentFeeBps: number;
  readonly paymentFixedFeeMinor: bigint;
  /** Calculated on net merchandise revenue, excluding tax and shipping. Defaults to 500 bps (5%). */
  readonly warehouseStaffBps?: number;
  /** Withheld, not treated as a realized expense. Calculated on net merchandise revenue. */
  readonly returnReserveBps?: number;
  /** Only actual allocated spend belongs here. Planned advertising is not a cost. */
  readonly actualAdSpendMinor?: bigint;
  readonly otherActualCostsMinor?: bigint;
  readonly shareModel: DesignerRevenueShareModel;
}

export interface DesignerUnitEconomics {
  readonly currency: CurrencyCode;
  readonly netMerchandiseRevenue: Money;
  readonly netShippingRevenue: Money;
  readonly totalNetRevenue: Money;
  readonly shippingSubsidy: Money;
  readonly productionCost: Money;
  readonly packagingCost: Money;
  readonly warehouseAndStaffCost: Money;
  readonly paymentProcessingFeeEstimate: Money;
  readonly actualAdvertisingCost: Money;
  readonly otherActualCosts: Money;
  readonly totalActualCosts: Money;
  readonly returnReserveHeld: Money;
  readonly distributableBeforeRevenueShare: Money;
  readonly designerEarning: Money;
  /** Signed remainder after costs, reserve and designer payout. A negative value is an ATLASEN loss. */
  readonly atlasenNetAllocation: { readonly amountMinor: bigint; readonly currency: CurrencyCode };
  readonly atlasenLoss: Money;
  readonly atlasenProfit: Money;
  /** The target commission before any loss absorption; present only for SALES_COMMISSION. */
  readonly atlasenCommissionTarget: Money | null;
}

function assertNonNegative(name: string, amount: bigint): void {
  if (amount < 0n) throw new Error(`${name} cannot be negative`);
}

function assertBasisPoints(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 0 || value > MAX_BASIS_POINTS) {
    throw new Error(`${name} must be an integer between 0 and 10,000 basis points`);
  }
}

function floorBps(amount: bigint, basisPoints: number): bigint {
  return (amount * BigInt(basisPoints)) / 10_000n;
}

/** Expenses and reserves round up so the estimate does not understate obligations. */
function ceilBps(amount: bigint, basisPoints: number): bigint {
  if (amount === 0n || basisPoints === 0) return 0n;
  return (amount * BigInt(basisPoints) + 9_999n) / 10_000n;
}

function asMoney(amountMinor: bigint, currency: CurrencyCode): Money {
  return money(amountMinor, currency);
}

function validateShareModel(model: DesignerRevenueShareModel): void {
  switch (model.type) {
    case 'SALES_COMMISSION':
      assertBasisPoints('atlasenCommissionBps', model.atlasenCommissionBps);
      return;
    case 'NET_REVENUE_SHARE':
      assertBasisPoints('designerShareBps', model.designerShareBps);
      return;
    case 'FIXED_ROYALTY':
      assertNonNegative('fixedRoyaltyMinor', model.fixedRoyaltyMinor);
      return;
    case 'LICENSE_PLUS_ROYALTY':
      assertNonNegative('perSaleLicenseMinor', model.perSaleLicenseMinor);
      assertBasisPoints('royaltyBps', model.royaltyBps);
      return;
    case 'CUSTOM':
      assertNonNegative('fixedDesignerMinor', model.fixedDesignerMinor);
      assertBasisPoints('designerShareBps', model.designerShareBps);
      return;
    default: {
      const exhaustive: never = model;
      throw new Error(`Unsupported designer revenue share model: ${String(exhaustive)}`);
    }
  }
}

/**
 * Estimates one unit's economics using integer minor units only.
 *
 * Rules:
 * - Sales taxes are excluded from distributable revenue.
 * - Customer-paid shipping offsets carrier cost before any shipping subsidy is deducted.
 * - Warehouse/staff allocation defaults to 5% of net merchandise revenue, excluding shipping and tax.
 * - Payment processing uses the configured provider basis points and fixed fee supplied by the caller.
 * - Return reserve is withheld separately; it is not a realized expense.
 * - Only actual advertising spend is included.
 * - Designer earnings are never negative. Any uncovered shortfall remains with ATLASEN.
 * - This is an estimate/snapshot input, not an accounting entry or payment instruction.
 */
export function calculateDesignerUnitEconomics(input: DesignerUnitEconomicsInput): DesignerUnitEconomics {
  const currency = currencyCode(input.currency);
  const nonNegativeFields: ReadonlyArray<[string, bigint]> = [
    ['merchandiseGrossMinor', input.merchandiseGrossMinor],
    ['merchandiseTaxMinor', input.merchandiseTaxMinor],
    ['customerShippingGrossMinor', input.customerShippingGrossMinor],
    ['shippingTaxMinor', input.shippingTaxMinor],
    ['shippingCostMinor', input.shippingCostMinor],
    ['productionCostMinor', input.productionCostMinor],
    ['packagingCostMinor', input.packagingCostMinor],
    ['paymentFeeBaseMinor', input.paymentFeeBaseMinor],
    ['paymentFixedFeeMinor', input.paymentFixedFeeMinor],
    ['actualAdSpendMinor', input.actualAdSpendMinor ?? 0n],
    ['otherActualCostsMinor', input.otherActualCostsMinor ?? 0n],
  ];
  for (const [name, value] of nonNegativeFields) assertNonNegative(name, value);

  if (input.merchandiseTaxMinor > input.merchandiseGrossMinor) {
    throw new Error('Merchandise tax cannot exceed merchandise gross');
  }
  if (input.shippingTaxMinor > input.customerShippingGrossMinor) {
    throw new Error('Shipping tax cannot exceed customer shipping gross');
  }

  const warehouseStaffBps = input.warehouseStaffBps ?? DEFAULT_WAREHOUSE_AND_STAFF_BPS;
  const returnReserveBps = input.returnReserveBps ?? 0;
  assertBasisPoints('warehouseStaffBps', warehouseStaffBps);
  assertBasisPoints('returnReserveBps', returnReserveBps);
  assertBasisPoints('paymentFeeBps', input.paymentFeeBps);
  validateShareModel(input.shareModel);

  const netMerchandiseMinor = input.merchandiseGrossMinor - input.merchandiseTaxMinor;
  const netCustomerShippingMinor = input.customerShippingGrossMinor - input.shippingTaxMinor;
  const totalNetRevenueMinor = netMerchandiseMinor + netCustomerShippingMinor;
  const shippingSubsidyMinor = input.shippingCostMinor > netCustomerShippingMinor
    ? input.shippingCostMinor - netCustomerShippingMinor
    : 0n;

  const warehouseStaffMinor = ceilBps(netMerchandiseMinor, warehouseStaffBps);
  const paymentFeeMinor = ceilBps(input.paymentFeeBaseMinor, input.paymentFeeBps) + input.paymentFixedFeeMinor;
  const advertisingMinor = input.actualAdSpendMinor ?? 0n;
  const otherCostsMinor = input.otherActualCostsMinor ?? 0n;
  const actualCostsMinor = input.productionCostMinor + input.packagingCostMinor + shippingSubsidyMinor
    + warehouseStaffMinor + paymentFeeMinor + advertisingMinor + otherCostsMinor;
  const returnReserveMinor = ceilBps(netMerchandiseMinor, returnReserveBps);
  const rawDistributableMinor = totalNetRevenueMinor - actualCostsMinor - returnReserveMinor;
  const distributableMinor = rawDistributableMinor > 0n ? rawDistributableMinor : 0n;

  let designerEarningMinor: bigint;
  let atlasenCommissionTargetMinor: bigint | null = null;
  switch (input.shareModel.type) {
    case 'SALES_COMMISSION': {
      atlasenCommissionTargetMinor = floorBps(netMerchandiseMinor, input.shareModel.atlasenCommissionBps);
      const remainder = distributableMinor - atlasenCommissionTargetMinor;
      designerEarningMinor = remainder > 0n ? remainder : 0n;
      break;
    }
    case 'NET_REVENUE_SHARE':
      designerEarningMinor = floorBps(distributableMinor, input.shareModel.designerShareBps);
      break;
    case 'FIXED_ROYALTY':
      designerEarningMinor = input.shareModel.fixedRoyaltyMinor;
      break;
    case 'LICENSE_PLUS_ROYALTY':
      designerEarningMinor = input.shareModel.perSaleLicenseMinor
        + floorBps(netMerchandiseMinor, input.shareModel.royaltyBps);
      break;
    case 'CUSTOM':
      designerEarningMinor = input.shareModel.fixedDesignerMinor
        + floorBps(distributableMinor, input.shareModel.designerShareBps);
      break;
  }

  const atlasenNetAllocationMinor = totalNetRevenueMinor - actualCostsMinor - returnReserveMinor - designerEarningMinor;
  return {
    currency,
    netMerchandiseRevenue: asMoney(netMerchandiseMinor, currency),
    netShippingRevenue: asMoney(netCustomerShippingMinor, currency),
    totalNetRevenue: asMoney(totalNetRevenueMinor, currency),
    shippingSubsidy: asMoney(shippingSubsidyMinor, currency),
    productionCost: asMoney(input.productionCostMinor, currency),
    packagingCost: asMoney(input.packagingCostMinor, currency),
    warehouseAndStaffCost: asMoney(warehouseStaffMinor, currency),
    paymentProcessingFeeEstimate: asMoney(paymentFeeMinor, currency),
    actualAdvertisingCost: asMoney(advertisingMinor, currency),
    otherActualCosts: asMoney(otherCostsMinor, currency),
    totalActualCosts: asMoney(actualCostsMinor, currency),
    returnReserveHeld: asMoney(returnReserveMinor, currency),
    distributableBeforeRevenueShare: asMoney(distributableMinor, currency),
    designerEarning: asMoney(designerEarningMinor, currency),
    atlasenNetAllocation: { amountMinor: atlasenNetAllocationMinor, currency },
    atlasenLoss: asMoney(atlasenNetAllocationMinor < 0n ? -atlasenNetAllocationMinor : 0n, currency),
    atlasenProfit: asMoney(atlasenNetAllocationMinor > 0n ? atlasenNetAllocationMinor : 0n, currency),
    atlasenCommissionTarget: atlasenCommissionTargetMinor === null
      ? null
      : asMoney(atlasenCommissionTargetMinor, currency),
  };
}
