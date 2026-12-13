# Reference site audit — batch 02 (12 December 2026)

This is a targeted evidence pass, not a complete visual, mobile, checkout or accessibility audit. Only observations visible in the cited official pages are recorded. Temporary campaigns and delivery/return promises are date- and market-specific; they must not be hard-coded into ATLASEN.

## Türkiye-focused references

### Damat Tween

**Observed:** The official site exposes separate Damat/Tween product worlds, formalwear and custom tailoring, shop-by-look and gift-guide entry points. Its video-shopping service connects customers with store-based style consultants; the service page also describes appointment-based store shopping, home/office delivery in selected same-city areas, same-/next-day options in supported Istanbul areas, click-and-collect and store alteration options for eligible new-season/formalwear purchases.

**ATLASEN learning:** A future concierge layer could connect digital product discovery to a human stylist, appointment booking and order-specific delivery methods. These services require location eligibility, store capacity, inventory reservation, appointment calendars and fulfilment-state integration. Do not offer them site-wide before the operational footprint exists.

**Official sources:** https://www.damattween.com/ ; https://www.damattween.com/online ; https://www.damattween.com/tum-urunler/

### Hotiç

**Observed:** The current homepage foregrounds women/men/shoes/bags/accessories and category-led shopping. It displays store exchange, free shipping, free returns and fast-delivery service claims. The captured homepage also showed a multi-item discount with a stated expiry of 10 December 2026; that expiry had passed by the 12 December 2026 review date.

**ATLASEN learning:** Service promises and campaign copy need a CMS-driven start/end schedule and should auto-expire. Store exchange must be tied to an actual cross-channel returns workflow. The expired campaign is an example of why cached banners and fixed promotional copy are risky.

**Official source:** https://www.hotic.com.tr/

### Kiğılı

**Observed:** The official FAQ says guest checkout is supported and membership is free. It documents a store-pickup option selected during address/fulfilment, SMS notification on arrival, store alteration services, a stated 30-day returns process through the account's order section, and a shipping threshold/fee for the Turkish store.

**ATLASEN learning:** Guest checkout should remain a first-class route; account creation can be an optional post-purchase value proposition. Store pickup requires a store location model, inventory allocation, handover notification and proof-of-collection. Alterations should be modeled as a service line with eligibility and lead-time, not as an untracked note.

**Official source:** https://www.kigili.com/pages/sss

### Lufian

**Observed:** The delivery page publishes a free-shipping threshold, a fee below that threshold, an average dispatch lead time and a longer stated range during sale/campaign peaks. The page also describes customer identification data being requested during package handover/return operations.

**ATLASEN learning:** Delivery estimates should be capacity-aware and can vary during campaigns. Any collection of national identity data must be independently justified, minimized, access-controlled and reviewed by Turkish privacy counsel; ATLASEN must not copy another retailer's data practice just because it appears in an FAQ.

**Official source:** https://www.lufian.com/kargo-ucreti-ve-teslimat

### Sarar

**Observed:** The FAQ supports free membership and guest purchasing, describes card/bank-transfer payment, domestic shipment with a named carrier, delivery and shipping threshold/fee claims, account order tracking and return initiation from order history. Its delivery/returns page also documents a guest order-tracking route, an order-linked return-code process, shipment/return conditions and a stated refund processing window.

**ATLASEN learning:** An order service must support guest-order authentication separately from signed-in account ownership, while rate-limiting order lookup to prevent enumeration. Returns should be represented as a request and state machine, with labels/tracking and refund status linked back to the original payment.

**Official sources:** https://sarar.com/sikca-sorulan-sorular ; https://sarar.com/urun-detay-teslimat

## International retail and marketplace references

### FARFETCH

**Observed:** The customer service page provides account and guest-order paths for cancellations/returns, supports free return collection or drop-off options where available, and explains that multi-brand/partner-boutique orders may be dispatched separately. Its terms disclose item ranking factors including newness/trending, stock and size availability, commercial performance, average price across regional partners, upload timing, season, views, category and colour, with personalisation signals also described.

**ATLASEN learning:** Multi-origin orders require split fulfilment/shipment entities and item-level returns. Product ranking should be explainable and governed: stock availability, merchandising, margin, relevance and personalization need documented priorities. Do not let revenue/profitability silently override user relevance or accessibility.

**Official sources:** https://www.farfetch.com/contact-us/ ; https://www.farfetch.com/faqs/ ; https://www.farfetch.com/terms-and-conditions/

### Harrods

**Observed:** Harrods Rewards is tier-based. Its terms list points earning and a blend of transactional, service and experiential benefits across levels, including gift wrapping, alterations, private-shopping eligibility, selected delivery benefits and in-store hospitality.

**ATLASEN learning:** Loyalty value need not be discounts only. ATLASEN's customer club could combine early access, care/repair, personal styling and editorial/event access. Every reward must have eligibility, budget, redemption liability, availability and fulfilment constraints.

**Official source:** https://www.harrods.com/en-gb/s/legal/harrods-rewards

### Selfridges

**Observed:** Selfridges Unlocked uses a digital-key model. Shopping and in-store activity earn keys; thresholds open progressively higher levels of access, experiences and services. The published tier table includes early access to book experiences and selected delivery/welcome benefits.

**ATLASEN learning:** A membership system can reward engagement and experiences rather than only spend. Avoid rewarding meaningless browsing events; define eligible actions, fraud controls, expiry, tier recalculation and the monetary cost of each benefit.

