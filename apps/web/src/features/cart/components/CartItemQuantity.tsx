import { MinusIcon, PlusIcon } from "@phosphor-icons/react/ssr";

type CartItemQuantityProps = {
  quantity: number;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
};

const QUANTITY_BUTTON_CLASS_NAME =
  "relative flex size-3 items-center justify-center rounded-sm outline-none after:absolute after:-inset-2 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40";

export function CartItemQuantity({
  quantity,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
}: CartItemQuantityProps) {
  return (
    <div className="flex items-center gap-4 rounded-full bg-secondary px-2 py-1.5 text-sm leading-4 font-medium">
      <button
        type="button"
        aria-label="Уменьшить количество"
        disabled={!canDecrease}
        onClick={onDecrease}
        className={QUANTITY_BUTTON_CLASS_NAME}
      >
        <MinusIcon weight="bold" className="size-4 shrink-0" />
      </button>
      <span aria-live="polite" className="tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Увеличить количество"
        disabled={!canIncrease}
        onClick={onIncrease}
        className={QUANTITY_BUTTON_CLASS_NAME}
      >
        <PlusIcon weight="bold" className="size-4 shrink-0" />
      </button>
    </div>
  );
}
