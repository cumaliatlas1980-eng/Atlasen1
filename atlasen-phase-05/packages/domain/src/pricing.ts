import { addMoney, money, type Money } from './money';

export interface PricedLine {
  readonly unitPrice: Money;
  readonly quantity: number;
}

export interface Discount {
  readonly amount: Money;
  readonly reason: 'percentage' | 'fixed';
}

function assertQuantity(quantity: number): void {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive safe integer');
  }
}

export function lineTotal(line: PricedLine): Money {
  assertQuantity(line.quantity);
  return money(line.unitPrice.amountMinor * BigInt(line.quantity), line.unitPrice.currency);
}

export function subtotal(lines: readonly PricedLine[]): Money {
  if (lines.length === 0) throw new Error('A cart must contain at least one line');
  return lines.map(lineTotal).reduce(addMoney);
}

/** Percentage is expressed in basis points: 1_000 = 10%; 10_000 = 100%. */
export function percentageDiscount(base: Money, basisPoints: number): Discount {
  if (!Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > 10_000) {
    throw new Error('Discount basis points must be between 0 and 10,000');
  }
  const amountMinor = (base.amountMinor * BigInt(basisPoints)) / 10_000n;
  return { amount: money(amountMinor, base.currency), reason: 'percentage' };
}

export function fixedDiscount(base: Money, requested: Money): Discount {
  if (base.currency !== requested.currency) throw new Error('Currency mismatch');
  return { amount: money(requested.amountMinor > base.amountMinor ? base.amountMinor : requested.amountMinor, base.currency), reason: 'fixed' };
}

export function totalAfterDiscount(base: Money, discount: Money): Money {
  if (base.currency !== discount.currency) throw new Error('Currency mismatch');
  if (discount.amountMinor > base.amountMinor) throw new Error('Discount cannot exceed base amount');
  return money(base.amountMinor - discount.amountMinor, base.currency);
}
