"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import { CheckIcon } from "@phosphor-icons/react/ssr";

import { Text } from "@/shared/ui/text";

type PaymentSaveCardCheckboxProps = {
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function PaymentSaveCardCheckbox({
  checked,
  disabled,
  onCheckedChange,
}: PaymentSaveCardCheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 has-data-disabled:cursor-not-allowed">
      <Checkbox.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={(isChecked) => onCheckedChange(isChecked)}
        className="flex size-5 shrink-0 items-center justify-center rounded-md border-[1.5px] border-border bg-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground data-checked:bg-foreground data-disabled:opacity-50"
      >
        <Checkbox.Indicator className="flex text-background">
          <CheckIcon weight="bold" className="size-4" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Text as="span" size="sm">
        Сохранить карту для следующих заказов
      </Text>
    </label>
  );
}
