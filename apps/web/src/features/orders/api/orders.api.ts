import type { OrderResponse } from "@dino-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

export class OrdersApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  async cancelOrder(orderId: string): Promise<void> {
    await this.http.post(`orders/${orderId}/cancel`);
  }

  getOrders() {
    return this.http.get("orders").json<OrderResponse[]>();
  }
}

export const ordersApi = new OrdersApi(http);
