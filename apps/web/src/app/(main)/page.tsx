import { CartButton } from "@/features/cart";
import { ProductCatalog, ProductCategoryFilters } from "@/features/products";
import { Container } from "@/shared/ui/container";

export default function HomePage() {
  return (
    <Container className="flex flex-col gap-12 pt-10 pb-[102px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProductCategoryFilters />
        {/* Static total from the mockup until the cart exists. */}
        <CartButton total={124000} />
      </div>

      <ProductCatalog />
    </Container>
  );
}
