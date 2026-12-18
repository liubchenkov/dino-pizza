import { ProductDialog } from "@/features/products";

export default function ProductModalLayout({
  children,
}: LayoutProps<"/product/[id]">) {
  return <ProductDialog>{children}</ProductDialog>;
}
