"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { useCheckoutForm } from "../hooks/useCheckoutForm";
import { CheckoutBreadcrumb } from "./CheckoutBreadcrumb";
import { CheckoutDetails } from "./CheckoutDetails";
import { CheckoutItems } from "./CheckoutItems";
import { CheckoutSummary } from "./CheckoutSummary";

export function CheckoutForm() {
  const { form, state, functions } = useCheckoutForm();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <CheckoutBreadcrumb />
        <Heading
          as="h1"
          size={2}
          weight="bold"
          className="text-[32px] leading-10 tracking-normal"
        >
          Данные по заказу
        </Heading>
      </div>

      {state.cart === undefined && (
        <Text className="text-muted-foreground">Загрузка…</Text>
      )}

      {state.isEmpty && (
        <div className="flex flex-col items-start gap-4">
          <Text className="text-muted-foreground">Корзина пуста</Text>
          <Link href={ROUTES.home} className={buttonVariants()}>
            Перейти в меню
          </Link>
        </div>
      )}

      {state.cart && !state.isEmpty && (
        <form
          noValidate
          onSubmit={functions.onSubmit}
          className="grid items-start gap-10 lg:grid-cols-[minmax(0,560px)_372px] lg:justify-between"
        >
          <div className="flex flex-col gap-10">
            <CheckoutItems items={state.cart.items} />
            <CheckoutDetails
              orderDate={state.orderDate}
              phoneField={form.register("phone")}
            />
          </div>

          <CheckoutSummary
            totalQuantity={state.cart.totalQuantity}
            totalPrice={state.cart.totalPrice}
            paymentMethod={state.paymentMethod}
            onPaymentMethodChange={functions.setPaymentMethod}
            payWithoutBinding={state.payWithoutBinding}
            onPayWithoutBindingChange={functions.setPayWithoutBinding}
            canSubmit={state.canSubmit}
            submitError={state.submitError}
          />
        </form>
      )}
    </div>
  );
}
