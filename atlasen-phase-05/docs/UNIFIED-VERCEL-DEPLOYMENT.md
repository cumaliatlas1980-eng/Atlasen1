# ATLASEN unified Vercel deployment

## Canonical project
- Vercel project: `atlasen1-atlasen-phase-05`
- Repository: `cumaliatlas1980-eng/Atlasen1`
- Root directory: `atlasen-phase-05`
- Framework: Vercel Services

## Preview and production
- Preview deployments are enabled for the unified project.
- The `feature/atlasen-ultimate-foundation` branch is used for isolated validation; production domains remain on the legacy Studio project until the preview passes.

## Service topology
- `storefront`: Next.js customer-facing fashion store.
- `api`: NestJS commerce API, deployed from `apps/api/Dockerfile`.
- `admin`: Next.js administration interface.
- `/api/*` is routed to the API service; remaining customer routes are routed to the storefront.
- The storefront receives its private API service URL through the `API_INTERNAL_URL` service binding.

## Browser consent and session policy
- Production browser requests use the same-origin `/api/v1/*` route.
- Empty `PUBLIC_API_URL` in production intentionally means same-origin routing; it is not an unconfigured state.
- The cookie-consent UI must distinguish `null` (not configured) from an empty string (same-origin).
- Same-origin mutations are validated against the effective request origin after the configured trusted proxy hop count. No wildcard CORS policy is used.

## Media policy
- Storefront CSP permits the explicitly configured Creative Claw CDN and public Vercel Blob host family.
- Design concepts are labeled as concepts and are not represented as saleable stock.
- Product media must be uploaded to an approved public media origin and have descriptive alt text.

## Cutover policy
- Keep the legacy `atlasen-studio` and `atlasen1` projects available until the unified preview passes build, API, cookie-consent, image, cart, checkout, and mobile smoke tests.
- Do not move production domains or retire legacy deployments before those checks pass.
- Secrets remain in Vercel environment variables and must never be committed to this repository.
