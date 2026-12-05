import "reflect-metadata";
import {
  GeocodedAddressResponseDto,
  ReverseGeocodeResponseDto,
} from "./dto/reverse-geocode-response.dto.js";
import { GeocodingMapper } from "./geocoding.mapper.js";

describe("GeocodingMapper", () => {
  describe("toReverseResponse", () => {
    it("returns exactly the city, street and house", () => {
      const result = GeocodingMapper.toReverseResponse({
        address: {
          city: "Warszawa",
          road: "Marszałkowska",
          house_number: "28",
        },
      });

      expect(result).toStrictEqual(
        Object.assign(new ReverseGeocodeResponseDto(), {
          address: Object.assign(new GeocodedAddressResponseDto(), {
            city: "Warszawa",
            street: "Marszałkowska",
            house: "28",
          }),
        }),
      );
    });

    it("drops the rest of the Nominatim address", () => {
      const result = GeocodingMapper.toReverseResponse({
        address: {
          city: "Warszawa",
          road: "Marszałkowska",
          house_number: "28",
          postcode: "00-001",
        } as never,
      });

      expect(result.address).not.toHaveProperty("postcode");
    });

    it.each([
      ["town", { town: "Piaseczno" }, "Piaseczno"],
      ["village", { village: "Zalesie" }, "Zalesie"],
      ["city over town", { city: "Warszawa", town: "Piaseczno" }, "Warszawa"],
    ])("takes the city from %s", (_case, place, expectedCity) => {
      const result = GeocodingMapper.toReverseResponse({
        address: { ...place, road: "Główna", house_number: "1" },
      });

      expect(result.address?.city).toBe(expectedCity);
    });

    it.each([
      ["the house number", { city: "Warszawa", road: "Marszałkowska" }],
      ["the road", { city: "Warszawa", house_number: "28" }],
      ["the city", { road: "Marszałkowska", house_number: "28" }],
    ])("returns a null address without %s", (_case, address) => {
      const result = GeocodingMapper.toReverseResponse({ address });

      expect(result).toStrictEqual(
        Object.assign(new ReverseGeocodeResponseDto(), { address: null }),
      );
    });

    it("returns a null address when Nominatim found nothing", () => {
      const result = GeocodingMapper.toReverseResponse({
        error: "Unable to geocode",
      });

      expect(result.address).toBeNull();
    });
  });
});
