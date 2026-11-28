# Plan: card payments with saved cards (orders + payments, API + web)

## Context

The checkout page (`apps/web/src/features/checkout`) is built from the design
but inert: the "Картой" / "JB Pay" tiles, the "Новая карта" tile, the
"Оплатить без привязки" checkbox and the submit button do nothing
(`useCheckoutForm` → `canSubmit: false`). There is no orders API, so there
is nothing to pay for yet.

Goal: a signed-in user turns the cart into an order and pays by card on
**our own checkout page** — either with a new card (optionally saved) or with
one of their saved cards, shown as tiles like in the design.

Decisions (agreed):

- Pet project: provider **test mode only**, no real merchant account / KYC.
- Market: Poland, currency **PLN**, amounts in grosze (already the unit
  everywhere in the code).
- Card fields are drawn in our UI, but they are **provider iframes**: the
  card number never touches our servers (PCI DSS SAQ A).
- "JB Pay" stays a disabled placeholder.
- This plan includes a **minimal orders** module (payment needs an order).

Copy of this file: to `docs/plans/payments.md` (same format as `cart.md`).

## Step 0 — choosing the provider

Requirements: PLN, saved cards (tokens) reusable by the user, card fields
embedded in our page with our styles, free test mode, good docs, webhooks.

| Provider   | PLN / PL | Saved cards                 | Card fields in our page       | Test mode / DX                       |
| ---------- | -------- | --------------------------- | ----------------------------- | ------------------------------------ |
| **Stripe** | yes      | Customer + PaymentMethod    | Elements (split card iframes) | instant, CLI for webhooks, best docs |
| PayU       | yes      | card tokens (TOK_)          | Secure Form (iframe)          | sandbox, older docs, more forms      |
| Przelewy24 | yes      | via card add-on / one-click | mostly redirect               | sandbox needs registration           |
| Tpay       | yes      | card tokens                 | JS card encryption / redirect | sandbox, smaller ecosystem           |
| Adyen      | yes      | tokenization                | Components                    | test account by request, enterprise  |

**Choice: Stripe.** Reasons: test mode works right after sign-up; first-class
saved cards (`Customer` + `PaymentMethod`, `setup_future_usage`); split card
Elements let us lay out number / expiry / CVC exactly like the design;
3-D Secure (SCA, required in the EU by PSD2) is handled by Stripe.js; the
Stripe CLI forwards webhooks to localhost. BLIK / Przelewy24 can be added later
on the same PaymentIntent API — a natural replacement for "JB Pay".

## Theory to read first

- PCI DSS: SAQ A vs SAQ D — why we never accept a raw card number.
- PSD2 / SCA and 3-D Secure: why a payment can need an extra step in the
  browser and why "confirm" happens on the client.
- Stripe docs: PaymentIntents lifecycle (`requires_payment_method` →
  `requires_action` → `processing` → `succeeded`), Customers, PaymentMethods,
  `setup_future_usage`, split card Elements (`CardNumberElement` …),
  `stripe.confirmCardPayment`, webhooks + signature check, idempotency keys.
  Check every pattern against the current docs before writing it.
- Why the webhook, not the browser redirect, is the source of truth for
  "paid" (the user can close the tab after paying).
- Idempotency: Stripe retries webhooks and may send the same event twice.
- Snapshot pattern: an order copies names and prices from the cart, so a later
  price change does not change a paid order. The delivery address is a snapshot
  too: no addresses table is needed to place an order.
- MikroORM embeddables (`@Embeddable` / `@Embedded`): a value object stored as
  columns of its owner table (`address_street`, …), no own table or id.
- OWASP API1 (BOLA) again: a saved card / order id from the client is always
  checked against the current user's Stripe customer / `user_id`.

## Architecture (API)

Two new modules. Direction: `orders → payments`, `orders → cart`.
`payments` knows nothing about orders (no cycle).

### `modules/payments` — Stripe adapter + saved cards

- `stripe.client.ts`: a provider that builds `new Stripe(secretKey)` from
  `ConfigService` (`STRIPE_SECRET_KEY`). Pin `apiVersion`.
