export type CheckoutBlocker = 'catalog' | 'inventory' | 'shipping' | 'tax' | 'payment';

export interface CheckoutLine {
  itemId: string;
  variantId: string;
  sku: string;
  options: Record<string, string | number | boolean>;
  product: { id: string; slug: string; name: string };
  quantity: number;
  unitAmountMinor: string | null;
  lineAmountMinor: string | null;
  availableStock: number;
  priceValid: boolean;
  stockAvailable: boolean;
}

export interface CheckoutQuote {
  cartId: string | null;
  marketCode: string;
  destination: { countryCode: string; regionCode: string | null; postalCode: string | null };
  currency: string;
  lines: CheckoutLine[];
  itemCount: number;
  subtotalMinor: string | null;
  shippingMinor: string | null;
  taxMinor: string | null;
  additionalTaxMinor: string | null;
  grandTotalMinor: string | null;
  readiness: {
    canPlaceOrder: boolean;
    capabilities: Record<CheckoutBlocker, boolean>;
    blockers: CheckoutBlocker[];
  };
  canPlaceOrder: boolean;
  blockers: CheckoutBlocker[];
  quoteType: 'PRELIMINARY';
  diagnostics: { shipping: string; tax: string };
  note: string;
}

const BLOCKERS = new Set<CheckoutBlocker>(['catalog', 'inventory', 'shipping', 'tax', 'payment']);
const MONEY_PATTERN = /^(0|[1-9][0-9]{0,17})$/;
const IDENTIFIER_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isBoundedText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maxLength
    && !/[\u0000-\u001f\u007f]/.test(value);
}

function isOptionalMoney(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && MONEY_PATTERN.test(value));
}

function isBlocker(value: unknown): value is CheckoutBlocker {
  return typeof value === 'string' && BLOCKERS.has(value as CheckoutBlocker);
}

function isOptions(value: unknown): value is Record<string, string | number | boolean> {
  if (!isRecord(value)) return false;
  const entries = Object.entries(value);
  if (entries.length > 12) return false;
  return entries.every(([key, item]) => {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(key)) return false;
    if (typeof item === 'string') return item.length <= 80 && !/[\u0000-\u001f\u007f]/.test(item);
    if (typeof item === 'number') return Number.isFinite(item) && Math.abs(item) <= 1_000_000;
    return typeof item === 'boolean';
  });
}

function isCheckoutLine(value: unknown): value is CheckoutLine {
  if (!isRecord(value) || !isRecord(value.product)) return false;
  if (!isBoundedText(value.itemId, 128) || !IDENTIFIER_PATTERN.test(value.itemId)) return false;
  if (!isBoundedText(value.variantId, 128) || !IDENTIFIER_PATTERN.test(value.variantId)) return false;
  if (!isBoundedText(value.sku, 80) || !isOptions(value.options)) return false;
  if (!isBoundedText(value.product.id, 128) || !IDENTIFIER_PATTERN.test(value.product.id)) return false;
  if (!isBoundedText(value.product.slug, 180) || !SLUG_PATTERN.test(value.product.slug)) return false;
  if (!isBoundedText(value.product.name, 200)) return false;
  if (!Number.isSafeInteger(value.quantity) || (value.quantity as number) < 1 || (value.quantity as number) > 10) return false;
  if (!Number.isSafeInteger(value.availableStock) || (value.availableStock as number) < 0) return false;
  if (typeof value.priceValid !== 'boolean' || typeof value.stockAvailable !== 'boolean') return false;
  if (!isOptionalMoney(value.unitAmountMinor) || !isOptionalMoney(value.lineAmountMinor)) return false;
  if (value.priceValid !== (value.unitAmountMinor !== null && value.lineAmountMinor !== null)) return false;
  if (value.priceValid) {
    const expected = BigInt(value.unitAmountMinor as string) * BigInt(value.quantity as number);
    if (expected.toString() !== value.lineAmountMinor) return false;
  }
  if (value.stockAvailable !== ((value.availableStock as number) >= (value.quantity as number))) return false;
  return true;
}

