import Image from "next/image";

import pizzaLogo from "@/shared/assets/pizza-3d.png";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Text } from "@/shared/ui/text";

type PaymentOrderDetailsProps = {
  orderId: string;
  amount: number | undefined;
};

export function PaymentOrderDetails({
  orderId,
  amount,
}: PaymentOrderDetailsProps) {
  return (
    <dl className="flex flex-col gap-4">
      <div className="flex flex-col">
        <Text as="dt" size="sm" className="text-muted-foreground">
          Оплата сервиса
        </Text>
        <dd className="flex items-center gap-1">
          <Image src={pizzaLogo} alt="" className="size-6" />
          <Text as="span" weight="semibold" className="uppercase">
            Pizza
          </Text>
        </dd>
      </div>

      {amount !== undefined && (
        <div className="flex flex-col">
          <Text as="dt" size="sm" className="text-muted-foreground">
            Сумма
          </Text>
          <Text as="dd" className="text-2xl leading-8 tabular-nums">
            {formatPrice(amount)}
          </Text>
        </div>
      )}

      <div className="flex flex-col">
        <Text as="dt" size="sm" className="text-muted-foreground">
          Номер заказа
        </Text>
        <Text as="dd" className="break-all">
          {orderId}
        </Text>
      </div>
    </dl>
  );
}
