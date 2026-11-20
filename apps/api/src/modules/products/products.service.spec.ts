import type { ProductResponseDto } from "./dto/product-response.dto.js";
import type { Product } from "./entities/product.entity.js";
import { ProductMapper } from "./product.mapper.js";
import type { ProductRepository } from "./product.repository.js";
import { ProductsService } from "./products.service.js";

describe("ProductsService", () => {
  const findAllWithPrice = vi.fn();
  const service = new ProductsService({
    findAllWithPrice,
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
});
