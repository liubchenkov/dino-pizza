import type { AddressDetailsValues } from "../address.schema";
import type {
  GeocodedAddress,
  MapPoint,
  SaveAddressRequest,
} from "../address.types";

export function createSaveAddressRequest(
  point: MapPoint,
  address: GeocodedAddress,
  details: AddressDetailsValues,
): SaveAddressRequest {
  return {
    ...address,
    ...point,
    entrance: details.entrance || undefined,
    doorCode: details.doorCode || undefined,
    floor: details.floor || undefined,
    apartment: details.apartment || undefined,
    courierComment: details.courierComment || undefined,
  };
}
