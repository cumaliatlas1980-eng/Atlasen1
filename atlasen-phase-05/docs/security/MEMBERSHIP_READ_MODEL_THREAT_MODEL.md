# Membership read-model threat model

| Threat | Control | Remaining limitation |
|---|---|---|
| Reading another customer's membership | Endpoint is guarded and queries by authenticated customer ID | Needs API ownership integration tests |
| Malicious JSON in tier benefits | Only allowlisted boolean flags and bounded custom strings are returned | Text moderation/policy still required for admin-authored benefits |
| Script injection through benefit copy | Storefront renders React text, not raw HTML | No rich-text benefits are supported |
| Expired or future membership shown as active | Query requires `validFrom <= now` and `validUntil` null or greater than now | Time-zone and boundary tests are still required against PostgreSQL |
| False claims of loyalty/benefits | UI is read-only; point wallet, tier assignment and entitlement enforcement are not claimed | Benefits must not be commercially advertised as redeemable until actual fulfillment systems exist |

Before launch, implement server-side enforcement for every advertised benefit and audit all admin tier configuration. A badge or client-side visibility rule is not an authorization control.
