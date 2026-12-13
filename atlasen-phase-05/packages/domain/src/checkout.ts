import { money, type Money } from './money';
import { percentageDiscount, subtotal, totalAfterDiscount, type PricedLine } from './pricing';

export interface CheckoutInput {
  readonly lines: readonly PricedLine[];
  readonly discountBps: number;
  readonly shipping: Money;
  readonly tax: Money;
}

export interface CheckoutQuote {
  readonly currency: string;
  readonly subtotalMinor: bigint;
  readonly discountMinor: bigint;
  readonly shippingMinor: bigint;
  readonly taxMinor: bigint;
  readonly totalMinor: bigint;
}

export function quoteCheckout(input: CheckoutInput): CheckoutQuote {
  const sub = subtotal(input.lines);
  for (const component of [input.shipping, input.tax]) {
    if (component.currency !== sub.currency) throw new Error('All checkout components must use the same currency');
  }
  const discount = percentageDiscount(sub, input.discountBps).amount;
  const net = totalAfterDiscount(sub, discount);
  const totalMinor = net.amountMinor + input.shipping.amountMinor + input.tax.amountMinor;
  if (totalMinor < 0n) throw new Error('Checkout total cannot be negative');
  // Constructing Money here validates the final non-negative amount.
  money(totalMinor, sub.currency);
  return {
    currency: sub.currency,
    subtotalMinor: sub.amountMinor,
    discountMinor: discount.amountMinor,
    shippingMinor: input.shipping.amountMinor,
    taxMinor: input.tax.amountMinor,
    totalMinor,
  };
}