- Table `payment_customers`: `user_id` (PK, FK → users, cascade),
  `stripe_customer_id` (unique), `created_at`. Kept here, not on `users`, so
  the users module does not learn about Stripe.
- `PaymentsService` (exported — **needs your consent**):
  - `getOrCreateCustomer(userId)` — race-safe: `INSERT … ON CONFLICT DO NOTHING`
    then read; Stripe call uses idempotency key `customer-<userId>`.
  - `listCards(userId)` → `stripe.customers.listPaymentMethods(customer, { type: "card" })`
    mapped to `{ id, brand, last4, expMonth, expYear }`. Cards are **not**
    stored in our DB: Stripe is the source of truth.
  - `detachCard(userId, paymentMethodId)` — 404 if the card's `customer` is
    not this user's.
  - `createPaymentIntent({ userId, amount, orderId, paymentMethodId?, saveCard })`
    → `currency: "pln"`, `customer`, `metadata.orderId`,
    `setup_future_usage: "on_session"` when `saveCard`, `payment_method` when a
    saved card is used (ownership checked first), idempotency key `order-<orderId>`.
    Returns `{ paymentIntentId, clientSecret }`.
  - `constructWebhookEvent(rawBody, signature)` → `stripe.webhooks.constructEvent`
    with `STRIPE_WEBHOOK_SECRET`.
- `PaymentsController`: `GET /api/payments/cards`, `DELETE /api/payments/cards/:id`.

### `modules/orders` — minimal orders

- Tables:
  - `orders`: `id` uuid v7, `user_id` FK, `status` enum
    (`pending_payment` | `paid` | `payment_failed`), `total_price` int (grosze),
    `phone`, `stripe_payment_intent_id` (unique, nullable), `created_at`, `paid_at`;
    embedded `DeliveryAddress` → `address_street`, `address_house`,
    `address_apartment` (nullable), `address_courier_comment` (nullable).
  - `order_items`: `id`, `order_id` FK cascade, `product_size_id` FK (nullable,
    `set null`), snapshot `name`, `size`, `unit_price`, `quantity`.
- `OrdersService.placeOrder(userId, { phone, address, paymentMethodId?, saveCard })`,
  in `em.transactional()`:
  1. read the cart via `CartService` (export from `CartModule` — **needs your
     consent**); empty cart → 400;
  2. create order + items from the cart (prices come from the DB, never
     from the client), flush;
  3. `PaymentsService.createPaymentIntent(...)`, store its id on the order;
  4. return `{ orderId, clientSecret }`.
     Stripe minimum for PLN is 2.00 zł — reject smaller totals.
- `POST /api/orders`, `GET /api/orders/:id` (scoped by `user_id`, foreign → 404).
- `StripeWebhookController` (`POST /api/payments/webhook`, `@Public()`): lives
  in **orders**, because it changes orders; `payments` only verifies the
  signature. Handles:
  - `payment_intent.succeeded` → `UPDATE orders SET status='paid', paid_at=now()
    WHERE stripe_payment_intent_id=? AND status<>'paid'` (atomic, so a duplicate
    event is a no-op) + clear the user's cart, in one transaction;
  - `payment_intent.payment_failed` → `payment_failed` (the user can retry with
    another card: same PaymentIntent, new confirm).
  - Unknown events → 200 and ignore.
- Webhook signature needs the **raw body**: `NestFactory.create(AppModule, { rawBody: true })`
  in `main.ts` and the same option in the e2e bootstrap; read `req.rawBody`.
  Not via a global middleware in `app.setup.ts` (it would apply to all routes).

### Config

`config/env.validation.ts`: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
(both required strings). Web: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
You put the values into `.env` yourself (test keys from the Stripe dashboard;
the webhook secret from `stripe listen`).

### Migration

One migration: `payment_customers`, `orders`, `order_items`.
**Ask me before creating and applying it.**

## Contracts — `packages/types/src/payments.d.ts`, `orders.d.ts`

