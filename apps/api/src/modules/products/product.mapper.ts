import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";
import type { ProductVariantRow } from "./products.types.js";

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

  static toDetailsResponse(
    product: Product,
    variants: ProductVariantRow[],
  ): ProductDetailsResponseDto {
    return plainToInstance(
      ProductDetailsResponseDto,
      { ...serialize(product), variants },
      { excludeExtraneousValues: true },
    );
  }
}
