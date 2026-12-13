# Membership — customer read model

## Implemented

- Authenticated customer endpoint: `GET /api/v1/customers/me/membership`.
- Query returns only the membership whose `validFrom` is effective and whose `validUntil` has not elapsed.
- Tier response is reduced to code, display name and a sanitized benefit structure.
- Only allowlisted boolean feature flags are exposed; up to eight bounded custom plain-text benefits are accepted.
- Storefront account section displays the active tier and its configured perks. If no effective membership exists, the UI says so rather than inventing a tier.

## Not implemented

- Tier assignment, qualification calculations, spend aggregation, expiry/renewal automation or admin tier configuration.
- Loyalty points earning, redemption, balances, expiry, adjustments or reward ledger.
- Gift card issuance/redemption and monetary balance handling.
- Member-only product access, early-access enforcement, personalized pricing or priority-support routing.

The existing `MembershipTier.annualSpendMinor` field does not carry a currency field and must not be used to calculate or display cross-market qualification until the pricing/currency model is defined. The read model does not return this threshold. The current module is presentation-only; it does not create commercial entitlements.
