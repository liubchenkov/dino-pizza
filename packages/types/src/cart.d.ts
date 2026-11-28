/** POST /api/cart/items */
export interface AddCartItemRequest {
  productId: string;
}

/** PATCH /api/cart/items/:itemId */
export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartItemResponse {
  /** Cart item id: used by PATCH and DELETE /api/cart/items/:itemId. */
  id: string;
  productId: string;
  name: string;
  img: string;
  /** Size code, e.g. "small". */
  size: string;
  /** In grosze. */
  unitPrice: number;
  quantity: number;
  /** unitPrice * quantity, in grosze. */
  linePrice: number;
}

/** GET /api/cart; every cart mutation returns the whole cart too. */
export interface CartResponse {
  items: CartItemResponse[];
  totalQuantity: number;
  /** In grosze. */
  totalPrice: number;
}
