# Cookie Consent Threat Model

## Protected assets

- The visitor's optional-purpose choices and their history.
- The integrity of the current preference state.
- The rule that optional tracking must not start before a corresponding grant.
- The integrity of the pseudonymous browser subject identifier.

## Threats and controls

| Threat | Control | Residual limitation |
|---|---|---|
| Cross-site request changes consent | Strict trusted-Origin guard on the mutation endpoint; `SameSite=Lax` host-only cookie | Deployment must be same-site or adopt a separately reviewed cross-site design |
| Duplicate/ambiguous visitor cookies | Parser rejects duplicates and invalid UUIDv4 values | Browser extensions or local malware are outside this control |
| Consent state cache leakage | `Cache-Control: no-store` and `Pragma: no-cache` | CDN/reverse proxy must preserve response cache controls |
| Automated consent record flooding | Per-route throttling, strict fixed-shape boolean DTO, database writes only on changes | Distributed attacks require edge/WAF rate limits and operational alerts |
| Silent default acceptance | Default false for all optional purposes; explicit first decision persisted as `DENIED` when off | Legal wording and UI must be reviewed in each market |
| Withdrawal not recorded | New `WITHDRAWN` event stored when a granted purpose is switched off | Vendor-specific opt-out calls still need implementation before trackers are added |
| Visitor identifier exposure | UUIDv4 cookie is `HttpOnly`, host-only, `SameSite=Lax`, `Secure` in production | Cookie is still a pseudonymous identifier and is personal data in some contexts |
| Unapproved tracking loads | No analytics, marketing or personalization vendor scripts currently wired | Future integrations must gate every script, pixel, SDK and server-side forwarding path |
| Audit-history tampering | Append-only event creation in transactional database operation | Database administrator and backup security controls remain deployment responsibilities |

## Fail-closed behavior

If the API cannot be reached or preferences cannot be loaded/saved, optional tracking remains disabled. A visible message explains the technical failure. The storefront must not interpret missing, malformed or stale preference data as consent.

## Open release risks

- Draft legal policy version must be replaced only after the cookie/vendor inventory and notices are approved.
- Retention and deletion periods are not yet approved.
- `DENIED` requires a reviewed Prisma migration before the database can accept that action.
- Browser automation, cross-subdomain cookie tests and CDN cache tests remain outstanding.
- Cookie choices are not yet linked to a signed-in customer account or privacy export/deletion workflow.
