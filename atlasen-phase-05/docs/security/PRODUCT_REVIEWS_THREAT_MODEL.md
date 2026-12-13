# Product reviews threat model

| Threat | Control | Remaining limitation |
|---|---|---|
| Fake/unverified purchase | Server derives product from order item and requires customer ownership, delivered order and delivered shipment | Partial-shipment item-level evidence is not modelled |
| IDOR / review another customer's purchase | `orderItemId` query includes authenticated `customerId`; customer reads are scoped by customer ID | Requires database integration tests |
| Duplicate or replayed reviews | Unique `(customerId, productId)` and unique `orderItemId`; transaction and P2002 conflict mapping | Constraint must be applied in PostgreSQL |
| XSS in user review content | NFKC/control-character normalization and escaped React text rendering; no rich HTML | Any future markdown/HTML renderer needs sanitization review |
| Public disclosure of customer identity | Public DTO omits customer names/email and returns only approved verified reviews | Moderation policy and legal review still required |
| Review spam / resource abuse | Customer session guard, same-origin mutation guard, global throttling, strict field/length validation | No dedicated reputation/risk scoring or distributed throttler configured |
| Unreviewed content becoming public | New records default to `PENDING`; public query filters `APPROVED` and `verifiedPurchase=true` | Admin moderation workflow is not yet implemented |

Before launch: apply and verify migration, test ownership and concurrent duplicate requests on PostgreSQL, implement staff-only moderation with RBAC and audit, define review retention and user-content policy, and test abuse/reporting workflows.
