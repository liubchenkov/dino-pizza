import type { ProductResponse } from "@khrumko-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

export class ProductsApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  getProducts() {
    return this.http.get("products").json<ProductResponse[]>();
  }
}

export const productsApi = new ProductsApi(http);
