import { describe, expect, it } from "vitest";

import { formatOrderNumber } from "./formatOrderNumber";

describe("formatOrderNumber", () => {
  it("takes the last six characters of the id in upper case", () => {
    expect(formatOrderNumber("0190a000-0000-7000-8000-00000a1b2c3d")).toBe(
      "1B2C3D",
    );
  });
});
