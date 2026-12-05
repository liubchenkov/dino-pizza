import { plainToInstance } from "class-transformer";

import { ReverseGeocodeResponseDto } from "./dto/reverse-geocode-response.dto.js";
import type { NominatimReverseResult } from "./geocoding.types.js";

export class GeocodingMapper {
  static toReverseResponse(
    result: NominatimReverseResult,
  ): ReverseGeocodeResponseDto {
    const nominatimAddress = result.address;
    const city =
      nominatimAddress?.city ??
      nominatimAddress?.town ??
      nominatimAddress?.village;
    const street = nominatimAddress?.road;
    const house = nominatimAddress?.house_number;

    const address = city && street && house ? { city, street, house } : null;

    return plainToInstance(
      ReverseGeocodeResponseDto,
      { address },
      { excludeExtraneousValues: true },
    );
  }
}
