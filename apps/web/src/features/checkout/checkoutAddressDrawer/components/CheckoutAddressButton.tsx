"use client";

import { ChevronDown } from "lucide-react";

import { useCurrentUser } from "@/features/auth";
import { NavButton } from "@/shared/ui/nav-link";

import { CheckoutAddressDrawer, formatAddressLine } from "..";

interface Props {
  className?: string;
}

export function CheckoutAddressButton({ className }: Props) {
  const savedAddress = useCurrentUser()?.address;

  return (
    <CheckoutAddressDrawer
      trigger={
        <NavButton className={className}>
          <span>
            {savedAddress ? formatAddressLine(savedAddress) : "Укажите адрес"}
          </span>
          <ChevronDown className="text-muted-foreground" />
        </NavButton>
      }
    />
  );
}
