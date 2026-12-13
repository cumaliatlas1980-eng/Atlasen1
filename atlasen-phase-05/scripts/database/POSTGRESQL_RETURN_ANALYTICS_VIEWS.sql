-- Lifetime return-demand analytics without customer PII or customer free-text.
-- Requested units are not the same as physically received/refunded units; the names below say so.
CREATE OR REPLACE VIEW "ReturnRequestedRateBySku" AS
WITH delivered AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(si."quantity")::BIGINT AS "deliveredUnits"
  FROM "ShipmentItem" si
  JOIN "Shipment" s ON s."id" = si."shipmentId"
  JOIN "OrderItem" oi ON oi."id" = si."orderItemId"
  WHERE s."status" = 'DELIVERED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), requested AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "requestedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" <> 'REJECTED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), received AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "receivedOrInspectedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" IN ('RECEIVED', 'INSPECTED', 'REFUNDED')
  GROUP BY oi."skuSnapshot", oi."variantId"
)
SELECT d."skuSnapshot", d."variantId", d."deliveredUnits",
       COALESCE(r."requestedUnits", 0) AS "requestedUnits",
       COALESCE(x."receivedOrInspectedUnits", 0) AS "receivedOrInspectedUnits",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(r."requestedUnits", 0) / d."deliveredUnits", 2) END AS "requestedUnitRatePct",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(x."receivedOrInspectedUnits", 0) / d."deliveredUnits", 2) END AS "receivedOrInspectedUnitRatePct"
FROM delivered d
LEFT JOIN requested r ON r."skuSnapshot" = d."skuSnapshot" AND r."variantId" IS NOT DISTINCT FROM d."variantId"
LEFT JOIN received x ON x."skuSnapshot" = d."skuSnapshot" AND x."variantId" IS NOT DISTINCT FROM d."variantId";

CREATE OR REPLACE VIEW "ReturnReasonBySku" AS
SELECT oi."skuSnapshot", oi."variantId",
       COALESCE(ri."reasonCode", rr."reasonCode") AS "reasonCode",
       SUM(ri."quantity")::BIGINT AS "requestedUnits",
       COUNT(DISTINCT rr."id")::BIGINT AS "requestCount"
FROM "ReturnItem" ri
JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
WHERE rr."status" <> 'REJECTED'
GROUP BY oi."skuSnapshot", oi."variantId", COALESCE(ri."reasonCode", rr."reasonCode");

REVOKE ALL ON "ReturnRequestedRateBySku" FROM PUBLIC;
REVOKE ALL ON "ReturnReasonBySku" FROM PUBLIC;
