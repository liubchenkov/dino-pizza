"use client";

import { XIcon } from "@phosphor-icons/react/ssr";
import dynamic from "next/dynamic";
import type { ReactElement } from "react";

import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Text } from "@/shared/ui/text";

import { CheckoutAddressDetailField } from "./components/CheckoutAddressDetailField";
import { useCheckoutAddressDrawer } from "./useCheckoutAddressDrawer";

const CheckoutAddressMap = dynamic(
  () =>
    import("./components/CheckoutAddressMap").then(
      (module) => module.CheckoutAddressMap,
    ),
  {
    ssr: false,
    loading: () => <div className="size-full animate-pulse bg-muted" />,
  },
);

type CheckoutAddressDrawerProps = {
  trigger: ReactElement;
};

export function CheckoutAddressDrawer({ trigger }: CheckoutAddressDrawerProps) {
  const { form, state, functions } = useCheckoutAddressDrawer();
  const { errors } = form.formState;

  return (
    <Drawer
      swipeDirection="right"
      open={state.open}
      onOpenChange={functions.onOpenChange}
    >
      <DrawerTrigger render={trigger} />
      <DrawerContent>
        <form
          noValidate
          onSubmit={functions.onSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
            <div className="flex items-start gap-2">
              <DrawerTitle className="flex-1 text-2xl leading-8 font-bold">
                Доставим пиццу в любую точку мира
              </DrawerTitle>
              <DrawerClose
                aria-label="Закрыть"
                className="flex size-6 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <XIcon weight="bold" className="size-6" />
              </DrawerClose>
            </div>

            <div className="min-h-80 flex-1 overflow-hidden rounded-3xl">
              <CheckoutAddressMap
                initialCenter={state.mapCenter}
                onMoveEnd={functions.onMapMoveEnd}
              />
            </div>

            <div className="flex flex-col gap-4">
              <Field className="gap-1">
                <FieldLabel htmlFor="address-line">
                  Город, улица и дом
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="address-line"
                    readOnly
                    value={state.addressLine}
                    placeholder={
                      state.isGeocoding
                        ? "Определяем адрес…"
                        : "Передвиньте карту к нужному дому"
                    }
                  />
                  {state.addressLine && (
                    <button
                      type="button"
                      aria-label="Очистить адрес"
                      onClick={functions.clearAddress}
                      className="absolute top-1/2 right-3 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <XIcon weight="bold" className="size-4" />
                    </button>
                  )}
                </div>
                {state.isHouseNotFound && (
                  <FieldError>Здесь не нашли дом, передвиньте карту</FieldError>
                )}
                {state.isGeocodeFailed && (
                  <FieldError>Не удалось определить адрес</FieldError>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <CheckoutAddressDetailField
                  id="address-door-code"
                  label="Код домофона"
                  error={errors.doorCode}
                  registration={form.register("doorCode")}
                />
                <CheckoutAddressDetailField
                  id="address-apartment"
                  label="Квартира"
                  error={errors.apartment}
                  registration={form.register("apartment")}
                />
              </div>

              <CheckoutAddressDetailField
                id="address-courier-comment"
                label="Квартира, офис и комментарий курьеру"
                error={errors.courierComment}
                registration={form.register("courierComment")}
              />
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 bg-background p-6">
            <Button
              type="submit"
              disabled={!state.canSave}
              pending={state.isSaving}
              className="h-13 w-full px-6"
            >
              Доставить сюда
            </Button>
            {state.isSaveFailed && (
              <Text
                size="sm"
                weight="medium"
                className="text-center text-destructive"
              >
                Не удалось сохранить адрес
              </Text>
            )}
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
