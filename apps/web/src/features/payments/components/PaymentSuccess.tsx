import { CircleCheck } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { cn } from "@/shared/lib/cn";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";

import { PaymentOrderDetails } from "./PaymentOrderDetails";

type PaymentSuccessProps = {
  orderId: string;
  amount: number | undefined;
};

export function PaymentSuccess({ orderId, amount }: PaymentSuccessProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-4">
        <CircleCheck className="size-14 fill-green-500 text-background" />
        <Heading as="h1" size={3} weight="bold">
          Оплата прошла успешно
        </Heading>
      </div>

      <PaymentOrderDetails orderId={orderId} amount={amount} />

      <Link
        href={ROUTES.home}
        className={cn(buttonVariants(), "h-13 w-full px-6")}
      >
        Вернуться на сайт
      </Link>
    </div>
  );
}
