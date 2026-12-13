# Wishlist threat model

Scope: customer-facing wishlist read/add/remove operations. This document is a flow-specific supplement to the platform threat model, not a penetration-test report.

| Threat | Abuse path | Implemented control | Residual verification |
|---|---|---|---|
| IDOR / cross-customer read | Guess another customer's list or pass a customer ID | Customer identity comes only from the authenticated session; no customer ID is accepted by routes | Execute cross-account integration tests against PostgreSQL |
| CSRF | Trigger a wishlist mutation from another origin | Mutation routes use the server-side allowed-Origin guard; customer session uses HttpOnly cookie | Verify reverse-proxy host and Origin behavior in deployed domains |
| Session theft | Read a session token through page JavaScript | Session cookie is HttpOnly, Secure in production and SameSite=Lax | Validate actual HTTPS cookie behavior and session revocation at runtime |
| Variant enumeration | Add arbitrary IDs or inactive products | UUID parsing and active/published product + variant predicates | Add API abuse and response consistency tests |
| Resource exhaustion | Add unlimited variants or request huge lists | 100-item application cap, 100-row query cap, bounded payload parsing | Verify concurrency behavior and database query plans |
| Duplicate writes / races | Concurrently create a first default list or add same item | Serializable transaction, bounded retry, compound unique item key and post-schema partial unique default-list index | Apply SQL on disposable PostgreSQL and run concurrent race tests |
| Stale/unavailable price | Treat a missing price as a free item | Price is nullable; UI labels missing price and disables purchase; server cart independently verifies price | Verify with market price changes and cache disabled |
| Inventory lock abuse | Reserve stock by adding to wishlist | Wishlist does not change inventory or reservation movements | Assert inventory balances unchanged in database integration tests |
| Sensitive data leakage | Expose internal object-storage keys or IP/device details | Wishlist response excludes storage keys, IPs and unrelated customer identifiers | Review serialized response in a running API and log pipeline |

## Release conditions

Do not enable public account registration or depend on wishlists for inventory promises until authentication lifecycle, migration deployment, database ownership tests, privacy retention/export/deletion and rate limiting have been verified. The current application uses process-local throttling; multi-instance deployments require shared distributed throttling before internet-facing production use.
