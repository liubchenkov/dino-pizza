import type {
  ProductDetailsResponse,
  ProductResponse,
} from "@khrumko-pizza/types";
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

  getProduct(id: string) {
    return this.http.get(`products/${id}`).json<ProductDetailsResponse>();
  }
}

export const productsApi = new ProductsApi(http);
