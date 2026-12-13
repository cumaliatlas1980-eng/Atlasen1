# Return experience and return-rate reduction system

Status: customer request capture and a permission-protected read-only administrator queue are implemented in source. Approval decisions, market eligibility snapshots, physical reverse logistics, warehouse disposition, provider-correlated refunds and notification delivery remain disabled until separately implemented and verified.

## Customer experience data model

- Return request stores order, aggregate reason, resolution preference, customer note, a globally unique idempotency key and SHA-256 request fingerprint.
- Every return item stores its own reason code, optional item condition and bounded item-specific note. This preserves multiple distinct reasons in one order.
- Reason taxonomy: wrong size, quality issue, damaged item, incorrect item, color mismatch, material expectation, description mismatch, changed mind and other.
- Resolution preference: exchange, store credit or refund. Preference is not a guarantee and must never waive non-waivable statutory rights.
- Customer session determines the owner; client-provided customer identity is never trusted.
- Repeated request with same idempotency key and same fingerprint returns the original record. Reusing a key with different content fails with conflict.
- Serializability, stable-order row locks, quantity checks and order-item ownership checks remain enforced.
- Returnable quantity is computed per order line from `ShipmentItem` rows attached to shipments confirmed as `DELIVERED`. Partial deliveries are supported; unshipped or in-transit quantities cannot be selected.
- A database trigger prevents shipment-line allocations from exceeding ordered quantity and rejects a shipment line attached to an order item from another order.
- The customer event timeline exposes only events marked `customerVisible`; internal actor/metadata fields are not sent to the customer.
- The administrator queue is read-only, requires `returns.queue.read`, rejects unbounded/invalid pagination, and deliberately does not change status or trigger refunds. Admin session MFA is not yet bootstrapped, so the endpoint is locked until that flow exists.

## Customer pages added

- `/returns`: steps, status meanings, information to include, legal-rights note and honest disclosure of not-yet-connected automation.
- `/fit-guide`: measurement and silhouette education. No fabricated centimeter table or auto-fit recommendation is emitted without product-specific verified measurements.
- `/care`: product-longevity guidance. The garment's sewn care label and approved product instructions remain authoritative.
- Product details link to fit, care and returns before purchase.

## Return operations and evidence

The operational lifecycle is modeled as `REQUESTED → APPROVED / REJECTED → LABEL_CREATED → IN_TRANSIT → RECEIVED → INSPECTED → REFUNDED / CLOSED`, with limited valid transitions. The pure policy helper requires evidence for decisions, carrier label/tracking, provider-confirmed refund and final disposition. It is not yet connected to a mutating admin endpoint. This is intentional: the system must not mark a refund, label or physical receipt complete because an operator clicked a button without provider or warehouse evidence.

For the read-only operations queue, use `GET /api/v1/admin/returns?status=REQUESTED&page=1&pageSize=20`. The endpoint requires `returns.queue.read`, an active admin profile and verified MFA session. It returns order references and item-level return context; it never approves, rejects or refunds. The permission must be provisioned server-side through a reviewed RBAC migration before use.

## What reduces return rates

1. Fit data: product/variant measurement table, measurement method, tolerances, sample size and revision/version.
2. Material data: composition, fabric weight, stretch, lining, surface finish and care limitations only when tested and approved.
3. Visual truth: independent photos for each color, calibrated natural light, front/back/detail images and clear inclusion/exclusion of accessories.
4. Expectation alignment: model fit data only with permission and verified shoot-size/measurement details; distinguish body measurements from garment measurements.
5. Pick/pack accuracy: scan SKU and variant at picking and again at packing; sample photo or weight checks for high-risk SKUs.
6. Quality feedback: join defects to supplier, factory, batch, warehouse and carrier events.
7. Return-reason analytics: normalize reason at item level; report by SKU, variant, size, market, lot, channel and campaign.
8. Recovery options: offer exchange/store credit as an optional customer-selected solution; do not obstruct refund or statutory rights.

## Core metrics

- Unit return rate = returned units / delivered units.
- Order return request rate = orders with a return request / delivered orders.
- Size-related return rate, defect return rate, wrong-item rate, color/material expectation rate.
- Cost per return = reverse transport + inspection + repack + payment/refund + markdown/write-off + support cost.
- First-contact resolution, median time to review, median time from receipt to refund, exchange completion rate.
- Track separately: delivery failure, cancellation, warranty claim and statutory withdrawal.
- Calculate item return rate against delivered units by shipment line, not ordered units. Separate requested units from physically received/inspected units; a request is not the same as an accepted return or a completed refund.
- Segment by product revision, measurement revision, supplier batch, warehouse, carrier, market, acquisition channel and promotion cohort.
- Use a minimum sample threshold and confidence interval before suppressing or changing a size/variant; low-volume SKUs must not be ranked as if their rates were statistically stable.
- Record corrective action owner, due date, baseline, target, measured result and rollback criterion for each quality/fit intervention.

## Explicit boundaries

No fixed return window, automatic rejection, automatic approval, return label, provider refund, warehouse disposition or inventory restock is implemented by the current return workflow. Rules must be configured per market/product with effective dates and order-time snapshots, reviewed by qualified counsel and tested before activation. The page does not promise refund timings or shipping fees that are not connected to real providers.
