# Architecture: feature-based modules

## Core idea

All domain code lives in `src/features/`. Each feature is a self-contained
module (similar to a NestJS module). Code that is not domain-specific
(page layout, header, sidebar) lives in `src/layout/`. Code that is needed
everywhere and belongs to no domain lives in `src/shared/`.

## Structure

```
src/
  features/
    auth/
      components/
      api/
      lib/
      hooks/
      types.ts
      index.ts          # public API of the feature
    todo-list/
      components/       # shared between todo-list sub-features
      api/
      lib/
      todoListFilters/  # sub-feature
        components/
        lib/
        index.ts
      index.ts
  layout/
    Header/
    Sidebar/
  shared/
    ui/                 # shadcn components
    lib/                # generic utils (cn, formatters, ...)
    api/                # http client, base config
    config/             # app-wide settings (routes.ts: ROUTES)
```

## Where does new code go?

1. Belongs to one domain (auth, todos, ...) → inside that feature.
2. Pure UI composition of the page (header, layout, nav) → `src/layout/`.
3. Generic, domain-free code (UI kit, utils, http client) → `src/shared/`.
   `shared` must never import from `features` or `layout`.
   Exception: the browser token refresh in `shared/api/http.api.ts` knows the
   auth endpoints (`auth/refresh`, `auth/login`). It is middleware of the
   http client that every feature uses, so it lives in the client, as the FSD
   auth guide allows. It still imports nothing from `features`. Keep all other
   auth logic in `features/auth`.
4. Inside a feature, use layers: `components/`, `api/`, `lib/`, `hooks/`.
   Only create a layer folder when there is something to put in it.
5. A distinct sub-area of a feature grows large → create a sub-feature
   folder inside the parent (`todo-list/todoListFilters/`) with the same layer structure.
   If it makes no sense without the parent, it is a sub-feature;
   otherwise it is a new top-level feature.
6. Code shared between sub-features goes UP to the parent feature's layers,
   never sideways into a sibling sub-feature.
7. Move code up only when a second consumer actually needs it, not in advance.

## Pages / routes

Pages are thin: they compose components from features and layout,
and contain no business logic.

Page paths are written only in `ROUTES` (`@/shared/config/routes`), never
as string literals. `typedRoutes` is on and `ROUTES` is checked with
`satisfies Record<string, Route>`, so renaming a page without updating
`ROUTES` fails `pnpm typecheck`. A path built at runtime needs
`as Route` (see `getSafeRedirect`).

### Public pages and the current user

The site is public: the menu is for guests too. The header shows "Log in"
to a guest and the user's name with "Выйти" to a signed-in user.

- On public pages the user is loaded **in the browser**, not on the server:
  `useCurrentUser()` (`useQuery(AUTH_QUERIES.me())`) returns `undefined`
  while `/auth/me` is in flight, `null` for a guest (the query turns 401
  into `null`) and the user otherwise. Public pages read no `cookies()`,
  so they stay in the static shell.
- A client component rendered on the server must give the same markup on
  the server and on its first client render: the server never knows the
  user. React does not patch attributes that differ at hydration (a
  `disabled` from the server stays in the DOM). So:
  - `AuthUserMenu` renders a placeholder of the content's size for
    `undefined`, "Log in" for `null`, the name and "Выйти" for a user;
  - actions do not depend on the user in markup: `CartAddButton` and
    `CartButton` look the same for everyone and decide on click (a guest
    goes to login, a 401 from the API too).
- Component logic lives in a feature hook (`useAuthUserMenu`,
  `useCartButton`, `useCartItemRow`); the component only renders what the
  hook returns.

### Protected pages

- `src/proxy.ts` redirects to `/login` when there is no session cookie, but
  only for the paths listed in `PROTECTED_PATHS` (and everything under them).
  Add a path there together with the page.
  This is only an optimistic check: it does not know whether the session
  is still valid.
- The access cookie (`sid`) disappears when the 15-minute token expires.
  Refreshing it happens in two places:
  - SSR: `proxy.ts` calls `refreshSessionCookies()` (`@/features/auth/server`)
    on every page. When it sees `rt` without `sid`, it refreshes and copies the
    new cookies to the browser response and to the current request (so
    `getCurrentUser()` sees them in this render).
    If the API rejects the refresh (401), its cookie clearing is forwarded to
    the browser, so a dead `rt` is not retried on every page, and a
    protected page redirects to `/login`. If the API is down, the error is
    logged and the page renders as for a guest.
    A refresh has two outcomes only: a parallel refresh with the same `rt`
    (two tabs, or proxy + browser) gets a new `sid` without `rt` from the API;
    the browser keeps the `rt` set by the request that won.
  - Browser: `shared/api/http.api.ts` answers a 401 with one shared refresh
    (single-flight) and retries the request once. If the refresh fails, the
    original 401 reaches `AuthSessionWatcher`.
