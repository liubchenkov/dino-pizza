export type CartTotals = {
  totalQuantity: number;
  totalPrice: number;
};

export type PurchasedItem = {
  cartItemId: string | null;
  quantity: number;
};
