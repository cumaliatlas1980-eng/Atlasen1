-- Optional performance indexes for the API's bounded substring search.
-- Run through a reviewed migration after confirming pg_trgm is permitted by the managed DB provider.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "Product_active_name_trgm_idx"
  ON "Product" USING GIN ("name" gin_trgm_ops)
  WHERE "status" = 'ACTIVE';

CREATE INDEX IF NOT EXISTS "Product_active_short_description_trgm_idx"
  ON "Product" USING GIN ("shortDescription" gin_trgm_ops)
  WHERE "status" = 'ACTIVE' AND "shortDescription" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "ProductVariant_active_sku_trgm_idx"
  ON "ProductVariant" USING GIN ("sku" gin_trgm_ops)
  WHERE "status" = 'ACTIVE';
