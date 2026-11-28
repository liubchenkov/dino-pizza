# Plan: JWT migration, step 2 — refresh token with rotation

Status: done. api (steps 0–6) and web (step 7) implemented; docs in
`apps/api/docs/architecture.md` and `apps/web/docs/architecture.md` (step 8).

## Context

Auth moved from stateful sessions to JWT. The session strategy, the `AUTH_STRATEGY`
switch and the `AuthStrategy` interface were removed: `JwtStrategy` is the only
implementation and is injected directly.

- **Step 1 (done):** `JwtStrategy` issues a stateless access token
  (`sub`, `jti`, HS256, 15 min, `JWT_ACCESS_TTL_MINUTES`) in the httpOnly cookie `sid`,
  which expires with the token. When it expires, the user has to log in again.
  The `auth_sessions` table, `AuthSession` entity and repository were kept for step 2.
- **Step 2 (this plan):** a long-lived **refresh token**. `POST /auth/refresh` exchanges it
  for a new token pair.

Decisions:

- **Storage:** `auth_sessions` = one login (the token "family": ip, user agent, `revokedAt`).
  A new table `refresh_tokens` holds one row per issued refresh token.
- **Web:** refresh in `proxy.ts` (for SSR) + retry on 401 in the browser `http` client
  (for a tab that stays open).

## Theory to read first

- RFC 9700 (OAuth 2.0 Security BCP), §4.14: refresh token rotation and reuse detection.
- RFC 6749, §1.5 and §10.4: what a refresh token is and why only its hash is stored.
- Why the refresh token is **opaque** (a random string), not a JWT: it is checked against
  the database anyway, so a signature adds nothing, and there is nothing to decode.
- Next.js docs → `proxy.ts`: setting cookies on the response and on the request
  (`NextResponse.next({ request: { headers } })`); why a Server Component cannot set cookies.
- ky docs → `hooks.afterResponse`: retrying a request after 401. Check against ky 2.x.

## Data model

### Access token (JWT)

Claims: `sub` (user id), `jti` (token id), **`sid`** (`auth_sessions.id`, new).

`AuthContext.sessionId` becomes `sid` (it was `jti`). Then `logout` → `revoke(sessionId)`
revokes the whole login, and its refresh tokens stop working. `jti` stays the unique token id.

`authenticate` still **does not touch the database**: after logout an access token lives
until `exp` (≤ 15 min). This is the accepted trade-off of stateless tokens.

### Refresh token

`randomBytes(32).toString("base64url")`. The database stores only its `sha256`
(as the removed session strategy did; see git history).

### Table `refresh_tokens` (new)

| column       | type               | notes                                            |
| ------------ | ------------------ | ------------------------------------------------ |
| `id`         | uuid v7            | PK                                               |
| `session_id` | uuid               | FK → `auth_sessions`, `on delete cascade`, index |
| `token_hash` | string             | unique                                           |
| `expires_at` | datetime           |                                                  |
| `used_at`    | datetime, nullable | when the token was rotated                       |
| `created_at` | datetime           |                                                  |

### `auth_sessions`

A row is created at login. `token_hash` is no longer used (the hashes live in
`refresh_tokens`) → **drop the column** (or make it nullable; decide with the migration).
`expiresAt` is the end of the refresh chain; `lastUsedAt` is updated on every refresh.
`ip` / `userAgent` come back: `login` takes the request meta again
(removed together with the session strategy).

⚠️ **Migration** (create `refresh_tokens`, change `auth_sessions.token_hash`):
ask before creating or applying it.

### Where the repository lives

Per `apps/api/docs/architecture.md`, only an aggregate root has a repository.
A `RefreshToken` makes no sense without its session, so the root is `AuthSession`.
Queries on `refresh_tokens` are `AuthSessionRepository` methods
(`findRefreshToken(hash)`, `markRefreshTokenUsed(id)` with atomic SQL).
The `RefreshToken` entity lives in `auth/sessions/`.

## Rotation and reuse detection (`JwtStrategy.refresh`)

1. Hash the token, load its `refresh_tokens` row with the session. Not found → `rejected`.
2. Session revoked (`revokedAt`) or token expired → `rejected`.
3. Mark it used **atomically**:
   `UPDATE refresh_tokens SET used_at = now() WHERE id = ? AND used_at IS NULL`.
   - 1 row → the token is ours, continue.
   - 0 rows → already used:
     - `used_at` is within the **grace window (10 s)** → continue to step 4, no revoke
       (two tabs, or proxy + client, refreshed at the same time): it gets its own pair,
       so clients see only success or 401;
     - older → **reuse detected**: set the session's `revokedAt`, `logger.warn`, `rejected`.
4. Insert a new `refresh_tokens` row (expires = now + `REFRESH_TTL_DAYS`),
   set `session.lastUsedAt = now`, issue a new access token with the same `sid` and a new `jti`.

