import type {
  AddCartItemRequest,
  UpdateCartItemRequest,
} from "@khrumko-pizza/types";
import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

import type { Cart } from "../cart.types";

export class CartApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  getCart() {
    return this.http.get("cart").json<Cart>();
  }

  addItem(variantId: string) {
    const json: AddCartItemRequest = { variantId };
    return this.http.post("cart/items", { json }).json<Cart>();
  }

  updateItem(itemId: string, quantity: number) {
    const json: UpdateCartItemRequest = { quantity };
    return this.http.patch(`cart/items/${itemId}`, { json }).json<Cart>();
  }

  removeItem(itemId: string) {
    return this.http.delete(`cart/items/${itemId}`).json<Cart>();
  }
}

export const cartApi = new CartApi(http);
