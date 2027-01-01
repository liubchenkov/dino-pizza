"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";

import { ROUTES } from "@/shared/config/routes.config";
import { cn } from "@/shared/lib/cn";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/ui/breadcrumb";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { LoaderGate } from "@/shared/ui/loader-gate";
import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

import { PaymentSuccessDetail } from "./components/PaymentSuccessDetail";
import { PaymentSuccessSkeleton } from "./components/PaymentSuccessSkeleton";
import { usePaymentSuccess } from "./usePaymentSuccess";

type PaymentSuccessProps = {
  orderId: string;
};

export function PaymentSuccess({ orderId }: PaymentSuccessProps) {
  const { state } = usePaymentSuccess({ orderId });

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-6">
          <Breadcrumb>
            <BreadcrumbList className="min-h-9 gap-2 px-2 sm:gap-2">
              <BreadcrumbItem>Корзина</BreadcrumbItem>
              <BreadcrumbSeparator className="[&>svg]:size-4" />
              <BreadcrumbItem>Оформление заказа</BreadcrumbItem>
              <BreadcrumbSeparator className="[&>svg]:size-4" />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold">
                  Заказ принят
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <Heading
            as="h1"
            size={2}
            weight="bold"
            className="text-[32px] leading-10 tracking-normal"
          >
            Заказ №{state.orderNumber}{" "}
            {state.status === "delivering"
              ? "доставляется"
              : state.status === "delivered"
                ? "доставлен"
                : "готовится"}
          </Heading>
        </div>

        <LoaderGate
          isLoading={state.isLoading}
          loader={<PaymentSuccessSkeleton />}
        >
          {state.isLoadFailed && (
            <Text role="alert" className="text-destructive">
              Не удалось загрузить заказ, попробуйте позже
            </Text>
          )}

          {state.order && (
            <div className="flex w-full max-w-82 flex-col gap-4">
              <ul className="flex flex-col gap-4">
                {state.order.items.map((item, index) => (
                  <Fragment key={item.key}>
                    {index > 0 && (
                      <li aria-hidden>
                        <Separator />
                      </li>
                    )}
                    <li className="flex items-start gap-4">
                      <div className="relative h-17.25 w-16.5 shrink-0 overflow-hidden">
                        {item.img && (
                          <div className="absolute top-0 left-0 h-[101.41%] w-[106.02%]">
                            <Image
                              src={item.img}
                              alt={item.name}
                              fill
                              sizes="70px"
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <Text weight="medium" className="tabular-nums">
                          {item.linePrice}
                        </Text>
                        <Text weight="medium">{item.name}</Text>
                        <Text
                          size="sm"
                          weight="medium"
                          className="text-muted-foreground"
                        >
                          {item.details}
                        </Text>
                      </div>
                    </li>
                  </Fragment>
                ))}
              </ul>

              <dl className="flex flex-col gap-4">
                <div className="flex flex-col">
                  <Text
                    as="dt"
                    weight="medium"
                    className="text-muted-foreground"
                  >
                    Сумма
                  </Text>
                  <Text
                    as="dd"
                    weight="medium"
                    className="text-2xl leading-8 tabular-nums"
                  >
                    {state.order.totalPrice}
                  </Text>
                </div>
                <PaymentSuccessDetail
                  label="Адрес доставки"
                  value={state.order.address}
                />
              </dl>

              <dl className="flex flex-col gap-3">
                <PaymentSuccessDetail label="Доставка" value="Бесплатно" />
                <PaymentSuccessDetail
                  label="Дата заказа"
                  value={state.order.orderDate}
                />
              </dl>
            </div>
          )}
        </LoaderGate>
      </div>

      <div className="flex w-full max-w-93.5 flex-col gap-2">
        <Link
          href={ROUTES.home}
          className={cn(buttonVariants(), "h-13 w-full px-6")}
        >
          Посмотреть меню
        </Link>
      </div>
    </div>
  );
}
