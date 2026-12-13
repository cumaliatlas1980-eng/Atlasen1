const EXPONENTS: Readonly<Record<string, number>> = {
  TRY: 2, USD: 2, EUR: 2, GBP: 2, CHF: 2, JPY: 0, KWD: 3, AED: 2, SAR: 2,
  CAD: 2, AUD: 2, SGD: 2, SEK: 2, NOK: 2, DKK: 2, NZD: 2, HKD: 2, CNY: 2,
  INR: 2, KRW: 0, BHD: 3, OMR: 3,
};

/** Formats arbitrary-size integer minor units without converting the amount to Number. */
export function formatMoneyMinor(amountMinor: string | bigint, currency: string, locale = 'tr-TR'): string {
  if (!Object.hasOwn(EXPONENTS, currency)) throw new Error(`Unsupported currency: ${currency}`);
  if (!/^-?\d+$/.test(String(amountMinor))) throw new Error('Money amount must be an integer minor-unit string');
  const minor = BigInt(amountMinor);
  if (minor < 0n) throw new Error('Money amount cannot be negative');
  const exponent = EXPONENTS[currency];
  const scale = 10n ** BigInt(exponent);
  const major = minor / scale;
  const fraction = exponent === 0 ? '' : (minor % scale).toString().padStart(exponent, '0');
  const signedMajor = major;
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0,
  });
  const parts = formatter.formatToParts(signedMajor);
  if (exponent === 0) return parts.map((part) => part.value).join('');

  const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? ',';
  let lastIntegerIndex = -1;
  for (let index = 0; index < parts.length; index += 1) {
    if (parts[index]?.type === 'integer') lastIntegerIndex = index;
  }
  if (lastIntegerIndex < 0) throw new Error('Unable to format money integer component');
  parts.splice(lastIntegerIndex + 1, 0,
    { type: 'decimal', value: decimal },
    { type: 'fraction', value: fraction },
  );
  return parts.map((part) => part.value).join('');
}
