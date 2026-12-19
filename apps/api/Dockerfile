FROM node:24-slim AS base
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/types/package.json packages/types/

FROM base AS build
RUN pnpm install --frozen-lockfile --filter "@khrumko-pizza/api..."
COPY packages/types packages/types
COPY apps/api apps/api
RUN pnpm --filter @khrumko-pizza/api build

FROM base AS production-dependencies
RUN pnpm install --prod --frozen-lockfile --filter "@khrumko-pizza/api..."

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-dependencies /app ./
COPY --from=build /app/apps/api/dist apps/api/dist
WORKDIR /app/apps/api
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
