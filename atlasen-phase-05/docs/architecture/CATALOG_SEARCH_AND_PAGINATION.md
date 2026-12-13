# Catalog search and pagination

The public product listing uses the database as the source of truth. Only active, published products with at least one active variant and an effective price in the enabled market/currency are included.

## API contract

`GET /api/v1/products`

Supported query parameters:

- `market`: currently `TR` only.
- `currency`: currently `TRY` only.
- `q`: up to 100 characters; NFC-normalized, trimmed and whitespace-collapsed. Control characters are rejected before normalization.
- `category`: category slug, lowercased and validated against a bounded slug grammar.
- `size`, `color`: bounded normalized string filters on the same active variant.
- `material`: bounded case-insensitive text search in `Product.materialSummary`.
- `minPrice`, `maxPrice`: decimal TRY major-unit values converted to integer minor units without floating-point arithmetic.
- `page`: 1–10,000; defaults to 1.
- `pageSize`: 1–48; defaults to 24.
- `sort`: `newest`, `name-asc` or `name-desc`.

Response contains `items`, `pagination` and normalized `filters`. Ordering includes a stable ID tie-breaker so adjacent pages do not shift merely because two products share the same name or publication timestamp.

## Query behavior

Search currently checks product name, short description and active-variant SKU using case-insensitive substring matching. Category filtering uses the product-category relation. Search and category filters combine with the active-price and publication requirements. Size, color and price constraints must be satisfied by the same active variant, and only matching variants are returned for each card. Material filtering is a summary-text fragment rather than a normalized material taxonomy.

The SQL search performance script `scripts/database/POSTGRESQL_CATALOG_SEARCH_INDEXES.sql` adds PostgreSQL `pg_trgm` GIN indexes. It is not applied automatically; validate extension permissions and query plans in staging before adding it to a production migration. Use `EXPLAIN (ANALYZE, BUFFERS)` with realistic catalogue cardinality.

## Deliberate limitations

- This is a bounded SQL search for the initial catalogue, not a dedicated search engine.
- Dynamic facet counts, stock filters, typo tolerance, synonyms, merchandising rules and ranking analytics are not yet implemented. A static first filter set for size, color, material and TRY price range is implemented.
- The category filter accepts a slug and the initial storefront uses a bounded text field; a CMS-backed category selector is a later task.
- Offset pagination is bounded but deep pages become progressively more expensive. Replace with cursor/keyset pagination before a large catalogue or high search QPS requires it.
- Product search is not a substitute for inventory availability at checkout; stock is revalidated in the cart and must be revalidated transactionally at order creation.
