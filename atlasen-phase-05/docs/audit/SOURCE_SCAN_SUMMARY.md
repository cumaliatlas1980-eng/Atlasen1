# ATLASEN project inventory and static review

Generated: 2026-12-14T02:07:27.598Z

## Scope and inventory

- Files inventoried: **327**
- Total text-file bytes: **1,394,479**
- Source/config files: **235**
- Test/spec files: **32**
- Markdown documents: **62**
- Storefront route page files: **17**
- API module directories detected: **16**

### File extensions

| Extension | Count |
|---|---:|
| `.cjs` | 33 |
| `.css` | 13 |
| `.csv` | 1 |
| `.cts` | 1 |
| `.example` | 1 |
| `.json` | 18 |
| `.md` | 62 |
| `.prisma` | 1 |
| `.ps1` | 1 |
| `.sh` | 4 |
| `.sql` | 17 |
| `.toml` | 1 |
| `.ts` | 125 |
| `.tsx` | 42 |
| `.yaml` | 2 |
| `.yml` | 1 |
| `[no extension]` | 4 |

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
- `apps/storefront/app/designers/apply/page.tsx`
- `apps/storefront/app/designers/dashboard/page.tsx`
- `apps/storefront/app/designers/page.tsx`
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
