import type { OrderResponse } from "@dino-pizza/types";

import { formatOrderNumber } from "@/shared/lib/formatOrderNumber";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { useCancelOrder } from "../useCancelOrder";

export function CancelOrderDialog({ order }: { order: OrderResponse }) {
  const { state, functions } = useCancelOrder(order.id);

  return (
    <Dialog open={state.open} onOpenChange={functions.changeOpen}>
      <DialogTrigger
        render={
          <Button
            variant="secondary"
            className="h-auto min-h-12 px-2 font-semibold whitespace-normal sm:px-6"
          />
        }
      >
        Отменить заказ
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="rounded-3xl p-6">
        <DialogTitle className="text-xl font-bold">
          Отменить заказ №{formatOrderNumber(order.id)}?
        </DialogTitle>
        <DialogDescription>
          {order.status === "preparing"
            ? `Запросим возврат ${formatPrice(order.totalPrice)} на тот же способ оплаты. Срок зачисления зависит от банка.`
            : "После отмены оплатить этот заказ уже не получится."}
        </DialogDescription>
        {state.error && (
          <p role="alert" className="text-destructive">
            {state.error}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <DialogClose
            disabled={state.pending}
            render={<Button variant="secondary" />}
          >
            Оставить заказ
          </DialogClose>
          <Button
            variant="destructive"
            pending={state.pending}
            onClick={functions.cancel}
          >
            Подтвердить отмену
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
