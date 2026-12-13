# Reference site audit — batch 03 (12 December 2026)

This is a targeted official-policy evidence pass, not a complete visual, mobile, checkout, performance or accessibility audit. Return windows, delivery fees, store eligibility and seasonal exceptions are market- and date-specific. They must not be copied into ATLASEN as universal commercial or legal terms.

## Prada — Turkey locale

**Observed:** Prada's Turkey locale publishes return instructions and an FAQ. The reviewed pages describe a 14-day return window from delivery or collection, including a guest order route that asks for order number and email. The Turkey FAQ describes free returns when the stated conditions are met and an account/guest process. The page notes item condition, packaging and security-tag conditions.

**ATLASEN learning:** Guest returns need a verified order/email challenge and anti-enumeration controls. Returns should capture reason, authorization, pickup/label, warehouse receipt, inspection and refund as separate events. The 14-day term is Prada's market policy, not an ATLASEN default.

**Official sources:** https://www.prada.com/tr/tr/info/faqs/returns.html ; https://www.prada.com/tr/en/info/return-guest.html

## Ralph Lauren — United States / United Kingdom locale evidence

**Observed:** The US support page documents returns through account or order details, prepaid labels and a general 30-day return window; the captured page also contains a seasonal extension for purchases in a specified October–December window through 31 January 2027. UK pages document online orders that can be returned in stores, while certain local customer-service pages distinguish bespoke/customized products and excluded categories.

**ATLASEN learning:** Guest and member return starts should be first-class routes. Seasonal windows need start/end dates and explicit market eligibility; product-level return exclusions must be disclosed before purchase and must not override statutory rights. Cross-channel store return requires a shared OMS/POS view of original order and payment.

**Official sources:** https://www.ralphlauren.com/support?a=Return-Policy-and-Timing---id--XQjSJDtDQnu81JuT4jv6xA ; https://www.ralphlauren.co.uk/en/customerservice?cid=cs-company-info

## BOSS / HUGO BOSS — regional customer-service page

**Observed:** The reviewed regional customer-care page states a 30-day return period from delivery, requires unused/unwashed items with original labels, and describes a return portal and a stated €5 return fee in that market. It also says online purchases cannot be returned or exchanged in BOSS/HUGO stores in the described market.

**ATLASEN learning:** The returns engine must model fee responsibility and store eligibility per market/channel, rather than assuming the brand's physical stores can accept every e-commerce return. Fee policy must be transparent at checkout and in the return flow, subject to local consumer law.

**Official source:** https://www.hugoboss.com/ad/en/customer-service/return-policy/general-information-returns.html

## Sandro — US locale

**Observed:** The reviewed FAQ documents a 30-day return period after delivery for eligible online orders and allows online orders to be returned through Sandro boutiques in the relevant market. Size exchange is described separately from a refund, with final-sale and condition exceptions. A seasonal holiday return window is explicitly date-bounded.

**ATLASEN learning:** Return and exchange should be distinct workflow outcomes. Store acceptance must be country/store eligible and inventory-aware; seasonal exceptions must be date-driven rather than manually left in evergreen product copy.

**Official source:** https://us.sandro-paris.com/en/faq/default-faq.html

## H&M — Türkiye locale

**Observed:** The Turkey returns page describes in-store returns with a QR code made available in the delivery confirmation email and account order details; it also describes category/collection exclusions from in-store return and points customers to the warehouse return path for certain items.

**ATLASEN learning:** A one-time, signed return authorization/QR token can reduce manual lookup at a physical counter. Tokens should be scoped to a specific order/return, expire, be single-use where practical, and be checked against the order/payment/return state. Store-return eligibility must be defined at line-item level.

**Official source:** https://www2.hm.com/tr_tr/customer-service/returns.html

## Cross-reference conclusions

1. Guest and authenticated customer returns need separate verification routes but converge on one order/return state machine.
2. Return windows, charges, store drop-off and excluded product classes vary by market and order channel. Store this as effective-dated policy/configuration, not hard-coded strings.
3. A return request is not a refund. Carrier movement, warehouse receipt, quality inspection, approval and original-payment refund are separate auditable events.
4. Seasonal policies need automated activation/expiry and testable eligibility rules.
5. Store returns require integration with stock, order and payment records; a QR code alone is not an operational integration.
