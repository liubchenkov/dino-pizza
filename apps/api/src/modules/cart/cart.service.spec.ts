import type { EntityManager } from "@mikro-orm/postgresql";
import { NotFoundException } from "@nestjs/common";

import type { ProductsService } from "@/modules/products/products.service.js";

import type { CartItem } from "./cart-item.entity.js";
import type {
  CartItemRepository,
  CartItemWithProduct,
} from "./cart-item.repository.js";
import { CartMapper } from "./cart.mapper.js";
import { CartService } from "./cart.service.js";
import type { CartResponseDto } from "./dto/cart-response.dto.js";

describe("CartService", () => {
  const findAllForUser = vi.fn();
  const findByIdForUser = vi.fn();
  const addOrIncrement = vi.fn();
  const findForCheckoutCleanup = vi.fn();
  const flush = vi.fn();
  const remove = vi.fn();
  const assertVariantExists = vi.fn();
  const service = new CartService(
    { flush, remove } as unknown as EntityManager,
    {
      findAllForUser,
      findByIdForUser,
      addOrIncrement,
      findForCheckoutCleanup,
    } as unknown as CartItemRepository,
    { assertVariantExists } as unknown as ProductsService,
  );
  const toResponse = vi.spyOn(CartMapper, "toResponse");
  const response = { items: [] } as unknown as CartResponseDto;

  beforeEach(() => {
    vi.resetAllMocks();
    toResponse.mockReturnValue(response);
    remove.mockReturnValue({ flush });
  });

  const makeItem = (price: number, quantity: number) =>
    ({
      quantity,
      variant: { getEntity: () => ({ price }) },
    }) as unknown as CartItemWithProduct;

  describe("getCart", () => {
    it("maps the user's items with their totals", async () => {
      const items = [makeItem(1999, 2), makeItem(3099, 1)];
      findAllForUser.mockResolvedValue(items);

      await expect(service.getCart("user-1")).resolves.toBe(response);

      expect(findAllForUser).toHaveBeenCalledWith("user-1");
      expect(toResponse).toHaveBeenCalledWith(items, {
        totalQuantity: 3,
        totalPrice: 1999 * 2 + 3099,
      });
    });

    it("returns zero totals for an empty cart", async () => {
      findAllForUser.mockResolvedValue([]);

      await service.getCart("user-1");

      expect(toResponse).toHaveBeenCalledWith([], {
        totalQuantity: 0,
        totalPrice: 0,
      });
    });
  });

  describe("getItemsWithProducts", () => {
    it("returns the user's item entities without mapping them", async () => {
      const items = [makeItem(1999, 2)];
      findAllForUser.mockResolvedValue(items);

      await expect(service.getItemsWithProducts("user-1")).resolves.toBe(items);

      expect(findAllForUser).toHaveBeenCalledWith("user-1");
      expect(toResponse).not.toHaveBeenCalled();
    });
  });

  describe("addItem", () => {
    it("adds the chosen variant and returns the cart", async () => {
      assertVariantExists.mockResolvedValue(undefined);
      findAllForUser.mockResolvedValue([]);

      await expect(
        service.addItem("user-1", { variantId: "variant-1" }),
      ).resolves.toBe(response);

      expect(assertVariantExists).toHaveBeenCalledWith("variant-1");
      expect(addOrIncrement).toHaveBeenCalledWith("user-1", "variant-1");
    });

    it("adds nothing when the variant is unknown", async () => {
      assertVariantExists.mockRejectedValue(new NotFoundException());

      await expect(
        service.addItem("user-1", { variantId: "variant-1" }),
      ).rejects.toThrow(NotFoundException);

      expect(addOrIncrement).not.toHaveBeenCalled();
    });
  });

  describe("updateItem", () => {
    it("sets the quantity of the user's own item", async () => {
      const item = { quantity: 1 } as CartItem;
      findByIdForUser.mockResolvedValue(item);
      findAllForUser.mockResolvedValue([]);

      await expect(
        service.updateItem("user-1", "item-1", { quantity: 5 }),
      ).resolves.toBe(response);

      expect(findByIdForUser).toHaveBeenCalledWith("item-1", "user-1");
      expect(item.quantity).toBe(5);
      expect(flush).toHaveBeenCalledOnce();
    });

    it("throws 404 for an item that is not in the user's cart", async () => {
      findByIdForUser.mockResolvedValue(null);

      await expect(
        service.updateItem("user-1", "item-1", { quantity: 5 }),
      ).rejects.toThrow(NotFoundException);

      expect(flush).not.toHaveBeenCalled();
    });
  });

  describe("removeItem", () => {
    it("removes the user's own item", async () => {
      const item = { id: "item-1" } as CartItem;
      findByIdForUser.mockResolvedValue(item);
      findAllForUser.mockResolvedValue([]);

      await expect(service.removeItem("user-1", "item-1")).resolves.toBe(
        response,
      );

      expect(findByIdForUser).toHaveBeenCalledWith("item-1", "user-1");
      expect(remove).toHaveBeenCalledWith(item);
      expect(flush).toHaveBeenCalledOnce();
    });

    it("throws 404 for an item that is not in the user's cart", async () => {
      findByIdForUser.mockResolvedValue(null);

      await expect(service.removeItem("user-1", "item-1")).rejects.toThrow(
        NotFoundException,
      );

      expect(remove).not.toHaveBeenCalled();
    });
  });

  describe("removePurchasedItems", () => {
    it("removes purchased rows but keeps extra units added after checkout", async () => {
      const original = { id: "item-1", quantity: 2 };
      const increased = { id: "item-2", quantity: 5 };
      findForCheckoutCleanup.mockResolvedValue([original, increased]);
      await service.removePurchasedItems("user-1", [
        { cartItemId: "item-1", quantity: 2 },
        { cartItemId: "item-2", quantity: 3 },
        { cartItemId: "removed", quantity: 1 },
      ]);
      expect(findForCheckoutCleanup).toHaveBeenCalledExactlyOnceWith("user-1", [
        "item-1",
        "item-2",
        "removed",
      ]);
      expect(remove).toHaveBeenCalledExactlyOnceWith(original);
      expect(increased.quantity).toBe(2);
      expect(flush).not.toHaveBeenCalled();
    });

    it("leaves the cart alone for orders placed before cart item IDs were stored", async () => {
      await service.removePurchasedItems("user-1", [
        { cartItemId: null, quantity: 1 },
      ]);
      expect(findForCheckoutCleanup).not.toHaveBeenCalled();
      expect(remove).not.toHaveBeenCalled();
    });
  });
});
