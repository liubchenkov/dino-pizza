"use client";

import { XIcon } from "@phosphor-icons/react/ssr";
import dynamic from "next/dynamic";
import type { ReactElement } from "react";

import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { CheckoutAddressForm } from "./components/CheckoutAddressForm";
import { useCheckoutAddressDialog } from "./useCheckoutAddressDialog";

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

type CheckoutAddressDialogProps = {
  children: ReactElement;
};

export function CheckoutAddressDialog({
  children,
}: CheckoutAddressDialogProps) {
  const { form, state, functions } = useCheckoutAddressDialog();

  return (
    <Dialog open={state.open} onOpenChange={functions.onOpenChange}>
      <DialogTrigger render={children} />
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/30 supports-backdrop-filter:backdrop-blur-none"
        className="flex h-dvh max-w-none flex-col gap-0 overflow-hidden rounded-none bg-background p-0 text-foreground sm:h-[min(50rem,calc(100dvh-2rem))] sm:max-w-[min(80rem,calc(100%-2rem))] sm:rounded-[2.5rem]"
      >
        <DialogClose
          render={
            <Button
              variant="secondary"
              size="icon"
              aria-label="Закрыть"
              className="absolute top-4 right-4 z-10 size-11 shadow-md lg:top-10 lg:right-10"
            />
          }
        >
          <XIcon weight="bold" className="size-5" />
        </DialogClose>

        <div className="relative isolate min-h-48 flex-1 lg:absolute lg:inset-0">
          <CheckoutAddressMap
            initialCenter={state.mapCenter}
            onMoveEnd={functions.onMapMoveEnd}
          />
        </div>

        <CheckoutAddressForm form={form} state={state} functions={functions} />
      </DialogContent>
    </Dialog>
  );
}
