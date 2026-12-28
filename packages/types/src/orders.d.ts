export interface DeliveryAddressRequest {
  city: string;
  street: string;
  house: string;
  entrance?: string;
  doorCode?: string;
  floor?: string;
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

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "payment_failed"
  | "preparing"
  | "delivering"
  | "delivered"
  | "cancelled";

export interface DeliveryAddressResponse {
  city: string;
  street: string;
  house: string;
  entrance: string | null;
  doorCode: string | null;
  floor: string | null;
  apartment: string | null;
  courierComment: string | null;
}

export interface OrderItemResponse {
  name: string;
  img: string | null;
  size: string;
  crust: string | null;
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
