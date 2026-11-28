import { NotFoundException } from "@nestjs/common";

import type { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";
import { ProductMapper } from "./product.mapper.js";
import type { ProductRepository } from "./product.repository.js";
import { ProductsService } from "./products.service.js";

describe("ProductsService", () => {
  const findAllWithPrice = vi.fn();
  const findCheapestSizeId = vi.fn();
  const service = new ProductsService({
    findAllWithPrice,
    findCheapestSizeId,
  } as unknown as ProductRepository);
  // The mapping itself is covered by product.mapper.spec.ts; serialize()
  // needs real entities, so here the mapper is replaced.
  const toResponseArray = vi.spyOn(ProductMapper, "toResponseArray");

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("findAll", () => {
    it("maps the products that have a price and returns them", async () => {
      const products = [{ id: "product-1" }, { id: "product-2" }] as Product[];
      const response = [
        { id: "product-1" },
        { id: "product-2" },
      ] as ProductResponseDto[];
      findAllWithPrice.mockResolvedValue(products);
      toResponseArray.mockReturnValue(response);

      await expect(service.findAll()).resolves.toBe(response);

      expect(findAllWithPrice).toHaveBeenCalledOnce();
      expect(toResponseArray).toHaveBeenCalledWith(products);
    });
  });

  describe("getDefaultSizeId", () => {
    it("returns the id of the cheapest size", async () => {
      findCheapestSizeId.mockResolvedValue("size-1");

      await expect(service.getDefaultSizeId("product-1")).resolves.toBe(
        "size-1",
      );

      expect(findCheapestSizeId).toHaveBeenCalledWith("product-1");
    });

    it("throws 404 when the product is unknown or has no sizes", async () => {
      findCheapestSizeId.mockResolvedValue(null);

      await expect(service.getDefaultSizeId("product-1")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
