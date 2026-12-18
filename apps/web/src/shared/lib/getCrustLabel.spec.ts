import { describe, expect, it } from "vitest";

import { getCrustLabel } from "./getCrustLabel";

describe("getCrustLabel", () => {
  it("shows a known crust by its name", () => {
    expect(getCrustLabel("crust_traditional")).toBe("Традиционное");
    expect(getCrustLabel("crust_thin")).toBe("Тонкое");
  });

  it("shows an unknown crust code as is", () => {
    expect(getCrustLabel("crust_cheese")).toBe("crust_cheese");
  });
});
