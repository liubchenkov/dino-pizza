import type { PlaceOrderRequest, PlaceOrderResponse } from "@dino-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

export class CheckoutApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  placeOrder(json: PlaceOrderRequest) {
    return this.http.post("orders", { json }).json<PlaceOrderResponse>();
  }
}

export const checkoutApi = new CheckoutApi(http);
