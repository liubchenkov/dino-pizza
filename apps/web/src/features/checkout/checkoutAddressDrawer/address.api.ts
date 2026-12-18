import type {
  ReverseGeocodeResponse,
  UserResponse,
} from "@khrumko-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

import type { MapPoint, SaveAddressRequest } from "./address.types";

export class AddressApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  reverseGeocode({ latitude, longitude }: MapPoint) {
    return this.http
      .get("geocoding/reverse", { searchParams: { latitude, longitude } })
      .json<ReverseGeocodeResponse>();
  }

  saveAddress(json: SaveAddressRequest) {
    return this.http.put("users/me/address", { json }).json<UserResponse>();
  }
}

export const addressApi = new AddressApi(http);
