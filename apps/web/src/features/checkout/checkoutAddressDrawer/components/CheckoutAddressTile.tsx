"use client";

import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import { CheckoutAddressDrawer } from "..";
import deliveryMap from "../assets/delivery-map.svg";
import { formatShortAddress } from "../helpers/formatShortAddress";
import { useCheckoutAddressTile } from "../hooks/useCheckoutAddressTile";

export function CheckoutAddressTile() {
  const { state } = useCheckoutAddressTile();

  return (
    <CheckoutAddressDrawer
      trigger={
        <button type="button" className={bentoTileVariants()}>
          <BentoTileContent
            illustration={deliveryMap}
            title="Адрес доставки"
            description={
              state.savedAddress && (
                <span className="line-clamp-2">
                  {formatShortAddress(state.savedAddress)}
                </span>
              )
            }
            footer={
              state.user && (
                <BentoTileBadge>
                  {state.savedAddress ? "Изменить" : "Указать"}
                </BentoTileBadge>
              )
            }
          />
        </button>
      }
    />
  );
}
