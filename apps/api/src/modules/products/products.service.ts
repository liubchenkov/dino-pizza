import { Injectable, NotFoundException } from "@nestjs/common";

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

  /** The size a product is ordered in from the menu: the cheapest one, shown as "от …". */
  async getDefaultSizeId(productId: string): Promise<string> {
    const sizeId = await this.products.findCheapestSizeId(productId);
    if (!sizeId) {
      throw new NotFoundException("Product not found");
    }

    return sizeId;
  }
}
