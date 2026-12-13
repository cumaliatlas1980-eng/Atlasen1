# Customer shipment tracking threat model

## Assets

- Customer-specific order and shipment information.
- Carrier tracking numbers and external tracking destinations.
- Delivery event timeline and partial-shipment composition.

## Trust boundaries

- Browser requests are untrusted, including order identifiers.
- Database tracking URLs and carrier event descriptions are not treated as safe display content merely because they are persisted.
- Carrier event codes are treated as untrusted identifiers and mapped through a finite allowlist.

## Controls added

- `CustomerSessionGuard` remains mandatory for order detail reads.
- The database query is scoped by both order ID and authenticated customer ID; unknown and non-owned orders return the same not-found outcome.
- Personalized customer/admin responses are explicitly non-cacheable and vary by Cookie while preserving other `Vary` dimensions.
- Raw provider event descriptions are never returned.
- Tracking URLs require HTTPS, no URL credentials, no fragments, standard port only, and explicit exact/subdomain host allowlisting.
- Empty tracking host allowlist means no outbound link.
- Tracking numbers and carrier display names are length- and character-bounded.
- Event query is limited to 50 records per package.
- Frontend response data is shape-validated before rendering.

## Residual risks / pending verification

- No live carrier integration or signature validation was executed in this development environment.
- Host allowlist entries must be checked against the carrier contract and must not be guessed.
- Full API typecheck, PostgreSQL integration test, browser E2E, CSP and reverse-proxy cache verification are still required in the supported deployment environment.
- A carrier account compromise could still create misleading but structurally valid status codes; provider webhook signature and event replay validation must be completed in the carrier adapter.

## Safe test cases

- Non-owner requests an order ID: must receive not-found and no order data.
- URL uses HTTP, userinfo, fragment, custom port, IP literal or non-allowlisted host: tracking URL omitted.
- URL host is a deceptive suffix (`carrier.example.attacker.test`): omitted.
- Unknown event code or arbitrary description: generic localized label, no provider description.
- Customer/admin GET response: no-store headers, with existing CORS `Vary` preserved.
