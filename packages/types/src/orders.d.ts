export interface DeliveryAddressRequest {
  street: string;
  house: string;
  apartment?: string;
  courierComment?: string;
}

export interface PlaceOrderRequest {
  phone: string;
  address: DeliveryAddressRequest;
  saveCard: boolean;
}

export interface PlaceOrderResponse {
  orderId: string;
}

export interface OrderPaymentResponse {
  amount: number;
  clientSecret: string;
}

export type OrderStatus = "pending_payment" | "paid" | "payment_failed";

export interface DeliveryAddressResponse {
  street: string;
  house: string;
  apartment: string | null;
  courierComment: string | null;
}

export interface OrderItemResponse {
  name: string;
  img: string | null;
  size: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderResponse {
  id: string;
  status: OrderStatus;
  totalPrice: number;
  createdAt: string;
  address: DeliveryAddressResponse;
  items: OrderItemResponse[];
}
