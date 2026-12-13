# ATLASEN reference research — initial verified observations

**Observation date:** 12 December 2026  
**Scope:** Direct inspection of available public storefront/navigation and relevant public programme pages. This is a first-pass functional review, not a full forensic audit of every route, device, checkout step or Core Web Vitals measurement.

## 1. Vakko — multi-category premium retail and corporate storytelling

**Observed:** The current navigation combines women's and men's clothing, accessories, scarves, cosmetics, home, designer selection, outlet and sub-brands. The corporate area provides founder/history, corporate book, Maison Vakko and sustainability links. Product discovery is category-dense while the corporate story is surfaced through its own navigation branch.

**Potential ATLASEN learning:** Keep the main purchase taxonomy and the brand's institutional/story content distinct but connected. Use a small number of strong entry points; do not import Vakko's breadth because ATLASEN is a single-brand label, not a department store.

**Official source:** https://www.vakko.com/ (observed navigation and corporate menu).

## 2. Beymen — loyalty economics and omnichannel services

**Observed:** The One includes tiered statuses, purchase-linked points, redemption, tier-dependent privileges, VIP/appointment services, free shipping for eligible members, store pickup and easy returns. Its conditions describe points restrictions, expiry and reversal of earned points after product returns.

**Potential ATLASEN learning:** Loyalty benefits need explicit economics and a ledger. Store credit/points should be reversible when the underlying transaction is refunded; expiry, exclusions, tier qualification windows and redemption caps must be transparent. Do not imitate prestige tiers or point rates without margin and liability modelling.

**Official sources:** https://www.beymen.com/tr/theone-c and https://www.beymen.com/tr/theone-sartlar-kosullar-c

## 3. Vakkorama — lifestyle merchandising and service transparency

**Observed:** Navigation spans apparel, junior, shoes/bags and lifestyle; curated external labels are surfaced. The site describes a free-shipping threshold, payment options, store exchange and a 30-day return window.

**Potential ATLASEN learning:** Cross-category storytelling can expand discovery, but service terms should be visible before checkout. ATLASEN should publish its own shipping and return policies clearly and only promise store services where operationally supported.

**Official source:** https://www.vakkorama.com.tr/

## 4. KAFT — brand-led gift-card flow

**Observed:** The gift-card page presents several preset denominations and lets the sender select a delivery date. It captures sender and recipient details for electronic delivery.

**Potential ATLASEN learning:** Gift cards are a product and a gifting experience, not only a coupon field. The purchase flow should include value, recipient, message, scheduled delivery, payment status, balance and redemption history. ATLASEN denominations and terms must be based on its own price architecture.

**Official source:** https://www.kaft.com/gift-card

## 5. Zara Türkiye — extensive taxonomy, gift-card utilities and care/sustainability content

**Observed:** The navigation offers multiple product departments and collection paths, gift-card information/balance/activation routes, store/app entry points, and a sustainability area covering materials, production processes, people, clothing donation and care.

**Potential ATLASEN learning:** Product discovery and service utilities should be easy to locate. Material, process and care information belong in the customer journey, ideally at product level as well as in brand editorial content. Avoid reproducing the menu complexity of a high-volume multinational retailer.

**Official source:** https://www.zara.com/tr/

## 6. Daily Paper — collection narrative and editorial integration

**Observed:** Its store navigation exposes global market/language selection, collections, collaborations, lookbook, FAQ, stores, shipping, returns and payments. Product categories and editorial discovery sit alongside one another.

**Potential ATLASEN learning:** Collection storytelling can be a first-class layer of the store rather than a detached blog. International market/locale switching should preserve the user's browsing context while revalidating availability, currency and shipping rules.

**Official source:** https://dailypaperclothing.com/shop/

## 7. Initial ATLASEN design implications

1. Build a proprietary editorial-commerce system: collection narrative, material/craft pages and product data share a common content model.
2. Make loyalty and referral economics ledger-based, reversible and auditable; do not compute rewards only in the browser.
3. Place shipping, returns, payment and delivery terms close to PDP/cart/checkout decision points.
4. Gift cards need scheduled digital delivery, hashed bearer codes, balance ledger, expiry policy, refund rules and anti-fraud controls.
5. Market selection must be a server-side business context (locale, currency, tax, shipping zone and payment eligibility), not a client-side currency switch only.
6. The single-brand catalogue must remain coherent; features that make sense for department stores (thousands of brands, enormous taxonomy, marketplace seller flows) are not automatically requirements for ATLASEN.

## 8. Stone Island — product authenticity verification

