export type ProductIcon = "flame" | "sparkles";

export type Product = {
  id: string;
  title: string;
  priceFrom: number;
  imageUrl: string;
  isPizza: boolean;
  isVegetarian: boolean;
  badge?: string;
  icon?: ProductIcon;
  isPromo?: boolean;
};

export type ProductCategoryDefinition = {
  id: string;
  title: string;
  apiCategory: string;
};

export type ProductCategory = {
  id: string;
  title: string;
  items: Product[];
};