```ts
export interface SavedCardResponse {
  id: string; // Stripe PaymentMethod id, pm_…
  brand: string; // "visa" | "mastercard" | …
  last4: string;
  expMonth: number;
  expYear: number;
}

export interface DeliveryAddress {
  street: string;
  house: string;
  apartment?: string; // absent for a private house
  courierComment?: string;
}

/** POST /api/orders */
export interface PlaceOrderRequest {
  phone: string;
  address: DeliveryAddress;
  paymentMethodId?: string; // a saved card; absent → new card on the client
  saveCard: boolean; // !payWithoutBinding; ignored for a saved card
}
export interface PlaceOrderResponse {
  orderId: string;
  clientSecret: string; // PaymentIntent client secret, for Stripe.js only
}

export type OrderStatus = "pending_payment" | "paid" | "payment_failed";
export interface OrderResponse {
  id: string;
  status: OrderStatus;
  totalPrice: number; // grosze
  createdAt: string;
  address: DeliveryAddress;
  items: { name: string; size: string; unitPrice: number; quantity: number }[];
}
```

## Web (`apps/web`)

Packages: `@stripe/stripe-js`, `@stripe/react-stripe-js`.

- `features/payments`: `StripeProvider` (`<Elements>` with `loadStripe` called
  once at module level, `appearance` matching our tokens), `useSavedCards`
  (TanStack Query, `GET /api/payments/cards`), `SavedCardTile`,
  `NewCardFields` (split `CardNumberElement` / `CardExpiryElement` /
  `CardCvcElement` styled as our inputs).
- `CheckoutSummary` "Карта для оплаты": saved card tiles + "Новая карта"
  tile as a radio group. Selecting "Новая карта" shows `NewCardFields`.
  "Оплатить без привязки" only applies to a new card.
- `useCheckoutForm` (logic stays in the hook, components only render):
  `selectedCard: "new" | pm_id`; submit →
  1. `POST /api/orders`;
  2. `stripe.confirmCardPayment(clientSecret, { payment_method: pm_id | { card: cardNumberElement } })`
     — Stripe.js shows 3-D Secure if needed;
  3. on success → `/orders/:id`; on error → show Stripe's message, stay on
     the page (retry confirms the same intent).
- `app/(protected)/orders/[id]/page.tsx`: order result. Shows "оплачен" or
  "обрабатываем" and refetches `GET /api/orders/:id` until the webhook marks
  it paid.
- Address fields (street, house, apartment, comment for the courier) in
  `CheckoutValues` and the checkout form. **The design has no address block**:
  agree on its layout before building it. Saved addresses (an addresses API)
  stay a separate plan.
- `canSubmit`: cart not empty + phone and address filled + a card chosen /
  card fields complete.
- "JB Pay" tile: disabled.

## Implementation order

1. Stripe account (test), keys into `.env`, `stripe` CLI installed.
2. API: env validation → `payments` module (customer, cards) → migration
   (ask) → `orders` module → webhook + `rawBody`.
3. `packages/types` contracts.
4. Web: provider + saved cards → new card fields → checkout submit → order page.
5. Docs: `apps/api/docs/architecture.md` (payments/orders, webhook rule,
   raw body), `apps/web/docs/architecture.md` (Stripe provider placement).

## Verification

- Unit (Vitest): `OrdersService.placeOrder` (snapshot prices from DB, empty
  cart 400, foreign card 404, `setup_future_usage` only when `saveCard`),
  webhook handler idempotency (same event twice → one update, cart cleared once).
  Stripe client mocked. Mutation-check the tests (break a copy, run, restore).
- e2e (`apps/api/test/orders.e2e-spec.ts`): place order → signed fake webhook
  (`stripe.webhooks.generateTestHeaderString`) → order `paid`, cart empty;
  bad signature → 400.
- Manual with `stripe listen --forward-to localhost:3000/api/payments/webhook`:
  - `4242 4242 4242 4242` + save → paid, card appears as a tile;
  - pay again with the saved tile → paid without entering the card;
  - `4000 0027 6000 3184` → 3-D Secure modal → paid;
  - `4000 0000 0000 9995` → declined message, order `payment_failed`, retry works;
  - "Оплатить без привязки" → paid, no new tile.
- `pnpm format:check`, lint, typecheck in both apps.

## Suggested commits

- `feat(api): add payments module with Stripe customers and saved cards`
- `feat(api): add orders with Stripe payment intents and webhook`
- `feat(web): pay for orders by card on checkout`