Step 3 must be atomic: a read-check-write would let two parallel requests with the same
token both pass (the same race as the "Counters" rule in the api architecture doc).
Atomic SQL plus `flush()` in one use case → `AuthService.refresh` wraps it in `em.transactional()`.

## `JwtStrategy` methods

```ts
type IssuedTokens = {
  access: SessionToken; // { token, expiresAt }
  refresh: SessionToken;
};

createSession(userId, meta): Promise<IssuedTokens>; // also creates the auth_sessions row
refresh(refreshToken, meta): Promise<RefreshResult>; // rotated (tokens) | rejected
authenticate(token): Promise<AuthContext | null>; // unchanged, no database
revoke(sessionId): Promise<void>; // sets the session's revokedAt
```

`JwtStrategy` then needs `AuthSessionRepository`: add `MikroOrmModule.forFeature([AuthSession])`
back to `AuthModule` imports.

## Cookies

| cookie | value        | expires                          | `path` |
| ------ | ------------ | -------------------------------- | ------ |
| `sid`  | access (JWT) | with the access token (done)     | `/`    |
| `rt`   | refresh      | with the refresh token (30 days) | `/`    |

`rt` uses `path: "/"`, not `/api/auth`: otherwise the browser does not send it to `/profile`
and `proxy.ts` cannot see it. The cost: it goes with every request, but it is `httpOnly`,
`sameSite: lax`, and the API reads it only in `/auth/refresh`.

Since `sid` disappears when the access token expires, `proxy.ts` knows it is time to
refresh from its absence alone.

## API

- `POST /auth/refresh` (`@Public()`, 204): reads `rt` → `authService.refresh` → sets both
  cookies; on `rejected` clears both cookies and returns 401.
- `POST /auth/login`: sets both cookies.
- `POST /auth/logout`: `revoke(sid)` + clears both cookies.
- env: `REFRESH_TTL_DAYS` (default 30, 1..90).

## Web

- `features/auth/auth.constants.ts`: `REFRESH_COOKIE_NAME = "rt"`.
- `proxy.ts`, on every page (not only protected ones: the header shows the user):
  no `sid` but `rt` present → `fetch` API `/auth/refresh` with the cookies → copy `Set-Cookie`
  from the response to the browser response **and** to the current request's cookies,
  so `getCurrentUser` sees the new `sid` during SSR.
  Refresh rejected (401) → forward the API cookie clearing (deletes `rt`); on a protected
  page redirect to `/login`. API down → log and render as a guest.
  Protected path check: let through when `sid` **or** `rt` is present.
- `shared/api/http.api.ts` (browser only): `afterResponse` on 401 → **one shared** refresh
  promise (single-flight) → retry the original request once. Skip `auth/refresh` and
  `auth/login` themselves. Refresh failed → return the original 401
  (`AuthSessionWatcher` signs the user out).
- `getCurrentUser`: unchanged.

## Tests

**Unit `jwt/jwt.strategy.spec.ts`** (repository mocked): rotation returns a new pair;
reusing an old token after the grace window → session revoked, `rejected`; reuse within the
grace window → a new pair without revoke; revoked session → `rejected`; expired token → `rejected`;
`revoke` sets `revokedAt`.

**e2e `test/auth.e2e-spec.ts`**: login sets `sid` and `rt`; refresh → new pair and
`/auth/me` returns 200 with the new `sid`; reusing the old `rt` (clock moved past the grace
window) → 401 and the **new** `rt` is dead too; logout → refresh returns 401.
The atomic `markRefreshTokenUsed` is covered only by e2e against a real database.

**Mutations** (from a copy of the file, then restore): remove `used_at IS NULL`;
remove the session revoke on reuse; remove the `revokedAt` check. Tests must fail each time.

## Order

0. Finish step 1: `jwt.strategy.spec.ts` + mutations. Build refresh on tested code.
1. `RefreshToken` entity + `token_hash` change → **migration (ask first)**.
2. `AuthSessionRepository` methods.
3. Request meta (ip, user agent) back into `login`; `forFeature([AuthSession])` back into `AuthModule`.
4. `JwtStrategy`: `sid`, `createSession` with a session row, `refresh`, `revoke`.
   Update the e2e test "does not invalidate a copy of the token taken before logout".
5. `AuthService.refresh` (`em.transactional()`), endpoint, cookies.
6. api tests + mutations.
7. Web: `proxy.ts`, `http.api.ts`.
8. Docs: `apps/api/docs/architecture.md` (refresh, `sid`), `apps/web/docs/architecture.md`
   (refresh in proxy).

Commits: `feat(api): add refresh token rotation`,
`feat(web): refresh access token in proxy and http client`.

## Out of scope

- An absolute session lifetime (the chain slides by 30 days for now).
- A device list / "sign out everywhere" (`auth_sessions` will already hold the data).
- An access token denylist by `jti`.
