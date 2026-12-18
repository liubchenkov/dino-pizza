import { describe, expect, it } from "vitest";

import { formatDeviceLastUsed } from "./formatDeviceLastUsed";

describe("formatDeviceLastUsed", () => {
  it("formats the day, month name and time in Russian", () => {
    expect(formatDeviceLastUsed(new Date(2026, 11, 14, 9, 5))).toBe(
      "14 декабря в 09:05",
    );
  });
});
