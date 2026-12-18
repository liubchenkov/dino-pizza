"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { ORDERS_QUERIES } from "../api/orders.queries";
import { isActiveOrder } from "./helpers/isActiveOrder";

export type OrderListTab = "active" | "history";

type ScrollDirection = -1 | 1;

export function useOrderList() {
  const ordersQuery = useQuery(ORDERS_QUERIES.list());
  const [tab, setTab] = useState<OrderListTab>("active");
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const orders = ordersQuery.data;

  useEffect(() => {
    if (!scroller) {
      return;
    }

    const updateScrollState = () => {
      const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
      setCanScrollPrev(scroller.scrollLeft > 0);
      setCanScrollNext(scroller.scrollLeft < maxScrollLeft - 1);
    };

    updateScrollState();
    scroller.addEventListener("scroll", updateScrollState, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [scroller, orders]);

  const scrollByCard = (direction: ScrollDirection) => {
    const card = scroller?.firstElementChild;
    if (!scroller || !(card instanceof HTMLElement)) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(scroller).columnGap) || 0;
    scroller.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: "smooth",
    });
  };

  return {
    state: {
      tab,
      loading: ordersQuery.isPending,
      error: ordersQuery.isError,
      activeOrders: orders?.filter(isActiveOrder) ?? [],
      historyOrders: orders?.filter((order) => !isActiveOrder(order)) ?? [],
      canScrollPrev: scroller !== null && canScrollPrev,
      canScrollNext: scroller !== null && canScrollNext,
    },
    functions: {
      onTabChange: (value: OrderListTab) => setTab(value),
      setScroller,
      scrollPrev: () => scrollByCard(-1),
      scrollNext: () => scrollByCard(1),
    },
  };
}
