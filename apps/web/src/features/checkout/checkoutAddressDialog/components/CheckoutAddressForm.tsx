import { Button } from "@/shared/ui/button";
import { DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { Text } from "@/shared/ui/text";

import type { useCheckoutAddressDialog } from "../useCheckoutAddressDialog";
import { CheckoutAddressDetailField } from "./CheckoutAddressDetailField";
import { CheckoutAddressLineField } from "./CheckoutAddressLineField";

type CheckoutAddressFormProps = ReturnType<typeof useCheckoutAddressDialog>;

export function CheckoutAddressForm({
  form,
  state,
  functions,
}: CheckoutAddressFormProps) {
  const { errors } = form.formState;

  return (
    <form
      noValidate
      onSubmit={functions.onSubmit}
      className="relative z-10 flex max-h-[65%] shrink-0 flex-col gap-6 overflow-y-auto bg-background p-4 lg:absolute lg:bottom-0 lg:left-10 lg:max-h-[calc(100%-2.5rem)] lg:w-100 lg:rounded-t-3xl lg:p-3 lg:pt-4"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <DialogTitle className="text-2xl leading-7 font-bold">
            Поставьте метку{" "}
            <span
              aria-hidden
              className="inline-block size-4 rounded-full bg-primary"
            />{" "}
            на ваш дом
          </DialogTitle>
          <DialogDescription className="font-medium">
            Двигайте карту, адрес определится сам
          </DialogDescription>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <CheckoutAddressLineField
              state={state}
              onClear={functions.clearAddress}
            />
          </div>
          <CheckoutAddressDetailField
            id="address-entrance"
            label="Подъезд"
            error={errors.entrance}
            registration={form.register("entrance")}
          />
          <CheckoutAddressDetailField
            id="address-door-code"
            label="Код домофона"
            error={errors.doorCode}
            registration={form.register("doorCode")}
          />
          <CheckoutAddressDetailField
            id="address-floor"
            label="Этаж"
            error={errors.floor}
            registration={form.register("floor")}
          />
          <CheckoutAddressDetailField
            id="address-apartment"
            label="Квартира"
            error={errors.apartment}
            registration={form.register("apartment")}
          />
          <div className="col-span-2">
            <CheckoutAddressDetailField
              id="address-courier-comment"
              label="Комментарий курьеру"
              error={errors.courierComment}
              registration={form.register("courierComment")}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          type="submit"
          disabled={!state.canSave}
          pending={state.isSaving}
          className="h-13 w-full px-6 text-base font-semibold"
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
  );
}
