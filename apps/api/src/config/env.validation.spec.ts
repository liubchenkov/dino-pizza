import { NodeEnv, validateEnv } from "./env.validation.js";

const LIVE_KEY = "sk_live_example";
const TEST_KEY = "sk_test_example";
const PUBLISHABLE_KEY = "pk_test_example";

const requiredEnv = {
  DATABASE_URL: "postgresql://app:app@localhost:5432/app",
  JWT_SECRET: "unit-test-secret-that-is-at-least-32-chars",
  STRIPE_SECRET_KEY: TEST_KEY,
  STRIPE_WEBHOOK_SECRET: "whsec_example",
  NOMINATIM_USER_AGENT: "khrumko-pizza-unit",
};

function getValidationMessage(config: Record<string, unknown>): string {
  try {
    validateEnv(config);
  } catch (error) {
    return (error as Error).message;
  }
  throw new Error("Expected validateEnv to throw");
}

describe("validateEnv", () => {
  describe("STRIPE_SECRET_KEY", () => {
    it.each([LIVE_KEY, TEST_KEY])("accepts %s in production", (key) => {
      const env = validateEnv({
        ...requiredEnv,
        NODE_ENV: NodeEnv.Production,
        STRIPE_SECRET_KEY: key,
      });

      expect(env.STRIPE_SECRET_KEY).toBe(key);
    });

    it.each([NodeEnv.Development, NodeEnv.Test])(
      "accepts a test key in %s",
      (nodeEnv) => {
        const env = validateEnv({ ...requiredEnv, NODE_ENV: nodeEnv });

        expect(env.STRIPE_SECRET_KEY).toBe(TEST_KEY);
      },
    );

    it.each([
      ["development", { NODE_ENV: NodeEnv.Development }],
      ["test", { NODE_ENV: NodeEnv.Test }],
      ["an environment without NODE_ENV", {}],
    ])("rejects a live key in %s without printing it", (_name, nodeEnv) => {
      const message = getValidationMessage({
        ...requiredEnv,
        ...nodeEnv,
        STRIPE_SECRET_KEY: LIVE_KEY,
      });

      expect(message).toContain("requires NODE_ENV=production");
      expect(message).not.toContain(LIVE_KEY);
    });

    it("rejects a publishable key without printing it", () => {
      const message = getValidationMessage({
        ...requiredEnv,
        STRIPE_SECRET_KEY: PUBLISHABLE_KEY,
      });

      expect(message).toContain("STRIPE_SECRET_KEY");
      expect(message).not.toContain(PUBLISHABLE_KEY);
    });
  });
});
