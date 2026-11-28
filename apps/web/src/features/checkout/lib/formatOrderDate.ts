const orderDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** 2026-07-12 → "12 июля 2026 г.". */
export function formatOrderDate(date: Date | number): string {
  return orderDateFormatter.format(date);
}
