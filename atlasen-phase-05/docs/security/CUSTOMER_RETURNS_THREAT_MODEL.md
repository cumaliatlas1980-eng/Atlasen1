# Customer returns threat model — updated

| Threat | Implemented control | Remaining verification |
|---|---|---|
| IDOR on another customer's order | Customer ID derives from authenticated session; order and item ownership checked inside transaction | PostgreSQL integration test with two customers |
| Forged order item / over-quantity | Selected line must belong to order; integer bounds; serializable aggregate quantity check | Concurrent same-item request test |
| Duplicate submit / retry | Required Idempotency-Key, SHA-256 canonical request fingerprint, unique DB key; identical replay returns original request | PostgreSQL race/concurrency test |
| Key reuse with modified content | Fingerprint mismatch returns conflict; no request data is disclosed | API integration test |
| Overlong/control-character notes | NFC normalization, control stripping, separate 1000/500 character limits | Fuzz/property tests |
| Invalid reason / condition / preference | DTO allowlists and domain policy allowlists | Full Nest DTO integration test after deps install |
| Resolution preference misrepresented as guarantee | UI explicitly describes preference as subject to eligibility/stocks/market rules | Legal/UX review |
| False approval/refund/label expectation | Public copy distinguishes request from approval, carrier label, inventory and refund | End-to-end content audit |
| Legal rights restricted | No automatic policy rejection; no fixed unsupported return window | Market counsel to approve rules before production |
| PII leakage | Customer API exposes only customer-visible events; admin queue exposes only the operational line context to a permission-gated MFA session; no customer email/phone/address is included in the queue | Admin MFA bootstrap, read-access audit/retention review and API integration tests |
| Malicious file uploads | No customer-uploaded images are accepted by this module yet | Add quarantine-scanned object storage before image upload is enabled |
| Unauthorized admin queue access | `AdminSessionGuard`, `AdminPermissionGuard` and explicit `returns.queue.read` permission; bounded query parameters | MFA challenge/login and server-side RBAC assignment are not yet implemented; route remains inaccessible until then |

This threat model is design documentation, not a penetration-test certificate. No PostgreSQL concurrency or production security assessment was run in this environment.
