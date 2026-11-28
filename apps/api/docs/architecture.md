# Backend architecture (NestJS)

## Structure

One NestJS module per domain feature.

```
apps/api/src/
  modules/
    users/                         # a small module stays flat
      users.module.ts
      users.service.ts
      users.service.spec.ts
      user.entity.ts               # <entity>.entity.ts: next to the rest, no
                                   # entities/ folder while there is one entity
      user.repository.ts           # <entity>.repository.ts: data access only
      user.mapper.ts               # <entity>.mapper.ts: entity → response DTO
      dto/                         # request and response DTOs
    auth/                          # a grown module: sub-domain folders
      auth.module.ts               # the module's own files stay in its root
      auth.controller.ts
      auth.service.ts
      auth.service.spec.ts
      auth.constants.ts
      auth.types.ts                # <module>.types.ts: the module's types
                                   # (no classes, no DI tokens)
      dto/
      password/
        password.service.ts
      auth-cookies.ts              # sets and clears the sid and rt cookies
      jwt/
        jwt.strategy.ts            # issues, verifies, rotates and revokes tokens
        jwt.helpers.ts             # pure functions: payload guard, token hash
      sessions/
        auth-session.entity.ts     # aggregate root: one login
        auth-session.repository.ts # entity and its repository side by side
      guards/
  common/                    # cross-cutting: filters, interceptors, pipes,
                             # decorators, shared types (created when first needed)
  config/                    # configuration and env validation
  database/                  # orm.config.ts, base.repository.ts, migrations, seeders
  mikro-orm.config.ts        # entry point for the MikroORM CLI
  main.ts
  app.setup.ts               # configureApp(): prefix, pipes, middleware;
                             # shared by main.ts and e2e tests
  app.module.ts
```

- A module starts flat. When it grows, group files by sub-domain
  (`auth/sessions/`, `auth/password/`), not by type (`services/`,
  `repositories/`). The module's own files (module, controller, service,
  constants, `dto/`) stay in its root.
- A sub-domain folder is not a Nest module: it has no `*.module.ts`, its
  providers are registered in the parent module, and nothing outside the
  parent module imports from it.

## Dependency direction

- `modules/*` may import from `common/`, `config/`, `database/`.
- `common/` and `config/` never import from `modules/`.
- `database/` never imports from `modules/`, with one exception: `orm.config.ts`
  and the seeders import entity classes. They are the entity registry.
- A module talks to another module only through its public contract
  (see "Module rules").
- Import paths: relative (`./dto/x.js`) inside the same module or top-level
  folder; the `@/` alias (`@/common/...`, `@/modules/users/...`) for anything
  outside it. A `@/` import marks a boundary crossing, so check it against
  the rules above. The alias is declared in `tsconfig.json` `paths`; Nest CLI
  rewrites it on build, Vitest and the MikroORM CLI resolve it from tsconfig.

## Layers

Request flow: Controller → Service → Repository. No layer is skipped.

- **Controller**: HTTP only. Takes a request DTO, calls ONE service method,
  returns what the service returned. No business logic, no DB access,
  no mapping, no try/catch.
  The only exception is transport details that the service must not know
  about: cookies, headers, the status code. The controller applies them
  using data the service returned (e.g. sets the session cookie from the
  token returned by `login`) and returns only the response DTO.
- **Service**: all business logic. May throw Nest exceptions
  (`NotFoundException`, `ConflictException`, ...), but never touches
  `Request`/`Response` or anything else from the HTTP layer.
  - Methods that a controller calls return response DTOs or plain values.
  - Methods listed in the module's `exports` are called by other services
    and may return entities.
  - An entity never reaches a controller or a response.
- **Repository**: all DB access. Returns entities. No business rules.
  Services never use the ORM client or the EntityManager directly, except
  `em.transactional()` (see "Writing data and transactions").

## DTOs

- Every request body/query/params has a DTO class with `class-validator`
  decorators. Never accept raw objects or `any`.
