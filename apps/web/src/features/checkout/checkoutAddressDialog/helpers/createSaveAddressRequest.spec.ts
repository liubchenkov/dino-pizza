import { describe, expect, it } from "vitest";

import { createSaveAddressRequest } from "./createSaveAddressRequest";

describe("createSaveAddressRequest", () => {
  const point = { latitude: 52.2297, longitude: 21.0122 };
  const address = { city: "Warszawa", street: "Marszałkowska", house: "28" };
  const emptyDetails = {
    entrance: "",
    doorCode: "",
    floor: "",
    apartment: "",
    courierComment: "",
  };

  it("joins the point, the geocoded address and the details", () => {
    expect(
      createSaveAddressRequest(point, address, {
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
      latitude: 52.2297,
      longitude: 21.0122,
      entrance: "2",
      doorCode: "12K",
      floor: "3",
      apartment: "15",
      courierComment: "Позвонить",
    });
  });

  it("leaves out empty details", () => {
    expect(createSaveAddressRequest(point, address, emptyDetails)).toEqual({
      city: "Warszawa",
      street: "Marszałkowska",
      house: "28",
      latitude: 52.2297,
      longitude: 21.0122,
    });
  });
});
