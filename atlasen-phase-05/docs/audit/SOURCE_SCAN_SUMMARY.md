# ATLASEN project inventory and static review

Generated: 2026-12-12T03:02:16.319Z

## Scope and inventory

- Files inventoried: **305**
- Total text-file bytes: **1,014,485**
- Source/config files: **219**
- Test/spec files: **31**
- Markdown documents: **60**
- Storefront route page files: **14**
- API module directories detected: **15**

### File extensions

| Extension | Count |
|---|---:|
| `.cjs` | 31 |
| `.css` | 12 |
| `.csv` | 1 |
| `.cts` | 1 |
| `.example` | 1 |
| `.json` | 17 |
| `.md` | 60 |
| `.prisma` | 1 |
| `.ps1` | 1 |
| `.sh` | 4 |
| `.sql` | 15 |
| `.ts` | 119 |
| `.tsx` | 37 |
| `.yaml` | 1 |
| `.yml` | 1 |
| `[no extension]` | 3 |

## Static review signals

This scan is a repository inventory and heuristic source review. Findings require human review; absence of a finding does not prove safety. It does not replace semantic typechecking, dependency analysis, runtime tests, database tests or a penetration test.

- CRITICAL: **0**
- HIGH: **0**
- REVIEW: **0**
- INFO: **0**

### Findings

No heuristic findings were detected by the configured patterns.

## Storefront route files

- `apps/storefront/app/about/page.tsx`
- `apps/storefront/app/account/page.tsx`
- `apps/storefront/app/care/page.tsx`
- `apps/storefront/app/cart/page.tsx`
- `apps/storefront/app/checkout/page.tsx`
- `apps/storefront/app/contact/page.tsx`
- `apps/storefront/app/fit-guide/page.tsx`
- `apps/storefront/app/help/page.tsx`
- `apps/storefront/app/page.tsx`
- `apps/storefront/app/privacy/page.tsx`
- `apps/storefront/app/products/[slug]/page.tsx`
- `apps/storefront/app/products/page.tsx`
- `apps/storefront/app/returns/page.tsx`
- `apps/storefront/app/shipping/page.tsx`

## Reproducibility

The complete file list with SHA-256 checksums is in `FILE_INVENTORY.csv`. Rerun with `node scripts/audit-project.cjs` after every material change.
