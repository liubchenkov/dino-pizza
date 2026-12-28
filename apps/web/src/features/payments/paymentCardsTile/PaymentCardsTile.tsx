"use client";

import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import paymentCards from "./assets/payment-cards.svg";
import { usePaymentCardsTile } from "./usePaymentCardsTile";

export function PaymentCardsTile() {
  const { state } = usePaymentCardsTile();

  return (
    <div className={bentoTileVariants({ interactive: false })}>
      <BentoTileContent
        illustration={paymentCards}
        title="Мои карты"
        description={
          <>
            {state.error && "Не удалось загрузить"}
            {state.hasNoCards && "Сохраните карту при оплате заказа"}
            {state.firstCard && (
              <span className="capitalize">
                {state.firstCard.brand} •••• {state.firstCard.last4}
              </span>
            )}
          </>
        }
        footer={
          state.cardCount > 1 && (
            <BentoTileBadge>Всего карт: {state.cardCount}</BentoTileBadge>
          )
        }
      />
    </div>
  );
}
