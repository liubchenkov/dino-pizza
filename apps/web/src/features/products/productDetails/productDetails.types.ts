export type {
  ProductDetailsResponse as ProductWithVariants,
  ProductVariantResponse as ProductVariant,
} from "@dino-pizza/types";

export type ProductOption = {
  value: string;
  label: string;
  isAvailable: boolean;
};
