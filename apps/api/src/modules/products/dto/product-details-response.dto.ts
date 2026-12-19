import type { ProductDetailsResponse } from "@dino-pizza/types";
import { Expose, Type } from "class-transformer";

import { ProductResponseDto } from "./product-response.dto.js";
import { ProductVariantResponseDto } from "./product-variant-response.dto.js";

export class ProductDetailsResponseDto
  extends ProductResponseDto
  implements ProductDetailsResponse
{
  @Expose()
  @Type(() => ProductVariantResponseDto)
  variants!: ProductVariantResponseDto[];
}
