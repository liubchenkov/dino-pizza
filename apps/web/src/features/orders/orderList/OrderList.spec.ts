import type { OrderResponse, OrderStatus } from "@dino-pizza/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ORDERS_QUERIES } from "../api/orders.queries";
import { OrderDetails } from "./components/OrderDetails";
import { OrderList } from "./OrderList";

function order(status: OrderStatus): OrderResponse {
  return {
    id: "ord-" + status,
    status,
    createdAt: "2026-12-26T14:00:00Z",
    address: {
      city: "Warszawa",
      street: "Polna",
      house: "7",
      apartment: "14",
      floor: null,
      entrance: null,
      doorCode: null,
      courierComment: null,
    },
    totalPrice: 3998,
    items: [
      {
        name: "Pizza " + status,
        img: null,
        size: "small",
        crust: "crust_thin",
        unitPrice: 1999,
        quantity: 2,
      },
    ],
  };
}

function render(orders: OrderResponse[], detailsOnly = false) {
  const client = new QueryClient();
  client.setQueryData(ORDERS_QUERIES.list().queryKey, orders);
  const component = detailsOnly
    ? createElement(OrderDetails, { order: orders[0] })
    : createElement(OrderList);
  return renderToStaticMarkup(
    createElement(QueryClientProvider, { client }, component),
  ).replaceAll("\u00a0", " ");
}

describe("OrderList", () => {
  it("shows a skeleton instead of the empty state while orders load", () => {
    const html = renderToStaticMarkup(
      createElement(
        QueryClientProvider,
        { client: new QueryClient() },
        createElement(OrderList),
      ),
    );
    expect(html).toContain('aria-label="Загружаем заказы"');
    expect(html).not.toContain("Здесь появятся ваши заказы");
  });

  it("shows active items and totals, keeping completed orders collapsed", () => {
    const html = render([order("delivered"), order("pending_payment")]);
    expect(html).toContain("Pizza pending_payment");
    expect(html).toContain("Ожидает оплаты");
    expect(html).toContain("Warszawa, Polna, 7, кв. 14");
    expect(html).toContain("20 см");
    expect(html).toContain("39,98 zł");
    expect(html).toContain("Бесплатная доставка");
    expect(html).toContain(">2 шт.</span>");
    expect(html).toContain('href="/checkout/ord-pending_payment"');
    expect(html).toContain("Отменить заказ");
    expect(html).toContain("Доставлено");
    const [active, history] = html.split('aria-label="История заказов"');
    expect(active).toContain('aria-expanded="true"');
    expect(history).toContain('aria-expanded="false"');
    expect(html).not.toContain("Pizza delivered");
  });

  it("keeps the date and address in the details and the total in the summary", () => {
    const delivered = order("delivered");
    const summary = render([delivered]);
    expect(summary).toContain("Доставлено");
    expect(summary).toContain("39,98 zł");
    expect(summary).not.toContain("<time");
    expect(summary).not.toContain("Polna");

    const details = render([delivered], true);
    expect(details).toContain(delivered.createdAt);
    expect(details).toContain("Polna");
    expect(details).toContain("2 шт.");
    expect(details).not.toContain("2 товара");
  });

  it("keeps the two actions together and shows a single item price only once per row", () => {
    const single = order("pending_payment");
    single.items[0].quantity = 1;
    single.totalPrice = single.items[0].unitPrice;
    const html = render([single]);
    expect(html).toContain(">1 шт.</span>");
    expect(html).toContain("Итого 19,99 zł");
    expect(html).not.toContain("1 товар");
    expect(html).toContain("Бесплатная доставка");
    const actions = html.split('aria-label="Действия с заказом"')[1];
    expect(actions).toMatch(
      /<button[^>]*>Отменить заказ<\/button><a[^>]*>Оплатить<\/a>/,
    );
  });

  it("allows another payment on a failed order", () => {
    const html = render([order("payment_failed")], true);
    expect(html).toContain("Повторить оплату");
    expect(html).toContain('href="/checkout/ord-payment_failed"');
  });

  it("allows cancellation while preparing, without another payment", () => {
    const html = render([order("preparing")]);
    expect(html).toContain("Готовится");
    expect(html).toContain("Отменить заказ");
    expect(html).not.toContain("/checkout/");
  });

  it.each(["delivering", "delivered", "cancelled"] as const)(
    "hides both actions for %s",
    (status) => {
      const html = render([order(status)], true);
      expect(html).not.toContain("Отменить заказ");
      expect(html).not.toContain("/checkout/");
    },
  );
});
