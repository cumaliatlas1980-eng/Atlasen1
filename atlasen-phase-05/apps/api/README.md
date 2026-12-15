# ATLASEN Commerce API



## Browser origin validation

The same-origin middleware is explicitly typed with Express `Request`, `Response`, and `NextFunction`. Same-origin requests are validated against the effective forwarded host and protocol; cross-origin requests remain subject to the explicit CORS allowlist and mutation guard.
