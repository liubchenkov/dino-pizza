import type { AddressDetailsValues } from "../address.schema";
import type { SavedAddress } from "../address.types";

export function getAddressDetailsValues(
  address: SavedAddress | null | undefined,
): AddressDetailsValues {
  return {
    entrance: address?.entrance ?? "",
    doorCode: address?.doorCode ?? "",
    floor: address?.floor ?? "",
    apartment: address?.apartment ?? "",
    courierComment: address?.courierComment ?? "",
  };
}
