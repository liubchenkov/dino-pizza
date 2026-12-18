import type {
  DeliveryAddressRequest,
  SavedAddressResponse,
} from "@khrumko-pizza/types";

export function toDeliveryAddressRequest(
  address: SavedAddressResponse,
): DeliveryAddressRequest {
  return {
    city: address.city,
    street: address.street,
    house: address.house,
    entrance: address.entrance ?? undefined,
    doorCode: address.doorCode ?? undefined,
    floor: address.floor ?? undefined,
    apartment: address.apartment ?? undefined,
    courierComment: address.courierComment ?? undefined,
  };
}
