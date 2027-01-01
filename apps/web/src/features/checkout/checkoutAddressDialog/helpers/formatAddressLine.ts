import type { GeocodedAddress } from "../address.types";

export function formatAddressLine({
  city,
  street,
  house,
}: GeocodedAddress): string {
  return `${city}, ${street}, ${house}`;
}
