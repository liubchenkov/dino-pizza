import type { OrderStatus } from "@dino-pizza/types";
import {
  ChefHatIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  MopedIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react/ssr";

import { cn } from "@/shared/lib/cn";

const STATUS = {
  pending_payment: {
    label: "Ожидает оплаты",
    icon: ClockIcon,
    color: "bg-yellow-400/15 text-yellow-800 dark:text-yellow-300",
  },
  payment_failed: {
    label: "Не оплачено",
    icon: WarningCircleIcon,
    color: "bg-red-400/10 text-red-700 dark:text-red-400",
  },
  paid: {
    label: "Оплачено",
    icon: CreditCardIcon,
    color: "bg-green-400/10 text-green-700 dark:text-green-400",
  },
  preparing: {
    label: "Готовится",
    icon: ChefHatIcon,
    color: "bg-primary/10 text-orange-800 dark:text-orange-400",
  },
  delivering: {
    label: "Доставляется",
    icon: MopedIcon,
    color: "bg-blue-400/10 text-blue-700 dark:text-blue-400",
  },
  delivered: {
    label: "Доставлено",
    icon: CheckCircleIcon,
    color: "bg-green-400/10 text-green-700 dark:text-green-400",
  },
  cancelled: {
    label: "Отменён",
    icon: XCircleIcon,
    color: "bg-muted text-muted-foreground",
  },
} satisfies Record<
  OrderStatus,
  { label: string; icon: typeof ClockIcon; color: string }
>;

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const badge = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3 sm:text-sm",
        badge.color,
      )}
    >
      <badge.icon aria-hidden className="size-4 shrink-0" weight="bold" />
      {badge.label}
    </span>
  );
}
