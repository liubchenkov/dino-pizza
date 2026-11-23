# Khrumko Pizza

pnpm monorepo: `apps/web` (Next.js 16) and `apps/api` (NestJS 12, MikroORM 7, PostgreSQL).
Each app has its own `CLAUDE.md` and `docs/`: follow them for every change in that app.

- `apps/api/CLAUDE.md` → `apps/api/docs/architecture.md`
- `apps/web/CLAUDE.md` → `apps/web/docs/architecture.md`, `apps/web/docs/naming.md`
- Contracts shared between web and api go to `packages/types` (created with the first shared contract).

## Working with me

- Reply in Russian. Code, identifiers and docs stay in English.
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
