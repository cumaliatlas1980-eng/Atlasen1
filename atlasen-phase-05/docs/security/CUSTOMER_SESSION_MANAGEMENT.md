# Customer session management boundary

Customer session management is available only to an authenticated, active, email-verified customer account. Administrator sessions are not accepted by the customer controller.

## Read active sessions

`GET /api/v1/auth/sessions` returns at most 20 unrevoked, unexpired sessions belonging to the authenticated `userId`, ordered by most recent activity. It returns session ID, user-agent, creation time, last activity, expiry and whether the session is the current session. IP addresses and IP hashes are never exposed to this response.

## Revoke one session

`DELETE /api/v1/auth/sessions/:sessionId` requires both the customer session guard and the same-origin mutation guard. The database update is scoped by **both** `sessionId` and authenticated `userId`; unknown, expired or foreign sessions are indistinguishable as not found. Revoking the current session also clears the browser's session cookie.

The browser treats user-agent strings as untrusted text and renders them through React text nodes. They are not interpreted as markup. The UI uses a coarse client-side label only; the full raw user-agent is not displayed.

## Limits and remaining work

- The API caps the list at 20 current sessions.
- Session creation stores a bounded user-agent string and a keyed IP digest; raw IP is not exposed to the account UI.
- Session activity is updated at most every five minutes per session.
- Device fingerprinting, geolocation, forced password rotation, MFA enrollment/challenges, passkeys and customer registration/password recovery are not implemented.
- Rate limiting is currently process-local. Multi-instance production requires shared distributed throttling before public account opening.
