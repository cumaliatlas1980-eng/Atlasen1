# ATLASEN project inventory and static review

Generated: 2026-12-15T09:03:47.747Z

## Scope and inventory

- Files inventoried: **354**
- Total text-file bytes: **1,562,741**
- Source/config files: **258**
- Test/spec files: **36**
- Markdown documents: **65**
- Storefront route page files: **21**
- API module directories detected: **16**

### File extensions

| Extension | Count |
|---|---:|
| `.cjs` | 37 |
| `.css` | 13 |
| `.csv` | 1 |
| `.cts` | 1 |
| `.example` | 1 |
| `.json` | 18 |
| `.md` | 65 |
| `.prisma` | 1 |
| `.ps1` | 1 |
| `.sh` | 4 |
| `.sql` | 19 |
| `.svg` | 1 |
| `.toml` | 1 |
| `.ts` | 134 |
| `.tsx` | 50 |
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
- `apps/storefront/app/account/forgot-password/page.tsx`
- `apps/storefront/app/account/page.tsx`
- `apps/storefront/app/account/reset-password/page.tsx`
- `apps/storefront/app/account/verify-email/page.tsx`
- `apps/storefront/app/care/page.tsx`
- `apps/storefront/app/cart/page.tsx`
- `apps/storefront/app/checkout/page.tsx`
- `apps/storefront/app/concepts/[slug]/page.tsx`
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
