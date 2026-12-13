# Reverse proxy and API rate-limit deployment gate

## Trusted client IP configuration

The API now reads `TRUST_PROXY_HOPS` and configures Express's `trust proxy` setting with an integer from `0` to `5` only.

- Keep `TRUST_PROXY_HOPS=0` when the API is reached directly or when the proxy chain has not been verified.
- Set the exact number of controlled reverse-proxy hops only after confirming the network path. For example, a single ingress/load balancer directly in front of the API may use `1`.
- Never use `true`, `*`, a comma-separated list or an unbounded trust setting.
- Prevent direct public access to the API origin when a trusted proxy is expected. Otherwise a client may bypass the intended network boundary.
- Confirm which proxy overwrites and sanitizes `X-Forwarded-For` and related headers; do not assume client-supplied values are safe.

Invalid values cause API startup to fail rather than silently broadening trust.

## Rate limiting

The current NestJS throttler uses process-local storage. This is suitable only as a development/single-instance baseline; counters are not shared between replicas and restart when a process restarts.

Before horizontally scaling or exposing the API to production traffic:

1. Configure a shared Redis-compatible throttler store or an equivalent centrally enforced gateway/WAF limit.
2. Keep endpoint-specific limits for login, support creation/replies, reviews and consent writes.
3. Add identity-aware controls for authenticated account actions, not only IP limits.
4. Confirm that rate-limit keys use the trusted client IP after the proxy chain is configured.
5. Test both direct-origin bypass attempts and forwarded-IP spoofing from an isolated staging environment.
6. Alert on sustained 429 responses, credential stuffing patterns and spikes in account/return requests.

A Redis service running for queues does not mean the throttler is using Redis. Do not claim distributed rate limiting until the storage adapter is wired, configured and tested.


## Public operational status boundaries

The public `GET /payments/readiness` response intentionally contains only `paymentAvailable` and `checkoutEnabled`. It does not disclose provider selection, merchant configuration, environment names or credential presence. Detailed provider readiness remains an internal service decision.

Inventory diagnostics are served only from `GET /admin/inventory/health` and require an active administrator session with MFA plus the explicit `inventory.health.read` permission. No public endpoint returns warehouse or stock-record counts. Assign this permission only to the smallest operational role that needs it.

Customer return creation is additionally limited to five requests per minute per API process. The default NestJS throttler store is process-local; configure a shared Redis-compatible store or gateway/WAF limit before horizontal scaling.
