# Plan: cart (API + web, no checkout)

## Context

The menu is live (`GET /api/products`), but the cart is a stub:
`CartButton` on the home page shows a hardcoded total (`124000`) and the
"+" button on `ProductCard` does nothing. This plan adds a real cart.

Decisions (agreed):

- **Storage:** server only, signed-in users only. A guest who presses "+"
  or the cart button goes to `/login?redirect=/`.
- **Cart item:** a product in its **default size** (the cheapest one, the
  same price the card shows as "от …"). No crust, no toppings, no picker modal.
- **Scope:** API + web. Checkout / orders is a separate plan.

Status: done. API, web and docs implemented; manual browser check pending.

Copy of this file: to `docs/plans/cart.md` (same format as
`jwt-refresh-token.md`).

## Theory to read first

- DDD aggregate & aggregate root: why `CartItem` gets a repository and
  `ProductSize` does not (already in `apps/api/docs/architecture.md` → Repositories).
- PostgreSQL `INSERT … ON CONFLICT … DO UPDATE` and why "find → +1 → flush"
  loses an update when two "+" clicks race (architecture.md → Counters).
- MikroORM 7 docs → QueryBuilder `insert().onConflict().merge()` and `raw()`.
- OWASP API Security Top 10, **API1: Broken Object Level Authorization**:
  every item lookup is scoped by `userId`; a foreign item is 404, not 403.
- Why the price is never sent by the client: it is always read from
  `product_sizes` on the server.
- React Server Components: passing a render function between **server**
  components (allowed) vs into a client component (not serializable).
- TanStack Query v5 → `useMutation`, `setQueryData`, `enabled`.

## Data model

One new table, `cart_items` — the user's cart is "all rows with my `user_id`",
so there is no `carts` table (nothing to store on it yet; checkout can add one).

| column            | type        | notes                                   |
| ----------------- | ----------- | --------------------------------------- |
| `id`              | uuid (v7)   | PK                                      |
| `user_id`         | uuid        | FK → users, `on delete cascade`, index  |
| `product_size_id` | uuid        | FK → product_sizes, `on delete cascade` |
| `quantity`        | integer     | `check (quantity between 1 and 99)`     |
| `created_at`      | timestamptz | display order                           |

`unique (user_id, product_size_id)` — the target of `ON CONFLICT`, and the
reason the same pizza is one row with `quantity`, not N rows.

Why `product_size_id`, not `product_id`: the price lives on the size; it also
leaves the door open for a size picker without a data migration.

**Migration: ask me before creating and applying it.**

## Contracts — `packages/types/src/cart.d.ts`

```ts
/** POST /api/cart/items */
export interface AddCartItemRequest {
  productId: string;
}
/** PATCH /api/cart/items/:itemId */
export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartItemResponse {
  id: string; // cart item id
  productId: string;
  name: string;
  img: string;
  size: string; // size type, e.g. "small"
  unitPrice: number; // grosze
  quantity: number;
  linePrice: number; // unitPrice * quantity
}

/** Every cart endpoint returns the whole cart. */
export interface CartResponse {
  items: CartItemResponse[];
  totalQuantity: number;
  totalPrice: number; // grosze
}
```

Add `export type * from "./cart.js"` to `index.d.ts`.

## API — `apps/api/src/modules/cart/` (flat module)

```
cart.module.ts
cart.controller.ts
cart.service.ts + .spec.ts
cart-item.entity.ts
cart-item.repository.ts
cart.mapper.ts + .spec.ts
dto/add-cart-item.dto.ts        implements AddCartItemRequest  (@IsUUID)
dto/update-cart-item.dto.ts     implements UpdateCartItemRequest (@IsInt @Min(1) @Max(99))
dto/cart-item-params.dto.ts     { itemId } @IsUUID
dto/cart-item-response.dto.ts   implements CartItemResponse
dto/cart-response.dto.ts        implements CartResponse (@Type(() => CartItemResponseDto))
```

### Endpoints (protected by the global guard, no `@Public()`)

