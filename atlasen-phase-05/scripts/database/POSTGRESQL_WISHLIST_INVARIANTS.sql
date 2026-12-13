-- Partial unique index: a customer may have only one default wishlist.
-- Preflight intentionally aborts rather than deleting or merging customer data.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "Wishlist"
    WHERE "isDefault" = TRUE
    GROUP BY "customerId"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate default wishlists exist; reconcile them before creating the unique index';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "Wishlist_one_default_per_customer_idx"
  ON "Wishlist" ("customerId")
  WHERE "isDefault" = TRUE;
