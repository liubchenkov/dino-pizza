export interface DeliveryAddressRequest {
  street: string;
  house: string;
  /** Absent for a private house. */
  apartment?: string;
  courierComment?: string;
}

/** POST /api/orders: the items and prices come from the user's cart. */
export interface PlaceOrderRequest {
  phone: string;
  address: DeliveryAddressRequest;
}

export interface PlaceOrderResponse {
  orderId: string;
}

export type OrderStatus = "pending_payment" | "paid" | "payment_failed";

export interface DeliveryAddressResponse {
  street: string;
  house: string;
  apartment: string | null;
  courierComment: string | null;
}

/** A snapshot taken when the order was placed: later price changes do not touch it. */
export interface OrderItemResponse {
  name: string;
  /** Size code, e.g. "small". */
  size: string;
  /** In grosze. */
  unitPrice: number;
  quantity: number;
}

/** GET /api/orders/:orderId */
export interface OrderResponse {
  id: string;
  status: OrderStatus;
  /** In grosze. */
  totalPrice: number;
  /** ISO 8601. */
  createdAt: string;
  address: DeliveryAddressResponse;
  items: OrderItemResponse[];
}
