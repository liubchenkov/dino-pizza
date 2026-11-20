import { Controller, Get } from "@nestjs/common";

import { Public } from "@/common/decorators/public.decorator.js";

import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // The menu is for guests too.
  @Public()
  @Get()
  findAll() {
    return this.productsService.findAll();
  }
}
