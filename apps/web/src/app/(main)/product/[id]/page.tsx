import { getProductDetails, ProductPurchase } from "@/features/products";

export default async function ProductPage({
  params,
}: PageProps<"/product/[id]">) {
  const routeParams = await params;
  const product = await getProductDetails(routeParams.id);

  return <ProductPurchase product={product} closeOnAdd={false} />;
}