**Official source:** https://www.selfridges.com/GB/en/info/selfridges-unlocked/

### Liberty London

**Observed:** Liberty Collective awards online and in-store loyalty points, converts qualifying balances into vouchers on a periodic calendar and excludes certain purchase categories (including delivery and gift cards) from points. Its help centre also publishes seasonal return extensions with exact purchase/delivery date windows.

**ATLASEN learning:** Loyalty accrual, voucher conversion and exclusions must be ledger-based and auditable. Campaign calendars and holiday returns require market/time-window eligibility; don't convert a seasonal term into a permanent policy.

**Official sources:** https://support.libertylondon.com/hc/en-us/articles/360012342174-How-do-I-earn-Loyalty-Points-when-making-purchases ; https://support.libertylondon.com/hc/en-us/articles/26228844853521-How-does-the-Liberty-Collective-Loyalty-programme-work ; https://support.libertylondon.com/hc/en-us

### LUISAVIAROMA

**Observed:** The account area exposes order history, personal data, shipping addresses, wishlist and gift-card entry points. Returns can be initiated from the account or with guest order details; the official policy states a 28-day window from delivery and provides a return authorization, label and instructions. Refund processing after warehouse receipt is described separately from bank settlement time.

**ATLASEN learning:** Guest returns must rely on a verified order/email challenge, not a public order-number lookup. Returns need an authorization state, carrier label, warehouse receipt/inspection and payment refund as separate events. Gift cards and wishlists belong to the account domain but have separate privacy/security models.

**Official sources:** https://www.luisaviaroma.com/ ; https://www.luisaviaroma.com/en/contactus/return-policy ; https://www.luisaviaroma.com/en/returns-and-refunds

### SSENSE

**Observed:** Shipping and duties depend on the destination country. The support pages distinguish cases where taxes/duties are included at checkout from cases where the customer may owe import charges on delivery; the help content describes coverage across more than 40 countries and region-specific delivery fees/times.

**ATLASEN learning:** International pricing cannot be implemented by changing the currency symbol alone. Each market needs a tax/duty model, importer-of-record decision, Incoterm, carrier/returns routing, local delivery fee and explicit checkout disclosure. The selected market must stay consistent from PDP through payment and order documents.

**Official sources:** https://www.ssense.com/en-us/customer-service ; https://ssensesupport.zendesk.com/hc/en-us/articles/115011263647-I-am-being-asked-to-pay-duties-taxes-or-customs-fees-but-I-thought-they-were-included ; https://ssensesupport.zendesk.com/hc/en-us/articles/202839680-Shipping-fees-and-delivery-times

### THE OUTNET

**Observed:** Customer-care pages document international contact channels and separate delivery/returns information. Its return policy explicitly distinguishes commercial terms from statutory rights and notes additional cancellation rights for EU/UK consumers. A current help page also reports an ongoing site/app/warehouse migration.

**ATLASEN learning:** Jurisdictional legal rights must be resolved from destination and customer type, not copied from a generic policy. Operational migrations should trigger live status/ETA messaging and prevent stale delivery promises. A retailer's migration notice is also a reminder to monitor service dependencies.

**Official sources:** https://theoutnet.com/en-tr/page/help/contact ; https://theoutnet.com/en-tr/page/help/delivery/ ; https://theoutnet.com/en-tr/page/policies/return-policy

### Neiman Marcus

**Observed:** The assistance centre supports online-order lookup using combinations of order number and email/phone, has a broad customer-care availability window, exposes online/store orders and returns, and offers physical and virtual gift cards.

**ATLASEN learning:** Guest order lookup should require more than a guessable order number and should reveal minimal details until verified. A unified order-support page can serve both account and guest orders; gift card balance lookup requires an opaque code and anti-enumeration controls.

**Official source:** https://assistance.neimanmarcus.com/

### MR PORTER

**Observed:** The normal returns page states a 28-day period from receipt. A holiday policy for orders placed 16 November–18 December 2026 extends exchange/refund availability to 15 January 2027; orders delivered after the stated cutoff follow the ordinary 28-day rule.

**ATLASEN learning:** A rules engine should resolve return eligibility using purchase date, dispatch/delivery date, market, item restrictions and campaign policy version. Store the policy version applied to each order so later policy edits do not silently rewrite the customer's contractual context.

**Official source:** https://www.mrporter.com/en-us/content/help/exchanges-and-returns/

### 24S

**Observed:** The delivery/returns page supports order tracking from the account and email tracking after dispatch; it states that order contents/address cannot be changed after placement. It provides 30 days to initiate a return, free return pickup or relay-point drop-off, and refund handling that distinguishes shipping charges outside Europe.

**ATLASEN learning:** Lock the order's commercial snapshot after confirmation; corrections should be modeled as controlled cancellation/reorder or support intervention rather than silent edits. Return channels and shipping-refund treatment may vary by region.

**Official source:** https://www.24s.com/en-gb/your-24s/shipping-and-returns

## Research coverage update

The register still contains all 78 user-specified brand/store references. This batch adds 15 partial evidence reviews, increasing the recorded partial-review count from 19 to **34 of 78**. The remaining **44 entries are pending individual audit**. The partial status is not a claim that the full desktop/mobile/checkout/visual/performance/accessibility audit is complete.
