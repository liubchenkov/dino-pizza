import type { ProductResponse } from "@dino-pizza/types";
import { Expose } from "class-transformer";

export class ProductResponseDto implements ProductResponse {
  @Expose()
  id!: string;

  @Expose()
  category!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string;

  @Expose()
  img!: string;

  @Expose()
  priceFrom!: number;

  @Expose()
  isVegetarian!: boolean;

  @Expose()
  isGlutenFree!: boolean;

  @Expose()
  isNovelty!: boolean;

  @Expose()
  isHit!: boolean;
}
