"use client";

import {
  MinusIcon,
  NavigationArrowIcon,
  PlusIcon,
} from "@phosphor-icons/react/ssr";

import { Button } from "@/shared/ui/button";

import { useCheckoutAddressMapControls } from "../hooks/useCheckoutAddressMapControls";

export function CheckoutAddressMapControls() {
  const { state, functions } = useCheckoutAddressMapControls();

  return (
    <div className="absolute right-4 bottom-16 flex flex-col items-end gap-3 lg:right-10 lg:bottom-12">
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Приблизить"
        onClick={functions.zoomIn}
        className="size-11 shadow-md max-sm:hidden"
      >
        <PlusIcon weight="bold" className="size-5" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Отдалить"
        onClick={functions.zoomOut}
        className="size-11 shadow-md max-sm:hidden"
      >
        <MinusIcon weight="bold" className="size-5" />
      </Button>
      <div className="flex items-center gap-2 lg:mt-3">
        {state.isLocationFailed && (
          <span
            role="alert"
            className="rounded-full bg-background px-3 py-1.5 text-sm font-medium whitespace-nowrap text-destructive shadow-md"
          >
            Не удалось вас найти
          </span>
        )}
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label="Моё местоположение"
          aria-busy={state.isLocating}
          disabled={state.isLocating}
          onClick={functions.locateUser}
          className="size-11 shadow-md"
        >
          <NavigationArrowIcon weight="bold" className="size-5 rotate-90" />
        </Button>
      </div>
    </div>
  );
}
