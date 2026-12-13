# ATLASEN — Phase 19 status

**Date:** 12 December 2026  
**Scope:** Return-eligible order pagination, server-authoritative remaining quantities, shipment evidence bounds, customer-safe tracking, reverse-proxy trust, public readiness privacy, admin-only inventory diagnostics, request throttling and new brand/support pages.

## Delivered

- Added `GET /api/v1/customers/me/return-eligible-orders` so the return center is no longer limited to the latest 50 general order-history records.
- The endpoint returns 20 owned orders per page and an opaque-to-the-UI UUID cursor. A supplied cursor is first checked against the authenticated customer before it is used for pagination.
- The account return screen can load older delivered orders without changing the existing general order-history response contract.
- Remaining return selection quantity is calculated on the server using all non-rejected return items for each order line, rather than summing only the latest 50 customer-visible return requests.
- Delivered quantity is calculated from `DELIVERED` shipment lines only and capped at the ordered quantity. Invalid shipment evidence fails closed to zero.
- The customer UI validates the new server contract and cannot request a quantity above the server-provided remaining amount. The return creation transaction still performs the authoritative concurrency check.
- Unknown carrier event codes are no longer returned verbatim. The API returns the generic public code `UPDATE` and a safe label; the database query also limits the timeline to known customer-facing tracking event codes.
- Shipment detail now fetches the most recent 50 known events, then displays them in chronological order. Invalid timestamps fall back to a valid ingestion time/current safe fallback.
- Added bounded `TRUST_PROXY_HOPS` parsing and explicit Express proxy-chain configuration. The safe default is `0`; malformed, boolean, unbounded or greater-than-five values stop API startup.
- Added security deployment guidance for reverse-proxy trust and the existing process-local throttler limitation.

## Verification performed

| Check | Result |
|---|---:|
| Isolated tracking, private-response, return-selection, return policy, proxy trust, payment-readiness and admin MFA/RBAC policy tests | **41/41 passed** |
| TypeScript/TSX syntax transpile scan | **156 files passed** |
| Customer service Vitest tests | 4 tests authored for cursor ownership, paging and quantities; not executed because workspace dependencies/toolchain are unavailable |
| Full NestJS/Next.js semantic typecheck and build | Not run; toolchain/dependencies unavailable |
| Prisma schema/client and PostgreSQL integration | Not run; database tooling unavailable |
| Browser end-to-end and real carrier tests | Not run; application runtime and carrier sandbox unavailable |

The isolated policy script compiles seven pure policy modules (tracking, return selection, return validation, private-response headers, proxy trust, payment readiness and admin RBAC) with the installed global TypeScript compiler and runs their Node test files. It does not compile the NestJS service/controller or framework application.

## Residual risks and disabled operations

- Return request creation still rechecks all quantities transactionally. The new endpoint is a display/selection read model, not an approval or refund engine.
- The return request history endpoint still displays its existing recent-history page size; the older-order pagination is specifically for selecting delivered orders to request a return.
- Admin MFA enrollment/login, return decisions, warehouse inspection, label generation, actual refunds and customer email/SMS remain disabled or incomplete.
- The current Nest throttler is process-local. Production multi-replica deployment still requires shared Redis-compatible storage or equivalent gateway/WAF enforcement and identity-aware limits.
- `TRUST_PROXY_HOPS` must be set to the exact controlled proxy chain; do not enable forwarded IP trust before network ingress is restricted and verified.
- No carrier hosts are preconfigured. External tracking URLs remain hidden until operator-approved HTTPS hosts are supplied.
- No full application build, database migration, runtime/browser test, external penetration test or dependency audit was executed.

## Release status

**Not production-ready.** Complete the required Node/pnpm installation, semantic typecheck/build, Prisma and PostgreSQL test matrix, shared rate-limit deployment, admin MFA and full operational integrations before public launch.


### Additional security hardening in this continuation

- Removed public inventory record-count disclosure. Inventory storage health is now available only at `GET /admin/inventory/health`, protected by administrator MFA/RBAC and the explicit `inventory.health.read` permission; the response contains no stock quantities.
- Reduced public `GET /payments/readiness` to two non-sensitive booleans. Provider selection, merchant configuration, environment and credential-presence details remain internal to checkout readiness.
- Added a five-requests-per-minute endpoint-specific limit to customer return creation, in addition to the global process-local throttle.
- Full NestJS/Prisma tests for these controllers remain pending because the environment does not have the workspace's required Node.js/pnpm installation.

- Added `/about` and `/contact` with the existing editorial service-page design language. The pages deliberately avoid fabricated phone/email, production, certification or supply-chain claims and route customers to existing account support/FAQ workflows.
- Added both pages to the sitemap allowlist and the homepage footer/navigation.
- Added endpoint-specific throttling to guest checkout quotation (30/minute) and customer return creation (5/minute), layered over the global 120/minute process-local baseline.
- Added `SETUP-KIT/VERIFICATION-CHECKLIST.md` with local bootstrap, verification and production release gates.

- Final inventory scan: **305 files**, **219 source/config files**, **14 storefront route pages**; zero heuristic pattern matches. This is a static heuristic scan, not proof of security.
- All **17 JSON files** parsed successfully; both setup shell scripts, focused verification scripts and the project audit script passed their respective syntax checks.
