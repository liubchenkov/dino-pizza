"use client";

import type { SavedCardResponse } from "@dino-pizza/types";
import { CreditCardIcon } from "@phosphor-icons/react/ssr";

import { Text } from "@/shared/ui/text";

import { formatCardExpiry } from "../helpers/formatCardExpiry";
import { PaymentCardSourceOption } from "./PaymentCardSourceOption";

type PaymentSavedCardsProps = {
  cards: SavedCardResponse[];
};

export function PaymentSavedCards({ cards }: PaymentSavedCardsProps) {
  return cards.map((card) => (
    <PaymentCardSourceOption key={card.id} value={card.id}>
      <CreditCardIcon weight="fill" aria-hidden className="size-6 shrink-0" />
      <Text
        as="span"
        weight="semibold"
        className="min-w-0 flex-1 capitalize tabular-nums"
      >
        {card.brand}{" "}
        <span className="whitespace-nowrap">•••• {card.last4}</span>
      </Text>
      <Text as="span" size="sm" className="text-muted-foreground tabular-nums">
        {formatCardExpiry(card.expMonth, card.expYear)}
      </Text>
    </PaymentCardSourceOption>
  ));
}
