# ATLASEN — Phase 14 status

**Date:** 12 December 2026  
**Scope:** Checkout quote contract, market shipping/tax rule engine, PayTR payment safety improvements.

## Delivered in source

- Storefront `/checkout` now asks the API for a preliminary quote and accepts only a fully validated response contract.
- Quote request supports destination country, region code and postal code. The UI currently selects Türkiye as the market destination country and asks for optional region/postal information.
- API re-reads current active prices and stock; it never trusts browser totals.
- Prisma schema adds nullable `Product.taxClassCode`, `MarketShippingRate` and `MarketTaxRule`.
- Rule engine resolves market/country/region/postal rules, specificity, priority, validity windows and shipping subtotal bands.
- Longer matching postal prefixes outrank broader prefixes. Equally specific/equal-priority collisions fail closed.
- Shipping supports fee, min/max cart subtotal and free-shipping threshold.
- Tax calculation uses BigInt/minor-unit arithmetic, inclusive/exclusive rates and half-up rounding per line.
- Missing tax classes/rules and overlapping rules block quote readiness rather than guessing.
- Shipping and tax SQL migration creates rules inactive by default and adds constraints/indexes.
- PayTR live token initialization now requires production environment plus explicit `PAYMENT_LIVE_APPROVED=true`; `.env.example` defaults approval false and test mode on.
- PayTR callback processing short-circuits already-captured payments in `REFUND_PENDING` so a new, distinct callback payload does not enqueue a duplicate refund instruction.

## Focused verification

| Suite | Passed | Failed |
|---|---:|---:|
| Domain | 22 | 0 |
| Storefront checkout quote contract | 10 | 0 |
| PayTR signature helpers | 4 | 0 |
| PayTR live-mode policy | 3 | 0 |
| **Total** | **39** | **0** |

## Not complete / release blockers

- The migration fragments require the canonical baseline schema, which is not yet present as a complete fresh-database migration.
- Prisma formatting, schema validation and client generation were not run because dependencies could not be downloaded in the execution environment.
- API checkout service was not compiled against the generated Prisma client.
- No approved shipping or tax rows have been seeded. Tax classes are nullable and must be approved/assigned by finance/accounting.
- Shipping engine currently supports flat and subtotal-threshold rates only; no carrier live quote, label purchase, tracking, customs or returns label.
- No transactional order-creation/payment creation endpoint exists. The quote endpoint never creates orders or reserves inventory.
- PayTR sandbox merchant execution, live callback test, reconciliation and refund operations were not performed. The HMAC helper tests are not a provider sandbox test.
- Checkout remains disabled because payment `livePaymentsEnabled` is false and the full order/payment flow is absent.
- Node.js in this runtime is 22.16.0; project workspace requires Node.js >=24.15.0. pnpm download was unavailable due network/DNS failure; no `pnpm-lock.yaml` or full workspace install was generated.
- No PostgreSQL, Redis, Docker, browser E2E, load or penetration tests ran.

## Next engineering sequence

1. Establish canonical baseline migration and generated Prisma client.
2. Add validated customer shipping/billing address selection and immutable checkout address snapshots.
3. Add transactional order creation, multi-warehouse reservation allocation, idempotency and reservation expiry.
4. Create payment records and PayTR iframe form only after order reservation commits; add reconciliation and refund idempotency.
5. Add tax/discount allocation by order line and configure accountant-approved country rules.
6. Implement carrier adapter and shipment state transitions.
7. Add admin RBAC and rule-management audit before allowing operators to activate shipping/tax rules.
8. Run PostgreSQL concurrency, provider sandbox, E2E, security and production acceptance tests.
