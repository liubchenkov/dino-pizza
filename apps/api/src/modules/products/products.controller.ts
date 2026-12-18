import { Controller, Get, Param } from "@nestjs/common";

import { Public } from "@/common/decorators/public.decorator.js";

import { ProductParamsDto } from "./dto/product-params.dto.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Public()
  @Get(":id")
  findOne(@Param() params: ProductParamsDto) {
    return this.productsService.findOne(params.id);
  }
}
