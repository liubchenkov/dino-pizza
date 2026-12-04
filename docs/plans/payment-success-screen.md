# Plan: payment success screen ("Заказ принят")

Design: [Figma node 40017015-1216](https://www.figma.com/design/VSGHtqqh8cSEGpVLOsyP08/Juniors-Bootcamp-UI-kit--Copy-?node-id=40017015-1216).
It replaces `PaymentSuccess` on `/checkout/[orderId]`. Review after each step.

## Decisions

- Shown right after `confirmCardPayment` succeeds on the client; the webhook
  marks the order `paid` in the background. The status is not shown.
- Title: "Заказ №<last 6 chars of the UUID, uppercase> готовится".
- Item images come from the API (no migration).
- One button, "Посмотреть меню" → home. "Перейти в мои заказы" is hidden
  until an orders page exists.
- Item description: size and quantity (as on checkout). Dough and toppings
  from the design do not exist in the app.
- Amounts in zł, not ₽.

## Step 1 — API: `img` on order items

- `packages/types/src/orders.d.ts`: `OrderItemResponse.img: string | null`.
  `null` because `order_items.product_size_id` is `set null` when a product
  is deleted; the snapshot (name, price) survives, the image does not.
- `OrderRepository.findOneWithItemsByIdAndUser`: populate
  `items.productSize.product` (update the `OrderWithItems` type).
- `OrderItemResponseDto.img`: `@Expose()` + `@Transform` reading
  `productSize?.product.img ?? null` (same flattening as
  `CartItemResponseDto`); `OrderMapper.toResponse` serializes the new populate.
- Tests: mapper spec (img, and `null` without a product size), service spec
  if the populate changes the call, e2e `GET /orders/:orderId` returns `img`.

## Step 2 — Web data

- `payments.api.ts`: `getOrder(orderId)` → `GET orders/:orderId`
  (`OrderResponse`); `PAYMENT_QUERIES.order(orderId)`. Stays in payments
  until a second consumer (orders page) needs it.
- Reload before the webhook: `GET /orders/:orderId/payment` still returns a
  secret for a paid intent. In `usePaymentForm`, when it loads, ask Stripe
  `stripe.retrievePaymentIntent(clientSecret)`; `status === "succeeded"` →
  `isPaid`. Check the API in the Stripe.js docs.

## Step 3 — Web screen

- `features/payments/hooks/usePaymentSuccess.ts`: order query, derived
  values (order number, address line, date), loading and error states.
- `features/payments/components/PaymentSuccess.tsx` renders the design:
  - breadcrumb "Корзина › Оформление заказа › Заказ принят" from
    `shared/ui/breadcrumb`;
  - title (`Heading`, 32/40 bold);
  - items: image 66×69, line price, name, size label (`getSizeLabel` from
    `@/features/cart`), separators between items (as `CheckoutItems`);
  - "Сумма" (24/32), "Адрес доставки", "Доставка: Бесплатно",
    "Дата заказа" (from `createdAt`);
  - button "Посмотреть меню" (`buttonVariants`, 374 wide, 52 high).
- Layout: the success screen is left-aligned and wider than the payment
  form, so `PaymentForm` must not wrap it in the `max-w-[418px]` column.
- Helpers in `features/payments/lib/` with unit tests:
  `formatOrderNumber(id)`, `formatDeliveryAddress(address)`
  (`"<street>, <house>"` + `", кв. <apartment>"`).
- `formatOrderDate` gets a second consumer → move it from
  `features/checkout/lib` to `shared/lib` with its spec.

## Checks

- api: format, lint, typecheck, unit, e2e, madge. web: typecheck, lint,
  unit, madge.
- Manual: pay with `4242…` → screen matches the design; reload → same
  screen; "Посмотреть меню" → home with an empty cart badge.

## Commits

- `feat(api): add product image to order items`
- `feat(web): add order accepted screen after payment`
