import type { ProductVariantResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class ProductVariantResponseDto implements ProductVariantResponse {
  @Expose()
  id!: string;

  @Expose()
  size!: string;

  @Expose()
  crust!: string | null;

  @Expose()
  price!: number;
}
