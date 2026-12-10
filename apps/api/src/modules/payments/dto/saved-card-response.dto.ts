import type { SavedCardResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class SavedCardResponseDto implements SavedCardResponse {
  @Expose()
  id!: string;

  @Expose()
  brand!: string;

  @Expose()
  last4!: string;

  @Expose()
  expMonth!: number;

  @Expose()
  expYear!: number;
}
