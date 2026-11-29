import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/ui/breadcrumb";

export function CheckoutBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList className="min-h-9 gap-2 px-2 sm:gap-2">
        <BreadcrumbItem>Корзина</BreadcrumbItem>
        <BreadcrumbSeparator className="[&>svg]:size-4" />
        <BreadcrumbItem>
          <BreadcrumbPage>Оформление заказа</BreadcrumbPage>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="[&>svg]:size-4" />
        <BreadcrumbItem className="font-semibold">Заказ принят</BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
