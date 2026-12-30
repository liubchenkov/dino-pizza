import { NotFoundException } from "@nestjs/common";

import type { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import type { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";
import type {
  ProductVariantOption,
  ProductVariantRepository,
} from "./product-variant.repository.js";
import { ProductMapper } from "./product.mapper.js";
import type { ProductRepository } from "./product.repository.js";
import { ProductsService } from "./products.service.js";

describe("ProductsService", () => {
  const findAllAvailable = vi.fn();
  const findById = vi.fn();
  const findByProductId = vi.fn();
  const variantExists = vi.fn();
  const service = new ProductsService(
    { findAllAvailable, findById } as unknown as ProductRepository,
    { findByProductId, variantExists } as unknown as ProductVariantRepository,
  );
  const toResponseArray = vi.spyOn(ProductMapper, "toResponseArray");
  const toDetailsResponse = vi.spyOn(ProductMapper, "toDetailsResponse");

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getProducts", () => {
    it("maps the products that have a price and returns them", async () => {
      const products = [{ id: "product-1" }, { id: "product-2" }] as Product[];
      const response = [
        { id: "product-1" },
        { id: "product-2" },
      ] as ProductResponseDto[];
      findAllAvailable.mockResolvedValue(products);
      toResponseArray.mockReturnValue(response);

      await expect(service.getProducts()).resolves.toBe(response);

      expect(findAllAvailable).toHaveBeenCalledOnce();
      expect(toResponseArray).toHaveBeenCalledWith(products);
    });
  });

  describe("getProduct", () => {
    it("maps the product with its variants", async () => {
      const product = { id: "product-1" } as Product;
      const variants = [{ id: "variant-1" }] as ProductVariantOption[];
      const response = { id: "product-1" } as ProductDetailsResponseDto;
      findById.mockResolvedValue(product);
      findByProductId.mockResolvedValue(variants);
      toDetailsResponse.mockReturnValue(response);

      await expect(service.getProduct("product-1")).resolves.toBe(response);

      expect(findById).toHaveBeenCalledWith("product-1");
      expect(findByProductId).toHaveBeenCalledWith("product-1");
      expect(toDetailsResponse).toHaveBeenCalledWith(product, variants);
    });

    it("throws 404 when the product is unknown", async () => {
      findById.mockResolvedValue(null);

      await expect(service.getProduct("product-1")).rejects.toThrow(
        NotFoundException,
      );

      expect(findByProductId).not.toHaveBeenCalled();
    });

    it("throws 404 when the product has no variants, so no price", async () => {
      findById.mockResolvedValue({
        id: "product-1",
        priceFrom: null,
      } as Product);

      await expect(service.getProduct("product-1")).rejects.toThrow(
        NotFoundException,
      );

      expect(findByProductId).not.toHaveBeenCalled();
    });
  });

  describe("assertVariantExists", () => {
    it("resolves when the variant exists", async () => {
      variantExists.mockResolvedValue(true);

      await expect(
        service.assertVariantExists("variant-1"),
      ).resolves.toBeUndefined();

      expect(variantExists).toHaveBeenCalledWith("variant-1");
    });

    it("throws 404 when the variant is unknown", async () => {
      variantExists.mockResolvedValue(false);

      await expect(service.assertVariantExists("variant-1")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
