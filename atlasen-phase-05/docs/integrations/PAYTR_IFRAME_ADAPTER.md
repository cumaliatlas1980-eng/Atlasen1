# PayTR iFrame adapter and notification processing

## Provider contract

The adapter implements PayTR's server-side iFrame token request. It sends `merchant_id`, customer IP, alphanumeric merchant order ID, email, amount in minor units, base64 basket, installment settings, currency, test mode and an HMAC-SHA256 `paytr_token`.

The current implementation deliberately:

- restricts the adapter to TRY/TL until written merchant approval exists for other currencies;
- sets `no_installment=1`, so the callback amount can be reconciled against the server order total without installment/term differences;
- sends the user to a hosted PayTR iframe and does not handle card number, CVV or expiry data;
- validates the customer IP with Node's IP parser instead of trusting an arbitrary forwarded header;
- uses a fixed HTTPS PayTR endpoint, a 15-second request timeout and `redirect: error`;
- never logs or persists the iframe token or raw provider response;
- blocks live token creation while production payment approval has not been implemented.

## Notification

`POST /api/v1/payments/webhooks/paytr` is public by design and does not require a customer session. It validates the PayTR HMAC over `merchant_oid + merchant_salt + status + total_amount` using a constant-time comparison. It stores a deterministic event fingerprint, applies payment/order/inventory changes in a serializable transaction, and returns plain-text `OK` after commit.

Duplicate notifications are acknowledged without replaying the stock or order side effects. A failed payment releases the order's still-outstanding reservation ledger and cancels the pending order. A successful notification commits reserved units to sold stock only if every order line is fully reserved and callback amount/currency match the stored payment. A late payment, amount mismatch, or inventory-ledger mismatch creates a refund-required outbox event and does not release goods for fulfilment.

## Not yet verified

- Merchant account credentials have not been supplied.
- The provider sandbox has not been executed.
- The callback URL has not been registered in the PayTR merchant panel.
- The initial order/payment creation transaction is not yet implemented, so this callback processor has no production-created payments to settle.
- The complete database baseline migration has not been applied.
- Refund API, status inquiry/reconciliation and a controlled live-approval workflow are not yet implemented.

Until those conditions are satisfied, `PaymentService` reports `checkoutEnabled: false` and the storefront checkout remains blocked.
