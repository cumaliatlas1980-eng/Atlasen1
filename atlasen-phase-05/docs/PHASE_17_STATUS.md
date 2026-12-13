# ATLASEN — Phase 17 status

**Date:** 12 December 2026  
**Scope:** Delivered-shipment-aware returns, stronger return evidence policy, verified product-fit contract, database baseline/setup improvements and return-reduction QA.

## Implemented in source

### Return experience and reliability

- Added a read-only administrator returns queue at `GET /api/v1/admin/returns`, protected by the admin session and explicit `returns.queue.read` permission. Filters and pagination are strictly bounded. It does not perform status transitions or refunds; the admin MFA challenge and RBAC permission provisioning remain pending.

- Return request data captures a reason, optional condition, bounded note and resolution preference per order line.
- Request creation requires a valid `Idempotency-Key`; canonical payload fingerprinting returns the original request on identical retry and conflicts on modified reuse.
- Request persistence and audit record are transaction-bound. The service uses serializable isolation, stable-order `FOR UPDATE` locks on selected order lines, bounded transaction retries and quantity checks.
- Returnable quantities use only `ShipmentItem` quantities attached to shipments marked `DELIVERED`, not the full ordered quantity.
- Partially delivered orders are supported: confirmed delivered lines can be returned while other items remain in transit. Verified-purchase review eligibility now also checks delivery of the exact order line, not full-order delivery.
- Customer-facing request history filters `ReturnEvent` by `customerVisible=true`; internal actor/metadata are not included in the response.
- A pure return status transition policy requires evidence for decisions, carrier label/tracking, provider-confirmed refunds and closure disposition. It is a tested policy helper only; no admin mutation endpoint invokes it yet.

### Delivery and stock correctness

- Added `ShipmentItem` data model for each shipped order line and quantity.
- PostgreSQL trigger serializes allocation against the `OrderItem` row and prevents aggregate shipment quantities from exceeding the purchased quantity.
- Pure shipment-allocation preflight validates UUID line IDs, positive integer quantities, no duplicate line IDs and no over-allocation.
- SKU return analytics use confirmed delivered shipment-line quantities as the denominator.

### Product accuracy and return prevention

- Verified-purchase review eligibility now checks the exact delivered shipment line; it no longer requires the whole order to reach `DELIVERED` when only one parcel/line has arrived.
- Product fit profile, stretch level, GSM, fit note, measuring method, tolerance, verification timestamp and revision fields.
- Variant-level garment measurements allowlisted to a bounded set of centimetre dimensions.
- Public fit details and measurements are withheld until a verification timestamp exists.
- Added public `/returns`, `/fit-guide`, `/care` pages and improved delivery/service transparency.
- Added `PRODUCT-DATA-QA-CHECKLIST.md` and expanded operational return-reduction guidance: SKU/variant defect taxonomy, measurement QA, true-to-product images, picking/packing checks and weekly corrective-action loop.

### Setup and database

- `SETUP-KIT/START-HERE.md` and `database/01-DATABASE-START-HERE.md` provide one onboarding path and a decision tree for new empty local DBs versus existing/managed DBs.
- Bash and PowerShell bootstrap helpers create local secrets only when `.env` does not exist; existing secrets are preserved.
- Added read-only `00-postgres-preflight.sql` for database identity, version, core-table and permission inspection.
- Fresh local baseline script validates loopback host and empty public schema, creates canonical SQL from Prisma schema, appends reviewed DB invariants/analytics/trigger and archives historical fragments.
- Existing Phase 03 migration order is explicit: shipment-line delivery before return/fit analytics.
- Fixed migration/report divergence so incremental migration and fresh baseline use the same shipment-line-based analytics denominator.
- Bootstrap no longer masks a failed frozen-lockfile install as a successful standard install.

### Design system and service UX

- Local system font stacks (no remote font or tracking request), reusable inline SVG line icons, responsive service layout, hover/entrance transitions and editorial type hierarchy.
- Visible focus treatment and `prefers-reduced-motion` support.
- Error, global error, not-found and loading boundaries already in place.

## Verification performed in this environment

| Check | Result |
|---|---:|
| Return + fit policy tests | 16 passed, 0 failed |
| Shared domain tests | 27 passed, 0 failed |
| Storefront unit/contract tests | 27 passed, 0 failed |
| **Total focused unit/contract tests** | **70 passed, 0 failed** |
| TypeScript/TSX syntax transpilation | 148 source files passed |
| Bash bootstrap/baseline syntax (`bash -n`) | Passed |
| CSS structural balance scan | 12 CSS files passed |

These tests cover pure policies and API payload contracts, not a deployed website or database.

## Not verified / blocked

- Runtime is Node.js 22.16.0; repository requires Node.js >=24.15.0. `pnpm`, Docker and `psql` are not installed in this environment.
- Full Next.js/NestJS workspace typecheck, lint and production build not run.
- Prisma schema validation and Prisma Client generation not run.
- SQL migration/baseline has not been executed against PostgreSQL; no DB concurrency integration or rollback/restore test run.
- Browser, mobile, accessibility automation, performance and visual regression tests not run.
- PowerShell setup helper was not executed on Windows in this environment.
- Admin login/MFA challenge, return admin transition endpoints, warehouse inspection/disposition, carrier label/tracking, provider-correlated refunds and email/SMS are not active.
- No payment or shipping credentials/provider accounts were supplied; no sandbox/live transactions were made.
- No product fit values were invented or seeded. Fit information remains hidden until measured and verified data is entered.
- No jurisdiction-specific return period/legal outcome is hard-coded; legal approval remains outstanding.

## Release decision

**Not production-ready.** The source has materially stronger customer-facing return detail and product information, and the database now models delivered quantities by shipment line. However, setup scripts must be executed in the declared Node/pnpm/PostgreSQL environment, the migrations must be reviewed/applied, full application/browser tests must pass, and admin/carrier/warehouse/refund integrations must be completed before live customer orders.

A literal zero-return rate is neither realistic nor guaranteed. The valid target is a measurable reduction of avoidable returns through product-data accuracy, fit testing, quality control, picking/packing correctness and closed-loop root-cause correction without obstructing statutory consumer rights.

## Phase 18 addendum — customer shipment tracking hardening

- Added package-level order tracking in the authenticated customer account. Each shipment shows the items/quantities assigned to the package and a bounded event timeline.
- Customer event labels are mapped from a finite set of codes. Provider-supplied free-text descriptions are not exposed; unknown event codes become a generic message.
- External tracking URLs are hidden by default and require HTTPS plus an exact/subdomain hostname allowlist via `CARRIER_TRACKING_ALLOWED_HOSTS`.
- Carrier display names and tracking numbers are normalized and bounded.
- Customer and administrator session guards mark personalized responses `private, no-store`, preserve pre-existing `Vary` dimensions and add `Cookie`.
- Added policy tests for tracking URL host spoofing, URL credentials, non-HTTPS URLs, malformed tracking numbers, unknown event codes, future timestamps and sensitive response headers.

Verification specific to this addendum: the shipment tracking policy and private response utility each compile independently with the available TypeScript compiler; the five tracking policy tests and two private-response tests pass when run from the emitted test build. The storefront/API source syntax scan covers 149 TypeScript/TSX files. Full framework typecheck/build and browser/database integration remain blocked by the environment's Node/pnpm/dependency constraints.
