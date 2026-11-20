const priceFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "PLN",
  // "zł" instead of "PLN".
  currencyDisplay: "narrowSymbol",
  // Group digits only from 5 digits: "1240,00 zł", but "12 400,00 zł".
  useGrouping: "min2",
});

const GROSZE_PER_ZLOTY = 100;

/** Prices are integers in minor units (grosze): 2999 → "29,99 zł". */
export function formatPrice(grosze: number) {
  return priceFormatter.format(grosze / GROSZE_PER_ZLOTY);
}
