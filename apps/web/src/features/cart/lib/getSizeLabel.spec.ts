import { describe, expect, it } from "vitest";

import { getSizeLabel } from "./getSizeLabel";

describe("getSizeLabel", () => {
  it("shows a pizza size as its diameter", () => {
    expect(getSizeLabel("small")).toBe("20 см");
    expect(getSizeLabel("xlarge")).toBe("35 см");
  });

  it("shows an unknown size code as is", () => {
    expect(getSizeLabel("0.5l")).toBe("0.5l");
  });
});
