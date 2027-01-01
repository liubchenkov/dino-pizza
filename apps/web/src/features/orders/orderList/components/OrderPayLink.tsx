import type { OrderResponse } from "@dino-pizza/types";
import type { Route } from "next";
import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { buttonVariants } from "@/shared/ui/button";

type OrderPayLinkProps = {
  order: OrderResponse;
};

export function OrderPayLink({ order }: OrderPayLinkProps) {
  return (
    <Link
      href={`${ROUTES.checkout}/${order.id}` as Route}
      className={buttonVariants({
        className:
          "h-auto min-h-12 px-2 text-center font-semibold whitespace-normal sm:min-w-36 sm:px-7",
      })}
    >
      {order.status === "payment_failed" ? "Повторить оплату" : "Оплатить"}
    </Link>
  );
}
