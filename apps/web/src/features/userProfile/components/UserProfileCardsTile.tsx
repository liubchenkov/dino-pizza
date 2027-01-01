import { BentoTileContent, bentoTileVariants } from "@/shared/ui/bento-tile";

import paymentCards from "../assets/payment-cards.webp";
import type { UserProfileState } from "../useUserProfile";

type UserProfileCardsTileProps = {
  savedCards: UserProfileState["savedCards"];
};

export function UserProfileCardsTile({
  savedCards,
}: UserProfileCardsTileProps) {
  return (
    <div className={bentoTileVariants({ interactive: false })}>
      <BentoTileContent
        illustration={paymentCards}
        title="Мои карты"
        description={
          <>
            {savedCards.error && "Не удалось загрузить"}
            {savedCards.hasNoCards && "Сохраните карту при оплате заказа"}
          </>
        }
      />
    </div>
  );
}
