import type { DeliveryAddressResponse } from "@khrumko-pizza/types";

export function formatDeliveryAddress({
  city,
  street,
  house,
  entrance,
  floor,
  apartment,
  doorCode,
}: DeliveryAddressResponse): string {
  const parts = [
    city,
    street,
    house,
    entrance && `подъезд ${entrance}`,
    floor && `этаж ${floor}`,
    apartment && `кв. ${apartment}`,
    doorCode && `домофон ${doorCode}`,
  ];

  return parts.filter(Boolean).join(", ");
}
