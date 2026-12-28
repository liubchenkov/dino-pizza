import { describe, expect, it } from "vitest";

import { formatShortAddress } from "./formatShortAddress";

describe("formatShortAddress", () => {
  it.each(["Верхня Горова вулиця", "Вулиця Верхня Горова", "Верхня Горова"])(
    "shows the street name and house number for %s",
    (street) => {
      expect(formatShortAddress({ street, house: "65/1" })).toBe(
        "Верхня Горова, 65/1",
      );
    },
  );
});