- The real check is on the server, in `@/features/auth/server`:
  - `getCurrentUser()` asks the API (`/auth/me`, forwarding the cookie) and
    returns `User | null`. It is wrapped in React `cache()`, so any number of
    calls in one render make one request.
  - `requireUser()` returns `User` or redirects to `/login`.
  - Both read `cookies()`, so with `cacheComponents` they must run inside
    `<Suspense>`.
- `AuthSessionWatcher` (client, `@/features/auth`) is mounted once in the
  layout of the protected group, next to the header. It renders nothing and
  sends the user to `/login` when the session is gone: `/auth/me` returns
  `null` on load (a cookie is there, the session is not), or ANY query or
  mutation gets a 401 later (it subscribes to the whole query and mutation
  cache, not to its children). Feature code does not handle 401 itself. It
  is mounted only in the protected group, so expected 401s on guest pages
  (wrong password, `/auth/me` of a guest) are not caught.
- The protected layout reads no `cookies()` and puts no user into the
  React Query cache: the header loads it in the browser, as on public pages.
  With a dead session the static part of the page shows for a moment before
  the watcher redirects; it is public by definition, so nothing leaks.
- Who catches what:
  - no session cookie → `proxy.ts`, before rendering;
  - private data on a page → `requireUser()` in the page;
  - a dead session on load or mid-use → `AuthSessionWatcher`;
  - access to the data itself → the API, always.
- A new session (login, register) clears the React Query cache, so data of
  a previous user never shows up.
- With `cacheComponents`, Next does not unmount a page on navigation, it
  hides it with React `<Activity>` and keeps its state. So:
  - logout and a lost session (401) use a full reload
    (`window.location.replace`), not `router.replace`: it wipes hidden pages
    and the query cache of the previous user;
  - forms whose state must not survive leaving the page (login, register)
    reset themselves in a `useLayoutEffect` cleanup.
- A page, server action or route handler that touches data on the server
  calls `await requireUser()` itself, next to the data. A layout check alone
  is not enough: layouts do not re-render on client navigation, and server
  actions are public endpoints.
- Pages for guests only (`/login`, `/register`) use `GuestGate` (server,
  inside a `<Suspense>` of the layout: it reads `cookies()`, and an async
  component cannot wrap itself in a boundary): a signed-in user is
  redirected to `/`.
- This guards the UI, not the data: protected data must come from the API,
  which checks the session itself.

## Dependency rules

- Allowed direction: `pages → layout → features → shared`.
  Layout may use features (e.g. Header imports `useAuth` from `@/features/auth`).
- Features MAY import from each other, but ONLY through the public API
  (`index.ts`). Deep imports like `@/features/auth/lib/token` are forbidden.
- Prefer composition over direct imports: if two features need to work
  together, first try to connect them at the page/layout level
  (props, children). Import one feature into another only if that does not fit.
  Example: products knows nothing about the cart. `ProductCatalog` takes a
  `renderProductAction` slot and the home page passes `CartAddButton` into it.
  A function prop works because the catalog, section and card are all server
  components; a function cannot be passed into a client component.
- Keep `index.ts` minimal: export only what other modules actually use.
- Server-only code (reads `cookies()`, imports `server-only`) is exported
  from a separate `server.ts` entry, never from `index.ts`: client components
  import `index.ts`, and a server-only module in it breaks the build.
- A sub-feature may import from its parent; the parent uses a sub-feature
  only through the sub-feature's `index.ts`.

## Circular dependencies

Circular dependencies between features are forbidden: if A imports B,
B must never import A, directly or through a chain (A → B → C → A).

Before adding an import from feature A to feature B, check whether B
(or anything B depends on) already imports A. To check, run from `apps/web`:

```sh
npx madge --circular --extensions ts,tsx --ts-config tsconfig.json src
```

If the import would create a cycle:

1. Stop and do not write the code.
2. Explain to me which features are involved and why the import is needed.
3. Suggest ways to break the cycle (extract a shared entity into its own
   module, move code to `shared`, invert the dependency, compose both
   features at the page/layout level).
4. Wait for my decision.
