# Khrumko Pizza

pnpm-монорепо.

| Пакет                | Путь       | Стек                                                                 |
| -------------------- | ---------- | -------------------------------------------------------------------- |
| `@khrumko-pizza/web` | `apps/web` | Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/ui, React Query |
| `@khrumko-pizza/api` | `apps/api` | NestJS 12, TypeScript, PostgreSQL + MikroORM 7, Vitest               |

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
pnpm --filter @khrumko-pizza/api db:migration:create       # создать миграцию по сущностям
pnpm --filter @khrumko-pizza/api db:migration:up           # применить миграции
```

Next (rewrites в `next.config.ts`) проксирует запросы `/api/*` на Nest, поэтому CORS не нужен.

## Документация для разработки

- [CLAUDE.md](CLAUDE.md): как работать в репозитории
- [apps/api/docs/architecture.md](apps/api/docs/architecture.md): архитектура бэкенда
- [apps/web/docs/architecture.md](apps/web/docs/architecture.md): архитектура фронтенда
- [apps/web/docs/naming.md](apps/web/docs/naming.md): соглашения об именовании
