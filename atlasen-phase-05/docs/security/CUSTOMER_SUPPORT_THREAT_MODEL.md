# Customer support threat model

## Assets

- Customer support tickets, message text and timestamps.
- Customer and user ownership relations.
- Ticket state and operational audit events.

## Threats and controls

| Threat | Control | Remaining limitation |
|---|---|---|
| IDOR / cross-customer ticket access | Every read/write query binds the authenticated `customerId`; ticket UUID alone is never sufficient | Must be exercised with real PostgreSQL integration tests |
| Forged cross-site ticket mutation | Same-origin mutation guard compares the request `Origin` against an explicit allowlist; cookie session is HttpOnly and SameSite Lax | Deployment domains and reverse-proxy origin handling need production tests |
| Spam / resource exhaustion | Global throttler, endpoint-specific create/reply limits, 10 open ticket ceiling, bounded payload lengths | In-memory throttling is not shared across multiple API replicas |
| HTML/script injection through message body | NFKC/control-character normalization and React text-node rendering; no `dangerouslySetInnerHTML` | Any future rich-text/attachment feature needs a separate sanitization design |
| Sensitive data leakage through audit | Audit metadata contains action/resource/message ID only, not message text | Application/APM logging configuration still requires review |
| Excessive timeline retrieval | List capped at 50 tickets; detail capped at latest 100 messages | Cursor pagination required for larger history |
| Concurrent open-ticket limit bypass | Serializable transaction and bounded retry on PostgreSQL serialization conflict | Needs concurrent DB test; application fallback does not replace DB verification |

## Required production controls

- Verify ownership isolation, serializable concurrency and throttling using a disposable PostgreSQL environment.
- Move rate-limit state to a shared store before running multiple API replicas.
- Add a reviewed data-retention schedule and privacy export/deletion behavior.
- Restrict staff access with server-side RBAC and audit every staff read/write before building an admin inbox.
- Add upload quarantine, scanning and private signed URLs before enabling attachments.
- Add notification handlers only through idempotent outbox processing and never include full ticket bodies in notification logs.
