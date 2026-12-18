import { describe, expect, it } from "vitest";

import { formatDeliveryAddress } from "./formatDeliveryAddress";

describe("formatDeliveryAddress", () => {
  const address = {
    city: "Warszawa",
    street: "Marszałkowska",
    house: "10",
    entrance: null,
    doorCode: null,
    floor: null,
    apartment: null,
    courierComment: null,
  };

  it("writes the city, the street and the house", () => {
    expect(formatDeliveryAddress(address)).toBe("Warszawa, Marszałkowska, 10");
  });

  it("adds the apartment when there is one", () => {
    expect(formatDeliveryAddress({ ...address, apartment: "5" })).toBe(
      "Warszawa, Marszałkowska, 10, кв. 5",
    );
  });

  it("adds the entrance, the floor and the door code in order", () => {
    expect(
      formatDeliveryAddress({
        ...address,
        entrance: "2",
        floor: "3",
        apartment: "5",
        doorCode: "12K",
        courierComment: "Позвонить",
      }),
    ).toBe(
      "Warszawa, Marszałkowska, 10, подъезд 2, этаж 3, кв. 5, домофон 12K",
    );
  });
});
