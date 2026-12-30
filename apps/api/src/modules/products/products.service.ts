import { Injectable, NotFoundException } from "@nestjs/common";

import type { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import type { ProductResponseDto } from "./dto/product-response.dto.js";
import { ProductVariantRepository } from "./product-variant.repository.js";
import { ProductMapper } from "./product.mapper.js";
import { ProductRepository } from "./product.repository.js";

@Injectable()
export class ProductsService {
  constructor(
    private readonly products: ProductRepository,
    private readonly variants: ProductVariantRepository,
  ) {}

  async getProducts(): Promise<ProductResponseDto[]> {
    const products = await this.products.findAllAvailable();

    return ProductMapper.toResponseArray(products);
  }

  async getProduct(id: string): Promise<ProductDetailsResponseDto> {
    const product = await this.products.findById(id);
    if (!product || product.priceFrom === null) {
      throw new NotFoundException("Product not found");
    }
    const variants = await this.variants.findByProductId(id);

    return ProductMapper.toDetailsResponse(product, variants);
  }

  async assertVariantExists(variantId: string): Promise<void> {
    if (!(await this.variants.variantExists(variantId))) {
      throw new NotFoundException("Product variant not found");
    }
  }
}
