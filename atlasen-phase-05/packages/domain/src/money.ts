export type CurrencyCode = string & { readonly __brand: 'CurrencyCode' };

const CURRENCY_EXPONENTS: Readonly<Record<string, number>> = {
  TRY: 2, USD: 2, EUR: 2, GBP: 2, CHF: 2, JPY: 0, KWD: 3,
  AED: 2, SAR: 2, CAD: 2, AUD: 2, SGD: 2, SEK: 2, NOK: 2, DKK: 2, NZD: 2, HKD: 2, CNY: 2, INR: 2, KRW: 0, BHD: 3, OMR: 3,
};

export interface Money {
  readonly amountMinor: bigint;
  readonly currency: CurrencyCode;
}

export function currencyCode(value: string): CurrencyCode {
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized) || !Object.hasOwn(CURRENCY_EXPONENTS, normalized)) {
    throw new Error(`Unsupported currency code: ${value}`);
  }
  return normalized as CurrencyCode;
}

export function money(amountMinor: bigint, currency: CurrencyCode): Money {
  if (amountMinor < 0n) throw new Error('Money amount cannot be negative');
  return Object.freeze({ amountMinor, currency });
}

export function addMoney(left: Money, right: Money): Money {
  if (left.currency !== right.currency) throw new Error('Currency mismatch');
  return money(left.amountMinor + right.amountMinor, left.currency);
}

export function currencyExponent(currency: CurrencyCode): number {
  const exponent = CURRENCY_EXPONENTS[currency];
  if (exponent === undefined) throw new Error(`Missing exponent for ${currency}`);
  return exponent;
}
