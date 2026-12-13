# ATLASEN verification checklist

Use this checklist after installing the exact workspace toolchain and before every production release.

## Local prerequisites

- Node.js `>=24.15.0` (`.nvmrc` identifies the repository baseline).
- pnpm `>=10.0.0` (workspace package manager is pinned to pnpm 10.24.0).
- PostgreSQL matching the Prisma schema and migration baseline.
- Redis-compatible shared rate-limit storage (or an equivalent gateway/WAF limit) before running more than one API replica.
- Isolated sandbox merchant accounts for payment and carrier provider testing.

## Safe first boot

1. Copy `.env.example` to `.env` and fill only local development values.
2. Keep `PAYMENT_PROVIDER=disabled`, `PAYMENT_LIVE_APPROVED=false`, and the carrier tracking host allowlist empty until sandbox verification is complete.
3. Run `pnpm install --frozen-lockfile` from the repository root.
4. Run `pnpm setup:local` only against an empty local development database. Never point this destructive baseline helper at shared, staging or production data.
5. Run `pnpm db:generate` and `pnpm db:validate`.
6. Run `pnpm verify:policy-only`, `pnpm verify:syntax`, `pnpm audit:inventory`, and then `pnpm test`, `pnpm typecheck`, `pnpm lint`, and `pnpm build`.
7. Start the API and storefront and complete the browser test plan in `docs/QA/` (where present); test account ownership, session expiry, cart isolation, return quantities, and checkout failure paths.

## Before production

- Review and apply migrations through a controlled release pipeline with a verified backup and tested restore procedure.
- Configure exact `CORS_ALLOWED_ORIGINS`, `STOREFRONT_URL`, `API_PUBLIC_URL`, cookies, TLS, security headers and `TRUST_PROXY_HOPS` for the real network topology.
- Restrict direct API ingress so clients cannot bypass the trusted reverse proxy.
- Configure shared distributed throttling; the in-process Nest throttler does not share counters across replicas.
- Complete admin MFA enrollment, recovery and break-glass procedures; assign only least-privilege permissions.
- Complete the provider's merchant sandbox certification, callback signature tests, idempotency/reconciliation checks and formal live approval.
- Complete shipping carrier sandbox, signed webhook verification, event de-duplication, label cancellation and returns flows.
- Configure and test mail/SMS delivery, template escaping, suppression and retry/dead-letter handling before enabling notifications.
- Review jurisdiction-specific consumer, privacy, cookie, distance-sales and tax content with qualified counsel; do not publish unapproved legal placeholders.
- Run full semantic typecheck/build, database integration, E2E browser, accessibility, performance, dependency, secret and authorized penetration tests.
- Confirm monitoring, alerting, audit retention, backup recovery, incident response and rollback ownership.

## Evidence recording

For each release, record tool versions, commit/archive checksum, migration checksum, test commands, pass/fail totals, environment name, provider sandbox reference and approver. Never record secrets or full payment data in the report.

A passing isolated policy test or source syntax scan is not a production-readiness certificate. A release remains blocked until all required environment-specific gates pass.
