"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { LoaderGate } from "@/shared/ui/loader-gate";
import { Text } from "@/shared/ui/text";

import { OrderGroup } from "./components/OrderGroup";
import { OrderListSkeleton } from "./components/OrderListSkeleton";
import { useOrderList } from "./useOrderList";

export function OrderList() {
  const { state, functions } = useOrderList();
  const hasActive = state.active.length > 0;

  return (
    <>
      <Heading
        as="h1"
        size={2}
        weight="bold"
        className="mb-6 text-[32px] leading-10 tracking-normal"
      >
        Мои заказы
      </Heading>
      <LoaderGate isLoading={state.loading} loader={<OrderListSkeleton />}>
        {state.error ? (
          <div role="alert" className="flex flex-wrap items-center gap-4">
            Не удалось загрузить заказы
            <Button variant="secondary" onClick={functions.retry}>
              Повторить
            </Button>
          </div>
        ) : !hasActive && !state.history.length ? (
          <div className="flex flex-col items-start gap-5">
            <Text className="text-muted-foreground">
              Здесь появятся ваши заказы
            </Text>
            <Link href={ROUTES.home} className={buttonVariants()}>
              Перейти в меню
            </Link>
          </div>
        ) : (
          <>
            {hasActive && (
              <OrderGroup
                label="Активные заказы"
                orders={state.active}
                defaultOpen
              />
            )}
            {state.history.length > 0 && (
              <OrderGroup
                label="История заказов"
                orders={state.history}
                showHeading={hasActive}
              />
            )}
          </>
        )}
      </LoaderGate>
    </>
  );
}
