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
