import { Injectable } from "@nestjs/common";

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
}
