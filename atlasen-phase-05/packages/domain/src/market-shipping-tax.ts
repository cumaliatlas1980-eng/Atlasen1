export interface ShippingRateRule {
  id: string;
  marketCode: string;
  countryCode: string;
  regionCode: string | null;
  postalCodePrefix: string | null;
  currency: string;
  taxClassCode: string;
  feeMinor: bigint;
  freeShippingThresholdMinor: bigint | null;
  minimumSubtotalMinor: bigint;
  maximumSubtotalMinor: bigint | null;
  priority: number;
  active: boolean;
  validFrom: Date;
  validUntil: Date | null;
}

export interface TaxRule {
  id: string;
  marketCode: string;
  countryCode: string;
  regionCode: string | null;
  postalCodePrefix: string | null;
  taxClassCode: string;
  rateBasisPoints: number;
  inclusive: boolean;
  priority: number;
  active: boolean;
  validFrom: Date;
  validUntil: Date | null;
}

export interface Destination {
  marketCode: string;
  countryCode: string;
  regionCode?: string | null;
  postalCode?: string | null;
}

export interface TaxableAmount {
  reference: string;
  taxClassCode: string;
  amountMinor: bigint;
}

export interface TaxBreakdownLine {
  reference: string;
  taxClassCode: string;
  taxableAmountMinor: bigint;
  taxMinor: bigint;
  inclusive: boolean;
  ruleId: string;
}

export class MarketRuleError extends Error {
  constructor(
    public readonly code: 'NO_MATCHING_RULE' | 'AMBIGUOUS_RULE' | 'INVALID_RULE' | 'INVALID_AMOUNT',
    message: string,
  ) {
    super(message);
    this.name = 'MarketRuleError';
  }
}

function assertNonNegativeAmount(value: bigint, label: string): void {
  if (value < 0n || value > 9_000_000_000_000_000n) {
    throw new MarketRuleError('INVALID_AMOUNT', `${label} is outside the supported monetary range`);
  }
}

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function isEffective(rule: { active: boolean; validFrom: Date; validUntil: Date | null }, now: Date): boolean {
  return rule.active
    && Number.isFinite(rule.validFrom.getTime())
    && rule.validFrom <= now
    && (rule.validUntil === null || (Number.isFinite(rule.validUntil.getTime()) && rule.validUntil > now));
}

function specificity(regionCode: string | null, postalCodePrefix: string | null): number {
  // A postal-prefix match is more specific than a region-only match; longer
  // prefixes win over shorter ones. Region + postal is the strongest scope.
  return (regionCode ? 100_000 : 0) + (postalCodePrefix ? 1_000_000 + Math.min(postalCodePrefix.length, 999) : 0);
}

function matchesDestination(rule: {
  marketCode: string;
  countryCode: string;
  regionCode: string | null;
  postalCodePrefix: string | null;
}, destination: Destination): boolean {
  if (normalizeCode(rule.marketCode) !== normalizeCode(destination.marketCode)) return false;
  if (normalizeCode(rule.countryCode) !== normalizeCode(destination.countryCode)) return false;
  if (rule.regionCode && normalizeCode(rule.regionCode) !== normalizeCode(destination.regionCode ?? '')) return false;
  if (rule.postalCodePrefix) {
    const postal = normalizeCode(destination.postalCode ?? '').replace(/\s+/g, '');
    const prefix = normalizeCode(rule.postalCodePrefix).replace(/\s+/g, '');
    if (!postal || !postal.startsWith(prefix)) return false;
  }
  return true;
}

function selectRule<T extends {
  id: string;
  marketCode: string;
  countryCode: string;
  regionCode: string | null;
  postalCodePrefix: string | null;
  priority: number;
  active: boolean;
  validFrom: Date;
  validUntil: Date | null;
}>(rules: readonly T[], destination: Destination, now: Date, label: string): T {
  const matches = rules.filter((rule) => isEffective(rule, now) && matchesDestination(rule, destination));
  if (matches.length === 0) throw new MarketRuleError('NO_MATCHING_RULE', `No active ${label} rule matches the destination`);

  const ranked = matches
    .map((rule) => ({ rule, specificity: specificity(rule.regionCode, rule.postalCodePrefix) }))
    .sort((a, b) => b.specificity - a.specificity || b.rule.priority - a.rule.priority);
  const first = ranked[0];
  const second = ranked[1];
  if (!first) throw new MarketRuleError('NO_MATCHING_RULE', `No active ${label} rule matches the destination`);
  if (second && first.specificity === second.specificity && first.rule.priority === second.rule.priority) {
    throw new MarketRuleError('AMBIGUOUS_RULE', `Multiple ${label} rules have the same destination specificity and priority`);
  }
  return first.rule;
}

