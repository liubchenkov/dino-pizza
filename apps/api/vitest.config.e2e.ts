import { defineConfig } from "vitest/config";

// e2e tests run the real app against a separate database, never the dev one:
// every test wipes the tables. Override with TEST_DATABASE_URL (e.g. in CI).
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://app:app@localhost:5434/app_test";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: "./",
    include: ["**/*.e2e-spec.ts"],
    // Real env vars win over .env in ConfigModule, so the app connects to
    // the test database even though .env points to the dev one.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: TEST_DATABASE_URL,
    },
    globalSetup: ["./test/global-setup.ts"],
    // All e2e files share one database: run them one at a time, or one
    // file's cleanup wipes another file's data mid-test.
    fileParallelism: false,
  },
});
