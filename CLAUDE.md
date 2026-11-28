# Khrumko Pizza

pnpm monorepo: `apps/web` (Next.js 16) and `apps/api` (NestJS 12, MikroORM 7, PostgreSQL).
Each app has its own `CLAUDE.md` and `docs/`: follow them for every change in that app.

- `apps/api/CLAUDE.md` → `apps/api/docs/architecture.md`
- `apps/web/CLAUDE.md` → `apps/web/docs/architecture.md`, `apps/web/docs/naming.md`
- Contracts shared between web and api go to `packages/types`.

## Stack

| Area    | Tools                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------- |
| Web     | Next.js 16 (App Router), React 19, TanStack Query, ky, react-hook-form + zod, Tailwind 4, shadcn (Base UI) |
| API     | NestJS 12 (ESM, Express), MikroORM 7, PostgreSQL 18, JWT + refresh tokens, argon2, class-validator         |
| Shared  | `@khrumko-pizza/types` (`packages/types`): type-only package, `workspace:*`                                |
| Tests   | Vitest (both apps), supertest for api e2e                                                                  |
| Tooling | TypeScript, oxlint, oxfmt, madge (`.madgerc`)                                                              |

## Requirements

- Node >= 24 (`.nvmrc`), pnpm >= 11 (`packageManager: pnpm@11.5.2`).
- Docker for Postgres: `docker compose up -d`.

## Structure

```
apps/web        Next.js frontend (@khrumko-pizza/web)
apps/api        NestJS backend (@khrumko-pizza/api)
packages/types  shared web ↔ api contracts
docs/plans      design plans for larger features
```

## Commands

Root (run from the repo root):

| Command                             | What it does                |
| ----------------------------------- | --------------------------- |
| `pnpm dev`                          | web + api in parallel       |
| `pnpm dev:web` / `pnpm dev:api`     | one app                     |
| `pnpm build`                        | build both apps             |
| `pnpm lint`                         | oxlint in both apps         |
| `pnpm typecheck`                    | `tsc --noEmit` in both apps |
| `pnpm test`                         | unit tests in both apps     |
| `pnpm format` / `pnpm format:check` | oxfmt write / check         |

API only (`pnpm --filter @khrumko-pizza/api <script>`):

| Script                                  | What it does                       |
| --------------------------------------- | ---------------------------------- |
| `test:e2e`                              | e2e tests (`vitest.config.e2e.ts`) |
| `db:migration:create`                   | generate a MikroORM migration      |
| `db:migration:up` / `db:migration:down` | apply / revert migrations          |
| `db:seed`                               | run seeders                        |

Migration and seed scripts change the database: ask before running them (see below).

## Working with me

- Reply in English. Switch to Russian only for a reply I explicitly ask to be in Russian, then go back to English.
- I am learning: explain **why** and point to the theory, not only the code.
- By default I write the code; you explain the task and review. Write code yourself when I ask ("сделай", "напиши", "закрой сам").
- Do exactly what was asked. A new request is not consent to something proposed earlier. If the scope is unclear, ask.
- Check tests with mutations: temporarily break the code (from a copy of the file), run the tests, restore.
- Check library patterns against the official documentation.
- Names must be unambiguous.
- I make commits myself: suggest a short commit message (Conventional Commits, scope `api` / `web`).
- Never read or print `.env` files. Ask before creating or applying migrations. Never add anything to a module's `exports` without my consent.
- Python does not work on this machine: use `node` for scripts.

## Code comments

- Comment only code whose purpose a reader cannot work out by reading it: a non-obvious reason, a trade-off, a race, a workaround, a spec reference (e.g. `RFC 9700 §4.14`).
- One or two short lines. No file headers, no comments that restate the code, no essays.
- Explanations for me go in the chat, not in comments.

## Ports

| Service  | Port                                                     |
| -------- | -------------------------------------------------------- |
| web      | 5173                                                     |
| api      | 3000 (prefix `/api`)                                     |
| Postgres | 5434 (`docker compose exec postgres psql -U app -d app`) |

## Formatting

oxfmt (config: `.oxfmtrc.json` in the root) formats the whole repo: double quotes, semicolons, sorted imports and Tailwind classes.
Run `pnpm format` after changes; `pnpm format:check` must pass before a task is finished. Do not add Prettier.
