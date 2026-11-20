export type ProductIcon = "flame" | "sparkles";

export type Product = {
  id: string;
  title: string;
  /** The lowest price among the product's sizes, in grosze: shown as "от 29,99 zł". */
  priceFrom: number;
  imageUrl: string;
  badge?: string;
  icon?: ProductIcon;
  /** Rendered as the large orange promo card instead of a regular one. */
  isPromo?: boolean;
};

export type ProductCategory = {
  /** Also the anchor of the category section: `/#pizzas`. */
  id: string;
  title: string;
  items: Product[];
};
