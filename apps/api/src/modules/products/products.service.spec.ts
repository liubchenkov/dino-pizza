import { NotFoundException } from "@nestjs/common";

import type { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import type { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";
import { ProductMapper } from "./product.mapper.js";
import type { ProductRepository } from "./product.repository.js";
import { ProductsService } from "./products.service.js";
import type { ProductVariantRow } from "./products.types.js";

describe("ProductsService", () => {
  const findAllWithPrice = vi.fn();
  const findOneById = vi.fn();
  const findVariantsByProductId = vi.fn();
  const existsVariantById = vi.fn();
  const service = new ProductsService({
    findAllWithPrice,
    findOneById,
    findVariantsByProductId,
    existsVariantById,
  } as unknown as ProductRepository);
  const toResponseArray = vi.spyOn(ProductMapper, "toResponseArray");
  const toDetailsResponse = vi.spyOn(ProductMapper, "toDetailsResponse");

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

  describe("findOne", () => {
    it("maps the product with its variants", async () => {
      const product = { id: "product-1" } as Product;
      const variants = [{ id: "variant-1" }] as ProductVariantRow[];
      const response = { id: "product-1" } as ProductDetailsResponseDto;
      findOneById.mockResolvedValue(product);
      findVariantsByProductId.mockResolvedValue(variants);
      toDetailsResponse.mockReturnValue(response);

      await expect(service.findOne("product-1")).resolves.toBe(response);

      expect(findOneById).toHaveBeenCalledWith("product-1");
      expect(findVariantsByProductId).toHaveBeenCalledWith("product-1");
      expect(toDetailsResponse).toHaveBeenCalledWith(product, variants);
    });

    it("throws 404 when the product is unknown", async () => {
      findOneById.mockResolvedValue(null);

      await expect(service.findOne("product-1")).rejects.toThrow(
        NotFoundException,
      );

      expect(findVariantsByProductId).not.toHaveBeenCalled();
    });

    it("throws 404 when the product has no variants, so no price", async () => {
      findOneById.mockResolvedValue({
        id: "product-1",
        priceFrom: null,
      } as Product);

      await expect(service.findOne("product-1")).rejects.toThrow(
        NotFoundException,
      );

      expect(findVariantsByProductId).not.toHaveBeenCalled();
    });
  });

  describe("assertVariantExists", () => {
    it("resolves when the variant exists", async () => {
      existsVariantById.mockResolvedValue(true);

      await expect(
        service.assertVariantExists("variant-1"),
      ).resolves.toBeUndefined();

      expect(existsVariantById).toHaveBeenCalledWith("variant-1");
    });

    it("throws 404 when the variant is unknown", async () => {
      existsVariantById.mockResolvedValue(false);

      await expect(service.assertVariantExists("variant-1")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
