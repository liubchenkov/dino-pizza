# Progress and next steps

State on 2026-12-03. The old plans (`cart.md`, `jwt-refresh-token.md`,
`payments.md`, `payments-handoff.md`) were folded into this file; the
committed ones are in git history.

## Done

- **Auth (JWT):** stateless access token `sid` (15 min) + opaque refresh
  token `rt` (30 days, sha256 in `auth_sessions`), rotation with a 10 s grace
  window, reuse revokes the session. Web refreshes in `proxy.ts` (SSR) and in
  `http.api.ts` on 401 (single-flight). Documented in both `architecture.md`.
- **Cart:** server-only `cart_items` (one row per product size, atomic
  `INSERT … ON CONFLICT` add), drawer + add button on the web. Guests go to login.
- **Orders:** `POST /orders` snapshots the cart (names, prices) and a
  delivery address; `GET /orders/:orderId`; `GET /orders/:orderId/payment`
  → `{ amount, clientSecret }` (paid → 409).
- **Payments (Stripe, test mode, PLN):** `payment_customers` table,
  `PaymentsService` (customer, payment intent, client secret, webhook
  signature check). Web payment page `/checkout/[orderId]` with split card
  Elements; `confirmCardPayment` handles 3-D Secure.
- **Webhook** `POST /api/payments/webhook` (in orders, `@Public()`, raw body):
  `succeeded` → `markPaid` + `clearCart` in one transaction (repeat event is a
  no-op); `payment_failed` → `markFailed` (never overwrites `paid`); other
  events → 200. Bad signature → 400.
- **Checkout (MVP shortcuts):** button always active, hardcoded address and
  fallback phone, `saveCard: false`, mutation resets on leaving the page.
  Cart cache is emptied on the client after a successful payment.

## Not done yet

- e2e tests for the webhook route and for `markPaid`, `markFailed`,
  `deleteByUser` against the real DB (required by `apps/api` architecture).
- Manual payment test: `stripe listen` is set up, API needs a restart after
  the webhook secret was written to `.env`.
- Nothing from the webhook / web work above is committed.

## Next: success screen

See [payment-success-screen.md](payment-success-screen.md).

## Later

- Saved cards: list/detach, tiles on checkout, `paymentMethodId` in the
  contract (ownership check), CVC recollection.
- Real address form instead of the hardcoded one (layout not in the design).
- Reuse a pending order when the cart did not change (now every click makes
  a new `pending_payment` order).
- Real short order number (needs a migration).
- Payments/orders sections in both `architecture.md` files.
- Naming cleanup: `ProductsService.findAll`, `UsersService.getById` vs `findById`.