| method | path                  | does                                              |
| ------ | --------------------- | ------------------------------------------------- |
| GET    | `/cart`               | the cart (empty cart = `items: []`, totals 0)     |
| POST   | `/cart/items`         | add the product's default size, or `quantity + 1` |
| PATCH  | `/cart/items/:itemId` | set quantity (1–99)                               |
| DELETE | `/cart/items/:itemId` | remove the item                                   |

All return `CartResponse`, so the web writes it into the cache with no refetch.
The controller reads the user with `@CurrentUserId()` (`common/decorators`).

### Steps

1. **Entity** `CartItem`: `@ManyToOne(() => User)` and
   `@ManyToOne(() => ProductSize)` — importing another module's entity is the
   allowed exception for relations. Register it in `database/orm.config.ts`.
2. **Products module** gets `ProductsService.getDefaultSize(productId): Promise<ProductSize>`
   (cheapest size, `NotFoundException` if the product or its sizes are missing)
   backed by `ProductRepository.findCheapestSize(productId)`.
   - ⚠️ **Needs your consent:** add `ProductsService` to `ProductsModule.exports`
     and import `ProductsModule` in `CartModule`. That is the only legal way for
     cart to read products (no foreign repositories).
   - Pitfall: `product.repository.ts` must not value-import `ProductSize`
     (runtime cycle `product-size.entity → product.entity → product.repository`).
     Query by entity name or with `this.em.createQueryBuilder("ProductSize")`.
3. **Repository** `CartItemRepository`:
   - `findByUser(userId)` — populate `productSize.product`, order by `createdAt`;
   - `findOneByIdAndUser(itemId, userId)` — ownership check in the query;
   - `addOrIncrement(userId, productSizeId)` — one atomic
     `INSERT … ON CONFLICT (user_id, product_size_id) DO UPDATE SET quantity = cart_items.quantity + 1`
     (cap at 99 with `least(…, 99)`). Bypasses the Unit of Work → covered by e2e.
4. **Service** `CartService`:
   - `getCart(userId)` → items → totals → `CartMapper.toResponse`;
   - `addItem(userId, dto)` → `getDefaultSize` → `addOrIncrement` → `getCart`;
   - `updateItem(userId, itemId, dto)` → `findOneByIdAndUser` (404) → set quantity → flush → `getCart`;
   - `removeItem(userId, itemId)` → same lookup → `remove().flush()` → `getCart`.
   - Totals (`linePrice`, `totalPrice`, `totalQuantity`) are business logic → service.
5. **Mapper** `CartMapper.toResponse(items, totals)` with
   `plainToInstance(..., { excludeExtraneousValues: true })`; flattened fields
   (`name`, `img`, `unitPrice`, …) via `@Expose()` + `@Transform` from the
   serialized `productSize.product`.
6. **Module** `CartModule` (controller, service, `MikroOrmModule.forFeature([CartItem])`),
   import into `AppModule`. Nothing goes to `CartModule.exports`.
7. **Tests**
   - `cart.service.spec.ts` (repository + `ProductsService` mocked): totals,
     404 on foreign/unknown item, add calls `getDefaultSize` + `addOrIncrement`.
   - `cart.mapper.spec.ts`: exact shape with `toStrictEqual`.
   - `test/cart.e2e-spec.ts`: guest → 401; empty cart; add → item with the
     cheapest size; add twice → `quantity: 2`; **10 parallel adds → `quantity: 10`**
     (proves the atomic upsert); patch; delete; another user's item → 404;
     unknown product / product without sizes → 404; invalid body → 400.
   - Mutation-check each test (break the code from a copy, run, restore).

## Web — `apps/web/src/features/cart/`

```
cart.api.ts           CartApi class over `http` (ky): getCart, addItem, updateItem, removeItem
cart.queries.ts       CART_QUERIES = { all, current }  (flat, one query)
cart.types.ts         only if a UI type differs from CartResponse
hooks/useAddCartItem.ts, useUpdateCartItem.ts, useRemoveCartItem.ts
                      useMutation → onSuccess: setQueryData(CART_QUERIES.current().queryKey, cart)
hooks/useCart.ts      useQuery(CART_QUERIES.current()) enabled only for a signed-in user
components/CartButton.tsx     (exists) client; total from useCart; opens the drawer;
                              guest → Link to login
components/CartDrawer.tsx     shadcn Drawer (from the right): list, totals, empty state
components/CartItemRow.tsx    image, name, size, − qty +, remove
components/CartAddButton.tsx  the "+ от 29,99 zł" button; guest → login with redirect
index.ts                      CartButton, CartAddButton
```

