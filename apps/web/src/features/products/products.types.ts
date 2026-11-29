import type { ReactNode } from "react";

export type ProductIcon = "flame" | "sparkles";

export type Product = {
  id: string;
  title: string;
  priceFrom: number;
  imageUrl: string;
  badge?: string;
  icon?: ProductIcon;
  isPromo?: boolean;
};

export type ProductActionRenderer = (product: Product) => ReactNode;

export type ProductCategory = {
  id: string;
  title: string;
  items: Product[];
};
