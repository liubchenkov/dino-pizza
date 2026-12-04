import type { OrderPaymentResponse, OrderResponse } from "@khrumko-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

export class PaymentsApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  getOrder(orderId: string) {
    return this.http.get(`orders/${orderId}`).json<OrderResponse>();
  }

  getOrderPayment(orderId: string) {
    return this.http
      .get(`orders/${orderId}/payment`)
      .json<OrderPaymentResponse>();
  }
}

export const paymentsApi = new PaymentsApi(http);