### Steps

1. **Know who is signed in.** The cart query must not fire for a guest (a
   guaranteed 401 + a pointless refresh attempt). `AUTH_QUERIES.me()` is
   already hydrated into the cache by `AuthUserHydrator`.
   Add a small `useCurrentUser()` hook to `features/auth` and export it from
   `@/features/auth`. Direction cart → auth; auth never imports cart → no cycle
   (check with madge).
2. `cart.api.ts`, `cart.queries.ts`, the hooks.
3. **Connect "+" to the cart without products importing cart** (composition,
   architecture.md → "Prefer composition"):
   `ProductCatalog` → `ProductSection` → `ProductCard` take an optional
   `renderAction?: (product: Product) => ReactNode`; the card renders it in
   place of the current static button. All three are server components, so a
   function prop is fine. `app/(main)/page.tsx` passes
   `(product) => <CartAddButton productId={product.id} priceFrom={product.priceFrom} />`.
   Only static categories (no API ids yet) keep the plain button — or no action.
4. `CartButton` drops the `total` prop and reads `useCart()`; remove the
   hardcoded `124000` from the page. While loading: same-size skeleton (no layout shift).
5. `CartDrawer` + `CartItemRow`: add `drawer` with the shadcn CLI
   (`pnpm dlx shadcn@latest add drawer` in `apps/web`, style `base-nova`).
   - Before adding, check what the CLI generates (`--dry-run` / `--view`): the
     classic shadcn drawer is built on `vaul` (Radix Dialog), while
     `@base-ui/react` 1.9 (already installed) ships its own `Drawer`.
     Prefer the Base UI one: one primitive library, no extra dependency.
     Check the API (`Drawer.Root`, swipe direction, `modal`) against the Base UI docs.
   - Open from the right on desktop (`swipeDirection` / side), full-height;
     the cart button is the trigger.
   - Why drawer, not dialog: the cart is a side panel over the menu that the
     user can swipe away on mobile; a focus trap and `Esc` come from the primitive.
6. Stale data across users is already handled: login clears the query cache,
   logout does a full reload (architecture.md → Protected pages).
7. Tests (Vitest) for any pure helper you extract; component behaviour is
   checked manually (see Verification).

## Docs

- `apps/api/docs/architecture.md`: nothing structural changes; optionally add
  the cart as an example of "atomic upsert instead of read-modify-flush".
- `apps/web/docs/architecture.md`: one line under "Dependency rules" on the
  `renderAction` slot as the way products and cart are composed.

## Verification

From the repo root:

```sh
pnpm format:check
pnpm --filter @khrumko-pizza/api lint && pnpm --filter @khrumko-pizza/api typecheck
pnpm --filter @khrumko-pizza/api test && pnpm --filter @khrumko-pizza/api test:e2e
npx madge --circular --extensions ts --ts-config apps/api/tsconfig.json apps/api/src
pnpm --filter @khrumko-pizza/web lint && pnpm --filter @khrumko-pizza/web typecheck && pnpm --filter @khrumko-pizza/web test
cd apps/web && npx madge --circular --extensions ts,tsx --ts-config tsconfig.json src
```

Manual (web 5173, api 3000):

1. Guest: no `GET /api/cart` in the Network tab; "+" and the cart button lead to `/login?redirect=/`.
2. Log in → "+" on a pizza → button total = its "от" price; "+" again → qty 2.
3. Open the drawer (and swipe/`Esc` to close it): −/+ and remove update the total; empty state after removing all.
4. Reload → cart persists; log out → log in as another user → empty cart.
5. `psql`: `select * from cart_items;` — one row per product, quantity matches.

## Commits (you make them)

- `feat(api): add cart module with atomic add-to-cart`
- `feat(web): add cart drawer and add-to-cart button`
