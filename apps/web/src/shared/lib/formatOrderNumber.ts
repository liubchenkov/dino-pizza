const ORDER_NUMBER_LENGTH = 6;

export function formatOrderNumber(orderId: string): string {
  return orderId.slice(-ORDER_NUMBER_LENGTH).toUpperCase();
}
