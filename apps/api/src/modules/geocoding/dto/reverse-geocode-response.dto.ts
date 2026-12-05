import type {
  GeocodedAddressResponse,
  ReverseGeocodeResponse,
} from "@khrumko-pizza/types";
import { Expose, Type } from "class-transformer";

export class GeocodedAddressResponseDto implements GeocodedAddressResponse {
  @Expose()
  city!: string;

  @Expose()
  street!: string;

  @Expose()
  house!: string;
}

export class ReverseGeocodeResponseDto implements ReverseGeocodeResponse {
  @Expose()
  @Type(() => GeocodedAddressResponseDto)
  address!: GeocodedAddressResponseDto | null;
}
