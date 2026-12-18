const deviceLastUsedFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDeviceLastUsed(date: Date | number): string {
  return deviceLastUsedFormatter.format(date);
}