**Observed:** The official authenticity service supports product verification through a 12-digit Certilogo code or by scanning a QR code on the garment's security label. The service notes that some footwear and accessory families do not carry these codes.

**Potential ATLASEN learning:** A product passport and serial/QR verification flow can strengthen provenance and post-purchase trust, but it must be scoped by product family and backed by an authoritative item registry. Do not print a QR code that merely opens a generic page; the server must validate a unique, non-guessable identifier, disclose only safe product data and rate-limit verification attempts.

**Official source:** https://www.stoneisland.com/en-us/authenticity.html

## 9. Fear of God ESSENTIALS — high-dimensional catalogue filtering

**Observed:** The official ESSENTIALS collection exposes filters for availability, product type, gender, apparel size, price and color, with sorting options such as relevance, best-selling, alphabetical, price and date. The page contains a large catalogue, making filter hierarchy and selected-filter visibility important.

**Potential ATLASEN learning:** ATLASEN should model filters from structured product attributes rather than hard-coded UI labels. Only expose filters that have meaningful values in the current result set; support multi-select, clear-all, query-state URLs, mobile drawers and accessible keyboard interaction. A smaller single-brand catalogue does not need to reproduce a 500-plus-item department taxonomy.

**Official source:** https://fearofgod.com/collections/all-essentials

## 10. SKIMS — size guidance across product families and markets

**Observed:** SKIMS publishes separate size-guide sections for underwear, bras, shapewear, menswear, kids, infants and footwear, with international size conversions and measurement guidance. Units can be presented in inches or centimeters; different product families use different measurement logic.

**Potential ATLASEN learning:** A single universal size chart is insufficient. Size guides should be attached to a product fit profile or category, store the original measurement standard, support unit conversion and local size labels, and explain model measurements/fit separately from garment measurements. Any future fit recommender must be transparent and must not infer sensitive body/health attributes.

**Official source:** https://skims.com/pages/size-guides

## 11. Boyner — high-volume multi-brand discovery and merchandising

**Observed:** The homepage surfaces broad product departments and campaign-led entry points. The category page exposes a very large catalogue with department/category filters, broad audience segmentation, sorting, stock/size choices, promotional labels and delivery messaging. A separate A–Z brand directory supports brand-led discovery.

**Potential ATLASEN learning:** Keep product discovery controls connected to the catalogue data and result counts; make size availability and delivery promise visible on product cards only when backed by live inventory and fulfilment data. ATLASEN should use a curated, single-brand taxonomy instead of copying a department-store scale.

**Official sources:** https://www.boyner.com.tr/ ; https://www.boyner.com.tr/kategoriler-x-c205 ; https://www.boyner.com.tr/markalar

## 12. Exxeselection — service promises and physical/online integration boundaries

**Observed:** The homepage states free shipping, a 1–4 business-day delivery promise, a 14-day return window, selected bank instalments and a first-purchase voucher. Its FAQ explains gift packaging without price on the invoice, account order history and the inability to offer store pickup because its online system is not technically integrated with the physical stores.

**Potential ATLASEN learning:** Service propositions must reflect real operational integrations. Store pickup, exchange and inventory visibility should not be advertised merely because the company has physical stores; OMS/POS/stock integration is a prerequisite. Gift packaging should separate recipient-facing documents from accounting records without suppressing legally required invoice issuance.

**Official sources:** https://www.exxeselection.com/ ; https://www.exxeselection.com/sikca-sorulan-sorular

## 13. NetWork — catalogue-level fit signals and merchandising controls

**Observed:** The official all-products page displays a catalogue count, a page size, price/editor/discount/bestseller/date sorting, filter controls, size availability, promotional pricing and fit feedback such as whether customers tend to size up or down.

**Potential ATLASEN learning:** Structured fit signals can reduce uncertainty, but they should be computed from a sufficient sample, displayed with confidence/volume context and never represented as a guaranteed fit. Sorting and filter state should be reflected in query parameters for shareability and accessible navigation.

**Official sources:** https://www.network.com.tr/ ; https://www.network.com.tr/network-tum-urunler-682

## 14. Massimo Dutti — made-to-order personalization and service constraints

**Observed:** Selected products support embroidery or engraving; the customer can preview personalization before adding the item to the bag. Personalization may add 24 hours to preparation, and the FAQ states restrictions on returns/exchanges for personalized products, with separate treatment for non-personalized items within the same order.

