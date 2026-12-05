import type { SavedAddressResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class SavedAddressResponseDto implements SavedAddressResponse {
  @Expose()
  city!: string;

  @Expose()
  street!: string;

  @Expose()
  house!: string;

  @Expose()
  latitude!: number;

  @Expose()
  longitude!: number;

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
