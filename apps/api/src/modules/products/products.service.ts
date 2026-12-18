import { Injectable, NotFoundException } from "@nestjs/common";

import type { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import type { ProductResponseDto } from "./dto/product-response.dto.js";
import { ProductMapper } from "./product.mapper.js";
import { ProductRepository } from "./product.repository.js";

@Injectable()
export class ProductsService {
  constructor(private readonly products: ProductRepository) {}

  async findAll(): Promise<ProductResponseDto[]> {
    const products = await this.products.findAllWithPrice();

    return ProductMapper.toResponseArray(products);
  }

  async findOne(id: string): Promise<ProductDetailsResponseDto> {
    const product = await this.products.findOneById(id);
    if (!product || product.priceFrom === null) {
      throw new NotFoundException("Product not found");
    }
    const variants = await this.products.findVariantsByProductId(id);

    return ProductMapper.toDetailsResponse(product, variants);
  }

  async assertVariantExists(variantId: string): Promise<void> {
    if (!(await this.products.existsVariantById(variantId))) {
      throw new NotFoundException("Product variant not found");
    }
  }
}