export function resolveShippingRate(
  rules: readonly ShippingRateRule[],
  destination: Destination,
  currency: string,
  subtotalMinor: bigint,
  now = new Date(),
): { rule: ShippingRateRule; shippingMinor: bigint; freeShipping: boolean } {
  assertNonNegativeAmount(subtotalMinor, 'Subtotal');
  const currencyRules = rules.filter((rule) => normalizeCode(rule.currency) === normalizeCode(currency));
  const destinationRules = currencyRules.filter((rule) => isEffective(rule, now) && matchesDestination(rule, destination));
  for (const candidate of destinationRules) {
    assertNonNegativeAmount(candidate.feeMinor, 'Shipping fee');
    assertNonNegativeAmount(candidate.minimumSubtotalMinor, 'Minimum subtotal');
    if (candidate.maximumSubtotalMinor !== null) assertNonNegativeAmount(candidate.maximumSubtotalMinor, 'Maximum subtotal');
    if (candidate.freeShippingThresholdMinor !== null) assertNonNegativeAmount(candidate.freeShippingThresholdMinor, 'Free shipping threshold');
    if (!Number.isSafeInteger(candidate.priority) || candidate.priority < 0 || candidate.priority > 1_000_000) {
      throw new MarketRuleError('INVALID_RULE', 'Shipping priority is invalid');
    }
    if (candidate.maximumSubtotalMinor !== null && candidate.maximumSubtotalMinor < candidate.minimumSubtotalMinor) {
      throw new MarketRuleError('INVALID_RULE', 'Shipping rate monetary boundaries are invalid');
    }
  }
  const subtotalRules = destinationRules.filter((rule) => subtotalMinor >= rule.minimumSubtotalMinor
    && (rule.maximumSubtotalMinor === null || subtotalMinor <= rule.maximumSubtotalMinor));
  const rule = selectRule(subtotalRules, destination, now, 'shipping');
  const freeShipping = rule.freeShippingThresholdMinor !== null && subtotalMinor >= rule.freeShippingThresholdMinor;
  return { rule, shippingMinor: freeShipping ? 0n : rule.feeMinor, freeShipping };
}

function roundHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) throw new MarketRuleError('INVALID_RULE', 'Tax denominator must be positive');
  return (numerator + denominator / 2n) / denominator;
}

export function calculateTaxBreakdown(
  rules: readonly TaxRule[],
  destination: Destination,
  amounts: readonly TaxableAmount[],
  now = new Date(),
): { lines: TaxBreakdownLine[]; taxMinor: bigint; additionalTaxMinor: bigint } {
  const cache = new Map<string, TaxRule>();
  const lines: TaxBreakdownLine[] = [];
  let taxMinor = 0n;
  let additionalTaxMinor = 0n;

  for (const amount of amounts) {
    assertNonNegativeAmount(amount.amountMinor, `Taxable amount ${amount.reference}`);
    const taxClassCode = normalizeCode(amount.taxClassCode);
    if (!/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(taxClassCode)) {
      throw new MarketRuleError('INVALID_RULE', 'Tax class code is invalid');
    }
    const key = taxClassCode;
    let rule = cache.get(key);
    if (!rule) {
      rule = selectRule(
        rules.filter((candidate) => normalizeCode(candidate.taxClassCode) === taxClassCode),
        destination,
        now,
        `tax class ${taxClassCode}`,
      );
      cache.set(key, rule);
    }
    if (!Number.isSafeInteger(rule.rateBasisPoints) || rule.rateBasisPoints < 0 || rule.rateBasisPoints > 100_000) {
      throw new MarketRuleError('INVALID_RULE', 'Tax rate basis points are invalid');
    }
    if (!Number.isSafeInteger(rule.priority) || rule.priority < 0 || rule.priority > 1_000_000) {
      throw new MarketRuleError('INVALID_RULE', 'Tax priority is invalid');
    }
    const rate = BigInt(rule.rateBasisPoints);
    const lineTax = rule.inclusive
      ? roundHalfUp(amount.amountMinor * rate, 10_000n + rate)
      : roundHalfUp(amount.amountMinor * rate, 10_000n);
    taxMinor += lineTax;
    if (!rule.inclusive) additionalTaxMinor += lineTax;
    lines.push({
      reference: amount.reference,
      taxClassCode,
      taxableAmountMinor: amount.amountMinor,
      taxMinor: lineTax,
      inclusive: rule.inclusive,
      ruleId: rule.id,
    });
  }

  return { lines, taxMinor, additionalTaxMinor };
}
