import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";

export class ProductMapper {
  static toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, serialize(product), {
      excludeExtraneousValues: true,
    });
  }

  static toResponseArray(products: Product[]): ProductResponseDto[] {
    return plainToInstance(ProductResponseDto, serialize(products), {
      excludeExtraneousValues: true,
    });
  }
}
