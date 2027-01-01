import type {
  CartResponse,
  ProductDetailsResponse,
  ProductResponse,
  UserResponse,
} from "../../packages/types/src/index.d.ts";

export const USER: UserResponse = {
  id: "design-user",
  email: "dino@example.com",
  firstName: "Дино",
  middleName: null,
  lastName: null,
  phone: "+48512345678",
  city: "Warszawa",
  avatarUrl: null,
  address: null,
};

const CART_SIZE = 3;

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function loadCart(baseUrl: string): Promise<CartResponse> {
  const products = await fetchJson<ProductResponse[]>(
    `${baseUrl}/api/products`,
  );
  const details = await Promise.all(
    products
      .slice(0, CART_SIZE)
      .map(({ id }) =>
        fetchJson<ProductDetailsResponse>(`${baseUrl}/api/products/${id}`),
      ),
  );
  const items = details.flatMap(({ id, name, variants: [variant] }) =>
    variant
      ? [
          {
            id: `cart-${id}`,
            productId: id,
            name,
            img: variant.img,
            size: variant.size,
            crust: variant.crust,
            unitPrice: variant.price,
            quantity: 1,
            linePrice: variant.price,
          },
        ]
      : [],
  );
  if (!items.length) {
    throw new Error("The menu is empty");
  }
  return {
    items,
    totalQuantity: items.length,
    totalPrice: items.reduce((sum, { linePrice }) => sum + linePrice, 0),
  };
}
