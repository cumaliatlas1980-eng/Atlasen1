# Carrier tracking display setup

## Current behavior

ATLASEN can display shipment events already stored in `ShipmentEvent`, but this does not mean a carrier is connected. This release does not create labels, poll carriers or accept unverified webhooks.

The customer account shows package-level tracking data only after it exists in the database. Raw carrier descriptions are intentionally not displayed.

## Allow external tracking links

1. Complete carrier onboarding and confirm the official tracking host from the carrier documentation/contract.
2. Test the carrier URL in a non-production environment.
3. Add only the approved hostnames to the API environment variable:

```dotenv
CARRIER_TRACKING_ALLOWED_HOSTS=tracking.carrier.example,www.carrier.example
```

4. Restart/redeploy the API and test owned and non-owned order detail reads.
5. Confirm the generated page exposes only HTTPS links to those exact hosts or their subdomains.

Do not enter URL schemes, paths, wildcards, tracking-number query fragments or customer-controlled hosts. The value is a comma-separated hostname allowlist. Empty is the secure default and hides external links.

## Still required for a real carrier integration

- carrier API adapter with a typed, bounded response contract;
- request signing / webhook signature verification based on the carrier's current documentation;
- timestamp/replay protection and event idempotency;
- provider-to-internal status mapping;
- package-line allocation validation;
- outbox events and retry/dead-letter monitoring;
- reconciliation of delivered quantities and delivery evidence;
- sandbox tests for duplicate, delayed, out-of-order and invalid callbacks;
- privacy/retention policy for tracking numbers and carrier payloads.

Never mark a shipment `DELIVERED` based solely on a browser request or an unsigned callback.
