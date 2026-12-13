# Market shipping and tax rules

## Purpose

ATLASEN does not hard-code one shipping charge or tax rate for every market. The domain package contains deterministic rule resolvers for market, country, region, postal prefix, currency, effective dates and explicit priority.

## Shipping

`resolveShippingRate` selects one active rate. More-specific geographic rules win over country-level rules; higher priority breaks specificity ties. If two rules have the same specificity and priority, the operation fails with `AMBIGUOUS_RULE` rather than selecting arbitrarily. The selected rule can define a minimum/maximum subtotal and a free-shipping threshold.

The shipping rule carries a tax-class code so delivery fees can be taxed using an explicitly configured delivery tax rule. The initial engine supports flat/threshold shipping rates. Carrier live-rating, package dimensions, volumetric weight, split shipments, customs, duties and remote-area surcharges are separate capabilities and are not represented as live features yet.

## Tax

`calculateTaxBreakdown` resolves one rule per tax class and geographic destination. It supports tax-inclusive and tax-exclusive prices, uses integer minor units and BigInt arithmetic, and applies half-up rounding per line. A missing or ambiguous tax rule fails closed.

The engine does not claim legal tax compliance. Tax-class assignments, taxability of delivery fees, discount allocation, VAT/GST registrations, export/import treatment, reverse-charge, invoicing and effective dates require market-specific finance and legal approval. The API checkout capability remains disabled until those decisions are configured and tested.

## Database

`Product.taxClassCode`, `MarketShippingRate` and `MarketTaxRule` are modeled in Prisma. The incremental SQL migration expects the canonical baseline schema first; a complete clean-database baseline migration and generated-client validation are still outstanding. New shipping and tax rows default inactive.

## Activation gate

1. Confirm legal entity and sales market.
2. Confirm product tax classes with finance/accounting.
3. Approve country/region/postal tax rules and inclusive/exclusive display policy.
4. Configure shipping carrier/service, country/region eligibility, free-shipping threshold and surcharge policy.
5. Seed inactive rules, verify them in staging, then activate with audit trail.
6. Run boundary, rounding, currency, postal-zone and regression tests.
7. Only then enable the corresponding checkout capabilities.
