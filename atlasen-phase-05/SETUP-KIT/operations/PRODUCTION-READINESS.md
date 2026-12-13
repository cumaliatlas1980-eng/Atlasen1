# Production readiness gate

Aşağıdaki maddelerin sahibi, kanıt bağlantısı, son test tarihi ve rollback'i olmadan launch onayı verilmez.

- [ ] Node/pnpm/lockfile, reproducible build ve dependency audit.
- [ ] Tüm migration'lar staging'de yedek + restore drill ile uygulanmış.
- [ ] PostgreSQL PITR, backup retention, restore testi, RPO/RTO onayı.
- [ ] Redis durable queue stratejisi ve failover testi.
- [ ] Authentication, MFA, rate limits, CSRF/CORS, session rotation ve secret management.
- [ ] Admin panel tam MFA enrollment/recovery + RBAC + audit event.
- [ ] Payment sandbox, duplicate webhook, reconciliation, refund ve chargeback testleri.
- [ ] Shipping sandbox, label cancel, tracking event ve return shipment testleri.
- [ ] Return policy, consumer law, privacy, cookie, distance sales, pre-information ve invoice templates yasal incelemesi.
- [ ] Accessibility test (keyboard, screen reader, color contrast, reduced motion).
- [ ] Browser E2E, mobile layout, performance budget, error tracking and alert routing.
- [ ] Load, concurrency, backup restore, incident response ve penetration test.
- [ ] Production CORS origin allowlist, HSTS, CSP, secure cookies, HTTPS, CDN/image host allowlist.
- [ ] Customer support escalation, refund approval matrix, inventory reconciliation.
- [ ] Feature flags default off for unverified payment, shipping, auto-refund and admin workflows.