**Potential ATLASEN learning:** Product personalization requires variant-level eligibility, validated input limits, preview rendering, production instructions, an explicit lead-time adjustment and legal policy by market/product type. Never globally disable returns without product-specific and jurisdiction-specific legal review.

**Official sources:** https://www.massimodutti.com/tr/help/faqs-services ; https://www.massimodutti.com/tr/

## 15. Carhartt WIP — guest checkout and non-reserving cart semantics

**Observed:** The official FAQ allows guest checkout. Registered accounts provide order history and shipment status. The FAQ says cart contents may remain available for up to two weeks depending on browser/cookie settings, but items are not reserved by being placed in the cart.

**Potential ATLASEN learning:** Cart persistence and stock reservation must be separate policies. ATLASEN should avoid indefinite inventory holds from abandoned carts; reserve stock only during a controlled checkout/payment window with explicit expiry and idempotent release.

**Official sources:** https://us.carhartt-wip.com/en-us/faq ; https://shop.carhartt-wip.com/pages/contact

## 16. Kith — app-exclusive loyalty, experience and gated access

**Observed:** Kith's loyalty programme is available through its app and uses purchase/activity points, tiers, early access, exclusive products, events and selected service privileges. The app also promotes drawings, release notifications and preference-based onboarding.

**Potential ATLASEN learning:** Loyalty may combine economic rewards with access and experience, but the programme must model cost and liabilities explicitly. ATLASEN can provide early access and editorial experiences through the responsive web account first; mandatory native-app adoption would add friction and development cost before demand is proven.

**Official sources:** https://kith.com/pages/kith-loyalty-program ; https://kith.com/pages/kith-app

## 17. Represent — membership as a connected brand ecosystem

**Observed:** The EU storefront navigation separates core retail, 247 activity/lifestyle, collaborations, gift cards, curated outfits, editorial/brand content and a Prestige loyalty programme. Its FAQ states that guest checkout is supported while an account includes order history, saved addresses, Owners Club membership, Prestige Points and wishlist functions.

**Potential ATLASEN learning:** A brand ecosystem can connect product lines, editorial, gifting, loyalty and physical retail without flattening them into a single menu. Account creation should remain optional at checkout; membership can be offered as an additional value proposition after purchase.

**Official sources:** https://eu.representclo.com/collections/shop ; https://representwear.com/faqs/

## 18. COS — market-aware international commerce and product-care education

**Observed:** The customer-service pages explain that changing the delivery market adjusts prices, delivery times and charges. International delivery destinations and shipping conditions vary by market. Size guides, material-specific care guides, return windows and refund rules are surfaced through help content.

**Potential ATLASEN learning:** The market switch must resolve a country-specific commercial context, not merely change the currency symbol. ATLASEN's market model needs price book, tax, delivery promises, return address and payment eligibility. Care content should be accessible from the product page and the post-purchase account.

**Official sources:** https://www.cos.com/en-ww/customer-service/faq ; https://www.cos.com/en-ww/customer-service/delivery/delivery-methods ; https://www.cos.com/en-ww/customer-service/returns

## 19. ARKET — time-bound delivery and seasonal returns

**Observed:** The holiday service page publishes a specific seasonal delivery cutoff and an extended return period for defined purchase dates, with a separate window for sale items. These terms are explicitly seasonal and date-bounded.

**Potential ATLASEN learning:** Delivery cutoffs and extended return campaigns need start/end timestamps, eligible market/product rules and automatic expiry. Do not hard-code seasonal promises as evergreen store policy; calculate promises from fulfilment capacity, carrier calendars and jurisdictional minimum rights.

**Official source:** https://www.arket.com/en-ww/customer-service/holiday-delivery/

## 20. Research coverage status (updated)

The register maintains all 78 requested reference entries. As of the current evidence pass, 39 entries have partial evidence notes and 39 remain pending individual audit. The 39 partial entries do not represent complete mobile, checkout, accessibility or Core Web Vitals audits. Evidence depth must be increased for each record before the research phase can be closed.



## Batch 02

The additional 15 reference reviews and their evidence/ATLASEN implications are documented in [`REFERENCE_SITE_AUDIT_BATCH_02.md`](./REFERENCE_SITE_AUDIT_BATCH_02.md). This increased the partial-review register to 34 of 78; 44 remained pending at that point.

## Batch 03

The additional five reference reviews for Prada, Ralph Lauren, BOSS, Sandro and H&M are documented in [`REFERENCE_SITE_AUDIT_BATCH_03.md`](./REFERENCE_SITE_AUDIT_BATCH_03.md). The current register now has 39 partial reviews of 78; 39 remain pending individual review.
