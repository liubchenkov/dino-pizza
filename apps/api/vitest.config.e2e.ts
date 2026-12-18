import { defineConfig } from "vitest/config";

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://app:app@localhost:5434/app_test";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: "./",
    include: ["**/*.e2e-spec.ts"],
    env: {
      NODE_ENV: "test",
      LOG_LEVEL: "silent",
      DATABASE_URL: TEST_DATABASE_URL,
      JWT_SECRET: "e2e-test-secret-that-is-at-least-32-chars",
      STRIPE_SECRET_KEY: "sk_test_e2e",
      STRIPE_WEBHOOK_SECRET: "whsec_e2e",
      NOMINATIM_USER_AGENT: "khrumko-pizza-e2e",
    },
    globalSetup: ["./test/global-setup.ts"],
    fileParallelism: false,
  },
});
