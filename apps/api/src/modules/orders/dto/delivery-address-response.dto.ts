import type { DeliveryAddressResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class DeliveryAddressResponseDto implements DeliveryAddressResponse {
  @Expose()
  street!: string;

  @Expose()
  house!: string;

  @Expose()
  apartment!: string | null;

  @Expose()
  courierComment!: string | null;
}
