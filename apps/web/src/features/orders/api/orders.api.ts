import type { OrderResponse } from "@khrumko-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

export class OrdersApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  getOrders() {
    return this.http.get("orders").json<OrderResponse[]>();
  }
}

export const ordersApi = new OrdersApi(http);
