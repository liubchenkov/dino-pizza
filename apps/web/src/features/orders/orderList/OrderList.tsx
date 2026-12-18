"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { Text } from "@/shared/ui/text";

import { OrderListCards } from "./components/OrderListCards";
import { type OrderListTab, useOrderList } from "./useOrderList";

const TAB_TRIGGER_CLASS_NAME =
  "h-full rounded-full px-3 py-2 text-lg leading-6.5 font-bold text-foreground data-active:shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]";

export function OrderList() {
  const { state, functions } = useOrderList();

  return (
    <Tabs
      value={state.tab}
      onValueChange={(value: OrderListTab) => functions.onTabChange(value)}
      className="gap-6"
    >
      <div className="flex items-center gap-2.5">
        <Heading
          as="h1"
          size={2}
          weight="bold"
          className="flex-1 text-[32px] leading-10 tracking-normal"
        >
          Мои заказы
        </Heading>

        <div className="flex items-center gap-6">
          <Button
            size="icon"
            variant="secondary"
            aria-label="Предыдущие заказы"
            disabled={!state.canScrollPrev}
            onClick={functions.scrollPrev}
            className="[&_svg:not([class*='size-'])]:size-5"
          >
            <ChevronLeft />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            aria-label="Следующие заказы"
            disabled={!state.canScrollNext}
            onClick={functions.scrollNext}
            className="[&_svg:not([class*='size-'])]:size-5"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <TabsList className="h-12.5! w-82 rounded-full p-1">
        <TabsTrigger value="active" className={TAB_TRIGGER_CLASS_NAME}>
          Активные
        </TabsTrigger>
        <TabsTrigger value="history" className={TAB_TRIGGER_CLASS_NAME}>
          История
        </TabsTrigger>
      </TabsList>

      {state.loading && (
        <Text className="text-muted-foreground">Загрузка…</Text>
      )}
      {state.error && (
        <Text className="text-destructive">Не удалось загрузить заказы</Text>
      )}

      {!state.loading && !state.error && (
        <>
          <TabsContent value="active">
            <OrderListCards
              orders={state.activeOrders}
              emptyText="Нет заказов, ожидающих оплаты"
              scrollerRef={functions.setScroller}
            />
          </TabsContent>
          <TabsContent value="history">
            <OrderListCards
              orders={state.historyOrders}
              emptyText="История заказов пуста"
              scrollerRef={functions.setScroller}
            />
          </TabsContent>
        </>
      )}
    </Tabs>
  );
}
