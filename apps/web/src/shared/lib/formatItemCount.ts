const pluralRules = new Intl.PluralRules("ru-RU");

const itemWords: Record<Intl.LDMLPluralRule, string> = {
  zero: "товаров",
  one: "товар",
  two: "товара",
  few: "товара",
  many: "товаров",
  other: "товара",
};

export function formatItemCount(count: number): string {
  return `${count} ${itemWords[pluralRules.select(count)]}`;
}
