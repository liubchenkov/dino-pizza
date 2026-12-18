import { describe, expect, it } from "vitest";

import { toDeliveryAddressRequest } from "./toDeliveryAddressRequest";

describe("toDeliveryAddressRequest", () => {
  const savedAddress = {
    city: "Warszawa",
    street: "Marszałkowska",
    house: "28",
    latitude: 52.2297,
    longitude: 21.0122,
    entrance: null,
    doorCode: null,
    floor: null,
    apartment: null,
    courierComment: null,
  };

  it("drops the coordinates and the empty details", () => {
    expect(toDeliveryAddressRequest(savedAddress)).toEqual({
      city: "Warszawa",
      street: "Marszałkowska",
      house: "28",
    });
  });

  it("keeps the filled details", () => {
    expect(
      toDeliveryAddressRequest({
        ...savedAddress,
        entrance: "2",
        doorCode: "12K",
        floor: "3",
        apartment: "15",
        courierComment: "Позвонить",
      }),
    ).toEqual({
      city: "Warszawa",
      street: "Marszałkowska",
      house: "28",
      entrance: "2",
      doorCode: "12K",
      floor: "3",
      apartment: "15",
      courierComment: "Позвонить",
    });
  });
});
