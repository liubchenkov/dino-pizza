import { describe, expect, it } from "vitest";

import { formatDeliveryAddress } from "./formatDeliveryAddress";

describe("formatDeliveryAddress", () => {
  const address = {
    street: "Marszałkowska",
    house: "10",
    apartment: null,
    courierComment: null,
  };

  it("writes the street and the house", () => {
    expect(formatDeliveryAddress(address)).toBe("Marszałkowska, 10");
  });

  it("adds the apartment when there is one", () => {
    expect(formatDeliveryAddress({ ...address, apartment: "5" })).toBe(
      "Marszałkowska, 10, кв. 5",
    );
  });
});
