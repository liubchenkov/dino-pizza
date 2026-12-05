import type { DeliveryAddressResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class DeliveryAddressResponseDto implements DeliveryAddressResponse {
  @Expose()
  city!: string;

  @Expose()
  street!: string;

  @Expose()
  house!: string;

  @Expose()
  entrance!: string | null;

  @Expose()
  doorCode!: string | null;

  @Expose()
  floor!: string | null;

  @Expose()
  apartment!: string | null;

  @Expose()
  courierComment!: string | null;
}
