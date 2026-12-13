-- Apply only after the Prisma-generated base schema exists.
-- Review constraint names against the generated migration before production use.

BEGIN;

ALTER TABLE "InventoryBalance"
  ADD CONSTRAINT "InventoryBalance_nonnegative_chk"
  CHECK ("onHand" >= 0 AND "reserved" >= 0 AND "quarantined" >= 0),
  ADD CONSTRAINT "InventoryBalance_available_chk"
  CHECK ("reserved" + "quarantined" <= "onHand");

ALTER TABLE "InventoryMovement"
  ADD CONSTRAINT "InventoryMovement_nonzero_delta_chk"
  CHECK ("onHandDelta" <> 0 OR "reservedDelta" <> 0 OR "quarantinedDelta" <> 0);

ALTER TABLE "MarketPrice"
  ADD CONSTRAINT "MarketPrice_amount_nonnegative_chk"
  CHECK ("amountMinor" >= 0 AND ("compareAtMinor" IS NULL OR "compareAtMinor" >= 0)),
  ADD CONSTRAINT "MarketPrice_validity_window_chk"
  CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");

ALTER TABLE "CartItem"
  ADD CONSTRAINT "CartItem_quantity_positive_chk"
  CHECK ("quantity" BETWEEN 1 AND 10);

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_amounts_nonnegative_chk"
  CHECK (
    "subtotalMinor" >= 0 AND "discountMinor" >= 0 AND
    "shippingMinor" >= 0 AND "taxMinor" >= 0 AND "totalMinor" >= 0
  ),
  ADD CONSTRAINT "Order_discount_within_subtotal_chk"
  CHECK ("discountMinor" <= "subtotalMinor"),
  ADD CONSTRAINT "Order_total_reconciles_chk"
  CHECK ("totalMinor" = "subtotalMinor" - "discountMinor" + "shippingMinor" + "taxMinor");

ALTER TABLE "OrderItem"
  ADD CONSTRAINT "OrderItem_quantity_positive_chk"
  CHECK ("quantity" > 0),
  ADD CONSTRAINT "OrderItem_amounts_nonnegative_chk"
  CHECK ("unitAmountMinor" >= 0 AND "lineAmountMinor" >= 0);

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_amount_nonnegative_chk"
  CHECK ("amountMinor" >= 0);

ALTER TABLE "GiftCard"
  ADD CONSTRAINT "GiftCard_balance_bounds_chk"
  CHECK ("initialMinor" >= 0 AND "balanceMinor" >= 0 AND "balanceMinor" <= "initialMinor");

ALTER TABLE "Coupon"
  ADD CONSTRAINT "Coupon_usage_bounds_chk"
  CHECK ("uses" >= 0 AND ("maxUses" IS NULL OR ("maxUses" >= 0 AND "uses" <= "maxUses")) AND ("maxUsesPerUser" IS NULL OR "maxUsesPerUser" >= 0));

ALTER TABLE "Promotion"
  ADD CONSTRAINT "Promotion_spent_nonnegative_chk"
  CHECK ("spentMinor" >= 0 AND ("budgetMinor" IS NULL OR "budgetMinor" >= 0)),
  ADD CONSTRAINT "Promotion_discount_bps_bounds_chk"
  CHECK ("discountBps" IS NULL OR ("discountBps" >= 0 AND "discountBps" <= 10000));

ALTER TABLE "ReturnItem"
  ADD CONSTRAINT "ReturnItem_quantity_positive_chk"
  CHECK ("quantity" > 0);

ALTER TABLE "SupportTicket"
  ADD CONSTRAINT "SupportTicket_priority_bounds_chk"
  CHECK ("priority" BETWEEN 1 AND 5);

COMMIT;


-- Shipment-line quantities must be positive in the canonical fresh baseline.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ShipmentItem_quantity_positive_chk' AND conrelid = '"ShipmentItem"'::regclass) THEN
    ALTER TABLE "ShipmentItem" ADD CONSTRAINT "ShipmentItem_quantity_positive_chk" CHECK ("quantity" > 0);
  END IF;
END $$;

-- Transactional outbox controls (apply after the reviewed Prisma baseline migration).
ALTER TABLE "OutboxEvent"
  ADD CONSTRAINT "OutboxEvent_attempts_bounds_check"
  CHECK ("attempts" >= 0 AND "maxAttempts" BETWEEN 1 AND 50 AND "attempts" <= "maxAttempts");

ALTER TABLE "OutboxEvent"
  ADD CONSTRAINT "OutboxEvent_lease_consistency_check"
  CHECK (("status" = 'PROCESSING' AND "lockedAt" IS NOT NULL AND "lockedBy" IS NOT NULL)
      OR ("status" <> 'PROCESSING' AND "lockedAt" IS NULL AND "lockedBy" IS NULL));

-- Market-specific shipping and tax rules must remain non-negative and time-valid.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_fee_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_fee_nonnegative" CHECK ("feeMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_threshold_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_threshold_nonnegative" CHECK ("freeShippingThresholdMinor" IS NULL OR "freeShippingThresholdMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_min_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_min_nonnegative" CHECK ("minimumSubtotalMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_max_valid' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_max_valid" CHECK ("maximumSubtotalMinor" IS NULL OR "maximumSubtotalMinor" >= "minimumSubtotalMinor");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_validity' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_priority_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_priority_nonnegative" CHECK ("priority" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_rate_valid' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_rate_valid" CHECK ("rateBasisPoints" BETWEEN 0 AND 100000);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_validity' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_priority_nonnegative' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_priority_nonnegative" CHECK ("priority" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Order_checkout_idempotency_pair_chk' AND conrelid = '"Order"'::regclass) THEN
    ALTER TABLE "Order" ADD CONSTRAINT "Order_checkout_idempotency_pair_chk" CHECK (("checkoutIdempotencyKey" IS NULL AND "checkoutRequestFingerprint" IS NULL) OR ("checkoutIdempotencyKey" IS NOT NULL AND "checkoutRequestFingerprint" ~ '^[0-9a-f]{64}$' AND length("checkoutIdempotencyKey") BETWEEN 8 AND 120));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductReview_rating_check' AND conrelid = '"ProductReview"'::regclass) THEN
    ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_rating_check" CHECK ("rating" BETWEEN 1 AND 5);
  END IF;
END $$;
