# Plan: card payments with saved cards (orders + payments, API + web)

## Context

The checkout page (`apps/web/src/features/checkout`) is built from the design
but inert: the "Картой" / "JB Pay" tiles, the "Новая карта" tile, the
"Оплатить без привязки" checkbox and the submit button do nothing
(`useCheckoutForm` → `canSubmit: false`). There is no orders API, so there
is nothing to pay for yet.

Goal: a signed-in user turns the cart into an order on the checkout page and
pays for it by card on **our own payment page** — either with a new card
(optionally saved) or with one of their saved cards, chosen on checkout as
tiles like in the design.

Decisions (agreed):

- Pet project: provider **test mode only**, no real merchant account / KYC.
- Market: Poland, currency **PLN**, amounts in grosze (already the unit
  everywhere in the code).
- Card fields are drawn in our UI, but they are **provider iframes**: the
  card number never touches our servers (PCI DSS SAQ A).
- "JB Pay" stays a disabled placeholder.
- This plan includes a **minimal orders** module (payment needs an order).

Copy of this file: to `docs/plans/payments.md` (same format as `cart.md`).

## Design

Target look (Figma, Juniors Bootcamp UI kit, copy). All three are one
narrow column: title, "Оплата сервиса" + PIZZA logo, "Сумма", "Номер
заказа", a black full-width button and the note "Оплата не является
реальной, списание денежных средств не производится" (fits test mode).

- [Payment, new card](https://www.figma.com/design/VSGHtqqh8cSEGpVLOsyP08/Juniors-Bootcamp-UI-kit--Copy-?node-id=40017011-1178):
  "Оплата покупки", grey card block with "Номер карты*", "Срок*", "CVV*",
  button "Оплатить 1240 ₽".
- [Payment, saved card](https://www.figma.com/design/VSGHtqqh8cSEGpVLOsyP08/Juniors-Bootcamp-UI-kit--Copy-?node-id=40017011-1230):
  "Введите CVV-код выбранной карты", a "CVV*" field, the chosen card drawn
  as a Juniors Bootcamp card ("Карта", "\*0000"), button "Оплатить 1240 ₽".
- [Payment succeeded](https://www.figma.com/design/VSGHtqqh8cSEGpVLOsyP08/Juniors-Bootcamp-UI-kit--Copy-?node-id=40017011-1205):
  green check + "Оплата прошла успешно", sum and order number, button
  "Вернуться на сайт".

The design is a guide, not a spec: build roughly like this, but it may miss
things. Where it is silent or does not fit the flow below, the plan decides;
agree on bigger gaps before building them. Known gaps and mismatches:

- It is a **separate payment page** opened after the order exists (it shows
  the order number), not card fields on the checkout page. The card itself
  (saved tile or "Новая карта") and "Оплатить без привязки" are still chosen
  on checkout.
- Amounts are in ₽: we show **zł** (PLN).
- "Номер заказа 4391" is a short number: for now we show the order id from
  the DB (UUID) as is. A friendlier number can come later.
- Not drawn: card errors / declined card, 3-D Secure (Stripe.js opens its
  own modal), "processing" while the webhook has not arrived, a failed
  order, loading states, the delivery address block on checkout.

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
    For a saved card also `payment_method_options.card.require_cvc_recollection: true`:
    the design asks for the CVV of the chosen card (check the option in the
    current Stripe docs, "CVC recollection").
    Returns `{ paymentIntentId, clientSecret }`.
  - `getPaymentIntent(paymentIntentId)` → `stripe.paymentIntents.retrieve`:
    the payment page gets the client secret from here, so it never travels
    in a URL.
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
  4. return `{ orderId }`.
     Stripe minimum for PLN is 2.00 zł — reject smaller totals.
- `POST /api/orders`, `GET /api/orders/:id` (scoped by `user_id`, foreign → 404).
- `GET /api/orders/:id/payment` (same scoping): what the payment page needs —
  `{ amount, clientSecret, card }`, where `card` is `{ brand, last4 }` of the
  saved card chosen on checkout or `null` for a new card. Only while the
  order is `pending_payment` / `payment_failed`; a paid order → 409.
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
}

/** GET /api/orders/:id/payment */
export interface OrderPaymentResponse {
  amount: number; // grosze
  clientSecret: string; // PaymentIntent client secret, for Stripe.js only
  card: { brand: string; last4: string } | null; // null → new card fields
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

Three steps, see [Design](#design): checkout → payment page → result page.

- `features/payments`: `StripeProvider` (`<Elements>` with `loadStripe` called
  once at module level, `appearance` matching our inputs), `useSavedCards`
  (TanStack Query, `GET /api/payments/cards`), `SavedCardTile`,
  `NewCardFields` (split `CardNumberElement` / `CardExpiryElement` /
  `CardCvcElement` in the grey block, labels "Номер карты*", "Срок*",
  "CVV*"), `SavedCardPayment` ("Введите CVV-код выбранной карты", a
  `CardCvcElement` and the chosen card drawn as in the design: brand, `*last4`).
- Checkout, `CheckoutSummary` "Карта для оплаты": saved card tiles +
  "Новая карта" tile as a radio group. "Оплатить без привязки" only applies
  to a new card. No card fields here.
- `useCheckoutForm` (logic stays in the hook, components only render):
  `selectedCard: "new" | pm_id`; submit → `POST /api/orders` →
  `router.push(/orders/:id/pay)`.
- `app/(protected)/orders/[id]/pay/page.tsx` — payment page (design frames
  "new card" / "saved card"). `usePayOrder` loads `GET /api/orders/:id/payment`
  and shows `NewCardFields` when `card` is `null`, `SavedCardPayment`
  otherwise. "Оплатить {amount} zł" →
  `stripe.confirmCardPayment(clientSecret, …)`:
  - new card: `{ payment_method: { card: cardNumberElement } }`;
  - saved card: `{ payment_method: pm_id, payment_method_options: { card: { cvc: cardCvcElement } } }`
    (check against the Stripe docs).
    Stripe.js shows 3-D Secure if needed. Success → `/orders/:id`; error →
    Stripe's message under the fields, stay on the page (retry confirms the
    same intent). A paid order (409) → redirect to `/orders/:id`.
- `app/(protected)/orders/[id]/page.tsx` — result page. "Оплата прошла
  успешно" (design) only once the order is `paid`: the webhook is the source
  of truth. Until then "Обрабатываем платёж" and refetch `GET /api/orders/:id`;
  `payment_failed` → a message and a link back to `/orders/:id/pay`.
  "Вернуться на сайт" → `/`. Not in the design: agree on those two states.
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
4. Web: provider + saved cards → checkout submit → payment page (new card,
   then saved card + CVV) → result page.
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
  - pay again with the saved tile → only the CVV is asked → paid;
  - `4000 0027 6000 3184` → 3-D Secure modal → paid;
  - `4000 0000 0000 9995` → declined message, order `payment_failed`, retry works;
  - "Оплатить без привязки" → paid, no new tile.
- `pnpm format:check`, lint, typecheck in both apps.

## Suggested commits

- `feat(api): add payments module with Stripe customers and saved cards`
- `feat(api): add orders with Stripe payment intents and webhook`
- `feat(web): pay for orders by card on a payment page`
