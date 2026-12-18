import { notFound } from "next/navigation";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { productsApi } from "../../api/products.api";
import type { ProductWithVariants } from "../productDetails.types";

export async function getProductDetails(
  id: string,
): Promise<ProductWithVariants> {
  try {
    return await productsApi.getProduct(id);
  } catch (error) {
    const status = getHttpStatus(error);
    if (status === 400 || status === 404) {
      notFound();
    }

    throw error;
  }
}
