# Customer support — initial self-service slice

## Scope implemented

- Authenticated customer support ticket list, detail, creation and reply endpoints under `/api/v1/customers/me/support`.
- Every read and mutation is scoped by the authenticated `customerId`; ticket detail queries use both ticket ID and customer ID.
- Ticket creation and replies require an allowlisted browser `Origin`, are globally throttled, and use stricter endpoint-specific limits.
- Customer submissions are normalized with NFKC, bounded to 240 subject characters and 5,000 message characters, and reject unknown fields.
- A customer may have at most ten tickets in `OPEN`, `IN_PROGRESS` or `WAITING_CUSTOMER` status. Creation runs in a serializable transaction with bounded serialization retries.
- Ticket messages are plain text. Storefront rendering uses React text nodes; it does not interpret customer content as HTML.
- Ticket timelines expose at most the newest 100 messages, presented chronologically.
- Audit events record ticket/message IDs and action names, not message contents.

## Explicitly not implemented

- Staff/admin ticket inbox, assignment, internal notes, permissions or second-level approval.
- Service-level agreements, business hours, escalation, queue analytics or staffing schedules.
- Email/SMS/push notifications, inbound email parsing or transactional outbox handlers.
- Attachments, malware scanning, private file links or file retention.
- Order-linked ticket context, macros, customer satisfaction surveys or AI-assisted replies.
- Automated ticket resolution or legal complaint workflows.

## Operational constraints

The current rate limiter is the Nest throttler configuration in this deployment. A multi-replica production environment needs a shared/distributed rate-limit store. The open-ticket count depends on PostgreSQL serializable isolation and must be tested under concurrent requests on the target database. The first migration chain must create the existing `SupportTicket` and `SupportMessage` models before the application is deployed.

Support messages may contain personal or order information. The service intentionally does not copy message bodies into audit metadata or application logs. A retention schedule, DSAR export/deletion behavior and legal notice require review before accepting real customer messages.
