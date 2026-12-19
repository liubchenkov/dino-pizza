# Dino Pizza

pnpm-монорепо.

| Пакет             | Путь       | Стек                                                                 |
| ----------------- | ---------- | -------------------------------------------------------------------- |
| `@dino-pizza/web` | `apps/web` | Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/ui, React Query |
| `@dino-pizza/api` | `apps/api` | NestJS 12, TypeScript, PostgreSQL + MikroORM 7, Vitest               |

Общие пакеты кладутся в `packages/*`.

## Команды

```sh
pnpm install     # установить зависимости всех пакетов
pnpm dev         # web (http://localhost:5173) + api (http://localhost:3000/api)
pnpm dev:web
pnpm dev:api
pnpm build
pnpm lint
pnpm typecheck
pnpm test
```

## База данных

```sh
docker compose up -d                                       # Postgres на порту 5434
cp apps/api/.env.example apps/api/.env
docker compose exec postgres createdb -U app app_test      # база для e2e-тестов
pnpm --filter @dino-pizza/api db:migration:create       # создать миграцию по сущностям
pnpm --filter @dino-pizza/api db:migration:up           # применить миграции
```

Next (rewrites в `next.config.ts`) проксирует запросы `/api/*` на Nest, поэтому CORS не нужен.

## Документация для разработки

- [CLAUDE.md](CLAUDE.md): как работать в репозитории
- [apps/api/.claude/skills](apps/api/.claude/skills): соглашения по бэкенду
- [apps/web/.claude/skills/coding](apps/web/.claude/skills/coding/SKILL.md): соглашения по фронтенду
