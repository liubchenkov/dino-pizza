import { CartButton } from "@/features/cart";
import {
  ProductCatalog,
  ProductCategoryFilters,
  ProductSearchButton,
} from "@/features/products";
import { StickyBar } from "@/layout/StickyBar";
import { Container } from "@/shared/ui/container";

export default function HomePage() {
  return (
    <>
      <StickyBar>
        <ProductSearchButton />
        <ProductCategoryFilters />
        <CartButton />
      </StickyBar>

      <div>
        <Container className="pt-3 pb-[102px]">
          <ProductCatalog />
        </Container>
      </div>
    </>
  );
}
