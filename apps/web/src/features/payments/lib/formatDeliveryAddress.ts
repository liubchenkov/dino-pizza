import type { DeliveryAddressResponse } from "@khrumko-pizza/types";

export function formatDeliveryAddress({
  street,
  house,
  apartment,
}: DeliveryAddressResponse): string {
  const streetAndHouse = `${street}, ${house}`;

  return apartment ? `${streetAndHouse}, кв. ${apartment}` : streetAndHouse;
}
