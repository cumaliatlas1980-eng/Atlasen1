import { Injectable } from '@nestjs/common';
import { AtlasenDatabase } from '@atlasen/database';
import {
  calculateTaxBreakdown,
  evaluateCheckoutReadiness,
  MarketRuleError,
  resolveShippingRate,
  type Destination,
  type ShippingRateRule,
  type TaxRule,
  type TaxableAmount,
} from '@atlasen/domain';
import { PaymentService } from '../payments/payment.service';
import type { CheckoutQuoteQueryDto } from './checkout-quote-query.dto';

type AvailableStockRow = { available: number };
type QuoteLine = {
  itemId: string;
  variantId: string;
  sku: string;
  options: Record<string, string | number | boolean>;
  product: { id: string; slug: string; name: string };
  quantity: number;
  taxClassCode: string | null;
  unitAmountMinor: string | null;
  lineAmountMinor: string | null;
  availableStock: number;
  priceValid: boolean;
  stockAvailable: boolean;
};

const MARKET_CODE = 'TR';
const CURRENCY = 'TRY';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly database: AtlasenDatabase,
    private readonly payments: PaymentService,
  ) {}

  private async getAvailableStock(variantId: string): Promise<number> {
    const rows = await this.database.$queryRaw<AvailableStockRow[]>`
      SELECT COALESCE(SUM(balance."onHand" - balance."reserved" - balance."quarantined"), 0)::int AS "available"
      FROM "InventoryBalance" AS balance
      INNER JOIN "Warehouse" AS warehouse ON warehouse."id" = balance."warehouseId"
      WHERE balance."variantId" = ${variantId}::uuid
        AND warehouse."countryCode" = ${MARKET_CODE}
    `;
    const available = rows[0]?.available ?? 0;
    return Number.isSafeInteger(available) && available > 0 ? available : 0;
  }

  async quote(anonymousId: string, query: CheckoutQuoteQueryDto = new CheckoutQuoteQueryDto()) {
    const now = new Date();
    const destination: Destination = {
      marketCode: MARKET_CODE,
      countryCode: query.countryCode || 'TR',
      regionCode: query.regionCode || null,
      postalCode: query.postalCode || null,
    };
    const cart = await this.database.cart.findUnique({
      where: { anonymousId },
      select: {
        id: true,
        currency: true,
        expiresAt: true,
        items: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            quantity: true,
            variant: {
              select: {
                id: true,
                sku: true,
                status: true,
                optionData: true,
                product: { select: { id: true, slug: true, name: true, status: true, publishedAt: true, taxClassCode: true } },
                prices: {
                  where: {
                    marketCode: MARKET_CODE,
                    currency: CURRENCY,
                    validFrom: { lte: now },
                    OR: [{ validUntil: null }, { validUntil: { gt: now } }],
                  },
                  orderBy: { validFrom: 'desc' },
                  take: 1,
                  select: { amountMinor: true, currency: true },
                },
              },
            },
          },
        },
      },
    });

    if (!cart || (cart.expiresAt && cart.expiresAt <= now)) return this.emptyQuote(destination);

    let subtotalMinor = 0n;
    let hasUnpricedLine = false;
    let hasUnclassifiedLine = false;
    let catalogReady = cart.items.length > 0 && cart.currency === CURRENCY;
    let inventoryReady = cart.items.length > 0;
    const lines: QuoteLine[] = [];

    for (const item of cart.items) {
      const variant = item.variant;
      const productIsActive = variant.status === 'ACTIVE'
        && variant.product.status === 'ACTIVE'
        && variant.product.publishedAt !== null
        && variant.product.publishedAt <= now;
      const price = productIsActive && cart.currency === CURRENCY ? variant.prices[0] : undefined;
      const priceMinor = price?.amountMinor ?? null;
      const availableStock = productIsActive ? await this.getAvailableStock(variant.id) : 0;
      const lineIsPriced = priceMinor !== null && price?.currency === CURRENCY && priceMinor >= 0n;
      const lineHasStock = availableStock >= item.quantity;
      if (!lineIsPriced) {
        hasUnpricedLine = true;
        catalogReady = false;
      } else {
        subtotalMinor += priceMinor * BigInt(item.quantity);
      }
      if (!variant.product.taxClassCode) hasUnclassifiedLine = true;
      if (!lineHasStock) inventoryReady = false;

      lines.push({
        itemId: item.id,
        variantId: variant.id,
        sku: variant.sku,
        options: this.sanitizeOptions(variant.optionData),
        product: { id: variant.product.id, slug: variant.product.slug, name: variant.product.name },
        quantity: item.quantity,
        taxClassCode: variant.product.taxClassCode,
        unitAmountMinor: lineIsPriced ? priceMinor!.toString() : null,
        lineAmountMinor: lineIsPriced ? (priceMinor! * BigInt(item.quantity)).toString() : null,
        availableStock,
        priceValid: lineIsPriced,
        stockAvailable: lineHasStock,
      });
    }

    let shippingMinor: bigint | null = null;
    let shippingTaxClassCode: string | null = null;
    let shippingReady = false;
    let shippingBlocker: string | null = null;

    if (catalogReady && !hasUnpricedLine && cart.items.length > 0) {
      const rates = await this.database.marketShippingRate.findMany({
        where: {
          marketCode: MARKET_CODE,
          countryCode: destination.countryCode,
          currency: CURRENCY,
          isActive: true,
          validFrom: { lte: now },
          OR: [{ validUntil: null }, { validUntil: { gt: now } }],
        },
        select: {
          id: true, marketCode: true, countryCode: true, regionCode: true, postalCodePrefix: true,
          currency: true, taxClassCode: true, feeMinor: true, freeShippingThresholdMinor: true,
          minimumSubtotalMinor: true, maximumSubtotalMinor: true, priority: true,
          isActive: true, validFrom: true, validUntil: true,
        },
      });
      const shippingRules: ShippingRateRule[] = rates.map((rate) => ({
        id: rate.id,
        marketCode: rate.marketCode,
        countryCode: rate.countryCode,
        regionCode: rate.regionCode,
        postalCodePrefix: rate.postalCodePrefix,
        currency: rate.currency,
        taxClassCode: rate.taxClassCode,
        feeMinor: rate.feeMinor,
        freeShippingThresholdMinor: rate.freeShippingThresholdMinor,
        minimumSubtotalMinor: rate.minimumSubtotalMinor,
        maximumSubtotalMinor: rate.maximumSubtotalMinor,
        priority: rate.priority,
        active: rate.isActive,
        validFrom: rate.validFrom,
        validUntil: rate.validUntil,
      }));
      try {
        const shipping = resolveShippingRate(shippingRules, destination, CURRENCY, subtotalMinor, now);
        shippingMinor = shipping.shippingMinor;
        shippingTaxClassCode = shipping.rule.taxClassCode;
        shippingReady = true;
      } catch (error) {
        if (!(error instanceof MarketRuleError)) throw error;
        shippingBlocker = error.code;
      }
    }

    let taxMinor: bigint | null = null;
    let additionalTaxMinor: bigint | null = null;
    let taxReady = false;
    let taxBlocker: string | null = null;
    if (catalogReady && !hasUnpricedLine && !hasUnclassifiedLine && shippingReady && shippingTaxClassCode) {
      const taxRows = await this.database.marketTaxRule.findMany({
        where: {
          marketCode: MARKET_CODE,
          countryCode: destination.countryCode,
          isActive: true,
          validFrom: { lte: now },
          OR: [{ validUntil: null }, { validUntil: { gt: now } }],
        },
        select: {
          id: true, marketCode: true, countryCode: true, regionCode: true, postalCodePrefix: true,
          taxClassCode: true, rateBasisPoints: true, isInclusive: true, priority: true,
          isActive: true, validFrom: true, validUntil: true,
        },
      });
      const taxRules: TaxRule[] = taxRows.map((rule) => ({
        id: rule.id,
        marketCode: rule.marketCode,
        countryCode: rule.countryCode,
        regionCode: rule.regionCode,
        postalCodePrefix: rule.postalCodePrefix,
        taxClassCode: rule.taxClassCode,
        rateBasisPoints: rule.rateBasisPoints,
        inclusive: rule.isInclusive,
        priority: rule.priority,
        active: rule.isActive,
        validFrom: rule.validFrom,
        validUntil: rule.validUntil,
      }));
      const taxableAmounts: TaxableAmount[] = lines.map((line) => ({
        reference: line.itemId,
        taxClassCode: line.taxClassCode!,
        amountMinor: BigInt(line.lineAmountMinor!),
      }));
      if (shippingMinor! > 0n) {
        taxableAmounts.push({ reference: 'shipping', taxClassCode: shippingTaxClassCode, amountMinor: shippingMinor! });
      }
      try {
        const tax = calculateTaxBreakdown(taxRules, destination, taxableAmounts, now);
        taxMinor = tax.taxMinor;
        additionalTaxMinor = tax.additionalTaxMinor;
        taxReady = true;
      } catch (error) {
        if (!(error instanceof MarketRuleError)) throw error;
        taxBlocker = error.code;
      }
    } else if (hasUnclassifiedLine) {
      taxBlocker = 'PRODUCT_TAX_CLASS_MISSING';
    }

    const paymentReadiness = this.payments.getReadiness();
    // Price-rule resolution is not the same as operational fulfilment. No carrier
    // adapter/label/tracking integration is active, so this capability stays closed.
    const shippingFulfillmentReady = false;
    const readiness = evaluateCheckoutReadiness({
      catalog: catalogReady && !hasUnpricedLine,
      inventory: inventoryReady,
      shipping: shippingReady && shippingFulfillmentReady,
      tax: taxReady,
      payment: paymentReadiness.livePaymentsEnabled,
    });
    const grandTotalMinor = !hasUnpricedLine && shippingMinor !== null && additionalTaxMinor !== null
      ? (subtotalMinor + shippingMinor + additionalTaxMinor).toString()
      : null;

    return {
      cartId: cart.id,
      marketCode: MARKET_CODE,
      destination: { countryCode: destination.countryCode, regionCode: destination.regionCode, postalCode: destination.postalCode },
      currency: CURRENCY,
      lines: lines.map(({ taxClassCode: _taxClassCode, ...line }) => line),
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotalMinor: hasUnpricedLine ? null : subtotalMinor.toString(),
      shippingMinor: shippingMinor?.toString() ?? null,
      taxMinor: taxMinor?.toString() ?? null,
      additionalTaxMinor: additionalTaxMinor?.toString() ?? null,
      grandTotalMinor,
      readiness,
      canPlaceOrder: readiness.canPlaceOrder,
      blockers: readiness.blockers,
      quoteType: 'PRELIMINARY',
      diagnostics: {
        shipping: shippingReady ? 'pricing_configured_carrier_unavailable' : shippingBlocker ?? 'destination_or_pricing_missing',
        tax: taxReady ? 'configured' : taxBlocker ?? 'destination_or_shipping_or_tax_class_missing',
      },
      note: 'Preliminary quote only. No order, payment or stock reservation has been created. Shipping prices may be estimated from configured rules, but no carrier label/tracking adapter is active; tax-rule approval and verified live payment are separate release gates.',
    };
  }

  private emptyQuote(destination: Destination) {
    return {
      cartId: null,
      marketCode: MARKET_CODE,
      destination: { countryCode: destination.countryCode, regionCode: destination.regionCode, postalCode: destination.postalCode },
      currency: CURRENCY,
      lines: [],
      itemCount: 0,
      subtotalMinor: '0',
      shippingMinor: null,
      taxMinor: null,
      additionalTaxMinor: null,
      grandTotalMinor: null,
      readiness: evaluateCheckoutReadiness({ catalog: false, inventory: false, shipping: false, tax: false, payment: false }),
      canPlaceOrder: false,
      blockers: ['catalog', 'inventory', 'shipping', 'tax', 'payment'],
      quoteType: 'PRELIMINARY',
      diagnostics: { shipping: 'empty_cart', tax: 'empty_cart' },
      note: 'No active cart exists. Add products before starting checkout.',
    } as const;
  }

  private sanitizeOptions(value: unknown): Record<string, string | number | boolean> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
    const output: Record<string, string | number | boolean> = {};
    for (const [key, item] of Object.entries(value)) {
      if (!/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(key)) continue;
      if (typeof item === 'string' && item.length <= 80) output[key] = item;
      else if (typeof item === 'number' && Number.isFinite(item) && Math.abs(item) <= 1_000_000) output[key] = item;
      else if (typeof item === 'boolean') output[key] = item;
      if (Object.keys(output).length >= 12) break;
    }
    return output;
  }
}
