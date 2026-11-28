import { CartAddButton, CartButton } from "@/features/cart";
import { ProductCatalog, ProductCategoryFilters } from "@/features/products";
import { Container } from "@/shared/ui/container";

export default function HomePage() {
  return (
    <Container className="flex flex-col gap-12 pt-10 pb-[102px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProductCategoryFilters />
        <CartButton />
      </div>

      <ProductCatalog
        renderProductAction={(product) => (
          <CartAddButton productId={product.id} priceFrom={product.priceFrom} />
        )}
      />
    </Container>
  );
}
