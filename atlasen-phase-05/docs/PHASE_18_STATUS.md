# ATLASEN — Phase 18 status

**Date:** 12 December 2026  
**Scope:** Customer order tracking read model, safe carrier-link projection and private caching controls.

## Delivered

- Customer order detail now presents shipments as separate packages, including the product lines and quantities in each package.
- Shipment event timelines use the most recent 50 allowlisted events per package and are displayed chronologically.
- Known event codes are mapped to Turkish customer-safe labels. Arbitrary carrier descriptions and unknown/internal event codes are not returned verbatim; only allowlisted customer-facing codes are queried.
- Tracking number and carrier display name normalization is bounded.
- Tracking URLs require HTTPS and an operator-managed exact/subdomain host allowlist. Empty allowlist hides links.
- Customer and admin session guards apply `private, no-store`, `Pragma: no-cache`, `Expires: 0` and append `Cookie` to `Vary`.
- Account order history loads tracking detail on demand and validates API response shape before rendering.
- Added architecture, threat-model and carrier setup documents.

## Tests performed

| Check | Result |
|---|---:|
| Shipment tracking policy tests | 6 passed after Phase 19 hardening |
| Private response header tests | 2 passed |
| TypeScript/TSX transpile syntax scan | 156 files passed in the final Phase 19 scan |

The policy helpers were compiled independently using the available global TypeScript compiler. The earlier 94/94 API policy-test execution was recorded before this phase, but its full local compile command emitted missing dependency/type declaration errors (`express`, `@types/node`); that result is not a clean full TypeScript build. Current isolated Phase 19 checks are summarized separately in `PHASE_19_STATUS.md`.

## Not completed / not verified

- Node runtime available: 22.16.0; project requires >=24.15.0.
- pnpm 10, workspace dependency installation, Docker and PostgreSQL tools are unavailable in the current execution environment.
- Full semantic TypeScript typecheck, NestJS/Next.js build, Prisma validation, live database query and browser E2E have not been run.
- No carrier hostnames were guessed or added. `CARRIER_TRACKING_ALLOWED_HOSTS` remains empty by default.
- No carrier labels, API requests, webhooks or real delivery status changes are performed by this read model.
- Admin login/MFA enrollment, return state transitions, warehouse inspection, payment refunds, mail/SMS integrations and production deployment remain outstanding.

## Release status

**Not production-ready.** Run the full workspace checks with Node >=24.15 and pnpm >=10, apply/review migrations, execute PostgreSQL ownership and event tests, and run browser/mobile/accessibility tests before enabling customer-facing carrier links in production.

See also [`PHASE_19_STATUS.md`](./PHASE_19_STATUS.md) for return-eligibility pagination, delivered-quantity bounds, public carrier event allowlisting and trusted-proxy configuration.
