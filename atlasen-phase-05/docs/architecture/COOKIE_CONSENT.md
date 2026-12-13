# Cookie Consent and Preference Records

## Preference model

Essential cookies are always enabled because they support security, sessions and the requested shopping-cart functionality. Optional categories are `ANALYTICS`, `PERSONALIZATION` and `MARKETING`, each with an independent boolean choice. The storefront defaults all optional categories to off and offers explicit actions for accept-all, essential-only and save-selection.

## Identity and storage

- A random UUIDv4 visitor subject is stored in a host-only `HttpOnly`, `SameSite=Lax` cookie with a 180-day maximum age; production also uses `Secure`.
- The visitor subject is pseudonymous and does not contain account identity, email, IP address or device fingerprint.
- Consent history is append-only in `ConsentRecord`; the latest action per purpose defines current state.
- Initial choices are stored as `GRANTED` or `DENIED`. A later removal of a previously granted purpose is stored as `WITHDRAWN`.
- Re-saving unchanged choices does not create redundant records.
- Consent state endpoints use `Cache-Control: no-store`; mutation requests require a configured trusted Origin.
- No IP address or IP hash is collected by this module.

## Deployment constraints

For browser credential cookies with `SameSite=Lax`, storefront and API should be deployed on the same schemeful site (for example, separate subdomains under one registrable domain). A cross-site API deployment requires a separately reviewed cookie/CORS/CSRF design; do not simply widen cookie policy or CORS to `*`.

The storefront must not load optional analytics, personalization or marketing scripts before a corresponding `GRANTED` decision. No third-party tracking scripts are currently wired. The cookie UI only records preferences; it does not itself activate a vendor integration.

## Legal release gate

`CONSENT_POLICY_VERSION` is currently an explicit draft marker (`draft-2026-12-12-v1`). The enum change adding `DENIED` and the new Consent module require a reviewed Prisma migration. The version must be replaced only after the actual cookie inventory, vendor list, legal notices, purposes, retention and withdrawal UX have been reviewed by qualified counsel. This implementation is not a claim of KVKK/GDPR compliance.

## Verification status

Pure policy and cookie helper tests cover strict boolean payloads, default-deny state, latest-action selection, first-time refusal, no-op updates, UUID parsing, duplicate cookie rejection, HttpOnly/SameSite/Secure attributes and no-store headers. The database transaction, actual browser cookie flow and production CORS deployment have not been run against PostgreSQL or a browser test environment.
