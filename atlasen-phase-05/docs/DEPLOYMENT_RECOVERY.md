# Vercel build recovery — ATLASEN Phase 05

## Incident

Vercel's default build image selected pnpm 6.35.1, while the monorepo declares pnpm 10.24.0 and requires pnpm >=10. The resulting `ERR_PNPM_UNSUPPORTED_ENGINE` stopped the storefront/admin install step before the workspace build.

## Fix applied

- Pin Corepack's pnpm version in both frontend service install commands.
- Set the project-level install command to enable Corepack, prepare pnpm 10.24.0, then install the workspace.
- Keep the API container's Dockerfile independently pinned to pnpm 10.24.0.

## Verification gates

1. The next Git-triggered deployment must show pnpm 10.24.0 during install.
2. Confirm all three service builds complete: storefront, admin and API.
3. Confirm the deployment reaches READY.
4. Smoke-test `/`, `/products`, `/about`, `/api/v1/health/live`, and `/api/v1/health/ready`.
5. If API exits at startup, inspect its redacted boot diagnostics. Do not disable the database-required guard to make the process appear healthy.

## Current runtime limitation

The previously successful image build did not prove API runtime health. API requests returned 500 because the API container exited with code 1. Runtime error details are not currently exposed beyond the container exit record. The next healthy deployment must verify that production `DATABASE_URL` is available to the API service and that the database readiness probe passes.

## Safety

Do not print or commit secrets. Environment variables remain in Vercel's encrypted store. The repository's `.env.example` contains names and placeholders only.
