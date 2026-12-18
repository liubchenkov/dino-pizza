export interface AddCartItemRequest {
  variantId: string;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartItemResponse {
  id: string;
  productId: string;
  name: string;
  img: string;
  size: string;
  crust: string | null;
  unitPrice: number;
  quantity: number;
  linePrice: number;
}

export interface CartResponse {
  items: CartItemResponse[];
  totalQuantity: number;
  totalPrice: number;
}
