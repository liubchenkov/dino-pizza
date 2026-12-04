const orderDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatOrderDate(date: Date | number): string {
  return orderDateFormatter.format(date);
}
