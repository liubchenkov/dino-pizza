import { Suspense } from "react";

import { ProductCatalogContent } from "./ProductCatalogContent";
import { ProductCatalogSkeleton } from "./ProductCatalogSkeleton";

export function ProductCatalog() {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalogContent />
    </Suspense>
  );
}
