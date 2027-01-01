import { describe, expect, it } from "vitest";

import { formatAddressLine } from "./formatAddressLine";

describe("formatAddressLine", () => {
  it("writes the city, the street and the house", () => {
    expect(
      formatAddressLine({
        city: "Warszawa",
        street: "Marszałkowska",
        house: "28",
      }),
    ).toBe("Warszawa, Marszałkowska, 28");
  });
});
