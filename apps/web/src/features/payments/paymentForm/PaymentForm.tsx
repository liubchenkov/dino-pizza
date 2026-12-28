"use client";

import type { OrderPaymentResponse } from "@dino-pizza/types";
import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/shared/config/routes.config";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/ui/breadcrumb";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { PaymentFormSkeleton } from "./components/PaymentFormSkeleton";
import { PaymentOrderDetails } from "./components/PaymentOrderDetails";
import { usePaymentForm } from "./usePaymentForm";

type PaymentFormProps = {
  orderId: string;
  paymentSuccess: ReactNode;
  renderPaymentMethods: (orderPayment: OrderPaymentResponse) => ReactNode;
};

export function PaymentForm({
  orderId,
  paymentSuccess,
  renderPaymentMethods,
}: PaymentFormProps) {
  const { state } = usePaymentForm({ orderId });

  if (state.isCancelled) {
    return (
      <div className="flex flex-col items-start gap-5">
        <Heading as="h1" size={2}>
          Заказ отменён
        </Heading>
        <Link href={ROUTES.orders} className={buttonVariants()}>
          Мои заказы
        </Link>
      </div>
    );
  }

  if (state.isPaid) {
    return paymentSuccess;
  }

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb aria-label="Этапы заказа">
        <BreadcrumbList className="min-h-9 gap-1 text-xs sm:gap-2 sm:text-sm">
          <BreadcrumbItem>Корзина</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>Оформление заказа</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold">Оплата</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Heading
        as="h1"
        size={2}
        weight="bold"
        className="text-[32px] leading-10 tracking-normal"
      >
        Оплата заказа
      </Heading>

      {state.isLoadFailed ? (
        <Text role="alert" className="text-destructive">
          {state.isNotFound
            ? "Заказ не найден"
            : "Не удалось загрузить заказ, попробуйте позже"}
        </Text>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,560px)_372px] lg:justify-between">
          {state.isLoading || !state.order || !state.orderPayment ? (
            <PaymentFormSkeleton />
          ) : (
            <>
              <PaymentOrderDetails
                order={state.order}
                amount={state.orderPayment.amount}
              />
              <div className="min-w-0 md:col-start-1 md:row-start-1">
                {renderPaymentMethods(state.orderPayment)}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
