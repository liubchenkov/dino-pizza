import { describe, expect, it } from "vitest";

import { getSizeLabel } from "./getSizeLabel";

describe("getSizeLabel", () => {
  it("shows a pizza size as its diameter", () => {
    expect(getSizeLabel("small")).toBe("20 см");
    expect(getSizeLabel("xlarge")).toBe("35 см");
  });

  it("shows a side size as its label", () => {
    expect(getSizeLabel("portion")).toBe("1 порция");
    expect(getSizeLabel("pieces_12")).toBe("12 шт");
    expect(getSizeLabel("volume_300")).toBe("0,3 л");
  });

  it("shows an unknown size code as is", () => {
    expect(getSizeLabel("0.5l")).toBe("0.5l");
  });
});
