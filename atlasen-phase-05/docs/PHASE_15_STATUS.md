# ATLASEN — Phase 15 status

**Date:** 12 December 2026  
**Scope:** Multi-warehouse stock allocation, transaction-bound reservation ledger, release/commit primitives, and checkout idempotency fields.

## Delivered in source

- Added a pure multi-warehouse allocation policy with deterministic priority/code/ID ordering.
- Restricts allocation to warehouses in the destination country.
- Uses `onHand - reserved - quarantined` availability.
- Rejects malformed and internally inconsistent balances.
- Allocation is all-or-nothing; no partial allocation is returned if aggregate stock is insufficient.
- Added `InventoryService.reserveAcrossWarehousesInTransaction`, which locks eligible balance rows using `FOR UPDATE`, reserves allocations, and writes idempotent `RESERVATION` movements inside the caller's transaction.
- Added transaction-bound release primitive that releases outstanding quantities for the exact order/variant reference.
- Added transaction-bound commit primitive that consumes the exact reserved amount from both `onHand` and `reserved` after verified payment.
- Added unique checkout idempotency key and request fingerprint fields to `Order` plus an additive SQL migration and pair-integrity constraint.
- Added a fail-closed admin session guard: active verified admin profile, enrolled MFA, and a session-level MFA proof no older than 12 hours. Invalid admin sessions are revoked.
- Added explicit route permission metadata and all-of RBAC checks; routes without a valid required permission fail closed.
- Added five-minute step-up MFA requirements for refunds, payouts, role changes, secret rotation and MFA resets.
- Added a protected `GET /api/v1/admin/security/session` endpoint; the current application has no admin login/MFA challenge, so this route is intentionally inaccessible until that flow is completed.
- Documented required transaction ownership and current integration boundaries.

## Focused verification

| Suite | Passed | Failed |
|---|---:|---:|
| Shared domain rules (including multi-warehouse allocator) | 27 | 0 |
| Storefront checkout quote contract | 10 | 0 |
| API policies/helpers (including PayTR and admin MFA/RBAC) | 75 | 0 |
| **Total focused tests run in current phase** | **112** | **0** |

InventoryService, admin session/permission guards, admin controller/module, AppModule, domain allocation, checkout and PayTR notification TypeScript files passed `transpileModule` syntax checks. API policy modules were additionally compiled in strict isolated mode with TypeScript 5.8.3 and temporary Node/Express ambient types. This is not a full type-check against installed NestJS, Prisma or framework declarations.

## Not complete / release blockers

- These inventory transaction methods are primitives; no order-placement endpoint invokes them yet.
- Admin MFA/RBAC guards are present but no admin login, TOTP/WebAuthn enrollment, recovery or step-up challenge endpoint exists; no current session can satisfy the admin guard.
- PayTR notification service currently retains its own order inventory commit/release logic; shared-ledger consolidation needs a compatibility migration for pre-existing movement idempotency keys.
- No customer address snapshot/order payment creation orchestration is active.
- No provider sandbox was run; no PayTR live or test merchant account was connected.
- The canonical baseline migration is still missing; additive SQL fragments must not be applied to a fresh database.
- Prisma schema validation/client generation and full Nest/Next workspace build were not available because this runtime is Node.js 22.16.0, dependencies could not be fetched, and PostgreSQL/Docker are absent.
- No PostgreSQL concurrency, worker, browser E2E, load, penetration, carrier, or production tests ran.
- Checkout remains closed. Shipping provider, tax approvals, payment creation and fulfilment readiness are still not complete.

## Next engineering sequence

1. Establish the canonical baseline schema migration and validate/generate Prisma Client.
2. Add address snapshots and transactional order creation using the new idempotency fields and inventory transaction primitives.
3. Consolidate PayTR settlement/release logic on the shared ledger with backward compatibility.
4. Implement payment initialization after order+reservation commit and a recovery/reconciliation workflow.
5. Add reservation expiry worker with transactional release and race-safe order-state transitions.
6. Implement carrier integration and tracking before allowing checkout.
7. Complete admin password + TOTP/WebAuthn login, enrollment, recovery, session rotation and audited role/rule management; current RBAC guard is deny-by-default foundation only.
8. Run PostgreSQL concurrency, provider sandbox, E2E, security and production acceptance tests.