export function isCheckoutQuote(value: unknown): value is CheckoutQuote {
  if (!isRecord(value)) return false;
  if (!(value.cartId === null || (isBoundedText(value.cartId, 128) && IDENTIFIER_PATTERN.test(value.cartId)))) return false;
  if (!isBoundedText(value.marketCode, 8) || !/^[A-Z0-9_-]{2,8}$/.test(value.marketCode)) return false;
  if (!isRecord(value.destination) || !isBoundedText(value.destination.countryCode, 2) || !/^[A-Z]{2}$/.test(value.destination.countryCode)) return false;
  if (!(value.destination.regionCode === null || (isBoundedText(value.destination.regionCode, 80) && /^[A-Z0-9][A-Z0-9 _-]{0,79}$/.test(value.destination.regionCode)))) return false;
  if (!(value.destination.postalCode === null || (isBoundedText(value.destination.postalCode, 24) && /^[A-Z0-9][A-Z0-9 -]{0,23}$/.test(value.destination.postalCode)))) return false;
  if (!isBoundedText(value.currency, 3) || !/^[A-Z]{3}$/.test(value.currency)) return false;
  if (!isOptionalMoney(value.subtotalMinor) || !isOptionalMoney(value.shippingMinor)
    || !isOptionalMoney(value.taxMinor) || !isOptionalMoney(value.additionalTaxMinor)
    || !isOptionalMoney(value.grandTotalMinor)) return false;
  if (!Array.isArray(value.lines) || value.lines.length > 40 || !value.lines.every(isCheckoutLine)) return false;
  if (!Number.isSafeInteger(value.itemCount) || (value.itemCount as number) < 0 || (value.itemCount as number) > 80) return false;
  const derivedItemCount = (value.lines as CheckoutLine[]).reduce((sum, line) => sum + line.quantity, 0);
  if (derivedItemCount !== value.itemCount) return false;
  const lines = value.lines as CheckoutLine[];
  if (new Set(lines.map((line) => line.itemId)).size !== lines.length) return false;
  if (new Set(lines.map((line) => line.variantId)).size !== lines.length) return false;
  const everyLinePriced = lines.every((line) => line.priceValid);
  if (everyLinePriced) {
    if (value.subtotalMinor === null) return false;
    const calculatedSubtotal = lines.reduce((sum, line) => sum + BigInt(line.lineAmountMinor!), 0n);
    if (calculatedSubtotal.toString() !== value.subtotalMinor) return false;
  } else if (value.subtotalMinor !== null) return false;
  if (value.additionalTaxMinor !== null && value.taxMinor === null) return false;
  if (value.grandTotalMinor !== null) {
    if (value.subtotalMinor === null || value.shippingMinor === null || value.additionalTaxMinor === null) return false;
    const calculatedTotal = BigInt(value.subtotalMinor) + BigInt(value.shippingMinor) + BigInt(value.additionalTaxMinor);
    if (calculatedTotal.toString() !== value.grandTotalMinor) return false;
  }
  if (!isRecord(value.readiness)) return false;
  const readiness = value.readiness;
  if (!isRecord(readiness.capabilities)) return false;
  const capabilities = readiness.capabilities;
  const capabilityKeys: CheckoutBlocker[] = ['catalog', 'inventory', 'shipping', 'tax', 'payment'];
  if (!capabilityKeys.every((key) => typeof capabilities[key] === 'boolean')) return false;
  if (!Array.isArray(readiness.blockers) || !readiness.blockers.every(isBlocker)) return false;
  const readinessBlockers = readiness.blockers as CheckoutBlocker[];
  if (!Array.isArray(value.blockers) || !value.blockers.every(isBlocker)) return false;
  const quoteBlockers = value.blockers as CheckoutBlocker[];
  if (new Set(quoteBlockers).size !== quoteBlockers.length) return false;
  if (new Set(readinessBlockers).size !== readinessBlockers.length) return false;
  const blockers = capabilityKeys.filter((key) => capabilities[key] !== true);
  if (blockers.length !== quoteBlockers.length || blockers.some((key, index) => key !== quoteBlockers[index])) return false;
  if (blockers.length !== readinessBlockers.length || blockers.some((key, index) => key !== readinessBlockers[index])) return false;
  const canPlaceOrder = blockers.length === 0;
  if (readiness.canPlaceOrder !== canPlaceOrder || value.canPlaceOrder !== canPlaceOrder) return false;
  if (value.quoteType !== 'PRELIMINARY') return false;
  if (!isRecord(value.diagnostics) || !isBoundedText(value.diagnostics.shipping, 80) || !isBoundedText(value.diagnostics.tax, 80)) return false;
  if (!isBoundedText(value.note, 500)) return false;
  return true;
}