- A global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`)
  is set up in `main.ts`. Do not add per-route validation pipes.
- Every response has a response DTO class. Every field is marked with
  `@Expose()`: a field without it is NOT returned.
- A module that returns data to clients has a mapper (`user.mapper.ts`) with
  static `toResponse()` and `toResponseArray()`. It maps with
  `plainToInstance(Dto, serialize(entity), { excludeExtraneousValues: true })`.
  Never build response objects by hand or with spread.
- The service that answers a controller calls the mapper
  (no password hashes or internal fields in responses).
- A nested object or array in a response DTO needs its own DTO class and
  both `@Expose()` and `@Type(() => NestedDto)`.
- The mapper is not type-checked against the entity: after renaming an
  entity field, update the DTO too. Every mapper has a spec that checks the
  exact response shape with `toStrictEqual`, and endpoints assert it in
  the e2e test.
- Contracts shared with the frontend live in `packages/types` as interfaces
  (the package is created with the first shared contract).
  DTO classes `implements` them. Do not redeclare the shapes in `apps/api`.

## Module rules

- A module's public contract is: the services listed in its `exports`, its
  response DTOs and its mapper. Everything else is internal.
  Do not add something to `exports` just to make an import work: ask me first.
- Do not import another module's internal files (repository, guards,
  request DTOs, entities). Inject its exported service instead.
  Importing another module's response DTO or mapper is allowed: use
  `import type` when only the type is needed.
  The one exception for entities: an entity may import another module's
  entity class to declare a relation (`@ManyToOne(() => User)`).
- Circular dependencies between modules are forbidden.
  `forwardRef()` is NOT an acceptable fix. If a cycle appears:
  1. Stop and do not write the code.
  2. Explain which modules are involved and why.
  3. Suggest ways to break it (extract a shared module, move the logic,
     use an event).
  4. Wait for my decision.

## Auth and cross-cutting concerns

- The auth guard lives in `modules/auth/guards` and is registered globally
  (`APP_GUARD`) by `AuthModule`. Routes are protected by default.
  Open routes are marked with `@Public()` from `common/decorators`.
- `common/` cannot import entities, so the guard puts a plain object on the
  request: `request.auth: AuthContext = { userId, sessionId }`.
  `AuthContext` is declared in `common/` (a type, not an entity).
- Login creates an `AuthSession` row (one login: ip, user agent,
  `revokedAt`) and issues two tokens, both in httpOnly cookies on path `/`
  (the web proxy must see `rt` on page requests):
  - `sid`: a stateless JWT access token (HS256, `JWT_ACCESS_TTL_MINUTES`,
    claims `sub`, `sid` = session id). The cookie expires with the
    token. The guard verifies it without touching the database.
    `sessionId` in `AuthContext` is the `sid` claim.
  - `rt`: an opaque refresh token (`REFRESH_TTL_DAYS`). The database stores
    only its sha256, in the session row: the current hash and the previous
    one (with `rotatedAt`), no row per issued token.
- `POST /auth/refresh` rotates: every refresh token works once
  (RFC 9700 §4.14). The rotation is an atomic compare-and-set on the session
  row (`WHERE refresh_token_hash = <used hash>`), so `AuthService.refresh`
  runs it in `em.transactional()`. A parallel refresh with the same token (parallel
  tabs, or the web proxy and the browser) that loses the race, or the
  previous token within a 10-second grace window, gets only a new access
  token: the winner has already set the new `rt` in the shared cookie jar,
  so clients see only 204 or 401. The previous token after the window
  revokes the whole session; an older token is unknown and gets 401 without
  a revoke. Each refresh slides the session by `REFRESH_TTL_DAYS`.
  The strategy returns tokens or `null` instead of throwing, so the
  transaction commits that revoke, and the controller maps it:
  - tokens → sets `sid` (and `rt` when a new one was issued), 204;
  - `null` (unknown, expired, revoked, reused) → clears both cookies, 401.
- Logout revokes the session (its refresh token dies) and clears both
  cookies. A copy of the access token still works until `exp`: the
  accepted trade-off of a stateless token.
- Other modules read it with `@CurrentUserId()` and `@CurrentSessionId()`
  from `common/decorators`. They do not import anything from `auth/`.
  A service that needs the full user loads it with
  `UsersService.getById(userId)`.
- Logging, error mapping, response shaping go to `common/` as filters,
  interceptors, pipes. Never copy-paste them into services.

## Errors

- Services throw Nest exceptions with a clear message.
  The global exception filter in `common/` formats the response.
- Never swallow errors with an empty catch. Catch only to add context
  or to convert a known DB error (e.g. unique violation → `ConflictException`).

## Configuration

- Business code reads config only through `ConfigService`,
  never `process.env`.
- Exception: `src/mikro-orm.config.ts`, the CLI entry point (the CLI has no
  DI container). It loads `.env`, validates it with `config/` and passes the
  database URL to `database/orm.config.ts`, which itself reads no env.
- All env variables are validated at startup in `config/`.
- Do not read or print `.env` files. The only code that loads one is
  `src/mikro-orm.config.ts`.

## Database

ORM is MikroORM 7.

### Entities

- Add every new entity to the `entities` array in
  `src/database/orm.config.ts`: the app and the CLI share that config.
- Entities use legacy decorators from `@mikro-orm/decorators/legacy` with
  explicit types (`@Property({ type: 'string' })`). There is no reflection
  provider, so types are never inferred.

### Repositories

- Every repository extends `BaseRepository` (`src/database/base.repository.ts`).
- Only an aggregate root has a repository. Entities that make no sense
  without their root (product sizes, options, ingredients) have none: the
  root's repository loads them. A module with several entities keeps them
  in `entities/` and its repository in the module root
  (`products/entities/`, `products/product.repository.ts`).
- A repository imports its entity with `import type`; the entity points to
  its repository with `repository: () => X`. The type-only import is erased
  at compile time, so there is no runtime cycle, and `.madgerc` ignores
  type-only imports.
- When a repository needs the entity class at runtime, use its own methods
  (`this.createQueryBuilder()`, `this.getEntityName()`).
  Never turn the `import type` into a value import.

### Writing data and transactions

- Services save with `repo.persist(entity).flush()` and delete with
  `repo.remove(entity).flush()`.
- `flush()` writes the whole Unit of Work in one transaction.
  A service method that changes data flushes ONCE, at its end.
- A use case that calls several such methods, or mixes `flush()` with atomic
  SQL (e.g. register + login), runs in `this.em.transactional(() => ...)` in
  the service method that runs it: the only EntityManager call a service
  makes. It puts a forked EntityManager into the transaction context, so
  repositories join it with no changes. Inner `flush()` calls then commit
  together with the outer transaction. Not `@Transactional()`: the explicit
  call shows the transaction boundary in the code and needs no decorator mock
  in unit tests.
- Counters (e.g. `view_count`) change only through a repository method
  that runs atomic SQL (`SET view_count = view_count + 1`).
  A read-modify-flush cycle loses concurrent updates.
  Atomic SQL bypasses the Unit of Work: do not also set that field on a
  loaded entity in the same request.
  The same goes for "add or increment": `CartItemRepository.addOrIncrement`
  is one `INSERT ... ON CONFLICT ... DO UPDATE`, not find + increment + flush.

### Migrations

- Schema changes only through migrations. Never edit a migration that
  has already been applied.
- Ask me before: creating a migration, changing an existing column,
  deleting data, or running a migration against any database.

### Request context

- HTTP requests get a request context automatically. WebSocket handlers and
  `@OnEvent` listeners do not: use `@CreateRequestContext()`.

## Events

- Use events only for side effects that may fail without failing the
  original action (notifications, analytics, cache invalidation).
- A listener runs in its own context and its own transaction.
  If two changes must succeed or fail together, do not use an event:
  call a service inside one use case.
- A listener catches and logs its own errors: the global exception filter
  does not see them.

## Tests

- Every service has a unit test (`*.service.spec.ts`) with the repository mocked.
- Every mapper has a unit test (`*.mapper.spec.ts`), no mocks.
- Every new endpoint has an e2e test (`test/*.e2e-spec.ts`, supertest).
- e2e tests run against the `app_test` database (`TEST_DATABASE_URL`
  overrides it), never the dev one: global setup applies migrations and
  refuses a database whose name does not end in `_test`; every test starts
  with `orm.schema.clear()`. Set up the app with `configureApp()`, not by
  repeating what `main.ts` does.
- Repository methods with custom SQL (atomic updates, query builder) are
  covered by e2e tests against a real database, not by mocks.

## Before finishing a task

Run from the repository root:

```sh
pnpm format:check
pnpm --filter @khrumko-pizza/api lint
pnpm --filter @khrumko-pizza/api typecheck
pnpm --filter @khrumko-pizza/api test
pnpm --filter @khrumko-pizza/api test:e2e
npx madge --circular --extensions ts --ts-config apps/api/tsconfig.json apps/api/src
```
