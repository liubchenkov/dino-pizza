import { XIcon } from "@phosphor-icons/react/ssr";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

import type { useCheckoutAddressDialog } from "../useCheckoutAddressDialog";

type CheckoutAddressLineFieldProps = {
  state: Pick<
    ReturnType<typeof useCheckoutAddressDialog>["state"],
    "addressLine" | "isGeocoding" | "isHouseNotFound" | "isGeocodeFailed"
  >;
  onClear: () => void;
};

export function CheckoutAddressLineField({
  state,
  onClear,
}: CheckoutAddressLineFieldProps) {
  return (
    <Field className="gap-1">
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
          className="h-13 rounded-2xl pt-5 pr-12 pl-4 text-ellipsis md:text-base"
        />
        <FieldLabel
          htmlFor="address-line"
          className="pointer-events-none absolute top-2 left-4 text-xs text-muted-foreground"
        >
          Город, улица и дом
        </FieldLabel>
        {state.addressLine && (
          <button
            type="button"
            aria-label="Очистить адрес"
            onClick={onClear}
            className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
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
  );
}
