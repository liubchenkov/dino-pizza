import { describe, expect, it } from "vitest";

import { isWebhookSecretValid } from "./isWebhookSecretValid";

describe("isWebhookSecretValid", () => {
  it("accepts the expected secret", () => {
    expect(isWebhookSecretValid("secret", "secret")).toBe(true);
  });

  it("rejects a different secret of another length", () => {
    expect(isWebhookSecretValid("secret-longer", "secret")).toBe(false);
  });

  it("rejects a missing secret", () => {
    expect(isWebhookSecretValid(null, "secret")).toBe(false);
  });
});
