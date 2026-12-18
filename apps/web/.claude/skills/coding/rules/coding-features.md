---
title: Organize code as isolated features and vertical domain slices
impact: HIGH
impactDescription: keeps features independent, prevents circular imports, and keeps high cohesion with low coupling
tags: frontend, architecture, features, modules, imports, dependency-injection
---

# Features and Vertical Slices

This rule refines the module guidance in [architecture](coding-architecture.md). A project's established structure takes precedence; apply this rule to new code and when the project already follows it.

## One feature, one folder

Every new feature gets its own folder named after it in `camelCase` (`newFeature/`). Everything that belongs only to that feature lives inside it: components, hooks, helpers, constants, types, API calls, tests. Expose its public API through `index.ts`; nothing outside the feature imports its internal files.

```
src/features/
└── newFeature/
    ├── components/
    ├── hooks/
    ├── helpers/
    ├── constants/
    └── index.ts
```

## Vertical slices for a domain

When several features belong to the same domain (`cart`, `users`, `orders`), group them into one vertical slice named after the domain. Code shared by the slice's features (domain types, API client, store, common UI) is the slice's shared code.

Keep shared code flat by default: put its category folders (`components/`, `api/`, `hooks/`, `types/`, ...) directly in the slice root, next to the feature folders. Create only the categories the slice actually needs.

```
src/features/
└── cart/
    ├── addToCart/       # feature
    ├── cartSummary/     # feature
    ├── api/             # shared: cart API
    ├── components/      # shared: common cart UI
    ├── types/           # shared: cart types
    └── index.ts         # public API of the slice
```

Wrap the shared category folders into a `shared/` folder only when there are really many of them and they become hard to tell apart from the feature folders. Do not create `shared/` up front.

```
src/features/
└── cart/
    ├── addToCart/
    ├── cartSummary/
    ├── shared/
    │   ├── api/
    │   ├── components/
    │   ├── constants/
    │   ├── helpers/
    │   ├── hooks/
    │   ├── store/
    │   └── types/
    └── index.ts
```

Imports flow in one direction only:

```
pages  →  slice features  →  slice shared code  →  global shared (src/utils, src/shared)
```

- A feature may import from its own slice's shared code and from global shared code.
- Slice shared code never imports from a feature, and global shared code never imports from any feature.
- Code outside the slice imports only from the slice's `index.ts`.

## Features never import each other

A feature must not import another feature directly, whether it is in the same slice or in a different one. When a feature needs data or UI from a neighbouring feature, the composing layer (usually a page) injects it:

- **Render prop or slot** for UI: the feature accepts `renderX` / a `ReactNode` prop and renders what it is given.
- **Dependency injection** for data and behavior: the feature accepts a value, a callback or a hook through props (or a context that the page provides).

If two features keep needing the same thing, move it into the slice's shared code (same domain) or into global shared code (cross-domain) instead of linking the features.

**Incorrect:**

```tsx
// features/cart/cartSummary/components/CartSummary.tsx
import { ProductCard } from "@/features/catalog/productCard/components/ProductCard"
import { useCurrentUser } from "@/features/users/profile/hooks/useProfile"

export const CartSummary = ({ items }: CartSummaryProps) => {
  const user = useCurrentUser()

  return (
    <section>
      {items.map((item) => (
        <ProductCard key={item.id} product={item.product} />
      ))}
      <p>{user.discount}%</p>
    </section>
  )
}
```

Two cross-feature imports, one of them into another feature's internal file. Changing `productCard` or `profile` can now break the cart, and a reverse import would create a cycle.

**Correct:**

```tsx
// features/cart/cartSummary/components/CartSummary.tsx
import type { CartItem } from "../../types"

interface CartSummaryProps {
  items: CartItem[]
  discount: number
  renderItem: (item: CartItem) => ReactNode
}

export const CartSummary = ({ items, discount, renderItem }: CartSummaryProps) => (
  <section>
    {items.map((item) => (
      <Fragment key={item.id}>{renderItem(item)}</Fragment>
    ))}
    <p>{discount}%</p>
  </section>
)

// pages/CartPage.tsx — the page composes features
import { CartSummary, useCart } from "@/features/cart"
import { ProductCard } from "@/features/catalog"
import { useProfile } from "@/features/users"

export const CartPage = () => {
  const cart = useCart()
  const profile = useProfile()

  return (
    <CartSummary
      items={cart.state.items}
      discount={profile.state.discount}
      renderItem={(item) => <ProductCard product={item.product} />}
    />
  )
}
```

`CartSummary` depends only on its own slice. The page is the only place that knows about all three features.
