import { Controller, Get, Param } from "@nestjs/common";

import { Public } from "@/common/decorators/public.decorator.js";

import { ProductParamsDto } from "./dto/product-params.dto.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  getProducts() {
    return this.productsService.getProducts();
  }

  @Public()
  @Get(":id")
  getProduct(@Param() params: ProductParamsDto) {
    return this.productsService.getProduct(params.id);
  }
}
