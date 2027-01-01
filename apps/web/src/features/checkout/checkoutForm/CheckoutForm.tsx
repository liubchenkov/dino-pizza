"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/shared/config/routes.config";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { LoaderGate } from "@/shared/ui/loader-gate";
import { Text } from "@/shared/ui/text";

import { CheckoutBreadcrumb } from "./components/CheckoutBreadcrumb";
import { CheckoutDetails } from "./components/CheckoutDetails";
import { CheckoutFormSkeleton } from "./components/CheckoutFormSkeleton";
import { CheckoutItems } from "./components/CheckoutItems";
import { CheckoutSummary } from "./components/CheckoutSummary";
import { useCheckoutForm } from "./useCheckoutForm";

type CheckoutFormProps = {
  addressButton: ReactNode;
};

export function CheckoutForm({ addressButton }: CheckoutFormProps) {
  const { state, functions } = useCheckoutForm();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <CheckoutBreadcrumb />
        <Heading
          as="h1"
          size={2}
          weight="extrabold"
          className="text-[32px] leading-10 tracking-normal"
        >
          Данные по заказу
        </Heading>
      </div>

      <LoaderGate isLoading={state.isLoading} loader={<CheckoutFormSkeleton />}>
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
                addressButton={addressButton}
                orderDate={state.orderDate}
              />
            </div>

            <CheckoutSummary
              totalQuantity={state.cart.totalQuantity}
              totalPrice={state.cart.totalPrice}
              canSubmit={state.canSubmit}
              submitHint={state.submitHint}
              submitError={state.submitError}
            />
          </form>
        )}
      </LoaderGate>
    </div>
  );
}
