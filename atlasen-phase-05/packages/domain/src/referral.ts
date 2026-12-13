export interface ReferralCampaign {
  /** Friend's base discount in basis points (1_000 = 10%). */
  readonly friendDiscountBps: number;
  /** Additional ATLASEN-funded benefit in basis points. */
  readonly atlasenContributionBps: number;
  readonly maxUsesPerCode: number;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly minimumOrderMinor: bigint;
  readonly currency: string;
  readonly stackable: false;
}

export interface ReferralValidationInput {
  readonly now: Date;
  readonly orderAmountMinor: bigint;
  readonly currency: string;
  readonly usesSoFar: number;
  readonly isFirstQualifyingOrder: boolean;
  readonly isSelfReferral: boolean;
  readonly isCancelledOrRefunded: boolean;
}

export type ReferralDecision =
  | {
      readonly eligible: true;
      readonly friendDiscountBps: number;
      readonly atlasenContributionBps: number;
      readonly totalBenefitBps: number;
      readonly stackable: false;
    }
  | { readonly eligible: false; readonly reason: string };

/**
 * The two percentages are additive customer benefit components as specified in
 * the ATLASEN referral concept: 10% + 5% = 15%, or 15% + 5% = 20%.
 * Finance must separately record the actual funded cost when campaigns launch.
 */
export function validateReferral(campaign: ReferralCampaign, input: ReferralValidationInput): ReferralDecision {
  const totalBenefitBps = campaign.friendDiscountBps + campaign.atlasenContributionBps;
  if (
    !Number.isInteger(campaign.friendDiscountBps) || campaign.friendDiscountBps < 0 ||
    !Number.isInteger(campaign.atlasenContributionBps) || campaign.atlasenContributionBps < 0 ||
    totalBenefitBps > 10_000
  ) return { eligible: false, reason: 'invalid-campaign-discount' };
  if (!Number.isSafeInteger(campaign.maxUsesPerCode) || campaign.maxUsesPerCode < 1) {
    return { eligible: false, reason: 'invalid-campaign-usage-limit' };
  }
  if (!Number.isSafeInteger(input.usesSoFar) || input.usesSoFar < 0 || input.usesSoFar >= campaign.maxUsesPerCode) {
    return { eligible: false, reason: 'usage-limit-reached' };
  }
  if (campaign.stackable !== false) return { eligible: false, reason: 'stacking-not-supported' };
  if (!Number.isFinite(campaign.startsAt.getTime()) || !Number.isFinite(campaign.endsAt.getTime()) || campaign.endsAt <= campaign.startsAt) {
    return { eligible: false, reason: 'invalid-campaign-window' };
  }
  if (input.now < campaign.startsAt || input.now >= campaign.endsAt) return { eligible: false, reason: 'outside-campaign-window' };
  if (!input.isFirstQualifyingOrder) return { eligible: false, reason: 'not-first-qualifying-order' };
  if (input.isSelfReferral) return { eligible: false, reason: 'self-referral' };
  if (input.isCancelledOrRefunded) return { eligible: false, reason: 'order-cancelled-or-refunded' };
  if (input.currency !== campaign.currency) return { eligible: false, reason: 'currency-mismatch' };
  if (campaign.minimumOrderMinor < 0n || input.orderAmountMinor < campaign.minimumOrderMinor) {
    return { eligible: false, reason: 'minimum-order-not-met' };
  }
  return {
    eligible: true,
    friendDiscountBps: campaign.friendDiscountBps,
    atlasenContributionBps: campaign.atlasenContributionBps,
    totalBenefitBps,
    stackable: false,
  };
}
