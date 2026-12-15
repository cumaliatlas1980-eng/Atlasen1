# ATLASEN — Repository Consolidation Register

**Updated:** 15 December 2026
**Purpose:** Preserve every discovered project, identify the strongest implementation, and consolidate without deleting source history.

## Canonical architecture decision

The staged monorepo in cumaliatlas1980-eng/Atlasen1 under atlasen-phase-05/ is the strongest current platform foundation and is the canonical integration target for the full fashion-house platform. It already separates:
- apps/storefront: Next.js customer storefront.
- apps/admin: Next.js operations console shell.
- apps/api: NestJS API and domain modules.
- apps/worker: transactional-outbox worker.
- packages/database: Prisma/PostgreSQL.
- packages/domain: reusable commerce and pricing rules.
- packages/design-system: shared ATLASEN tokens and base styles.
- docs, SETUP-KIT, migrations, tests and security/legal architecture.

This is a source-of-truth decision for consolidation work, not a claim that every service is deployed or production-ready.

## Discovered GitHub repositories

| Repository | Observed content | Decision |
|---|---|---|
| cumaliatlas1980-eng/Atlasen1 | Phase 05 monorepo; 305-file inventory, 219 source/config files, 31 tests/specs, 60 Markdown documents, 15 API module directories | Canonical platform source. Preserve all files and history. |
| cumaliatlas1980-eng/Deneme-site | Next.js 16 storefront, premium ATLASEN visual direction, Collection 001, wishlist, fit guide, integration readiness page, Neon catalog migrations | Reuse brand visuals, product content, UX and useful modules. Do not treat its UI integration registry as proof that external services are connected. |
| cumaliatlas1980-eng/Atlasen | README and atlasen-github-upload.zip archive | Archive source. Not extracted or executed; content inventory and licence/security review still required. |
| cumaliatlas1980-eng/Deneme | atlasen-phase-05.zip archive | Preserve as a historical source snapshot; compare against canonical Phase 05 by checksums before importing any differences. |
| cumaliatlas1980-eng/Heyareak | atlasen-phase-05 (1).zip archive | Preserve as a historical source snapshot; compare against canonical Phase 05 by checksums before importing any differences. |

## Brand and storefront integration already applied

The canonical monorepo storefront homepage now uses the existing ATLASEN Collection 001 campaign photograph in its hero instead of the previous abstract CSS-only artwork. The visual treatment includes:
- Responsive full-bleed campaign photography.
- Dark editorial shade for legible overlay metadata.
- ATLASEN / Collection 001 campaign labels.
- Subtle image scale transition on hover.
- Mobile-specific image height and crop.
- prefers-reduced-motion handling.

The image is an AI-generated campaign/design-concept visual. It does not represent a manufactured sample, verified fabric, stock, or product availability.

## Existing implementation worth preserving

The Phase 05 source inventory identifies substantial implementation that must not be rebuilt casually:
- Customer sessions, hashed opaque session tokens, secure cookies, origin checks and session revocation.
- Deny-by-default administrator MFA/RBAC session gates.
- Guest cart with bounded line/item quantities and server-side price/stock revalidation.
- Checkout quote only; order creation, payment capture and fulfilment remain disabled.
- Product catalogue search, filters and pagination.
- Customer-owned addresses, order reads, wishlist, support tickets, returns and verified-purchase reviews.
- Consent preferences with default-deny optional purposes.
- Membership read model and referral domain rules.
- Multi-warehouse allocation and inventory ledger primitives.
- PayTR iFrame adapter and notification signature helpers, without live charge orchestration.
- Transactional outbox and retry/dead-letter worker foundation.
- Security, privacy, legal, reference research and production-readiness documentation.

## Known deployment and verification constraints

- GitHub main was updated with the Collection 001 hero campaign treatment.
- Vercel created new deployments for that commit; the latest deployment was queued at the last check. Verify READY status and routes before treating the change as live.
- The previous isolated test report records 91 passed / 0 failed across policy/domain/contract suites, but explicitly states that this is not a full workspace build, PostgreSQL runtime test, browser E2E, penetration test, payment sandbox or production verification.
- The full workspace dependency installation, lockfile, Node 24/pnpm 10 toolchain, Prisma validation and full build still require reproducible CI execution.
- Daybreak Security Cloud scan access was denied in the connected workspace during this session; no new security scan result is claimed.
- Creative Claw generation was blocked by insufficient credits (4 available; 12 required for the selected model). Everygen generation was blocked because the account has no active plan. Existing campaign assets remain usable.
- Canva folder ATLASEN — Collection 001 was created and the Anatomical Heart hoodie concept image was uploaded successfully. An editable Collection 001 campaign design was also requested in Canva and its generation job was accepted.

## Safe consolidation rules

1. Do not delete, rename or overwrite source repositories or historical ZIPs.
2. Do not execute unknown archive contents. Inspect archives in a resource-limited, isolated environment after path, size, entry-count and compression-ratio checks.
3. Compare source snapshots using SHA-256 inventory before cherry-picking or copying files.
4. Resolve package and framework versions before merging; do not combine incompatible Next.js/NestJS/Prisma/Node versions blindly.
5. Keep the storefront as a single-brand fashion house, not a multi-vendor marketplace storefront.
6. Keep AI-generated concepts distinct from approved samples and sellable inventory.
7. Never activate checkout, payment, refunds, admin mutations, designer IP transfers or external messaging until their provider, legal, security and runtime gates pass.
8. Make each integration capability explicit: unavailable, credentials missing, configured, authenticated, verified, or production-enabled.

## Next consolidation gates

1. Verify the new Vercel build and preview routes.
2. Run a fresh full CI workspace install, lint, typecheck, test, Prisma validation and production build with the declared toolchain.
3. Obtain checksums and safely compare the three ZIP-based historical sources with the canonical 305-file inventory.
4. Reconcile the Neon schemas before choosing one authoritative database migration lineage; never blindly replay both sets of migrations.
5. Complete a route-by-route browser QA pass for desktop/mobile and accessibility.
6. Implement missing modules in dependency order: admin MFA login/enrollment, order/payment orchestration, carrier fulfilment, upload/media security, audit event persistence, backups/restore, CMS/campaign control, designer submission workflow and referral ledger.
7. Run a scoped Daybreak security scan when the repository is available to the connected security workspace.