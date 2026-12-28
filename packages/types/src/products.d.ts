/** GET /api/products: an item of the menu. */
export interface ProductResponse {
  id: string;
  category: string;
  name: string;
  description: string;
  img: string;
  priceFrom: number;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  isNovelty: boolean;
  isHit: boolean;
}

export interface ProductVariantResponse {
  id: string;
  size: string;
  crust: string | null;
  price: number;
  img: string;
}

/** GET /api/products/:id: a menu item with its size and crust variants. */
export interface ProductDetailsResponse extends ProductResponse {
  variants: ProductVariantResponse[];
}
