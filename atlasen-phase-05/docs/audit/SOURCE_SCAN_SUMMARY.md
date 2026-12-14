# ATLASEN project inventory and static review

Generated: 2026-12-14T04:06:47.512Z

## Scope and inventory

- Files inventoried: **333**
- Total text-file bytes: **1,433,827**
- Source/config files: **241**
- Test/spec files: **34**
- Markdown documents: **62**
- Storefront route page files: **17**
- API module directories detected: **16**

### File extensions

| Extension | Count |
|---|---:|
| `.cjs` | 35 |
| `.css` | 13 |
| `.csv` | 1 |
| `.cts` | 1 |
| `.example` | 1 |
| `.json` | 18 |
| `.md` | 62 |
| `.prisma` | 1 |
| `.ps1` | 1 |
| `.sh` | 4 |
| `.sql` | 18 |
| `.toml` | 1 |
| `.ts` | 128 |
| `.tsx` | 42 |
| `.yaml` | 2 |
| `.yml` | 1 |
| `[no extension]` | 4 |

## Static review signals

This scan is a repository inventory and heuristic source review. Findings require human review; absence of a finding does not prove safety. It does not replace semantic typechecking, dependency analysis, runtime tests, database tests or a penetration test.

- CRITICAL: **0**
- HIGH: **0**
- REVIEW: **1**
- INFO: **0**

### Findings

| Severity | Rule | File | Line |
|---|---|---|---:|
| REVIEW | `DANGEROUSLY_SET_INNER_HTML` | `apps/storefront/app/products/[slug]/page.tsx` | 56 |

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
